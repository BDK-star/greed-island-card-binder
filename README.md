# 贪婪之岛卡册 H5

面向手机竖屏的《HUNTER×HUNTER》贪婪之岛三语互动卡册，收录 100 张指定卡片、40 张咒语卡片和 44 张一般卡片。

## 已实现

- 仿贪婪之岛卡册封面，点击进入第一页。
- 每页 10 个卡槽。第 1–10 页为指定卡片，第 11–14 页为咒语卡片（1001–1040），第 15–19 页为一般卡片。点击页眉可直接切换分区。
- 点击卡槽查看高清卡牌，卡牌详情内继续左右滑动切换。
- 卡册左右滑动或按钮翻页。
- 按原卡编号（如 `007`、`266`、`25008`）跳转并高亮对应卡槽。一般卡片编号不连续。
- 按编号、卡名和效果搜索；搜索覆盖中文、日文和英文数据。
- 中文、日文、英文卡面与文字切换。
- 手机竖屏、安全区、短屏幕和减少动画偏好适配。
- 缩略图与高清图分离，当前页按需加载。
- GitHub Pages 静态构建与自动部署工作流。

## 本地运行

要求 Node.js 22.13 或更高版本。

```bash
npm ci
npm run dev
```

打开 `http://localhost:3000/`。

## 验证

```bash
npm run build
npm test
```

静态站点输出到 `out/`。测试覆盖两类卡片、卡图、编号跳转和跨语言搜索。

## GitHub Pages

1. 将本目录作为一个 GitHub 仓库推送到 `main` 分支。
2. 在仓库 `Settings → Pages → Build and deployment` 中选择 `GitHub Actions`。
3. 推送后，`.github/workflows/deploy-pages.yml` 会构建并发布站点。

工作流默认按项目站点部署，即地址形如：

```text
https://<username>.github.io/<repository>/
```

如果仓库本身命名为 `<username>.github.io`，请把工作流中的 `PAGES_BASE_PATH` 改为空字符串。

## 数据与图片

- 指定卡片使用 300 张移动端高清 WebP 和 300 张缩略图。
- 咒语卡与一般卡取自[英文爱好者卡包](https://www.reddit.com/r/HunterXHunter/comments/g3sjrj/greed_island_cards_hd_full_set_us_fr/)。咒语卡数据见 `app/spell-cards.json`，中日文为项目译文，参照日文资料 [1001–1020](https://hunter.noihjp.com/Greed-Island_Card/1001-1020.php) 和 [1021–1040](https://hunter.noihjp.com/Greed-Island_Card/1021-1040.php)。等级、限量和标签依卡面整理。用下述环境执行 `node scripts/prepare-general.mjs --spells` 可重新转换 40 张咒语卡。
- 参考[卡片分类](https://greed-island.questmora.com/cards/)及[日文资料](https://hunter.noihjp.com/Greed-Island_Card/Others.php?mode=SP)，110 号归入一般卡。守门人按卡面标为 10388，兼容文件名 10338。
- 一般卡片的中日文为本项目整理的译文，网页在英文卡面上排版显示。数据保存在 `app/general-cards.json`，独立于指定卡 OCR 脚本。已有 WebP 可直接构建。若要重新转换，准备上级目录的 `Greed_Island_Cards/_sources/Greed-Island-Cards-US-REV1.0.zip` 和可读 ZIP 的 tar，执行 `node scripts/prepare-general.mjs`。
- 原始日文、中文、英文图片保留在上级工作区的 `Greed_Island_Cards/` 中。
- 中文可搜索文本由卡面 OCR 建立，并对异常卡名做了校正；它不是官方翻译文本数据库。
- 本项目是非官方爱好者图鉴，不与版权方或官方发行方关联。

社交分享预览图由内置 imagegen 生成，最终提示词以深靛色卡册、绿色靶心、金色剑形装饰和三语图鉴定位为核心。
