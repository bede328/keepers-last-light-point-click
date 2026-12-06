// The Keeper's Last Light — deterministic screenshot states.
// One job: put the world into a frozen, exact state for each ?shot= scene.

const KeeperShots = (() => {
  const SHOT_NAMES = ['1-cover', '2-corner', '3-chest', '4-finale'];

  function freezeAt(world, time) {
    world.frozen = true;
    world.time = time;
    world.mira.walking = false;
    world.mira.targetX = null;
    world.mira.targetY = null;
    world.mira.walkPhase = 0;
  }

  function applyShot(world, name) {
    const d = world.config.dialogue;
    if (name === '1-cover') {
      world.hasLantern = true;
      world.hasKey = true;
      world.chartRead = true;
      world.mira.x = 720;
      world.mira.y = 655;
      world.mira.facing = 1;
      world.mira.pose = 'stand';
      KeeperWorld.showDialogue(world, d.tideLine, 600);
      freezeAt(world, 2.0);
      return true;
    }
    if (name === '2-corner') {
      world.hasLantern = true;
      world.cornerRevealed = true;
      world.mira.x = 930;
      world.mira.y = 668;
      world.mira.facing = 1;
      world.mira.pose = 'reach';
      KeeperWorld.showDialogue(world, d.cornerReveal, 600);
      freezeAt(world, 1.4);
      return true;
    }
    if (name === '3-chest') {
      world.hasLantern = true;
      world.hasKey = true;
      world.chestOpen = true;
      world.wickInstalled = true;
      world.mira.x = 715;
      world.mira.y = 648;
      world.mira.facing = -1;
      world.mira.pose = 'kneel';
      KeeperWorld.showDialogue(world, d.chestOpen, 600);
      freezeAt(world, 3.1);
      return true;
    }
    if (name === '4-finale') {
      world.hasLantern = true;
      world.hasKey = true;
      world.wickInstalled = true;
      world.chestOpen = true;
      world.beaconLit = true;
      world.won = true;
      world.mira.x = 1010;
      world.mira.y = 655;
      world.mira.facing = 1;
      world.mira.pose = 'stand';
      KeeperWorld.showDialogue(world, d.beaconLit, 600);
      freezeAt(world, 4.2);
      return true;
    }
    return false;
  }

  function shotFromQuery(query) {
    const params = new URLSearchParams(query);
    return params.get('shot');
  }

  return { SHOT_NAMES, applyShot, shotFromQuery, freezeAt };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KeeperShots };
}
