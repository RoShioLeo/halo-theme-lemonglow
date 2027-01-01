# 工具页

在 Halo 新建单页面“工具”，别名填 `tools`，模板选“工具页”，发布后把主菜单“工具”的链接从 `#` 改为 `/tools`。使用其他路径时，同步修改主题“基本设置”里的工具页路径。

点击“工具”进入目录。和其他有子项的菜单一样，桌面悬浮或键盘聚焦时显示子菜单，手机点右侧箭头展开。工具页路径仅用于选取目录内容。一级子项按菜单顺序排成网格，沿用各自的名称、链接和打开方式。新增、移除或排序都在主菜单操作，网格会跳过空链接和 `#` 占位项。

卡片图标区与名称左对齐。私厨、FRP、字镜和页影使用 24 × 24 视图框和 1.75 轮廓线宽，在 40px 图标区内居中显示为 36px。眠岛和点棒的底图自带留白，保留 40px 原尺寸。导航图标仍使用 16px。

菜单项的“工具页简介”和图标地址均可留空。深色图标缺省时沿用浅色图标，图片不可用时回退到菜单图标。本站配置示例如下。

| 工具 | 简介 | 图标地址 | 深色图标地址 |
| --- | --- | --- | --- |
| 私厨 | 查菜谱，一起点菜 | `/plugins/lemonslice-kitchen/assets/dishes-frontend/chef-hat.svg` | |
| FRP | 管理内网穿透连接 | | |
| 字镜 | 繁体、异体字转简体 | `/tools/glyphlens/img/glyphlens.svg` | `/tools/glyphlens/img/glyphlens-dark.svg` |
| 眠岛 | 宝可梦组队与配餐 | `/tools/sleepisle/img/sleepisle.svg` | `/tools/sleepisle/img/sleepisle-dark.svg` |
| 点棒 | 日麻算分与记分 | `/tools/tenbou/tenbou.svg` | |
| 页影 | PDF 与图片处理 | `/tools/pagelens/logo.svg` | |

## 菜单图标

这组图标按 16 px 菜单尺寸调整过笔画和边距。主题使用透明度遮罩，图标颜色随菜单文字变化。请使用透明底 SVG，实色背景会遮住图案。

| 菜单 | 图标 |
| --- | --- |
| 私厨 | [厨师帽](dishes.svg) |
| FRP | [网络](frp.svg) |
| 字镜 | [字形](glyphlens.svg) |
| 眠岛 | [月亮与小岛](sleepisle.svg) |
| 点棒 | [双点棒](tenbou.svg) |
| 页影 | [文档与图片](pagelens.svg) |

菜单项图标保存在 Halo 的 `lemonslice.cloud/menu-icon` 注解中。这里保存图标源文件，更新主题不会覆盖站点配置。私厨和 FRP 使用 Lucide 的 chef-hat 和 network，线宽 1.75，许可和署名随 SVG 一起保留。
