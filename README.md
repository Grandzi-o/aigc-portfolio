# 刘帅个人作品集

使用 Node.js 20.19+ 或 22.12+ 和 pnpm。

```sh
pnpm install
pnpm dev
pnpm build
```

本地预览默认地址为 http://127.0.0.1:4173/。构建后的 `dist/` 可部署到支持目录索引的静态主机。GitHub Pages 工作流通过 `SITE_BASE_PATH` 适配仓库子路径。

## 内容维护

| 文件 | 用途 |
| --- | --- |
| `src/data/profile.json` | 个人资料、创作理念、技能、经历与教育背景。用 `introVideo` 设置片头，用 `introPoster` 设置静态封面 |
| `src/data/contact.json` | 邮箱、手机、微信二维码、抖音主页和简历 PDF 路径 |
| `src/data/projects.json` | 作品、案例详情和视觉资产 |
| `public/media/` | 放置视频、图片和简历 PDF，配置中的路径以 `/media/` 开头 |
| `src/templates/harborlux.html` | Harborlux 夜景首页结构 |
| `src/templates/home.html` | 共享构建所用的旧版模板 |

作品以独立记录管理。例如下面是字段格式，需填写真实内容。

```json
{
  "slug": "project-id",
  "type": "video",
  "title": "作品名称",
  "category": "商业广告",
  "cover": "/media/cover.jpg",
  "video": "/media/film.mp4",
  "duration": "01:30",
  "tools": ["工具名称"],
  "summary": "作品简介",
  "featured": true,
  "creative": true,
  "assets": [
    {
      "name": "资产名称",
      "category": "产品视觉",
      "src": "/media/product.jpg"
    }
  ]
}
```

使用唯一的英文短横线分隔 `slug`。视频作品分类可选商业广告、真人短剧、AI 漫剧、AI 影游和创意实验。资产分类可选人物资产、场景资产、道具资产和产品视觉。非视频的创意案例可用 `type: "design"`。详情可增加 `background`、`concept`、`visualDirection`、`storyboard`、`workflow` 和 `outcome`。带 `placeholder: true` 的旧 Stitch 示例保留在数据文件中，构建时排除。

添加片头时建议同时配置静态封面。静态封面留空时会显示 Harborlux 原稿的三层夜景图。默认片头使用从同一份 Stitch 画板取回的原始视频。视频可使用支持浏览器播放的 MP4 或 WebM，联系信息和 PDF 下载会在填写相应配置后启用。
