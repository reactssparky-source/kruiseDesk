import { useLayoutEffect, useRef } from "react";
import { loadPosition, resetPosition, savePosition } from "../storage/widgetStorage";
import { registerWidget } from "./widgetLayout";

type Drag = {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
};

export default function useDraggable(id: string, editing: boolean) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const widget = ref.current;
    const desk = widget?.parentElement;
    if (!widget || !desk) return;

    let x = 0, y = 0;
    let limitX = 0, limitY = 0;
    let drag: Drag | null = null;

    const place = (nextX: number, nextY: number) => {
      x = Math.max(-limitX, Math.min(nextX, limitX));
      y = Math.max(-limitY, Math.min(nextY, limitY));
      widget.style.transform = `translate(${x}px, ${y}px)`;
    };

    const layout = registerWidget(desk, {
      id,
      node: widget,
      preferred: loadPosition(id),
      display(position, limits) {
        limitX = limits.x;
        limitY = limits.y;
        if (drag) place(x, y);
        else place(position.x, position.y);
      },
    });

    // Keep the layout observer alive even when movement is locked.
    if (!editing) {
      if (document.activeElement === widget) widget.blur();
      return () => {
        layout.disconnect();
        widget.style.removeProperty("transform");
      };
    }

    const remember = () => {
      const position = { x, y };
      layout.setPosition(position);
      if (!savePosition(id, position)) {
        console.warn("KruiseDesk could not save this widget position.", id);
      }
    };

    const finish = (cancel: boolean) => {
      if (!drag) return;
      const { pointerId, originX, originY } = drag;
      drag = null;
      widget.removeAttribute("data-moving");
      if (cancel) place(originX, originY);
      else if (x !== originX || y !== originY) remember();
      if (widget.hasPointerCapture(pointerId)) widget.releasePointerCapture(pointerId);
    };

    const move = (event: PointerEvent) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      place(
        drag.originX + event.clientX - drag.startX,
        drag.originY + event.clientY - drag.startY,
      );
    };

    const stop = (event: PointerEvent) => {
      if (event.pointerId === drag?.pointerId) finish(true);
    };

    const listeners = new AbortController();
    const options = { signal: listeners.signal };

    widget.addEventListener("pointerdown", (event) => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      if (event.target instanceof Element &&
          event.target.closest("button, input, textarea, select, a, [contenteditable], [data-no-drag]")) return;
      widget.setPointerCapture(event.pointerId);
      widget.focus({ preventScroll: true });
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX, startY: event.clientY,
        originX: x, originY: y,
      };
      widget.setAttribute("data-moving", "true");
    }, options);

    widget.addEventListener("pointermove", move, options);
    widget.addEventListener("pointerup", (event) => {
      if (event.pointerId !== drag?.pointerId) return;
      move(event);
      finish(false);
    }, options);
    widget.addEventListener("pointercancel", stop, options);
    widget.addEventListener("lostpointercapture", stop, options);
    widget.addEventListener("blur", () => finish(true), options);
    window.addEventListener("blur", () => finish(true), options);

    widget.addEventListener("keydown", (event) => {
      if (event.target !== widget) return;
      if (event.key === "Escape" && drag) {
        event.preventDefault();
        finish(true);
        return;
      }
      if (drag || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Home" && event.shiftKey) {
        event.preventDefault();
        layout.setPosition(null);
        if (!resetPosition(id)) {
          console.warn("KruiseDesk could not remove the saved position.", id);
        }
        return;
      }
      const step = event.shiftKey ? 1 : 10;
      switch (event.key) {
        case "ArrowLeft":  place(x - step, y); break;
        case "ArrowRight": place(x + step, y); break;
        case "ArrowUp":    place(x, y - step); break;
        case "ArrowDown":  place(x, y + step); break;
        case "Home":       place(0, 0); break;
        default: return;
      }
      event.preventDefault();
      remember();
    }, options);

    return () => {
      listeners.abort();
      finish(true);
      layout.disconnect();
      widget.style.removeProperty("transform");
    };
  }, [id, editing]);

  return ref;
}
