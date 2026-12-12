---
name: dsh-pet
description: Control the ported DeepSeek Harness dsh-pet desktop pet (蓝毛小女仆) in Antigravity: start/stop/status, check live Antigravity remaining quota with 6-tier wallet animations, play any of its 97+ transparent animations, or show custom speech bubbles.
---

# dsh-pet Plugin Control

Run `node ./scripts/hook.mjs` (from this plugin's directory, e.g. `~/.gemini/config/plugins/dsh-pet/scripts/hook.mjs`) with one of these subcommands:

- `start` — Start the Antigravity-native `dsh-pet` host daemon (auto-starts on Antigravity `SessionStart`).
- `stop` — Gracefully shut down the `dsh-pet` host and close the desktop window.
- `status` — Print JSON with `{ running, name, pid, port, settingsUrl }`.
- `settings` — Print the authenticated local AI settings URL (`http://127.0.0.1:<port>/standalone-ai/#token=...`).
- `balance` (or `quota`) — Trigger native Antigravity remaining quota refresh (Gemini + Claude remaining % & reset countdown + 6-tier wallet animation).
- `anim <动画名>` — Play any animation from `dsh-pet` (e.g. `优雅女仆舞`, `写代码`, `吃Token`, `鲸鱼吐泡泡特效`, `原地专心玩魔方`, `放烟花`, `撸猫`, `工作状态-雀跃庆祝`).
- `say <气泡文案>` — Display a speech bubble above the pet.
