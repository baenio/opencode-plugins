<div align="center">

# OpenCode Plugins

Small, focused plugins for the [OpenCode](https://opencode.ai/terminal) TUI.

[Plugins](#plugins) · [Requirements](#requirements) · [Install](#install)

</div>

---

## Plugins

| Preview | Plugin |
| :---: | --- |
| <img src="assets/sidebar-resize.gif" alt="Sidebar Resize demo" width="300" /> | **[Sidebar Resize](./plugins/sidebar-resize/tui.tsx)**<br><br>Resize the OpenCode sidebar with your mouse. Drag the edge to change its width, double-click to reset it, and your preferred width is remembered between sessions.<br><br>**Drag** · **Double-click reset** · **Width memory** |
| <img src="assets/message-delivery.gif" alt="Message Delivery demo" width="300" /> | **[Message Delivery](./plugins/message-delivery/tui.tsx)**<br><br>Switch prompt delivery between steer and queue with a click. In queue mode, pressing Enter queues the prompt.<br><br>**Steer** · **Queue** · **Click to toggle** |

## Requirements

- [OpenCode CLI](https://opencode.ai/terminal) 2.5.1 or newer

## Install

Clone the repo and copy the plugins into your OpenCode plugins folder:

```sh
git clone https://github.com/baenio/opencode-plugins.git
cp -r opencode-plugins/plugins/* ~/.config/opencode/plugins/
```

OpenCode picks up plugins in `~/.config/opencode/plugins/` automatically. Already running? Use `/reload` to load them. Remove any plugin folder you don't want to keep.

---

<sub>Want to contribute a plugin? See [CONTRIBUTING.md](./CONTRIBUTING.md).</sub>
