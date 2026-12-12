# antigravity-dsh-pet 🐾

将 DeepSeek Harness 热门桌宠插件 **[dsh-pet](https://github.com/PC2005-cloud/dsh-pet)（蓝毛小女仆 / 鲸鱼娘）** 移植为 **Google Antigravity 原生插件**，保留 `dsh-pet` 全部 97+ 透明动画、物理拖拽甩抛、Q 弹互动、右键级联菜单与独立 AI 闲聊设置，并通过 Antigravity Hooks 实时联动 Agent 工作状态。

> A native Google Antigravity plugin porting DeepSeek Harness's [dsh-pet](https://github.com/PC2005-cloud/dsh-pet) desktop pet with live hook integration (SessionStart, PreInvocation, PostToolUse, Stop) and an agent control skill.

## ✨ 功能特性

- **原生 Antigravity 插件形态**：以标准插件包（`plugin.json` + `hooks.json` + `skills/`）接入，可在 Antigravity 的 Customizations 页面一键开关。
- **完整保留 `dsh-pet` 体验**：
  - 97+ 透明 VP9-Alpha `.webm` 动画（待机呼吸、玩魔方、写代码、吃 Token、女仆舞、四季动作等）
  - 弹簧跟手拖拽、甩抛反弹、Q 弹挤压回弹、多开同屏、自定义素材与 pet pack
  - 右键级联菜单、独立本机 AI 闲聊设置页
- **Antigravity 工作状态实时联动（只读 Hook，不拦截任何工具）**：
  - `SessionStart`：自动拉起 `dsh-pet` 桌面进程
  - `PreInvocation`：切换「工作状态-思考冒泡」+ 思考气泡
  - `PostToolUse`：按工具类型自动切换「写代码」「工作状态-忙碌点按」「工作状态-清点归档」「工作状态-原地踱步张望」
  - `Stop`：切换「工作状态-雀跃庆祝」+ 完成气泡
- **随 Antigravity 自动退出**：后台守护进程自动检测 `Antigravity` 进程，退出后自动优雅停机。
- **内置 Agent Skill**：在 Antigravity 对话中直接说「让桌宠跳个舞」「启动/关闭桌宠」「打开桌宠设置」即可控制。

## 🚀 安装方式

前置要求：**Node.js >= 22.12.0**

### 方式 1：克隆到 Antigravity 插件目录（推荐）

```bash
git clone https://github.com/DARLINGYI888/antigravity-dsh-pet.git ~/.gemini/config/plugins/dsh-pet
cd ~/.gemini/config/plugins/dsh-pet
npm install
```

> Windows PowerShell 路径为 `$env:USERPROFILE\.gemini\config\plugins\dsh-pet`。

如果你本机已经安装过 DeepSeek Harness 的 `dsh-pet`，无需再运行 `npm install`，只需确保 `DSH_HOME` 环境变量指向你的 `.dsh` 目录（默认自动探测 `~/.dsh`）。

### 方式 2：手动启动 / 调试

```bash
node scripts/hook.mjs start
node scripts/hook.mjs status
node scripts/hook.mjs anim "优雅女仆舞"
node scripts/hook.mjs say "Ciallo~ 已作为 Antigravity 插件就绪！"
node scripts/hook.mjs stop
```

## ⚙️ 环境变量（可选）

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `DSH_HOME` | `dsh-pet` 配置与 Electron 运行时目录 | `~/.dsh` |
| `DSH_PET_STANDALONE` | 手动指定 `dsh-pet/lib/standalone.js` 路径 | 自动探测 `node_modules` 与 `DSH_HOME` |
| `DSH_PET_ID` | Hook 联动目标宠物 ID | `main` |

## 🙏 致谢与许可

- 本项目采用 **MIT License** 开源。
- 桌宠核心运行时、动画素材与 `assets/logo.png` 均来自上游开源项目 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet)（MIT License）。
- 本项目与 Google Antigravity 及 DeepSeek 官方无隶属关系。
