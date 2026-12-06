// The Keeper's Last Light — canvas painting.
// One job: draw the whole scene from world state. Reads config + world, writes pixels.

const KeeperRender = (() => {
  // Deterministic pseudo-random from integers, so frozen screenshots are stable.
  function hash01(a, b) {
    let h = (a * 374761393 + b * 668265263) ^ 0x5bf03635;
    h = (h ^ (h >> 13)) * 1274126177;
    h = h ^ (h >> 16);
    return ((h >>> 0) % 10000) / 10000;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawStoneWall(ctx, cfg, t) {
    const p = cfg.palette;
    ctx.fillStyle = p.wallStone;
    ctx.fillRect(0, 0, cfg.canvasWidth, cfg.floorTop);
    const rows = 7;
    const rowH = cfg.floorTop / rows;
    for (let row = 0; row < rows; row++) {
      const y = row * rowH;
      const offset = row % 2 === 0 ? 0 : 70;
      for (let col = -1; col < 10; col++) {
        const x = col * 140 + offset;
        ctx.fillStyle = hash01(row, col) > 0.5 ? p.wallStoneLight : p.wallStoneDark;
        ctx.fillRect(x + 3, y + 3, 134, rowH - 6);
      }
    }
    ctx.strokeStyle = p.mortar;
    ctx.lineWidth = 3;
    for (let row = 0; row <= rows; row++) {
      ctx.beginPath();
      ctx.moveTo(0, row * rowH);
      ctx.lineTo(cfg.canvasWidth, row * rowH);
      ctx.stroke();
    }
    // Warm dusk light wash from the window side.
    const wash = ctx.createRadialGradient(640, 235, 60, 640, 235, 700);
    wash.addColorStop(0, 'rgba(255, 190, 110, 0.16)');
    wash.addColorStop(1, 'rgba(255, 190, 110, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, cfg.canvasWidth, cfg.floorTop);
    void t;
  }

  function drawWoodFloor(ctx, cfg) {
    const p = cfg.palette;
    ctx.fillStyle = p.floorWood;
    ctx.fillRect(0, cfg.floorTop, cfg.canvasWidth, cfg.inventoryTop - cfg.floorTop);
    for (let i = 0; i < 8; i++) {
      const y = cfg.floorTop + i * 22;
      ctx.fillStyle = i % 2 === 0 ? p.floorWoodLight : p.floorWoodDark;
      ctx.fillRect(0, y + 2, cfg.canvasWidth, 18);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, y + 20, cfg.canvasWidth, 2);
    }
    // Rug under the middle of the room.
    ctx.fillStyle = '#7a2e2e';
    roundRect(ctx, 480, 620, 320, 96, 10);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    roundRect(ctx, 492, 630, 296, 76, 8);
    ctx.stroke();
  }

  function drawWindowSea(ctx, cfg, world, t) {
    const p = cfg.palette;
    const w = cfg.window;
    ctx.save();
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
    ctx.clip();
    // Storm sky.
    const sky = ctx.createLinearGradient(0, w.y - w.r, 0, w.y + w.r);
    sky.addColorStop(0, '#2c3a55');
    sky.addColorStop(0.55, p.nightSky);
    sky.addColorStop(1, '#3a2f3d');
    ctx.fillStyle = sky;
    ctx.fillRect(w.x - w.r, w.y - w.r, w.r * 2, w.r * 2);
    // Low sun glow on the horizon.
    const sun = ctx.createRadialGradient(w.x + 40, w.y + 30, 4, w.x + 40, w.y + 30, 90);
    sun.addColorStop(0, 'rgba(255, 170, 90, 0.85)');
    sun.addColorStop(1, 'rgba(255, 170, 90, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(w.x - w.r, w.y - w.r, w.r * 2, w.r * 2);
    // Sea.
    ctx.fillStyle = p.stormSea;
    ctx.fillRect(w.x - w.r, w.y + 30, w.r * 2, w.r);
    ctx.fillStyle = p.stormSeaDark;
    for (let i = 0; i < 6; i++) {
      const wy = w.y + 48 + i * 16;
      const phase = hash01(i, 3) * 6.28;
      ctx.beginPath();
      for (let x = w.x - w.r; x <= w.x + w.r; x += 8) {
        const yy = wy + Math.sin(x * 0.05 + t * 1.6 + phase) * 4;
        if (x === w.x - w.r) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.lineTo(w.x + w.r, wy + 10);
      ctx.lineTo(w.x - w.r, wy + 10);
      ctx.closePath();
      ctx.fill();
    }
    // The ship: a small dark silhouette riding the swell.
    const shipX = world.won ? w.x - 70 : w.x + 55 + Math.sin(t * 0.7) * 6;
    const shipY = w.y + 52 + Math.sin(t * 1.3) * 3;
    const tilt = world.won ? -0.12 : Math.sin(t * 0.9) * 0.05;
    ctx.save();
    ctx.translate(shipX, shipY);
    ctx.rotate(tilt);
    ctx.fillStyle = '#10151f';
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(42, 0);
    ctx.lineTo(30, 14);
    ctx.lineTo(-30, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-4, -34, 3, 34);
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(22, -8);
    ctx.lineTo(0, -8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Beacon beam sweeping the sea once the light is back.
    if (world.beaconLit) {
      const beam = ctx.createLinearGradient(w.x, w.y, w.x + w.r, w.y + 40);
      beam.addColorStop(0, 'rgba(255, 220, 140, 0.75)');
      beam.addColorStop(1, 'rgba(255, 220, 140, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(w.x + 20, w.y - 20);
      ctx.lineTo(w.x + w.r, w.y + 10);
      ctx.lineTo(w.x + w.r, w.y + 70);
      ctx.lineTo(w.x + 20, w.y + 30);
      ctx.closePath();
      ctx.fill();
    }
    // Rain streaks across the glass.
    ctx.strokeStyle = 'rgba(200, 220, 240, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const rx = w.x - w.r + hash01(i, 11) * w.r * 2;
      const ry = w.y - w.r + ((hash01(i, 17) * 220 + t * 90) % 260);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
    ctx.restore();
    // Window frame and crossbars.
    ctx.strokeStyle = '#2e2118';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#3d2c1e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w.x - w.r, w.y);
    ctx.lineTo(w.x + w.r, w.y);
    ctx.moveTo(w.x, w.y - w.r);
    ctx.lineTo(w.x, w.y + w.r);
    ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(w.x, w.y, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTableAndLantern(ctx, cfg, world) {
    const p = cfg.palette;
    // Wooden table, left side.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(100, 470, 180, 14);
    ctx.fillStyle = '#5d4028';
    ctx.fillRect(112, 484, 12, 76);
    ctx.fillRect(256, 484, 12, 76);
    ctx.fillStyle = '#6d4a30';
    ctx.fillRect(100, 470, 180, 5);
    // A couple of books and a mug on the table.
    ctx.fillStyle = '#7a2e2e';
    ctx.fillRect(225, 446, 42, 10);
    ctx.fillStyle = '#2e4a6b';
    ctx.fillRect(228, 456, 40, 10);
    ctx.fillStyle = '#8a6b4a';
    ctx.fillRect(120, 448, 22, 22);
    // The brass lantern, unless Mira already carries it.
    if (!world.hasLantern) drawLanternShape(ctx, 185, 428, 1, world, cfg);
  }

  function drawLanternShape(ctx, x, y, scale, world, cfg) {
    const p = cfg.palette;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (world.hasLantern || world.beaconLit) {
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
      glow.addColorStop(0, 'rgba(255, 214, 130, 0.55)');
      glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = p.brassDark;
    ctx.fillRect(-4, -34, 8, 8);
    ctx.strokeStyle = p.brassDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -26, 10, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = p.brass;
    ctx.fillRect(-16, -26, 32, 6);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(-12, -20, 24, 26);
    ctx.strokeStyle = p.brassDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(-12, -20, 24, 26);
    ctx.fillStyle = p.brass;
    ctx.fillRect(-16, 6, 32, 6);
    ctx.fillStyle = p.brassDark;
    ctx.fillRect(-8, 12, 16, 5);
    ctx.restore();
  }

  function drawTideChart(ctx, cfg, world) {
    const p = cfg.palette;
    const cx = 962;
    const cy = 178;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.03);
    ctx.fillStyle = '#c9b184';
    ctx.fillRect(-52, -62, 104, 124);
    ctx.fillStyle = p.parchment;
    ctx.fillRect(-48, -58, 96, 116);
    ctx.strokeStyle = '#8a6b4a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-48, -58, 96, 116);
    ctx.fillStyle = p.ink;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TIDE', 0, -38);
    ctx.font = '11px Georgia, serif';
    ctx.fillText('high 9 pm', 0, -22);
    // Wavy tide lines.
    ctx.strokeStyle = '#2e4a6b';
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row++) {
      ctx.beginPath();
      for (let x = -40; x <= 40; x += 4) {
        const y = -6 + row * 16 + Math.sin(x * 0.16 + row * 2) * 5;
        if (x === -40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(28, 38, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('9', 28, 54);
    ctx.restore();
    if (world.chartRead) {
      ctx.fillStyle = 'rgba(255, 220, 140, 0.25)';
      ctx.fillRect(cx - 52, cy - 62, 104, 124);
    }
  }

  function drawStairsAndBeacon(ctx, cfg, world, t) {
    const p = cfg.palette;
    const s = cfg.stairs;
    // Stair flight up the right wall.
    ctx.fillStyle = '#5d4028';
    ctx.beginPath();
    ctx.moveTo(s.baseX, s.baseY);
    ctx.lineTo(s.topX, s.topY);
    ctx.lineTo(s.topX, s.topY + 26);
    ctx.lineTo(s.baseX, s.baseY + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6b4a';
    for (let i = 0; i < s.steps; i++) {
      const f = i / (s.steps - 1);
      const x = s.baseX + (s.topX - s.baseX) * f;
      const y = s.baseY + (s.topY - s.baseY) * f;
      ctx.fillRect(x - 4, y - 6, 46, 10);
    }
    // Handrail.
    ctx.strokeStyle = '#3d2c1e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(s.baseX, s.baseY - 46);
    ctx.lineTo(s.topX, s.topY - 46);
    ctx.stroke();
    // The beacon lamp housing at the top of the stairs.
    const bx = 1148;
    const by = 296;
    ctx.fillStyle = '#2e2118';
    ctx.fillRect(bx - 34, by - 46, 68, 92);
    ctx.fillStyle = '#3d2c1e';
    ctx.fillRect(bx - 40, by - 52, 80, 10);
    ctx.fillRect(bx - 40, by + 42, 80, 10);
    if (world.beaconLit) {
      const glow = ctx.createRadialGradient(bx, by, 6, bx, by, 130);
      glow.addColorStop(0, 'rgba(255, 220, 140, 0.9)');
      glow.addColorStop(0.4, 'rgba(255, 200, 110, 0.35)');
      glow.addColorStop(1, 'rgba(255, 200, 110, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(bx, by, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      ctx.arc(bx, by, 18, 0, Math.PI * 2);
      ctx.fill();
      // Sweeping beam across the room.
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.1 * Math.sin(t * 2);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(240, 120);
      ctx.lineTo(240, 420);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#1a222e';
      ctx.beginPath();
      ctx.arc(bx, by, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5a6a7a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bx, by, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#8a94a6';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('DARK', bx, by + 4);
    }
  }

  function drawChest(ctx, cfg, world) {
    const p = cfg.palette;
    const cx = 620;
    const cy = 600;
    ctx.save();
    ctx.translate(cx, cy);
    if (world.chestOpen) {
      // Open lid, swung back.
      ctx.fillStyle = '#3d2c1e';
      ctx.beginPath();
      ctx.moveTo(-52, -18);
      ctx.lineTo(-58, -58);
      ctx.lineTo(58, -58);
      ctx.lineTo(52, -18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(-46, -18, 92, 18);
      // The spare wick, glowing softly inside.
      ctx.fillStyle = '#efe3c2';
      ctx.beginPath();
      ctx.ellipse(0, -8, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a6b4a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -8, 26, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Closed chest with brass bands and a padlock.
      ctx.fillStyle = '#4a3220';
      roundRect(ctx, -52, -46, 104, 64, 10);
      ctx.fill();
      ctx.fillStyle = '#5d4028';
      roundRect(ctx, -52, -46, 104, 26, 10);
      ctx.fill();
      ctx.fillStyle = p.brass;
      ctx.fillRect(-52, -20, 104, 8);
      ctx.fillRect(-8, -46, 16, 64);
      ctx.fillStyle = p.brassDark;
      ctx.fillRect(-6, -12, 12, 14);
      ctx.strokeStyle = p.brassDark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -12, 8, Math.PI, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDarkCorner(ctx, cfg, world, t) {
    const p = cfg.palette;
    const cx = 1045;
    const cy = 668;
    // Deep shadow under the stairs.
    const shade = ctx.createRadialGradient(cx, cy, 8, cx, cy, 70);
    shade.addColorStop(0, 'rgba(10, 8, 6, 0.92)');
    shade.addColorStop(1, 'rgba(10, 8, 6, 0)');
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(cx, cy, 70, 0, Math.PI * 2);
    ctx.fill();
    if (world.cornerRevealed && !world.hasKey) {
      const tw = 0.6 + 0.4 * Math.sin(t * 4);
      ctx.save();
      ctx.globalAlpha = tw;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(cx, cy - 6, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 11, cy - 6 + Math.sin(a) * 11);
        ctx.lineTo(cx + Math.cos(a) * 19, cy - 6 + Math.sin(a) * 19);
        ctx.stroke();
      }
      ctx.restore();
      drawKeyShape(ctx, cx, cy - 6, 1);
    }
  }

  function drawKeyShape(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(-8, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4a35';
    ctx.beginPath();
    ctx.arc(-8, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(-2, -3, 20, 6);
    ctx.fillRect(12, -3, 4, 10);
    ctx.fillRect(16, -3, 4, 8);
    ctx.restore();
  }

  function drawMira(ctx, cfg, world) {
    const p = cfg.palette;
    const m = world.mira;
    const bob = m.walking ? Math.abs(Math.sin(m.walkPhase)) * 4 : 0;
    const x = m.x;
    const y = m.y - bob;
    const kneel = m.pose === 'kneel';
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(m.facing, 1);
    if (kneel) ctx.translate(0, 14);
    // Legs: two boots, stepping while walking.
    const step = m.walking ? Math.sin(m.walkPhase) * 9 : 0;
    ctx.fillStyle = '#3d2c1e';
    ctx.fillRect(-12 + step, kneel ? -16 : -26, 9, kneel ? 16 : 26);
    ctx.fillRect(3 - step, kneel ? -16 : -26, 9, kneel ? 16 : 26);
    ctx.fillStyle = '#2e2118';
    ctx.fillRect(-14 + step, kneel ? -4 : -4, 13, 6);
    ctx.fillRect(1 - step, kneel ? -4 : -4, 13, 6);
    // Yellow raincoat, flared.
    ctx.fillStyle = p.raincoat;
    ctx.beginPath();
    ctx.moveTo(-16, -78);
    ctx.lineTo(16, -78);
    ctx.lineTo(24, -24);
    ctx.lineTo(-24, -24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9a41f';
    ctx.fillRect(-24, -30, 48, 6);
    // Coat buttons.
    ctx.fillStyle = '#8a6b1f';
    ctx.beginPath();
    ctx.arc(0, -66, 3, 0, Math.PI * 2);
    ctx.arc(0, -52, 3, 0, Math.PI * 2);
    ctx.arc(0, -38, 3, 0, Math.PI * 2);
    ctx.fill();
    // Red scarf, fluttering.
    ctx.fillStyle = p.scarf;
    ctx.fillRect(-12, -82, 24, 10);
    ctx.beginPath();
    ctx.moveTo(-8, -74);
    ctx.lineTo(-26 - Math.sin(m.walkPhase * 0.7) * 3, -64);
    ctx.lineTo(-22, -58);
    ctx.lineTo(-6, -70);
    ctx.closePath();
    ctx.fill();
    // Head with yellow hood.
    ctx.fillStyle = p.skin;
    ctx.beginPath();
    ctx.arc(2, -96, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.raincoat;
    ctx.beginPath();
    ctx.arc(0, -98, 16, Math.PI * 0.85, Math.PI * 2.05);
    ctx.lineTo(16, -88);
    ctx.lineTo(-14, -88);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = p.hair;
    ctx.beginPath();
    ctx.arc(4, -100, 11, Math.PI, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#2e2118';
    ctx.beginPath();
    ctx.arc(9, -96, 2, 0, Math.PI * 2);
    ctx.fill();
    // Arm reaching forward when acting or carrying the lantern.
    ctx.strokeStyle = p.raincoat;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12, -70);
    ctx.lineTo(30, m.pose === 'reach' ? -58 : -52);
    ctx.stroke();
    if (world.hasLantern) {
      drawLanternShape(ctx, 34, -44, 0.62, world, cfg);
    }
    ctx.restore();
  }

  function drawHotspotMarkers(ctx, cfg, world, view) {
    const t = world.time;
    for (const spot of cfg.hotspots) {
      if (spot.id === 'lantern' && world.hasLantern) continue;
      if (spot.id === 'corner' && world.hasKey) continue;
      if (spot.id === 'chest' && world.chestOpen) continue;
      const hovered = view.hovered && view.hovered.id === spot.id;
      const focused = cfg.hotspots[view.focusedIndex] && cfg.hotspots[view.focusedIndex].id === spot.id;
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + spot.x);
      // The ring sits just outside the object, so it reads against any background.
      const r = spot.r * (1.04 + 0.08 * pulse);
      ctx.save();
      ctx.globalAlpha = hovered ? 0.95 : 0.55 + 0.25 * pulse;
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = hovered ? 4 : 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      ctx.arc(spot.x, spot.y - r - 6, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (focused) {
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, r + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (hovered) {
        ctx.save();
        ctx.font = 'bold 15px Georgia, serif';
        const text = spot.verb + ' ' + spot.label;
        const w = ctx.measureText(text).width + 20;
        let lx = view.mouseX + 16;
        let ly = view.mouseY - 14;
        if (lx + w > cfg.canvasWidth - 8) lx = view.mouseX - w - 12;
        if (ly < 8) ly = view.mouseY + 20;
        ctx.fillStyle = 'rgba(20, 14, 10, 0.92)';
        roundRect(ctx, lx, ly, w, 26, 6);
        ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, lx + 10, ly + 14);
        ctx.restore();
      }
    }
  }

  function drawInventory(ctx, cfg, world, view) {
    const p = cfg.palette;
    ctx.fillStyle = '#241a12';
    ctx.fillRect(0, cfg.inventoryTop, cfg.canvasWidth, cfg.canvasHeight - cfg.inventoryTop);
    ctx.fillStyle = '#3d2c1e';
    ctx.fillRect(0, cfg.inventoryTop, cfg.canvasWidth, 3);
    ctx.fillStyle = '#efe3c2';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('MIRA’S POCKETS', 24, cfg.inventoryTop + 32);
    const items = [
      { key: 'lantern', label: 'Lantern', owned: world.hasLantern },
      { key: 'key', label: 'Brass key', owned: world.hasKey },
    ];
    items.forEach((item, i) => {
      const x = 560 + i * 110;
      const y = cfg.inventoryTop + 8;
      const selected = view.selectedSlot === i;
      ctx.save();
      if (item.owned) {
        ctx.fillStyle = '#4a3220';
        roundRect(ctx, x, y, 96, 48, 8);
        ctx.fill();
        ctx.strokeStyle = selected ? '#ffd98a' : '#8a6b4a';
        ctx.lineWidth = selected ? 3 : 2;
        roundRect(ctx, x, y, 96, 48, 8);
        ctx.stroke();
        if (item.key === 'lantern') drawLanternShape(ctx, x + 24, y + 26, 0.55, world, cfg);
        else drawKeyShape(ctx, x + 24, y + 26, 0.9);
        ctx.fillStyle = '#efe3c2';
        ctx.font = '13px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillText(item.label, x + 46, y + 25);
      } else {
        ctx.strokeStyle = selected ? '#ffd98a' : '#8a6b4a';
        ctx.lineWidth = selected ? 3 : 2;
        ctx.setLineDash([6, 5]);
        roundRect(ctx, x, y, 96, 48, 8);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#a08a6a';
        ctx.font = 'italic 13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, x + 48, y + 25);
      }
      ctx.restore();
    });
    ctx.fillStyle = '#a08a6a';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Tab: spots · Enter: use · 1/2: pockets · R: restart · M: sound', cfg.canvasWidth - 24, cfg.inventoryTop + 32);
  }

  function drawDialogueBar(ctx, cfg, world) {
    if (!world.dialogue) return;
    const w = 980;
    const x = (cfg.canvasWidth - w) / 2;
    const y = 10;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 14, 10, 0.92)';
    roundRect(ctx, x, y, w, 52, 10);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, 52, 10);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('MIRA', x + 18, y + 26);
    ctx.fillStyle = '#f5ead0';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText(world.dialogue, x + 92, y + 27);
    ctx.restore();
  }

  function drawWinBanner(ctx, cfg, world) {
    if (!world.won) return;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 6, 0.45)';
    ctx.fillRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);
    const w = 760;
    const h = 190;
    const x = (cfg.canvasWidth - w) / 2;
    const y = 250;
    ctx.fillStyle = '#efe3c2';
    roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    roundRect(ctx, x, y, w, h, 14);
    ctx.stroke();
    ctx.fillStyle = '#2e2118';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('The light is back —', cfg.canvasWidth / 2, y + 52);
    ctx.fillText('the ship is safe.', cfg.canvasWidth / 2, y + 96);
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillStyle = '#6b4a35';
    ctx.fillText('Mira kept her promise to the sea.', cfg.canvasWidth / 2, y + 132);
    // Play again button.
    const bw = 180;
    const bh = 40;
    const bx = (cfg.canvasWidth - bw) / 2;
    const by = y + h + 18;
    ctx.fillStyle = world.playAgainHovered ? '#f2c96b' : '#d9a441';
    roundRect(ctx, bx, by, bw, bh, 8);
    ctx.fill();
    ctx.fillStyle = '#2e2118';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('Play again', cfg.canvasWidth / 2, by + 21);
    ctx.restore();
  }

  function drawTitle(ctx, cfg, world) {
    // Title card only at the very start, before Mira has done anything.
    const started = world.hasLantern || world.chartRead || world.chestOpen
      || world.cornerRevealed || world.beaconLit;
    if (world.time > 5 || started) return;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 14, 10, 0.85)';
    roundRect(ctx, 380, 96, 520, 64, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('The Keeper’s Last Light', 640, 120);
    ctx.fillStyle = '#f5ead0';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('The beacon is dark. A ship is coming in with the tide.', 640, 146);
    ctx.restore();
  }

  function renderGame(ctx, world, view) {
    const cfg = world.config;
    const t = world.time;
    ctx.clearRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);
    drawStoneWall(ctx, cfg, t);
    drawWoodFloor(ctx, cfg);
    drawWindowSea(ctx, cfg, world, t);
    drawTableAndLantern(ctx, cfg, world);
    drawTideChart(ctx, cfg, world);
    drawStairsAndBeacon(ctx, cfg, world, t);
    drawChest(ctx, cfg, world);
    drawDarkCorner(ctx, cfg, world, t);
    drawMira(ctx, cfg, world);
    drawHotspotMarkers(ctx, cfg, world, view);
    drawInventory(ctx, cfg, world, view);
    drawDialogueBar(ctx, cfg, world);
    drawWinBanner(ctx, cfg, world);
    drawTitle(ctx, cfg, world);
  }

  return {
    renderGame,
    drawLanternShape,
    drawKeyShape,
    hash01,
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KeeperRender };
}
