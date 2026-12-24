import WidgetContainer from "../components/WidgetContainer/WidgetContainer";
import Clock from "../widgets/Clock/Clock";
import "./Desktop.css";

function Desktop() {
  return (
    <main className="desktop">
      <WidgetContainer
        id="clock"
        label="Clock. Drag or use arrow keys to move. Home centres the clock."
      >
        <Clock />
      </WidgetContainer>
    </main>
  );
}

export default Desktop;