import { useLayoutEffect, useRef } from "react";

import {
  loadPosition,
  savePosition,
  resetPosition,
} from "../storage/widgetStorage";

type Drag = {
  id: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
};

export default function useDraggable(id: string) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const widget = ref.current;
    const desk = widget?.parentElement;
    if (!widget || !desk) return;

    // The parent centres the widget. Store only the offset from that centre.
    const saved = loadPosition(id);

    let x = saved?.x ?? 0;
    let y = saved?.y ?? 0;
    let limitX = 0;
    let limitY = 0;
    let drag: Drag | null = null;

    const place = (nextX: number, nextY: number) => {
      x = Math.max(-limitX, Math.min(nextX, limitX));
      y = Math.max(-limitY, Math.min(nextY, limitY));
      widget.style.transform = `translate(${x}px, ${y}px)`;
    };

    const measure = () => {
      const margin = 10;
      limitX = Math.max(0, (desk.clientWidth - widget.offsetWidth) / 2 - margin);
      limitY = Math.max(0, (desk.clientHeight - widget.offsetHeight) / 2 - margin);
      place(x, y);
    };

    const finish = (cancel: boolean) => {
      if (!drag) return;
      const { id: pointerId, originX, originY } = drag;
      drag = null;
      widget.removeAttribute("data-moving");
      if (cancel) {
        place(originX, originY);
      } else {
        savePosition(id, { x, y });
      }
      if (widget.hasPointerCapture(pointerId)) {
        widget.releasePointerCapture(pointerId);
      }
    };

    const move = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      place(
        drag.originX + event.clientX - drag.startX,
        drag.originY + event.clientY - drag.startY,
      );
    };

    const stop = (event: PointerEvent) => {
      if (event.pointerId === drag?.id) finish(true);
    };

    const listeners = new AbortController();
    const options = { signal: listeners.signal };

    widget.addEventListener("pointerdown", (event) => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      widget.setPointerCapture(event.pointerId);
      widget.focus({ preventScroll: true });
      drag = {
        id: event.pointerId,
        startX: event.clientX, startY: event.clientY,
        originX: x, originY: y,
      };
      widget.setAttribute("data-moving", "true");
    }, options);

    widget.addEventListener("pointermove", move, options);
    widget.addEventListener("pointerup", (event) => {
      if (event.pointerId !== drag?.id) return;
      move(event);
      finish(false);
    }, options);
    widget.addEventListener("pointercancel", stop, options);
    widget.addEventListener("lostpointercapture", stop, options);
    widget.addEventListener("blur", () => finish(true), options);
    window.addEventListener("blur", () => finish(true), options);

    widget.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        finish(true);
        return;
      }
      if (drag || event.altKey || event.ctrlKey || event.metaKey) return;
      const step = event.shiftKey ? 1 : 10;
      switch (event.key) {
        case "ArrowLeft":  place(x - step, y); break;
        case "ArrowRight": place(x + step, y); break;
        case "ArrowUp":    place(x, y - step); break;
        case "ArrowDown":  place(x, y + step); break;
        case "Home":       place(0, 0); break;
        default: return;
      }
      if (event.key === "Home") {
        resetPosition(id);
      } else {
        savePosition(id, { x, y });
      }
      event.preventDefault();
    }, options);

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(desk);
    observer.observe(widget);
    return () => {
      listeners.abort();
      observer.disconnect();
      finish(true);
      widget.style.removeProperty("transform");
    };
  }, [id]);

  return ref;
}
