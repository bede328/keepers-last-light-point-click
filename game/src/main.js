// The Keeper's Last Light — game loop and wiring.
// One job: boot the world, run the frame loop, hand input and rendering to their modules.

const KeeperMain = (() => {
  function boot() {
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const world = KeeperWorld.createWorld(KEEPER_CONFIG);
    const view = {
      mouseX: -100,
      mouseY: -100,
      hovered: null,
      focusedIndex: 0,
      selectedSlot: 0,
    };

    const shotName = KeeperShots.shotFromQuery(window.location.search);
    if (shotName) {
      const applied = KeeperShots.applyShot(world, shotName);
      if (!applied) {
        KeeperWorld.showDialogue(world, KEEPER_CONFIG.dialogue.walkHint, 5);
      }
    } else {
      KeeperWorld.showDialogue(world, KEEPER_CONFIG.dialogue.walkHint, 6);
    }

    KeeperInput.attachInput(canvas, world, view, KeeperAudio);

    let last = performance.now();
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const wasWon = world.won;
      KeeperWorld.update(world, dt);
      if (world.won && !wasWon) KeeperAudio.beaconHumStart();
      KeeperRender.renderGame(ctx, world, view);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { world, view };
  }

  return { boot };
})();

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => KeeperMain.boot());
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KeeperMain };
}
