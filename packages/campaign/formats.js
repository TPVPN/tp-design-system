// Every size the campaign kit prints. Sizes in px; `dot` is one printed dot.
// title: size in widths, y = centre in heights, lines, align/x. tilt: how far the camera looks up (metres), so the
// title gets sky and the object stands below it. side: title on the left, object on the right (skins read env.side).
export const FORMATS = {
  story: { w: 1080, h: 1920, dot: 6, name: '手机竖版 9:16', title: { size: 0.35, y: 0.385, lines: 2 }, tilt: 5.4, safe: [0.08, 0.07], bird: [0.72, 0.655], bar: 'stack' },
  xhs: { w: 1242, h: 1660, dot: 6, name: '小红书 3:4', title: { size: 0.3, y: 0.345, lines: 2 }, tilt: 3.6, bird: [0.76, 0.635], bar: 'stack' },
  square: { w: 1080, h: 1080, dot: 5, name: '方图 1:1', title: { size: 0.235, y: 0.375, lines: 2 }, tilt: 3, bird: [0.78, 0.66], bar: 'row' },
  wide: { w: 1920, h: 1080, dot: 5, name: '横版 16:9', title: { size: 0.142, y: 0.43, lines: 2, align: 'left', x: 0.045 }, tilt: 1.4, side: true, near: 0, bird: [0.5, 0.6], bar: 'row' },
  print: { w: 2480, h: 3508, dot: 13, name: '印刷 A4 300dpi', title: { size: 0.3, y: 0.335, lines: 2 }, tilt: 4, bird: [0.76, 0.62], bar: 'stack', print: true },
  'wechat-cover': { w: 1800, h: 766, dot: 5, name: '公众号头图 2.35:1', title: { size: 0.135, y: 0.53, lines: 2, align: 'left', x: 0.05 }, tilt: 1.2, side: true, near: 0, bird: [0.52, 0.66], bar: 'none', logo: 'none' },
  'wechat-thumb': { w: 800, h: 800, dot: 5, name: '公众号次图 1:1', title: { size: 0.3, y: 0.5, lines: 2 }, near: 0, air: 0.5, bird: null, bar: 'none', logo: 'none' },
  'wechat-card': { w: 1080, h: 1440, dot: 6, name: '朋友圈转发图 3:4', title: { size: 0.3, y: 0.35, lines: 2 }, tilt: 3.6, bird: [0.76, 0.635], bar: 'stack' },
  'wechat-follow': { w: 1080, h: 480, dot: 4, name: '文末关注卡', title: { size: 0.15, y: 0.39, lines: 2, align: 'left', x: 0.05 }, side: true, near: 0, air: 0.5, bird: null, bar: 'qr', logo: 'none' },
  'wechat-divider': { w: 1080, h: 160, dot: 4, name: '文内分隔条', title: null, air: 0.25, bird: [0.5, 0.5], bar: 'none', logo: 'none' },
};
export const FILMS = {
  'film-tall': { w: 1080, h: 1920, dot: 6, like: 'story' },
  'film-wide': { w: 1920, h: 1080, dot: 5, like: 'wide' },
};
