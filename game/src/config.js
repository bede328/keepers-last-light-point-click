// The Keeper's Last Light — scene layout, hotspot definitions, dialogue text and palette.
// One job: every number and word the rest of the game reads, in one place.

const KEEPER_CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 800,
  floorTop: 560,
  inventoryTop: 736,
  walkSpeed: 190,
  miraStart: { x: 640, y: 655 },

  palette: {
    wallStone: '#6b4a35',
    wallStoneDark: '#54382a',
    wallStoneLight: '#7d5a42',
    mortar: '#4a3226',
    floorWood: '#5a3d28',
    floorWoodDark: '#46301f',
    floorWoodLight: '#6d4a30',
    nightSky: '#1d2b45',
    stormSea: '#274b63',
    stormSeaDark: '#1a3448',
    brass: '#d9a441',
    brassDark: '#a67c2e',
    brassLight: '#f2c96b',
    raincoat: '#f2c230',
    scarf: '#c0392b',
    skin: '#f0c8a0',
    hair: '#4a2f1d',
    parchment: '#efe3c2',
    ink: '#2e2118',
    glowWarm: '#ffd98a',
    shadow: '#14100c',
  },

  // The round window: the sea, the storm and the ship live inside it.
  window: { x: 640, y: 235, r: 138 },

  // The staircase climbs the right-hand wall to the beacon lamp.
  stairs: { baseX: 985, baseY: 700, topX: 1155, topY: 380, steps: 7 },

  hotspots: [
    {
      id: 'lantern',
      label: 'Brass lantern',
      verb: 'Take',
      x: 185,
      y: 428,
      r: 46,
      standX: 300,
      standY: 655,
    },
    {
      id: 'chart',
      label: 'Tide chart',
      verb: 'Read',
      x: 962,
      y: 178,
      r: 52,
      standX: 850,
      standY: 655,
    },
    {
      id: 'chest',
      label: 'Locked sea chest',
      verb: 'Unlock',
      x: 620,
      y: 600,
      r: 58,
      standX: 620,
      standY: 672,
    },
    {
      id: 'corner',
      label: 'Dark corner',
      verb: 'Search',
      x: 1045,
      y: 668,
      r: 50,
      standX: 950,
      standY: 668,
    },
    {
      id: 'beacon',
      label: 'Beacon lamp',
      verb: 'Light',
      x: 1148,
      y: 296,
      r: 54,
      standX: 1010,
      standY: 655,
    },
  ],

  dialogue: {
    lanternTake: 'My old lantern — still warm.',
    tideLine: 'The tide turns at nine — the ship will be on the rocks by then.',
    chestLocked: 'Locked tight. The key must be somewhere in this room.',
    cornerDark: 'Too dark to see in there. I need light.',
    cornerReveal: 'Something glints in the dark — a brass key!',
    keyTake: 'A brass key. This has to open the chest.',
    chestOpen: 'A spare wick — just what the lamp needs.',
    beaconNoWick: 'The chart said nine — I have to hurry. But the lamp has no wick.',
    beaconLit: 'The light is back — the ship is safe.',
    walkHint: 'Click a glowing spot — or the floor — to walk there.',
  },

  inventoryLabels: {
    emptyLantern: 'Lantern',
    emptyKey: 'Key',
  },
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KEEPER_CONFIG };
}
