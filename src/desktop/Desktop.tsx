import Clock from "../widgets/Clock/Clock";
import useDraggable from "../hooks/useDraggable";
import "./Desktop.css";

function Desktop() {
  const clockRef = useDraggable("clock");

  return (
    <main className="desktop">
      <div
        className="movable"
        ref={clockRef}
        role="group"
        tabIndex={0}
        aria-label="Clock. Drag or use the arrow keys to move. Home centres the clock."
      >
        <Clock />
      </div>
    </main>
  );
}

export default Desktop;
