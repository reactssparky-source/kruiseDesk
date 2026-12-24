import WidgetContainer from "../components/WidgetContainer/WidgetContainer";
import Clock from "../widgets/Clock/Clock";
import Calendar from "../widgets/Calendar/Calendar";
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

      <WidgetContainer
        id="calendar"
        label="Calendar. Drag or use arrow keys to move. Home centres the calendar."
      >
        <Calendar />
      </WidgetContainer>
    </main>
  );
}

export default Desktop;