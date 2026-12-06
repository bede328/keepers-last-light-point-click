// The Keeper's Last Light — mouse and keyboard input.
// One job: turn pointer and key events into world actions and view state.

const KeeperInput = (() => {
  function canvasPoint(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function playAgainRect(world) {
    const bw = 180;
    const bh = 40;
    return {
      x: (world.config.canvasWidth - bw) / 2,
      y: 250 + 190 + 18,
      w: bw,
      h: bh,
    };
  }

  function inside(rect, x, y) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  function attachInput(canvas, world, view, sounds) {
    function updateHover(point) {
      view.mouseX = point.x;
      view.mouseY = point.y;
      const spot = KeeperWorld.findHotspotAt(world, point.x, point.y);
      view.hovered = spot;
      world.hoveredHotspot = spot;
      if (world.won) {
        world.playAgainHovered = inside(playAgainRect(world), point.x, point.y);
      }
      canvas.style.cursor = world.won && world.playAgainHovered
        ? 'pointer'
        : spot
          ? 'pointer'
          : 'default';
    }

    canvas.addEventListener('mousemove', (event) => {
      updateHover(canvasPoint(canvas, event.clientX, event.clientY));
    });

    canvas.addEventListener('click', (event) => {
      sounds.unlockOnGesture();
      const point = canvasPoint(canvas, event.clientX, event.clientY);
      if (world.won && inside(playAgainRect(world), point.x, point.y)) {
        KeeperWorld.restart(world);
        view.focusedIndex = 0;
        view.selectedSlot = 0;
        return;
      }
      const spot = KeeperWorld.findHotspotAt(world, point.x, point.y);
      if (spot) {
        const acted = KeeperWorld.activateHotspot(world, spot.id);
        if (acted === 'lantern' || acted === 'corner') sounds.pickupChime();
        else if (acted === 'chest') sounds.chestCreak();
        else sounds.blip();
        if (acted === 'beacon' && world.wickInstalled) sounds.beaconHumStart();
        view.focusedIndex = world.config.hotspots.findIndex((h) => h.id === spot.id);
      } else {
        KeeperWorld.clickFloor(world, point.x, point.y);
        sounds.blip();
      }
    });

    window.addEventListener('keydown', (event) => {
      const spots = world.config.hotspots;
      if (event.key === 'Tab') {
        event.preventDefault();
        const dir = event.shiftKey ? -1 : 1;
        view.focusedIndex = (view.focusedIndex + dir + spots.length) % spots.length;
        const spot = spots[view.focusedIndex];
        view.hovered = spot;
        view.mouseX = spot.x;
        view.mouseY = spot.y;
        sounds.blip();
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        const spot = spots[view.focusedIndex];
        if (spot) {
          KeeperWorld.activateHotspot(world, spot.id);
          sounds.blip();
        }
      } else if (event.key === '1' || event.key === '2') {
        view.selectedSlot = Number(event.key) - 1;
        sounds.blip();
      } else if (event.key === 'Escape') {
        world.dialogue = null;
      } else if (event.key === 'r' || event.key === 'R') {
        KeeperWorld.restart(world);
        view.focusedIndex = 0;
        view.selectedSlot = 0;
      } else if (event.key === 'm' || event.key === 'M') {
        world.muted = sounds.setMuted(!sounds.isMuted());
      }
    });
  }

  return { attachInput, canvasPoint, playAgainRect };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KeeperInput };
}
