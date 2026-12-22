# 网点山水 / Press Visual

> 站点路由：`/brand/color` · `/brand/typography` · `/brand/skins` · `/brand/posters` · `/brand/wechat` · `/brand/layout` · `/brand/motion` · 版本 2.0.0，2026-12-22

适用：官网、海报、社媒、公众号、短片、印刷。**不适用**：App 与后台界面，它们继续使用 [01](01-brand-principles.md)–[11](11-accessibility.md) 和 `@tpvpn/tokens`。

## 1. 画面 / Picture

一条江、几座山、一轮月，江上立一件超现实的大东西，印成方形网点。

| 项目 | 规则 |
|---|---|
| 网点 | Bayer 8×8 有序抖动，正方形，全图同一格子，只做整数倍最近邻缩放 |
| 墨带 | 天、月、山、水、物各一条，每条 2–6 色，从亮到暗；网点只在同一条带里过渡 |
| 主角 | 一屏一个，缩略图里认得出 |
| 颗粒 | 稀疏，大小三层；同类小物件成组 |
| 不变 | 江山地形、燕子、Logo、字体、白色信息条 |
| 不画 | 真人、真实建筑的商标、第三方角色、官方标志、应用图标 |
| 不用 | 平滑渐变、模糊、发光、玻璃、投影 |

## 2. 色彩 / Colour

| 名称 | 值 | 用途 |
|---|---|---|
| 品牌蓝 | `#1677FF` | Logo、燕子、键盘焦点 |
| 链接蓝 | `#0B57DC` | 链接、按钮悬停 |
| 墨 | `#0B0820` | 标题、正文、按钮、3px 粗线 |
| 次墨 / 淡墨 | `#45415A` / `#5D5A70` | 说明 / 日期与页脚 |
| 纸 / 冰 | `#FFFFFF` / `#F1EEF9` | 页面与信息条 / 卡片 |

平涂色与画面色版的完整数值：`apps/site/src/data/press.ts`、`apps/site/src/lib/worlds.ts`，机器可读版本是 `apps/site/public/reference/ai-design-standard.json`。

- 平涂上只放墨色字。相邻两块颜色跳开。
- 正文对比度至少 4.5:1，24px 以上的标题至少 3:1，以标题背后面积最大的墨色计算。
- 一套皮肤 5 种左右主色，首屏天空颜色不重复。

## 3. 字体 / Type

| 用途 | 字体 | 许可 |
|---|---|---|
| 标题 | WDXL Lubrifont SC 400 | SIL OFL 1.1 |
| 中文正文 | MiSans 400 / 600 | 小米 MiSans 许可协议 |
| 拉丁字母与数字 | Allo | SIL OFL 1.1 |
| 印地语 | Noto Sans Devanagari | SIL OFL 1.1 |

中文标题一行不超过 8 个字，最多两行，在逗号处断或手动断。节日标语两行，每行 3 个字，不加标点。标题不加粗、不描边、不加阴影。

## 4. 版面 / Layout

- 标题在主角上方，横版在左侧。
- 说明、二维码和按钮放在白色圆角信息条里，圆角 16。
- 分隔用 3px 墨线，卡片圆角 16–24，不用阴影。
- 标题上方不加小标签，图片旁不加备注。

## 5. 站点实现 / Site

| 部分 | 文件 |
|---|---|
| 样式 | `apps/site/src/site.css`：`.site` 是新样式，`.app-scope` 内恢复 App 原 Token |
| 画面与底色 | `apps/site/src/lib/worlds.ts`、`apps/site/public/media/press/` |
| 字体 | `apps/site/scripts/fonts.mjs`，标题字体裁剪后提交，MiSans 在构建时由 npm 包 `misans` 生成，不提交 |
| 节日图 | `apps/site/scripts/build-media.mjs` 读取 `packages/campaign/dist/<id>/`，缺图自动跳过 |
| 静态页面 | `apps/site/scripts/prerender.mjs` |
