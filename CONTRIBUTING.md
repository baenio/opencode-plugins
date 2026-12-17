# Contributing

Want to add a plugin to this repository? Open a pull request with a new folder under `plugins/`.

## Repo layout

Every plugin lives in its own folder under `plugins/` and is its own package. Demo GIFs live in `assets/`:

```text
assets/
  message-delivery.gif
  sidebar-resize.gif
plugins/
  message-delivery/
    package.json
    tsconfig.json
    tui.tsx
  sidebar-resize/
    package.json
    tsconfig.json
    tui.tsx
```

## Adding a plugin

1. Create a new folder under `plugins/`.
2. Copy the setup from an existing plugin.
3. Update its `name`, `description`, `exports`, and package metadata.
4. Add a short demo GIF under `assets/` named after the plugin.
5. Add the plugin and its preview to the table in the root `README.md`.

## Local checks

Requires [Bun](https://bun.sh) 1.4 or newer. Run these commands from the repository root:

```sh
bun install
bun run typecheck
```

## Publishing

Plugins can be published to npm from their own folder with `bun publish` when ready.
