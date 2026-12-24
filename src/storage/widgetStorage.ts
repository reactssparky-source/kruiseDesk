export type WidgetPosition = {
  x: number;
  y: number;
};

const PREFIX = "kruisedesk:widget:v1:";

function isValidPosition(value: unknown): value is WidgetPosition {
  if (typeof value !== "object" || value === null) return false;

  const position = value as Record<string, unknown>;

  return (
    typeof position["x"] === "number" &&
    typeof position["y"] === "number" &&
    Number.isFinite(position["x"]) &&
    Number.isFinite(position["y"])
  );
}

export function loadPosition(id: string): WidgetPosition | null {
  try {
    const raw = localStorage.getItem(PREFIX + id);

    if (raw === null) return null;

    const parsed: unknown = JSON.parse(raw);

    return isValidPosition(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function savePosition(
  id: string,
  position: WidgetPosition
): boolean {
  if (!isValidPosition(position)) return false;

  try {
    localStorage.setItem(PREFIX + id, JSON.stringify(position));
    return true;
  } catch {
    return false;
  }
}

export function resetPosition(id: string): boolean {
  try {
    localStorage.removeItem(PREFIX + id);
    return true;
  } catch {
    return false;
  }
}