import { Plugin, usePlugin } from "@opencode/plugin/tui";
import type { MouseEvent, Renderable } from "@opentui/core";
import { createEffect, createSignal, onCleanup, onMount, Show } from "solid-js";

type Delivery = "steer" | "queue";
const SWITCHER_WIDTH = 9;
const SWITCHER_POLL_MS = 120;
const MAX_TREE_DEPTH = 12;

let promptTextareaNode: Renderable | undefined;

const isInsideSessionPane = (node: Renderable | null | undefined) => {
  for (let current = node ?? null, depth = 0; current && depth < MAX_TREE_DEPTH; depth++, current = current.parent) {
    if (current.id === "session-pane") return true;
  }
  return false;
};

const findPromptTextarea = (context: ReturnType<typeof usePlugin>) => {
  const renderer = context.renderer;
  const focused = renderer.currentFocusedRenderable;
  if (focused?.id.startsWith("textarea-") && isInsideSessionPane(focused)) {
    promptTextareaNode = focused;
    return focused;
  }
  if (promptTextareaNode?.parent && !promptTextareaNode.isDestroyed && isInsideSessionPane(promptTextareaNode)) {
    return promptTextareaNode;
  }
  const pane = renderer.root.findDescendantById("session-pane");
  if (!pane) return undefined;
  let best: Renderable | undefined;
  const visit = (node: Renderable, depth: number) => {
    if (depth > MAX_TREE_DEPTH) return;
    if (node.id.startsWith("textarea-")) {
      if (!best || (node.parent?.width ?? 0) > (best.parent?.width ?? 0)) best = node;
      return;
    }
    for (const child of node.getChildren()) visit(child, depth + 1);
  };
  visit(pane, 0);
  if (best) promptTextareaNode = best;
  return best;
};

const promptFocused = (context: ReturnType<typeof usePlugin>) => {
  const focused = context.renderer.currentFocusedRenderable;
  if (!focused?.id.startsWith("textarea-")) return false;
  return isInsideSessionPane(focused) || findPromptTextarea(context) === focused;
};

export default Plugin.define({
  id: "baenio.prompt.delivery",
  setup: context => {
    const [mode, setMode] = createSignal<Delivery>("steer");

    context.keymap.layer(() => ({
      priority: 50,
      enabled: () => {
        if (mode() !== "queue") return false;
        const keymapMode = (context.keymap.mode as { current?: () => string } | undefined)?.current?.();
        return (keymapMode === undefined || keymapMode === "base") && promptFocused(context);
      },
      commands: [
        {
          bind: "return",
          title: "Queue prompt",
          group: "Prompt",
          run: () => context.keymap.dispatch("prompt.queue"),
        },
      ],
    }));

    return context.ui.slot({
      append: "app",
      render: () => {
        const context = usePlugin();
        const theme = context.theme;
        const [preferences, setPreferences] = context.storage.store<{ mode: Delivery }>("delivery", {
          initial: { mode: "steer" },
        });
        const [hovered, setHovered] = createSignal(false);
        const [placement, setPlacement] = createSignal<{ left: number; top: number }>();

        createEffect(() => setMode(preferences.mode === "queue" ? "queue" : "steer"));

        const updatePlacement = () => {
          const box = findPromptTextarea(context)?.parent;
          if (!box || box.width <= 0 || box.height <= 0) return setPlacement(undefined);
          const left = Math.max(0, box.x + box.width - SWITCHER_WIDTH - 1);
          const top = box.y + box.height - 1;
          const current = placement();
          if (current?.left === left && current?.top === top) return;
          setPlacement({ left, top });
        };

        onMount(() => {
          updatePlacement();
          const timer = setInterval(updatePlacement, SWITCHER_POLL_MS);
          onCleanup(() => clearInterval(timer));
        });

        const color = () =>
          hovered()
            ? theme.text.base
            : ((mode() === "steer" ? theme.text.feedback.info : theme.text.feedback.warning)?.base ?? theme.text.base);

        const handleMouseDown = (event: MouseEvent) => {
          event.preventDefault();
          event.stopPropagation();
        };

        const handleMouseUp = (event: MouseEvent) => {
          if (event.button !== 0) return;
          event.preventDefault();
          event.stopPropagation();
          const next = mode() === "steer" ? "queue" : "steer";
          setMode(next);
          void setPreferences(draft => {
            draft.mode = next;
          }).catch(() => {});
        };

        return (
          <Show when={placement()}>
            {position => (
              <box
                position="absolute"
                left={position().left}
                top={position().top}
                width={SWITCHER_WIDTH}
                height={1}
                zIndex={300}
                alignItems="center"
                justifyContent="center"
                backgroundColor={hovered() ? theme.background.action.secondary.hovered : undefined}
                onMouseOver={() => setHovered(true)}
                onMouseOut={() => setHovered(false)}
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
              >
                <text fg={color()} selectable={false}>
                  {mode() === "steer" ? "[steer]" : "[queue]"}
                </text>
              </box>
            )}
          </Show>
        );
      },
    });
  },
});
