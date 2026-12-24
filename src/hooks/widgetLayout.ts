import type { WidgetPosition } from "../storage/widgetStorage";

// Offsets use the centre of the desktop, as in the existing v1 saved positions.
const EDGE = 10;
const GAP = 32;
const MIN_GAP = 12;
const ORDER = ["clock", "calendar"];

type Entry = {
  id: string;
  node: HTMLElement;
  preferred: WidgetPosition | null;
  display: (position: WidgetPosition, limits: WidgetPosition) => void;
};

type Axis = "x" | "y";
type Box = {
  entry: Entry;
  size: WidgetPosition;
  limits: WidgetPosition;
  position: WidgetPosition;
};

function measure(entry: Entry, space: WidgetPosition): Box {
  const { width, height } = entry.node.getBoundingClientRect();
  const limits = {
    x: Math.max(0, (space.x - width) / 2),
    y: Math.max(0, (space.y - height) / 2),
  };
  const position = {
    x: Math.max(-limits.x, Math.min(entry.preferred?.x ?? 0, limits.x)),
    y: Math.max(-limits.y, Math.min(entry.preferred?.y ?? 0, limits.y)),
  };
  return { entry, size: { x: width, y: height }, limits, position };
}

// Calculate the default slots as a centred pair. Leave manually placed widgets alone.
function arrangePair(first: Box, second: Box, space: WidgetPosition) {
  const across = space.x - first.size.x - second.size.x;
  const down = space.y - first.size.y - second.size.y;
  const axis = across >= MIN_GAP || across >= down ? "x" : "y";
  const gap = Math.min(GAP, axis === "x" ? across : down);
  if (!first.entry.preferred) first.position[axis] = -(second.size[axis] + gap) / 2;
  if (!second.entry.preferred) second.position[axis] = (first.size[axis] + gap) / 2;
}

// One saved widget. Try either side, then above and below, without moving it.
function arrangeAround(free: Box, fixed: Box, direction: number) {
  // Keep the normal slot when the user moves its neighbour out of the way.
  const gapX = Math.abs(free.position.x - fixed.position.x) - (free.size.x + fixed.size.x) / 2;
  const gapY = Math.abs(free.position.y - fixed.position.y) - (free.size.y + fixed.size.y) / 2;
  if (Math.max(gapX, gapY) >= MIN_GAP) return;

  const sides: [Axis, number][] = [
    ["x", direction], ["x", -direction], ["y", direction], ["y", -direction],
  ];
  let bestGap = -Infinity;
  for (const [axis, sign] of sides) {
    const distance = (free.size[axis] + fixed.size[axis]) / 2;
    const room = free.limits[axis] - sign * fixed.position[axis] - distance;
    if (room <= bestGap) continue;
    bestGap = room;
    free.position = { x: 0, y: 0 };
    free.position[axis] = fixed.position[axis] + sign * (distance + Math.min(GAP, room));
    if (room >= GAP) return;
  }
  // If neither dimension fits, leave as much of each widget reachable as possible.
  if (bestGap < 0) {
    for (const axis of ["x", "y"] as const) {
      free.position[axis] = (fixed.position[axis] > 0 ? -1 : 1) * free.limits[axis];
    }
  }
}

function arrange(desk: HTMLElement, entries: Set<Entry>) {
  const space = { x: desk.clientWidth - 2 * EDGE, y: desk.clientHeight - 2 * EDGE };
  const boxes = Array.from(entries, entry => measure(entry, space));
  const [first, second] = ORDER.map(id => boxes.find(box => box.entry.id === id));

  if (first && second) {
    arrangePair(first, second, space);
    if (!first.entry.preferred && second.entry.preferred) arrangeAround(first, second, -1);
    if (first.entry.preferred && !second.entry.preferred) arrangeAround(second, first, 1);
  }
  for (const box of boxes) box.entry.display(box.position, box.limits);
}

// One observer per desktop. No storage writes or layout reads on pointer movement.
type Layout = { entries: Set<Entry>; observer: ResizeObserver; refresh: () => void };
const layouts = new WeakMap<HTMLElement, Layout>();

export function registerWidget(desk: HTMLElement, entry: Entry) {
  let layout = layouts.get(desk);
  if (!layout) {
    const entries = new Set<Entry>();
    const refresh = () => arrange(desk, entries);
    const observer = new ResizeObserver(refresh);
    observer.observe(desk);
    layout = { entries, observer, refresh };
    layouts.set(desk, layout);
  }

  const { entries, observer, refresh } = layout;
  entries.add(entry);
  observer.observe(entry.node);
  refresh();

  return {
    setPosition(position: WidgetPosition | null) {
      entry.preferred = position;
      refresh();
    },
    disconnect() {
      entries.delete(entry);
      observer.unobserve(entry.node);
      if (entries.size) refresh();
      else {
        observer.disconnect();
        layouts.delete(desk);
      }
    },
  };
}
