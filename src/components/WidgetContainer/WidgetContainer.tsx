import type { ReactNode } from "react";
import useDraggable from "../../hooks/useDraggable";
import "./WidgetContainer.css";

type WidgetContainerProps = {
  id: string;
  label: string;
  editing: boolean;
  children: ReactNode;
};

function WidgetContainer({
  id,
  label,
  editing,
  children,
}: WidgetContainerProps) {
  const widgetRef = useDraggable(id, editing);

  return (
    <div
      ref={widgetRef}
      className="widget-container"
      role="group"
      data-editable={editing ? "" : undefined}
      tabIndex={editing ? 0 : undefined}
      aria-description={editing
        ? "Drag or use arrows to move. Home centres. Shift + Home restores automatic layout. Escape cancels a drag or exits editing."
        : undefined}
      aria-label={label}
    >
      {children}
    </div>
  );
}

export default WidgetContainer;
