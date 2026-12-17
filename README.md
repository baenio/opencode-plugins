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

## Requirements

- [OpenCode CLI](https://opencode.ai/terminal) 2.5.1 or newer

## Install

Copy the plugin you want into your OpenCode plugins folder:

```sh
git clone https://github.com/baenio/opencode-plugins.git
cp -r opencode-plugins/plugins/sidebar-resize ~/.config/opencode/plugins/
```

OpenCode picks up plugins in `~/.config/opencode/plugins/` automatically. Already running? Use `/reload` to load it.

---

<sub>Want to contribute a plugin? See [CONTRIBUTING.md](./CONTRIBUTING.md).</sub>
