# 柠光源码与文档

安装、配置和构建命令见[项目 README](../README.md)，版本变化见[CHANGELOG](../CHANGELOG.md)。

| 目录或文件 | 用途 |
| --- | --- |
| `src/` | Halo 页面模板、公共片段和前台代码 |
| `src/css/`、`src/assets/` | 页面样式和交互 |
| `public/` | 随主题发布的静态资源 |
| `ui-plugin/src/` | Halo Console 与个人中心的品牌适配 |
| `scripts/` | 颜色规则生成、品牌资源构建和检查工具 |
| `deployment/` | 可选的 Nginx 接入配置 |
| `tests/` | 导航、菜单图标及交互测试 |
| `theme.yaml`、`settings.yaml` | 主题元数据和设置表单 |
| `annotation-setting.yaml` | 菜单项图标的扩展设置 |
| [工具菜单图标](menu-icons/) | 适配 16 px 单色菜单的透明底 SVG，按需配置 |
| `dist/`、`templates/` | 构建产物，由 Git 忽略 |

[博客主题与界面规范](design-system.md)集中维护跨页面与插件的视觉约定，确认状态见正文开头。`ui-plugin/` 是主题自带的 Halo UI 扩展，随主题构建和发布。

本仓库保留独立 Git 历史与上游来源。站点专属的服务器配置、凭据、运行报告和部署台账由站点工作区管理。
