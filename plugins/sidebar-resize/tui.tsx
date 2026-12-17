import { Plugin, usePlugin } from "@opencode/plugin/tui";
import type { MouseEvent, Renderable } from "@opentui/core";
import { useTerminalDimensions } from "@opentui/solid";
import { createEffect, createSignal, onCleanup, onMount, Show, untrack } from "solid-js";

const MIN_WIDTH = 28;
const MAX_WIDTH = 72;
const DEFAULT_WIDTH = 42;
const MIN_SESSION_PANE = 44;
const SIDEBAR_POLL_MS = 120;
const DOUBLE_CLICK_MS = 300;

type ResizeMode = "idle" | "pressed" | "dragging";

const clampWidth = (value: number, terminalWidth: number) =>
  Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, terminalWidth - MIN_SESSION_PANE, Math.round(value)));

const findSidebarNode = (root: Renderable) => {
  const pane = root.findDescendantById("session-pane");
  if (!pane?.parent) return;
  return pane.parent.getChildren().find(child => child !== pane && child.width > 1 && !child.id.startsWith("slot-"));
};

export default Plugin.define({
  id: "baenio.sidebar.resize",
  setup: context =>
    context.ui.slot({
      append: "app",
      render: () => {
        const context = usePlugin();
        const dimensions = useTerminalDimensions();
        const [layout, setLayout] = context.storage.store("sidebar", { initial: { width: DEFAULT_WIDTH } });
        const [width, setWidth] = createSignal(
          clampWidth(Number.isFinite(layout.width) ? layout.width : DEFAULT_WIDTH, dimensions().width),
        );
        const [handleLeft, setHandleLeft] = createSignal<number>();
        const [hovered, setHovered] = createSignal(false);
        const [mode, setMode] = createSignal<ResizeMode>("idle");

        let lastUp = 0;
        let lastStored = layout.width;

        const applyWidth = (value: number) => {
          const sidebar = findSidebarNode(context.renderer.root);
          if (!sidebar) {
            setHandleLeft(undefined);
            return;
          }
          sidebar.width = value;
          const inner = sidebar.getChildren().find(child => child.width > 1);
          if (inner) inner.width = value;
          setHandleLeft(Math.max(0, dimensions().width - value - 1));
        };

        const setClampedWidth = (value: number) => {
          const next = clampWidth(value, dimensions().width);
          setWidth(next);
          applyWidth(next);
          return next;
        };

        const syncWidth = () => applyWidth(clampWidth(width(), dimensions().width));

        createEffect(() => {
          const value = layout.width;
          if (mode() !== "idle" || value === lastStored) return;
          lastStored = value;
          if (Number.isFinite(value)) untrack(() => setClampedWidth(value));
        });

        createEffect(() => {
          dimensions();
          context.ui.router.current();
          untrack(syncWidth);
        });

        onMount(() => {
          const timer = setInterval(() => {
            if (mode() === "idle") syncWidth();
          }, SIDEBAR_POLL_MS);
          onCleanup(() => clearInterval(timer));
        });

        const persist = (value: number) =>
          setLayout(draft => {
            draft.width = value;
          }).catch(() => {});

        const finish = (event?: MouseEvent) => {
          const previous = mode();
          if (previous === "idle") return;
          const next = setClampedWidth(width());
          if (previous === "dragging") persist(next);
          lastUp = previous === "dragging" ? 0 : Date.now();
          setMode("idle");
          event?.stopPropagation();
        };

        const handleMouseDown = (event: MouseEvent) => {
          if (event.button !== 0) return;
          event.preventDefault();
          event.stopPropagation();
          if (Date.now() - lastUp < DOUBLE_CLICK_MS) {
            lastUp = 0;
            persist(setClampedWidth(DEFAULT_WIDTH));
            return;
          }
          setMode("pressed");
        };

        const handleMouseDrag = (event: MouseEvent) => {
          if (mode() === "idle") return;
          lastUp = 0;
          setMode("dragging");
          setClampedWidth(dimensions().width - Math.floor(event.x));
          event.stopPropagation();
        };

        return (
          <Show when={handleLeft() !== undefined}>
            <box
              position="absolute"
              left={handleLeft() ?? 0}
              top={1}
              width={2}
              height={Math.max(1, dimensions().height - 1)}
              zIndex={2400}
              onMouseOver={() => setHovered(true)}
              onMouseOut={() => setHovered(false)}
              onMouseDown={handleMouseDown}
              onMouseDrag={handleMouseDrag}
              onMouseDragEnd={finish}
              onMouseUp={finish}
            >
              <box
                width={1}
                height="100%"
                marginLeft={1}
                backgroundColor={hovered() || mode() !== "idle" ? context.theme.background.raised.high : undefined}
              />
            </box>
          </Show>
        );
      },
    }),
});
