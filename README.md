# 刘帅 · AIGC 创意作品集

基于 Google Stitch 的六份白底设计稿实现。站点包含首页、关于、视觉设计、视频创作和联系页，由同一详情模板生成设计与视频案例。首页由导航和原稿主视觉海报组成。

## 本地运行

需要 Node.js 20.19+ 或 22.12+ 及 pnpm。

```sh
pnpm install
pnpm dev
```

访问终端显示的地址，默认是 `http://127.0.0.1:4173/`。编辑配置后运行 `pnpm build` 并刷新页面。

## 修改内容

| 路径 | 内容 |
| --- | --- |
| `src/data/profile.json` | 姓名、职业定位、简介、头像、经历、技能、工具和求职意向 |
| `src/data/contact.json` | 邮箱、微信号、二维码、社交主页和简历 |
| `src/data/projects.json` | 作品标题、分类、封面、案例内容、图集、视频和时长 |
| `public/media/` | Stitch 主视觉、作品图片、视频封面和后续个人资源 |
| `src/templates/` | Stitch 导出的页面布局 |
| `src/site.css`、`src/site.js` | 响应式样式、筛选、播放器和复制 |
| `scripts/` | 公共布局、资料、列表与详情渲染 |

将个人资源放入 `public/media/`，在配置中引用 `/media/文件名`。社交链接填写完整 HTTPS 地址。邮箱填纯地址，简历使用同站点 PDF 路径。视频填写可播放的 MP4 或 WebM 文件路径，或允许浏览器访问的 HTTPS 媒体直链。

作品使用唯一的英文短横线分隔 `slug`，`type` 取 `design` 或 `video`，`category` 使用对应列表的中文分类名。可填写 `background`、`concept`、`approach`、`workflow`、`tools` 和 `gallery`。视频可填写 `video` 和 `duration`。Stitch 示例作品用 `placeholder: true` 标识。

## 构建和部署

```sh
pnpm build
pnpm preview
```

将 `dist/` 发布到静态主机的网站根目录，启用目录索引 `index.html`。每个路由都有独立 HTML 文件，例如 `/design/neo-silk/` 和 `/video/cyber-car/`。使用 HTTPS 部署以支持剪贴板复制。站点构建和运行均无需 Stitch 密钥。字体与图标字体由 Google Fonts 加载，作品图片和封面从本站提供。

### GitHub Pages

在 GitHub 仓库的 **Settings → Pages → Source** 中选择 **GitHub Actions**。推送到 `main` 或 `master` 后，部署工作流会构建网站。也可在 **Actions → Deploy GitHub Pages** 手动运行。部署成功后，GitHub 会在该次运行中显示公网地址。构建工作流会自动将导航和本地资源路径适配到仓库子路径。
