import type { ReactNode } from "react";
import useDraggable from "../../hooks/useDraggable";
import "./WidgetContainer.css";

type WidgetContainerProps = {
  id: string;
  label: string;
  children: ReactNode;
};

function WidgetContainer({
  id,
  label,
  children,
}: WidgetContainerProps) {
  const widgetRef = useDraggable(id);

  return (
    <div
      ref={widgetRef}
      className="widget-container"
      role="group"
      tabIndex={0}
      aria-label={label}
    >
      {children}
    </div>
  );
}

export default WidgetContainer;