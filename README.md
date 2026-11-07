# 柠光 · LemonGlow

为 [洛骁的柠檬汽水池](https://blog.lemonslice.cloud) 定制的 Halo 主题，由 [RoShioLeo](https://github.com/RoShioLeo) 维护。基于 [halo-dev/halo-theme-anatole](https://github.com/halo-dev/halo-theme-anatole)，保留 Anatole 的简洁阅读布局，加入沉浸式首页与柠檬品牌外观。

[源码](https://github.com/RoShioLeo/halo-theme-lemonglow) · [下载主题](https://github.com/RoShioLeo/halo-theme-lemonglow/releases) · [反馈问题](https://github.com/RoShioLeo/halo-theme-lemonglow/issues)

## 功能

- 首页固定大图与底部渐变，滚动时文章列表覆盖头图；文章列表使用轻量分隔与可选封面。
- 首页标题停顿 1 秒后居中打字，完成后再停顿 1 秒浮现副标题，光标持续闪烁；支持系统减少动态效果偏好。
- 浅色、深色、跟随系统三种外观，点击按钮依次轮换并保存选择；移动端提供整行可点击的导航。
- 文章标题、Markdown 正文与评论区统一阅读宽度，桌面侧栏显示站点信息、文章目录与浏览入口。
- 登录状态对应的评论入口与用户信息样式，配合 Halo 评论组件使用；所有页面提供回到顶部按钮。
- 页脚展示社交链接、版权与备案信息，桌面内页将其放在侧栏底部；支持哔哩哔哩、小红书、微信、GitHub 等图标。
- 登录及找回密码页面的品牌外观，以及 Console、个人中心侧栏和顶部操作区的轻量 UI 适配。认证、权限和表单流程沿用 Halo。
- 前台侧栏、Console 和个人中心共用站点标识及文字样式，后台站点名称随 Halo 站点设置更新。

## 安装与配置

需要 Halo **2.25.0 或以上版本**；当前适配验证使用 Halo 2.27.2。

1. 从 [Releases](https://github.com/RoShioLeo/halo-theme-lemonglow/releases) 下载 `theme-anatole-lemonslice-<版本>.zip`。
2. 在 Halo 后台的主题管理中上传并启用；更新已安装版本时使用主题升级入口。
3. 在主题设置中配置以下内容：

| 设置分组 | 内容 |
| --- | --- |
| 首页与头图 | 头图开关、图片、标题与副标题、高度、遮罩、裁切位置、文章封面和列表标题 |
| 基本设置 | 侧栏背景图、头像形状 |
| 社交资料 | 社交图标、名称与链接；链接填写完整 `https://…`，邮箱使用 `mailto:…` |

站点标题、Logo、Favicon、版权和备案信息在 Halo 的站点设置中维护，导航使用 Halo 的主菜单。头图和文章封面使用 Halo 附件地址，可配合已配置的 OSS 存储策略使用。

评论、搜索等功能需要安装相应插件：

- [评论组件](https://github.com/halo-sigs/plugin-comment-widget)
- [搜索组件](https://github.com/halo-sigs/plugin-search-widget)
- [瞬间](https://github.com/halo-sigs/plugin-moments)
- [相册](https://github.com/halo-sigs/plugin-photos)

主题内的品牌 UI 通过 Halo 主题扩展加载。更换品牌时需同步审查 `public/assets/images/`、认证页和 `ui-plugin/src/`；升级 Halo 核心后应复核后台相关 DOM 与选择器。

## 本地开发与构建

使用 Node.js **22.12 或以上版本**及 pnpm：

```bash
git clone https://github.com/RoShioLeo/halo-theme-lemonglow.git theme-anatole-lemonslice
cd theme-anatole-lemonslice
pnpm install --frozen-lockfile
pnpm build
```

安装包输出到 `dist/theme-anatole-lemonslice-<版本>.zip`。构建同时生成 Markdown 配色和带内容哈希的品牌 UI 资源。

```bash
# 监听源码变动并持续构建
pnpm dev
```

在 Halo 工作目录中开发时，将源码放在 `themes/theme-anatole-lemonslice/`，目录名与 `theme.yaml` 的 `metadata.name` 保持一致。开发环境准备见 [Halo 主题开发文档](https://docs.halo.run/developer-guide/theme/prepare)。

| 路径 | 用途 |
| --- | --- |
| `src/` | 页面模板、样式与交互 |
| `src/css/interface-typography.css` | 前后台共用的字体、文字颜色、菜单字号与站点标识 |
| `public/` | 随主题发布的静态资源与图标来源说明 |
| `settings.yaml` | 主题设置表单 |
| `theme.yaml` | 主题标识及元信息 |
| `ui-plugin/src/` | Console 与个人中心的品牌 UI 适配 |
| `scripts/` | 配色与品牌资源构建脚本 |

## 来源与许可

Anatole 原作者为 [Caicai](https://www.caicai.me)，原始项目为 [hi-caicai/farbox-theme-Anatole](https://github.com/hi-caicai/farbox-theme-Anatole)。本适配版基于 Halo 维护的 [halo-dev/halo-theme-anatole](https://github.com/halo-dev/halo-theme-anatole)，初始基线为 [`b1bb98b`](https://github.com/halo-dev/halo-theme-anatole/tree/b1bb98b06f7cd1223b587902864d889f2e42b03c)，保留原作者及上游贡献者的署名与声明。

本项目沿用上游 [`package.json` 声明的 GPL-3.0](https://github.com/halo-dev/halo-theme-anatole/blob/b1bb98b06f7cd1223b587902864d889f2e42b03c/package.json)，许可证全文见 [LICENSE](LICENSE)。重新分发修改版或构建产物时，请保留许可与来源信息，并按 GPL 提供对应版本的源码。

第三方图标按各自许可使用：Material Design Icons 为 Apache-2.0，Tabler Icons 为 MIT，小红书图标取自 Simple Icons，采用 CC0。小红书图标的固定版本、来源及许可文本见 [`public/assets/icons/`](public/assets/icons/)。这些名称与图形的商标权归各自权利人所有。
