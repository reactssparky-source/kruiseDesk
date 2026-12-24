import { useEffect, useState } from "react";
import WidgetContainer from "../components/WidgetContainer/WidgetContainer";
import Clock from "../widgets/Clock/Clock";
import Calendar from "../widgets/Calendar/Calendar";
import "./Desktop.css";

function Desktop() {
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat) return;
      if (event.target instanceof Element &&
          event.target.closest("input, textarea, select, [contenteditable]")) return;

      if (event.ctrlKey && event.shiftKey && !event.altKey && !event.metaKey &&
          event.key.toLowerCase() === "e") {
        event.preventDefault();
        setEditing(active => !active);
      } else if (event.key === "Escape") {
        setEditing(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <main className="desktop" aria-keyshortcuts="Control+Shift+E">
      <WidgetContainer id="clock" label="Clock" editing={editing}>
        <Clock />
      </WidgetContainer>
      <WidgetContainer id="calendar" label="Calendar" editing={editing}>
        <Calendar />
      </WidgetContainer>
    </main>
  );
}

export default Desktop;
