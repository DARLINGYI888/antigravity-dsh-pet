# antigravity-dsh-pet 🐾

将 DeepSeek Harness 热门桌宠插件 **[dsh-pet](https://github.com/PC2005-cloud/dsh-pet)（蓝毛小女仆 / 鲸鱼娘）** 深度移植为 **Google Antigravity 原生插件**：通过自定义 Antigravity Host 直接挂载 `dsh-pet` 宿主核心，完整保留 97+ 透明动画、物理拖拽甩抛、右键菜单，并原生接入 **Antigravity 剩余额度（6 档钱袋动画）** 与 **`WorkStatusStore` 工作状态联动**。

> A native Google Antigravity plugin porting DeepSeek Harness's [dsh-pet](https://github.com/PC2005-cloud/dsh-pet) with a custom Antigravity host adapter: live Antigravity remaining quota (Gemini & Claude) wired directly into `dsh-pet`'s native right-click "查看余额" menu & 6-tier wallet animations, plus native `WorkStatusStore` hook integration.

## ✨ 功能特性

- **原生 Antigravity 剩余额度适配（替代原版余额）**：
  - 通过 `petApi7340.balance.register` 原生注册 `antigravity` 额度提供方，实时读取本机 Antigravity Language Server 的 `GetUserStatus` 接口。
  - **右键桌宠 →「查看余额」**、启动时以及按 `main-config.jsonc` 的 `eventsRefreshSec.balance` 周期（默认 30 分钟）自动弹出气泡，同时展示 **Gemini** 与 **Claude** 两组剩余百分比与重置倒计时（如 `余额 67 %｜Gemini 67%(2.5h) · Claude 100%(4.9h)`）。
  - 按**剩余最少的那一组**自动触发 `dsh-pet` 原生 **6 档钱袋动画**（`余额-钱袋满溢` → `余额-袋空如洗` → `余额-分文不剩`）。
- **原生 `WorkStatusStore` 工作状态联动（只读 Hook，不拦截工具）**：
  - `SessionStart`：自动拉起 Antigravity 宿主并捕获本地 LS 会话地址与令牌。
  - `PreInvocation`：发送原生 `turn/start` 事件（触发思考动画与 `workStatusTexts`）。
  - `PostToolUse`：发送原生 `tool/call` + `todo/write` 事件（附带简短工具动作提示，如「正在敲代码」「正在跑命令」「正在查资料」「等待你确认一下~」，享受 `dsh-pet` 内置防抖与多会话聚合）。
  - `Stop`：发送原生 `turn/end`（`completed`）事件，触发雀跃庆祝。
- **右键「桌宠设置」一体化控制中心**：
  - 完整集成原版 `dsh-pet` 设置页与本机 AI 配置：支持**多开桌宠实例管理**（名称/大小/角落/边距/开关/专属人设）、**物理拖拽手感**（重力/反弹/摩擦/力度/多宠碰撞）、**气泡字体与表情包开关**、**恢复默认配置**（保存自动重载桌宠），以及 **OpenAI 兼容 / Anthropic 本地 AI 闲聊与定时碎碎念**（带一键测试连接），顶部同步显示 Antigravity 实时剩余额度。
- **完整保留 `dsh-pet` 桌面体验**：97+ 透明动画、弹簧跟手拖拽、甩抛反弹、Q 弹互动、飞行积分、多开同屏、自定义素材与 pet pack、随 Antigravity 自动退出。
- **内置 Agent Skill**：在 Antigravity 对话中直接说「查一下桌宠剩余额度」「让桌宠跳个舞」「启动/关闭桌宠」即可控制。

## 🚀 安装方式

前置要求：**Node.js >= 22.12.0**

```bash
git clone https://github.com/DARLINGYI888/antigravity-dsh-pet.git ~/.gemini/config/plugins/dsh-pet
cd ~/.gemini/config/plugins/dsh-pet
npm install
```

> Windows PowerShell 路径为 `$env:USERPROFILE\.gemini\config\plugins\dsh-pet`。

如果你本机已经安装过 DeepSeek Harness 的 `dsh-pet`，无需再运行 `npm install`，只需确保 `DSH_HOME` 环境变量指向你的 `.dsh` 目录（默认自动探测 `~/.dsh`）。

## 🛠️ 手动调试命令

```bash
node scripts/hook.mjs start
node scripts/hook.mjs status
node scripts/hook.mjs balance
node scripts/hook.mjs anim "优雅女仆舞"
node scripts/hook.mjs say "Ciallo~ 已完成 Antigravity 原生适配！"
node scripts/hook.mjs stop
```

## ⚙️ 环境变量（可选）

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `DSH_HOME` | `dsh-pet` 配置与 Electron 运行时目录 | `~/.dsh` |
| `DSH_PET_INDEX` | 手动指定 `dsh-pet/lib/index.js` 路径 | 自动探测 `node_modules` 与 `DSH_HOME` |
| `DSH_PET_ID` | 点播动画/气泡的目标宠物 ID | `main` |

## 🙏 致谢与许可

- 本项目采用 **MIT License** 开源。
- 桌宠核心运行时、动画素材与 `assets/logo.png` 均来自上游开源项目 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet)（MIT License）。
- 本项目与 Google Antigravity 及 DeepSeek 官方无隶属关系。
