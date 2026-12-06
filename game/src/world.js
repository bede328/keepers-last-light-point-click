// The Keeper's Last Light — game state and puzzle rules.
// One job: the whole puzzle as pure logic. No DOM, no canvas, no audio here,
// so Node can import this file and play the full puzzle chain in a test.

const KeeperWorld = (() => {
  function createWorld(config) {
    return {
      config,
      time: 0,
      frozen: false,
      mira: {
        x: config.miraStart.x,
        y: config.miraStart.y,
        targetX: null,
        targetY: null,
        walking: false,
        facing: 1,
        walkPhase: 0,
        pose: 'stand',
      },
      hasLantern: false,
      hasKey: false,
      wickInstalled: false,
      chestOpen: false,
      chartRead: false,
      cornerRevealed: false,
      beaconLit: false,
      won: false,
      dialogue: null,
      dialogueUntil: 0,
      pendingAction: null,
      hoveredHotspot: null,
      focusedHotspot: 0,
      selectedSlot: 0,
      muted: false,
      playAgainHovered: false,
    };
  }

  function showDialogue(world, text, seconds) {
    world.dialogue = text;
    world.dialogueUntil = world.time + (seconds || 6);
  }

  function hotspotById(world, id) {
    return world.config.hotspots.find((h) => h.id === id) || null;
  }

  function walkTo(world, x, y) {
    world.mira.targetX = x;
    world.mira.targetY = y;
    world.mira.walking = true;
    world.mira.pose = 'stand';
  }

  function arriveAt(world) {
    world.mira.walking = false;
    world.mira.targetX = null;
    world.mira.targetY = null;
    const action = world.pendingAction;
    world.pendingAction = null;
    if (action) performAction(world, action);
  }

  // What happens when Mira reaches a hotspot and acts on it.
  function performAction(world, hotspotId) {
    const d = world.config.dialogue;
    if (hotspotId === 'lantern') {
      if (world.hasLantern) {
        showDialogue(world, 'My lantern is already in my hand.', 4);
      } else {
        world.hasLantern = true;
        showDialogue(world, d.lanternTake, 5);
      }
      return 'lantern';
    }
    if (hotspotId === 'chart') {
      world.chartRead = true;
      showDialogue(world, d.tideLine, 7);
      return 'chart';
    }
    if (hotspotId === 'chest') {
      if (world.chestOpen) {
        showDialogue(world, 'Empty now — the wick is in the lantern.', 4);
      } else if (!world.hasKey) {
        showDialogue(world, d.chestLocked, 5);
      } else {
        world.chestOpen = true;
        world.wickInstalled = true;
        showDialogue(world, d.chestOpen, 6);
      }
      return 'chest';
    }
    if (hotspotId === 'corner') {
      if (world.hasKey) {
        showDialogue(world, 'Nothing left here but dust.', 4);
      } else if (!world.hasLantern) {
        showDialogue(world, d.cornerDark, 5);
      } else {
        world.cornerRevealed = true;
        world.hasKey = true;
        showDialogue(world, d.keyTake, 5);
      }
      return 'corner';
    }
    if (hotspotId === 'beacon') {
      if (world.beaconLit) {
        showDialogue(world, d.beaconLit, 5);
      } else if (!world.wickInstalled) {
        showDialogue(world, world.chartRead ? d.beaconNoWick : 'The lamp is cold and dark. It needs a wick.', 6);
      } else {
        world.beaconLit = true;
        world.won = true;
        showDialogue(world, d.beaconLit, 8);
      }
      return 'beacon';
    }
    return null;
  }

  // A click on a hotspot: walk there first, act on arrival.
  function activateHotspot(world, hotspotId) {
    const spot = hotspotById(world, hotspotId);
    if (!spot) return null;
    world.pendingAction = hotspotId;
    walkTo(world, spot.standX, spot.standY);
    return hotspotId;
  }

  function clickFloor(world, x, y) {
    world.pendingAction = null;
    const floorY = Math.max(world.config.floorTop + 40, Math.min(y, world.config.inventoryTop - 30));
    walkTo(world, Math.max(60, Math.min(x, 1220)), floorY);
  }

  function findHotspotAt(world, x, y) {
    let best = null;
    let bestDist = Infinity;
    for (const spot of world.config.hotspots) {
      const dx = x - spot.x;
      const dy = y - spot.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= spot.r + 14 && dist < bestDist) {
        best = spot;
        bestDist = dist;
      }
    }
    return best;
  }

  function update(world, dt) {
    if (!world.frozen) world.time += dt;
    if (world.dialogue && world.time > world.dialogueUntil) world.dialogue = null;
    const mira = world.mira;
    if (mira.walking && mira.targetX !== null) {
      const dx = mira.targetX - mira.x;
      const dy = mira.targetY - mira.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const step = world.config.walkSpeed * dt;
      if (dist <= step) {
        mira.x = mira.targetX;
        mira.y = mira.targetY;
        arriveAt(world);
      } else {
        mira.x += (dx / dist) * step;
        mira.y += (dy / dist) * step;
        mira.facing = dx >= 0 ? 1 : -1;
        mira.walkPhase += dt * 9;
      }
    }
  }

  function restart(world) {
    const fresh = createWorld(world.config);
    fresh.muted = world.muted;
    Object.keys(fresh).forEach((k) => {
      world[k] = fresh[k];
    });
    world.mira = fresh.mira;
    showDialogue(world, world.config.dialogue.walkHint, 5);
  }

  function inventoryItems(world) {
    return [
      world.hasLantern ? 'lantern' : null,
      world.hasKey ? 'key' : null,
    ];
  }

  return {
    createWorld,
    showDialogue,
    hotspotById,
    walkTo,
    arriveAt,
    performAction,
    activateHotspot,
    clickFloor,
    findHotspotAt,
    update,
    restart,
    inventoryItems,
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KeeperWorld };
}
