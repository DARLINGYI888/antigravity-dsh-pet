---
name: dsh-pet
description: Control the ported DeepSeek Harness dsh-pet desktop pet (蓝毛小女仆) in Antigravity: start/stop/status, play any of its 97+ transparent animations, show custom speech bubbles, or open its standalone AI settings page.
---

# dsh-pet Plugin Control

Run `node ./scripts/hook.mjs` (from this plugin's directory, e.g. `~/.gemini/config/plugins/dsh-pet/scripts/hook.mjs`) with one of these subcommands:

- `start` — Start the `dsh-pet` background daemon (also auto-starts on Antigravity `SessionStart`).
- `stop` — Gracefully shut down the `dsh-pet` daemon and close the desktop window.
- `status` — Print JSON with `{ running, pid, port, settingsUrl }`.
- `anim <动画名>` — Play any animation from `dsh-pet` (e.g. `优雅女仆舞`, `写代码`, `吃Token`, `鲸鱼吐泡泡特效`, `原地专心玩魔方`, `放烟花`, `撸猫`, `工作状态-雀跃庆祝`).
- `say <气泡文案>` — Display a speech bubble above the pet.

To open the standalone AI / pet settings page, run `status` to get `settingsUrl` and open it in the user's browser.
