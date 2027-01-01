# 柠光 · LemonGlow

为 [洛骁的柠檬汽水池](https://www.lemonslice.cloud) 定制的 Halo 主题，由 [RoShioLeo](https://github.com/RoShioLeo) 维护。基于 [halo-dev/halo-theme-anatole](https://github.com/halo-dev/halo-theme-anatole)，保留 Anatole 的简洁阅读布局，加入沉浸式首页与柠檬品牌外观。

[源码](https://github.com/RoShioLeo/halo-theme-lemonglow) · [下载主题](https://github.com/RoShioLeo/halo-theme-lemonglow/releases) · [反馈问题](https://github.com/RoShioLeo/halo-theme-lemonglow/issues)

当前版本为 **0.1.11**（2026-11-28）。新增头图渐变起点设置，博客、私厨和字镜共用设计数据与统一控件规则。完整变化见 [更新记录](https://github.com/RoShioLeo/halo-theme-lemonglow/blob/v0.1.11/CHANGELOG.md)。

[界面颜色、按钮与品牌规范](https://github.com/RoShioLeo/halo-theme-lemonglow/blob/v0.1.11/docs/design-system.md)

## 功能

- 首页江畔列车动态头图与底部渐变，滚动时文章列表覆盖头图；文章列表使用轻量分隔与可选封面。
- 首页标题停顿 1 秒后居中打字，完成后再停顿 1 秒浮现副标题，光标持续闪烁；支持系统减少动态效果偏好。
- 浅色、深色、跟随系统三种外观，点击按钮依次轮换并保存选择。
- 导航支持 Halo 多级菜单。桌面端可悬停或用键盘展开子菜单，手机端可点击箭头展开，父菜单可直接访问对应链接。
- [工具页](docs/menu-icons/README.md)按菜单顺序展示工具网格。点击“工具”进入目录，也可以从导航子菜单直达各工具。
- 每个菜单项可选择图标，未配置时保持文字菜单原样；配置后在文字左侧以当前文字颜色显示，支持任意层级。
- 后台可拖拽列表使用统一把手：16px 图标、左侧 8px、悬停显示，沿用原有拖拽目标、权限和排序请求。
- 文章标题、Markdown 正文与评论区统一阅读宽度，桌面侧栏显示站点信息、文章目录与浏览入口。
- 登录状态对应的评论入口与用户信息样式，配合 Halo 评论组件使用；所有页面提供回到顶部按钮。
- 页脚展示社交链接、版权与备案信息，桌面内页将其放在侧栏底部；支持哔哩哔哩、小红书、微信、GitHub 等图标。
- 登录及找回密码页面的品牌外观，以及 Console、个人中心侧栏和顶部操作区的轻量 UI 适配。认证、权限和表单流程沿用 Halo。
- 前台侧栏、Console 和个人中心共用站点标识及文字样式，后台站点名称随 Halo 站点设置更新。
- 主按钮、次按钮、链接、焦点及搜索高亮共用语义颜色变量，保留错误、危险、成功等状态色；品牌英文使用柠檬金。
- 分类与标签列表提供真实导航、统一日期和稳定分页；点赞提供加载、成功及失败重试反馈。
- 文章和页面补齐 Open Graph、Twitter 与 canonical 信息；404、403、服务错误页面沿用本站品牌和外观模式。

## 安装与配置

需要 Halo **2.25.0 或以上版本**；当前适配验证使用 Halo 2.27.2。

1. 从 [Releases](https://github.com/RoShioLeo/halo-theme-lemonglow/releases) 下载 `theme-anatole-lemonslice-0.1.11.zip`。
2. 在 Halo 后台的主题管理中上传并启用；更新已安装版本时使用主题升级入口。
3. 在主题设置中配置以下内容：

| 设置分组 | 内容 |
| --- | --- |
| 首页与头图 | 头图开关、江畔列车、静态图片、标题与副标题、高度、遮罩、渐变开始位置、裁切位置、文章封面和列表标题 |
| 基本设置 | 工具页路径、侧栏背景图、头像形状 |
| 社交资料 | 社交图标、名称与链接；链接填写完整 `https://…`，邮箱使用 `mailto:…` |

站点标题、Logo 和 Favicon 在 Halo 的站点设置中维护，导航使用 Halo 的主菜单。当前站点的版权与备案文案分别在 `src/module/copyright.html`、`src/module/icp.html` 中维护。头图和文章封面使用 Halo 附件地址，可配合已配置的 OSS 存储策略使用。

菜单图标：在 Halo「菜单」中编辑任一菜单项，选择「菜单图标」并保存。此字段由主题附带的 `AnnotationSetting` 提供，存储在 `lemonslice.cloud/menu-icon` 元数据中；留空不显示图标，也不占位。图标以 SVG Data URL 保存，前台无需请求外部图标服务。

“江畔列车动态头图”默认开启。天色和列车跟随访客设备的本地日期与时间。列车使用与 FlipCalendar 副屏相同的六条轨道和逐日模拟时刻表，空档和停运时段不插入车次。离开首屏或切换标签页会暂停绘制，返回后读取当前时刻的车次。开启系统“减少动态效果”时显示静态画面。脚本不可用时显示随主题提供的江畔列车图片。关闭此选项即可使用原来的静态头图和裁切位置。

首页向 [Open-Meteo](https://open-meteo.com/) 查询杭州的天气代码，不请求访客定位。天气影响云层、雾、降水、积雪、灯光和烟花。可见时每 15 分钟刷新，失败后 5 分钟重试，超过 1 小时的旧数据停用。请求不携带凭据和来源网址。天气服务可见普通网络连接的来源 IP。

节日装饰跟随访客的本地日期。跨年夜和元旦点亮金色桥灯，凌晨 2:30 开始渐暗，3:00 熄灭。除夕至元宵挂红灯笼，中秋挂琥珀灯笼，国庆挂红旗，平安夜和圣诞节装饰松树。肃穆纪念日不显示庆祝效果。跨年和春节期间天黑后每 10 秒一组烟花，元旦和正月初一零点后的前 20 分钟每 6 秒一组，国庆夜每 29 秒一组。其他凌晨时段和开启“减少动态效果”时只保留静态装饰。

“渐变开始位置”按整张头图的高度计算，范围为 0–100%，默认 75%。数值越小，图片越早开始过渡到文章区底色；0% 从顶部开始，100% 不渐变。浅色与深色模式共用这一设置。

评论、搜索等功能需要安装相应插件：

- [评论组件](https://github.com/halo-sigs/plugin-comment-widget)
- [搜索组件](https://github.com/halo-sigs/plugin-search-widget)
- [瞬间](https://github.com/halo-sigs/plugin-moments)
- [相册](https://github.com/halo-sigs/plugin-photos)

主题内的品牌 UI 通过 Halo 主题扩展加载。更换品牌时需同步审查 `public/assets/images/`、认证页和 `ui-plugin/src/`；升级 Halo 核心后应复核后台相关 DOM 与选择器。

登录、找回密码、前台及后台标识共用品牌文字规范，Logo 跟随 Halo 的站点设置。邀请码插件独立输出的页面可通过 [`deployment/nginx-invitation-branding.conf`](https://github.com/RoShioLeo/halo-theme-lemonglow/blob/v0.1.11/deployment/nginx-invitation-branding.conf) 接入主题外观；按实际 Halo 地址调整代理配置，再放入对应站点的 HTTPS server。此适配只追加主题自有资源，保留插件的表单、邀请码校验、请求和响应状态；主题构建自动更新同路径资源，无需修改第三方插件。

私厨通过同一套品牌变量生成 `assets/kitchen-branding.css`：中英文站名共用品牌颜色和字重，“当日菜单 / 看看吃啥”标题使用 700 字重，对应英文使用 600 字重，保留原有字号和英文金色。品牌颜色、字体仍限定在标识作用域，页面标题只共享字重，私厨内容表层与功能沿用插件。当前站点通过 Halo「代码注入 → 全局 head」加载该文件；稳定路径资源使用上述代理配置的缓存重验证规则。

独立私厨页还通过同一入口加载 `assets/search-branding.js`，复用搜索弹窗适配。搜索插件的原生 `--halo-search-widget-primary-color` 绑定到主题品牌金色；适配脚本可重复引入，但每个窗口只安装一次。

## 本地开发与构建

使用 Node.js **22.12 或以上版本**及 pnpm：

```bash
git clone https://github.com/RoShioLeo/halo-theme-lemonglow.git theme-anatole-lemonslice
cd theme-anatole-lemonslice
pnpm install --frozen-lockfile
pnpm test
pnpm build
```

安装包输出到 `dist/theme-anatole-lemonslice-<版本>.zip`。构建同时生成 Markdown 配色和带内容哈希的品牌 UI 资源。安装包包含运行资源、README 和许可文件，更新记录、界面规范及部署示例在上述源码链接中查看。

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
