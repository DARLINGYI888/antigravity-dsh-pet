<div align="center">

<img src="docs/images/hero-banner.png" alt="antigravity-dsh-pet Banner" width="100%" />

<br />

# 🐾 antigravity-dsh-pet · 蓝毛小女仆

**将 DeepSeek Harness 热门桌宠 [dsh-pet](https://github.com/PC2005-cloud/dsh-pet) 深度移植为 Google Antigravity 原生插件**

*A native Google Antigravity plugin porting DeepSeek Harness's `dsh-pet` (Blue-Haired Maid) with live Antigravity remaining quota (6-tier wallet animations), read-only `WorkStatusStore` hooks, 106 transparent animations, and an all-in-one Settings Center.*

<p>
  <a href="https://github.com/DARLINGYI888/antigravity-dsh-pet/blob/main/LICENSE"><img src="https://img.shields.io/badge/Code-MIT-156594?style=flat-square" alt="Code License: MIT" /></a>
  <a href="https://github.com/DARLINGYI888/antigravity-dsh-pet/blob/main/LICENSE"><img src="https://img.shields.io/badge/Assets-Non--Commercial-f97316?style=flat-square" alt="Assets: Non-Commercial" /></a>
  <img src="https://img.shields.io/badge/Node.js-%3E%3D22.12.0-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js >= 22.12.0" />
  <img src="https://img.shields.io/badge/Antigravity-Native%20Plugin-2563eb?style=flat-square" alt="Antigravity Native Plugin" />
  <img src="https://img.shields.io/badge/Animations-106%20WebM%20Alpha-0ea5e9?style=flat-square" alt="106 Animations" />
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-0284c7?style=flat-square" alt="Platform" />
</p>

<p>
  <a href="#-视觉与界面预览">界面预览</a> ·
  <a href="#-核心特性">核心特性</a> ·
  <a href="#-架构原理">架构原理</a> ·
  <a href="#-安装与上手">安装指南</a> ·
  <a href="#-命令行与-agent-skill">命令与 Skill</a> ·
  <a href="#-姐妹项目对比">姐妹项目</a> ·
  <a href="#-常见问题">常见问题</a>
</p>

</div>

---

## 🖼️ 视觉与界面预览

### 1. 蓝毛小女仆 106 套透明通道动画精选

<p align="center">
  <img src="docs/images/showcase-animations.png" alt="蓝毛小女仆 106 套透明通道动画精选" width="100%" />
</p>

<details>
<summary>🎀 展开查看内置表情包与动画分类概览</summary>

<br />

<p align="center">
  <img src="docs/images/showcase-ciallo.png" alt="Ciallo" width="170" />
  &nbsp;&nbsp;
  <img src="docs/images/showcase-cute.png" alt="可爱" width="170" />
  &nbsp;&nbsp;
  <img src="docs/images/showcase-happy.png" alt="吃饱饱摸肚子" width="170" />
</p>

| 分类 | 代表动画 | 说明 |
| --- | --- | --- |
| **待机 / 移动** | `待机呼吸休闲`、多方向踱步与转身 | 日常自动巡逻、自由散步与待机呼吸 |
| **物理 / 互动** | 弹簧跟手拖拽、甩抛撞壁反弹、`点击回应-开心跃动`、`女仆屈膝礼仪` | 完整保留上游 Q 弹手感与多宠碰撞 |
| **6 档钱袋额度** | `余额-钱袋满溢` → `余额-钱袋如常` → … → `余额-袋空如洗` → `余额-分文不剩` | 原生联动 Antigravity 实时剩余额度 |
| **6 档工作状态** | `工作状态-思考冒泡`、`工作状态-忙碌点按`、`工作状态-清点归档`、`工作状态-原地踱步张望`、`工作状态-雀跃庆祝`、`工作状态-垂头叹气冒汗` | 实时响应 Antigravity 对话与工具执行 |
| **休闲与玩耍** | `优雅女仆舞`、吃零食、四季动作、睡眠循环等 | 共 106 套 WebM 透明通道动画 + 内置趣味表情包 |

</details>

### 2. 一体化「桌宠设置」控制中心

右键桌宠点击首项 **「桌宠设置」**（或 `Ctrl + 左键`），即可打开集成原版 `dsh-pet` 全部配置与本地 AI 闲聊的一体化设置中心，顶部同步展示 **Antigravity 实时剩余额度**：

<table>
  <tr>
    <td width="50%">
      <strong>🐾 桌宠实例管理（支持多开）</strong><br />
      <sub>独立管理每只桌宠的名称、尺寸、显示位置、初始角落、功能开关与专属人设</sub>
      <br /><br />
      <img src="docs/images/settings-pets.png" alt="桌宠实例设置页" width="100%" />
    </td>
    <td width="50%">
      <strong>🎾 物理手感、字体与表情包</strong><br />
      <sub>实时调节重力、反弹、地面摩擦、甩抛力度、气泡字体与表情包开关</sub>
      <br /><br />
      <img src="docs/images/settings-physics.png" alt="物理与外观设置页" width="100%" />
    </td>
  </tr>
</table>

---

## ✨ 核心特性

- **💰 原生 Antigravity 剩余额度适配（6 档钱袋动画）**：
  - 通过 `petApi7340.balance.register` 原生注册 `antigravity` 额度提供方，实时读取本机 Antigravity Language Server 的 `GetUserStatus` 接口。
  - **右键桌宠 →「查看余额」**、启动时以及按 `eventsRefreshSec.balance` 周期（默认 30 分钟）自动弹出气泡，同时展示 **Gemini** 与 **Claude** 两组剩余百分比与重置倒计时（如 `最低剩余 82%｜Gemini 82%(3.2h) · Claude 100%(4.8h)`）。
  - 自动按**剩余最少的一组**触发 `dsh-pet` 原生 **6 档钱袋动画**（`余额-钱袋满溢` → `余额-分文不剩`）。
- **⚡ 原生 `WorkStatusStore` 工作状态联动（只读不拦截）**：
  - 全部 Hook 均以只读方式推送状态，**绝不阻塞任何工具调用**，完整享受 `dsh-pet` 内置防抖与多会话聚合。
- **🎛️ 右键「桌宠设置」一体化控制中心**：
  - 自动将 Antigravity 宿主的右键首项文案从「打开网站」升级为「桌宠设置」（不影响原版 DSH Desktop「打开软件」与 `dsh web`「打开网站」）。
  - 集成多开实例管理、物理参数、字体与表情包开关、恢复默认配置，以及 **OpenAI 兼容 / Anthropic** 本机 AI 对话与定时碎碎念（含一键测试连接）。
- **🪟 独立隔离 & Windows 卸载无占用**：
  - 独立数据目录 `~/.agy-dsh-pet` 与独立端口段（`3080+`），与小猫娘版（[`antigravity-gemini-pet`](https://github.com/DARLINGYI888/antigravity-gemini-pet)）互不冲突。
  - 后台进程工作目录固定为 `~/.agy-dsh-pet` 且自动巡检插件目录，在 Windows 下从 Antigravity UI 直接卸载也不会报目录占用，卸载或关闭 Antigravity 后自动优雅退出。
- **🧩 内置 Agent Skill**：在 Antigravity 对话中直接说「查一下桌宠剩余额度」「让桌宠跳个女仆舞」「启动/关闭桌宠」即可控制。

---

## 📊 实时额度与工作状态联动机制

### 1. Antigravity Hook → 蓝毛小女仆状态映射

| Antigravity Hook | 转发事件 | 蓝毛小女仆实时表现 | 备注 |
| --- | --- | --- | --- |
| `SessionStart` | 自动拉起宿主 + 缓存 LS 令牌 | 桌宠上线待机并自动初始化额度监控 | `.spawn.lock` 防并发锁，避免重复托盘 |
| `PreInvocation` | `turn/start` | 播放 `工作状态-思考冒泡` 与思考文案 | 收到用户消息立刻进入工作态 |
| `PostToolUse` | `tool/call` + `todo/write` | 播放 `工作状态-忙碌点按` / `原地踱步张望` + 动作提示（「正在敲代码」「正在跑命令」「正在查资料」「等待你确认一下~」） | **只读非阻塞**，不拦截工具执行 |
| `Stop` | `turn/end (completed)` | 播放 `工作状态-雀跃庆祝` 与完成文案 | 任务结束后回归日常待机 |

### 2. 架构原理

```mermaid
flowchart LR
    subgraph AGY["Google Antigravity"]
        H["Hooks\nSessionStart / PreInvocation\nPostToolUse / Stop"]
        LS["Local Language Server\nGetUserStatus RPC"]
        SK["Agent Skill\ndsh-pet"]
    end

    subgraph PLUGIN["antigravity-dsh-pet 插件"]
        HK["scripts/hook.mjs\n只读事件桥接 & CLI"]
        HOST["scripts/agy-host.mjs\n独立宿主 127.0.0.1:3080+"]
        Q["scripts/quota.mjs\nGemini & Claude 额度解析"]
        UI["scripts/settings-page.mjs\n一体化桌宠设置中心"]
        AI["scripts/ai-service.mjs\nOpenAI / Anthropic 本地代理"]
    end

    subgraph ENGINE["dsh-pet 原生核心"]
        CORE["dsh-pet/lib/index.js\nWorkStatusStore / Balance / Physics"]
        EL["Electron 透明小窗\n蓝毛小女仆 106 套 WebM + 托盘"]
    end

    H --> HK
    SK --> HK
    HK -- "HTTP + 256-bit Token" --> HOST
    LS -- "CSRF Token (本机)" --> Q
    Q --> HOST
    HOST <--> UI
    HOST <--> AI
    HOST -- "ESM Shims + ctx" --> CORE
    CORE <--> EL
```

---

## 🚀 安装与上手

### 前置要求
- **Node.js `>= 22.12.0`**
- **Google Antigravity**

### Windows (PowerShell)
```powershell
git clone https://github.com/DARLINGYI888/antigravity-dsh-pet.git "$env:USERPROFILE\.gemini\config\plugins\dsh-pet"
cd "$env:USERPROFILE\.gemini\config\plugins\dsh-pet"
npm install
```

### macOS / Linux
```bash
git clone https://github.com/DARLINGYI888/antigravity-dsh-pet.git ~/.gemini/config/plugins/dsh-pet
cd ~/.gemini/config/plugins/dsh-pet
npm install
```

> 💡 **复用提示**：如果你本机已经安装过 DeepSeek Harness 的 `dsh-pet`，无需再运行 `npm install`，插件会自动探测并复用 `~/.dsh` 中的 Electron 与 `dsh-pet` 运行时；数据配置依然独立存放在 `~/.agy-dsh-pet`，不会干扰原版 DSH Desktop。

---

## 🛠️ 命令行与 Agent Skill

### CLI 快捷命令

```bash
node scripts/hook.mjs start                                 # 启动蓝毛小女仆后台宿主
node scripts/hook.mjs status                                # 查看运行状态、PID、端口与设置页链接
node scripts/hook.mjs settings                              # 输出带鉴权 Token 的桌宠设置 URL
node scripts/hook.mjs balance                               # 立即刷新 Antigravity 剩余额度并播放钱袋动画
node scripts/hook.mjs anim "优雅女仆舞"                      # 点播任意透明动画
node scripts/hook.mjs say "Ciallo~ 已完成 Antigravity 原生适配！" # 在桌宠头顶弹出自定义气泡
node scripts/hook.mjs stop                                  # 优雅关闭宿主与桌面小窗
```

### 内置 Antigravity Agent Skill
在 Antigravity 对话中直接下达自然语言指令即可：
- 「查看当前 Antigravity 剩余额度并播报到桌宠」
- 「打开蓝毛小女仆桌宠设置」
- 「让蓝毛小女仆跳一段优雅女仆舞」

---

## ⚙️ 配置、目录与环境变量

| 路径 / 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `DSH_HOME` | 独立配置、运行时、Electron Profile 与本地 AI 目录 | `~/.agy-dsh-pet` |
| `DSH_PET_INDEX` | 手动指定 `dsh-pet/lib/index.js` 路径 | 优先 `~/.agy-dsh-pet/runtime/dsh-pet`，缺省自动克隆隔离副本 |
| `DSH_PET_ELECTRON_PATH` | 手动指定 Electron 可执行文件路径 | 优先 `~/.agy-dsh-pet/electron`，缺省回落 `~/.dsh/electron` |
| `DSH_PET_ID` | 点播动画/气泡的目标宠物 ID | `main` |
| 监听端口 | 仅监听 `127.0.0.1` 回环地址，自动顺延避让 | `3080`（最多顺延 25 个端口） |

---

## 👯 姐妹项目对比

如果你更喜欢紫粉渐变异色瞳的 **Gemini 小猫娘**，可以查看完全独立的姐妹仓库——两套插件端口与目录严格隔离，支持**同时双开同屏**：

| 对比项 | 🎀 蓝毛小女仆版（本仓库） | 🐱 小猫娘版 |
| --- | --- | --- |
| **GitHub 仓库** | [antigravity-dsh-pet](https://github.com/DARLINGYI888/antigravity-dsh-pet) | [antigravity-gemini-pet](https://github.com/DARLINGYI888/antigravity-gemini-pet) |
| **角色形象** | DeepSeek 蓝毛小女仆（鲸鱼娘） | Gemini 紫粉渐变异色瞳小猫娘 |
| **额度动画** | 6 档 **钱袋** 动画（`余额-钱袋满溢` → `分文不剩`） | 6 档 **星罐** 动画（`余额-星罐满溢` → `星罐空空`） |
| **数据目录** | `~/.agy-dsh-pet` | `~/.agy-gemini-pet` |
| **默认端口段** | `3080+` | `3090+` |
| **Antigravity 插件名** | `DSH Pet · 蓝毛小女仆` (`dsh-pet`) | `小猫娘` (`gemini-pet`) |

---

## 🔐 隐私与安全

- **仅限本机回环**：HTTP 服务仅监听 `127.0.0.1`，不对外暴露网络端口。
- **256-bit 随机令牌**：所有写操作与设置接口均通过 `x-dsh-pet-token` 校验（常量时间比较 `timingSafeEqual`），页面打开后自动从地址栏清除 Token。
- **密钥纯本地保存**：本地 AI API Key 与 Antigravity 会话凭据文件均采用 `0600` 权限仅存于本机。

---

## ❓ 常见问题

<details>
<summary><strong>Q1：为什么提示「未获取到 Antigravity 会话令牌」？</strong></summary>

在 Antigravity 对话中发送任意消息触发一次 Hook 后，插件会自动记录本机 LS 地址与 CSRF Token，随后即可正常查看实时剩余额度。
</details>

<details>
<summary><strong>Q2：右键菜单里怎么打开所有桌宠配置和 AI 对话设置？</strong></summary>

右键桌宠点击第一项 **「桌宠设置」**（或 `Ctrl + 左键`）即可在浏览器打开一体化设置中心，所有配置保存后自动重载桌宠。
</details>

<details>
<summary><strong>Q3：在 Windows 下直接删除插件会报文件被占用吗？</strong></summary>

不会。宿主启动时会将工作目录切至 `~/.agy-dsh-pet`，且每 15 秒检查 `plugin.json` 是否存在；从 Antigravity UI 卸载插件时不会锁目录，并会在数秒内自动关闭后台进程。
</details>

---

## 🙏 致谢、素材来源与许可

- **适配层代码（MIT License）**：根目录 [`LICENSE`](LICENSE)（MIT）适用于本仓库的 Antigravity 插件适配脚本、配置清单与文档，**不包含**源自上游的视觉与动画素材。
- **上游桌宠引擎与蓝毛小女仆素材来源**：
  - 全部底层运行时、动画素材、表情包以及本仓库中的 `assets/logo.png`、`docs/images/` 展示图均源自开源项目 **[`PC2005-cloud/dsh-pet`](https://github.com/PC2005-cloud/dsh-pet)**（`Copyright (c) 2026 PC2005-cloud`）。
  - 遵循上游 [`PC2005-cloud/dsh-pet`](https://github.com/PC2005-cloud/dsh-pet) 许可约定：**代码采用 MIT License；动画、图像、表情包、提示词与衍生视觉素材允许开源使用，严禁商用**。
- **生态致谢**：原始插件宿主生态源自 **[`deepseek-ai/DeepSeek-Harness`](https://github.com/deepseek-ai/deepseek-harness)**。
- **免责声明**：本项目为社区非官方非商业移植插件，与 Google Antigravity 及 DeepSeek 官方无隶属或赞助关系。如权利方认为存在不当之处，请提 Issue 联系处理。
