// Synced from tp-web/components/press/plates.js by packages/press/sync.mjs. Do not edit here.
// One plate per world: five ramps (sky, moon, land, water, object), each up to six inks, plus the title ink.
export const RAMPS = ['sky', 'moon', 'land', 'sea', 'obj'];
export const PLATES = {
  dawn: {
    sky: ['#CFE6FF', '#FFFFFF', '#FFE1EA', '#FFA9C0', '#FF7D9C'],
    moon: ['#FFE27A', '#FFC21A'],
    land: ['#FFE9EE', '#BDEFD9', '#1DB48C', '#1677FF', '#0A2AA0'],
    sea: ['#FFF4F7', '#FFB9CC', '#5BA8FF', '#1677FF', '#1677FF'],
    obj: ['#FFFFFF', '#FF4326'],
    type: '#FF4326',
  },
  globe: {
    sky: ['#1068E6', '#1068E6', '#3F90FF'],
    moon: ['#FFFFFF', '#FFFFFF'],
    land: ['#0A2AA0', '#0FA587', '#7FE3A8', '#FFE98A', '#FFFFFF'],
    sea: ['#0B3FC4', '#1677FF', '#3F90FF'],
    obj: ['#FFD23A', '#FFD23A'],
    type: '#FFFFFF',
  },
  route: {
    sky: ['#FF5A1F', '#FF7A2E', '#FFA63D', '#FFD75E'],
    moon: ['#FFFFFF', '#FFFFFF'],
    land: ['#FF5A1F', '#FFD75E'],
    sea: ['#FF5A1F', '#FFD75E'],
    obj: ['#FFFFFF', '#FFFFFF'],
    type: '#FFFFFF',
  },
  ink: {
    sky: ['#0B0820', '#3A1FB8', '#7C4DFF', '#C9B2FF'],
    moon: ['#FFFFFF', '#FFFFFF'],
    land: ['#0B0820', '#7C4DFF'],
    sea: ['#0B0820', '#7C4DFF'],
    obj: ['#FFFFFF', '#FFFFFF'],
    type: '#FFFFFF',
  },
  china: {
    sky: ['#E5271E', '#FF4A2B', '#FF8240', '#FFC24A', '#FFE08A'],
    moon: ['#FFF6D6', '#FFE9A0'],
    land: ['#FFC24A', '#FF7A3A', '#D9201F', '#8E0F2E', '#4A0A2A'],
    sea: ['#FFD978', '#FF9A45', '#E5271E', '#9E1230', '#6A0D2C'],
    obj: ['#FFE9B0', '#C2182A', '#5A0A2A'],
    type: '#FFFFFF',
  },
  ai: {
    sky: ['#4A1FD6', '#7343FF', '#A987FF', '#E3C8FF', '#FFE3F3'],
    moon: ['#FFFFFF', '#FFD9F2'],
    land: ['#E3C8FF', '#A06CFF', '#5B2BE0', '#2C1192', '#160A54'],
    sea: ['#F3DCFF', '#B48CFF', '#5B2BE0', '#2C1192', '#210D74'],
    obj: ['#FFFFFF', '#FF7BC4', '#5B1FC0'],
    type: '#FFFFFF',
  },
  game: {
    sky: ['#007A63', '#00A87E', '#4FDBA0', '#C6F89A', '#F6FFB8'],
    moon: ['#FFFFFF', '#FFF27A'],
    land: ['#C6F89A', '#3CCB92', '#008A6C', '#00554F', '#05302F'],
    sea: ['#DEFFB0', '#5FE0A6', '#008A6C', '#00554F', '#05403E'],
    obj: ['#FFF27A', '#FF5A3C', '#7A1238'],
    type: '#FFFFFF',
  },
  biz: {
    sky: ['#0B55D9', '#1677FF', '#63B0FF', '#C5E6FF', '#FFF3C4'],
    moon: ['#FFE27A', '#FFC21A'],
    land: ['#DDF1FF', '#7CC2FF', '#1A6FF0', '#0A37A8', '#071E66'],
    sea: ['#FFF3C4', '#8FD0FF', '#1677FF', '#0A37A8', '#082B86'],
    obj: ['#FFE27A', '#FF9A1F', '#A33A08'],
    type: '#FFFFFF',
  },
  night: {
    sky: ['#0A0F45', '#1626A0', '#2F55F5', '#7FB2FF', '#FFC9DA'],
    moon: ['#FFF7CF', '#FFD84D'],
    land: ['#5D8CFF', '#2A49E0', '#1424A0', '#0B1360', '#070A33'],
    sea: ['#FFE9A8', '#6E9BFF', '#2236D0', '#101A7C', '#0A0F45'],
    obj: ['#FFE27A', '#FF7D9C', '#3A1488'],
    type: '#FF5C7A',
  },
  // Smart routing: marigold sky, plum mountains, one lit way through.
  ember: {
    sky: ['#ff5a1f', '#ff7a2e', '#ffa63d', '#ffd75e', '#fff0b0'],
    moon: ['#fff6d6', '#ffe9a0'],
    land: ['#ffe08a', '#ff9a45', '#e0431f', '#8a1240', '#3a0838'],
    sea: ['#fff0b0', '#ffb04a', '#ff6a28', '#b0204a', '#6a0f44'],
    obj: ['#ffffff', '#fff3b8', '#1677ff', '#0a2aa0'],
    type: '#ffffff',
  },
  // Encryption: the ink room.
  violet: {
    sky: ['#0b0820', '#1b0f5c', '#3a1fb8', '#7c4dff', '#c9b2ff'],
    moon: ['#ffffff', '#ffd9f2'],
    land: ['#7c4dff', '#4522c8', '#24107a', '#130a48', '#0b0820'],
    sea: ['#c9b2ff', '#7c4dff', '#3a1fb8', '#1b0f5c', '#0b0820'],
    obj: ['#ffffff', '#ff7bc4', '#7c4dff', '#2c1192'],
    type: '#ffffff',
  },
  // No logs: rose morning, a wordless stele.
  rose: {
    sky: ['#ffffff', '#ffe6ee', '#ffc6d5', '#ff9db8', '#ff7d9c'],
    moon: ['#ffffff', '#ffe9a0'],
    land: ['#fff0f4', '#ffb3c7', '#e8557f', '#a01350', '#4a0530'],
    sea: ['#fff6f8', '#ffc6d5', '#ff8fae', '#d8456f', '#a01350'],
    obj: ['#ffffff', '#ffb9cb', '#c4285f', '#36051e'],
    type: '#b80f4a',
  },
  // Several devices: noon gold over a blue lake.
  noon: {
    sky: ['#ffc21a', '#ffd23a', '#ffe27a', '#fff2be', '#ffffff'],
    moon: ['#ffffff', '#fff2be'],
    land: ['#fff2be', '#8fe0c0', '#12a57a', '#0b57c8', '#0a2a8c'],
    sea: ['#ffffff', '#bfe0ff', '#5ba8ff', '#1677ff', '#0b4fd0'],
    obj: ['#ffffff', '#ff8fb8', '#ff4326', '#4a0a3a'],
    type: '#0b0820',
  },
  // Fair use: the month told in moons.
  tide: {
    sky: ['#06363a', '#0a5a5c', '#0f8a84', '#5fd0b8', '#d8f7d8'],
    moon: ['#fffbe0', '#ffd84d', '#0f8a84', '#0a4a4e'],
    land: ['#a8ecd0', '#38b49c', '#0c7a78', '#074a50', '#042a30'],
    sea: ['#fff3b8', '#8fe6cc', '#1a9c90', '#07666a', '#064046'],
    obj: ['#fffbe0', '#ffd84d', '#0a4a4e'],
    type: '#fff3b8',
  },
  // Help: a harbour at dusk.
  harbor: {
    sky: ['#2a49e0', '#5d7cff', '#a9b8ff', '#ffd3df', '#ffb39a'],
    moon: ['#fff6d6', '#ffe08a'],
    land: ['#ffd3df', '#a9a4ff', '#4a55e0', '#1a2390', '#0b1050'],
    sea: ['#ffe08a', '#ffb8c4', '#8a93ff', '#2f49d8', '#14208c'],
    obj: ['#ffffff', '#ff5a3c', '#8c0f3a'],
    type: '#ffffff',
  },
  // Transparency: clear mint air.
  mint: {
    sky: ['#ffffff', '#e2fbef', '#b8f2d6', '#7fe0bc', '#3ac49a'],
    moon: ['#fff6c8', '#ffe27a'],
    land: ['#ecfdf4', '#a8ecd0', '#38b49c', '#0c6e80', '#083a5c'],
    sea: ['#ffffff', '#c6f6e2', '#6fd8c0', '#1c96a0', '#0c5a78'],
    obj: ['#ffffff', '#5ba8ff', '#1677ff', '#0a2aa0'],
    type: '#0a4a5c',
  },
};
