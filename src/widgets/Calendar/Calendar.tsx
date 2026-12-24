import { useEffect, useState } from "react";
import "./Calendar.css";

const weekdays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function Calendar() {
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    let timer: number;

    function scheduleUpdate() {
      const now = new Date();

      const midnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1
      );

      timer = window.setTimeout(() => {
        setToday(new Date());
        scheduleUpdate();
      }, midnight.getTime() - now.getTime());
    }

    function refresh() {
      window.clearTimeout(timer);
      setToday(new Date());
      scheduleUpdate();
    }

    scheduleUpdate();

    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const year = today.getFullYear();
  const month = today.getMonth();

  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const totalDays = new Date(year, month + 1, 0).getDate();

  const monthName = today.toLocaleDateString("en-GB", {
    month: "long",
  });

  return (
    <section
      className="calendar"
      aria-label={`${monthName} ${year}`}
    >
      <div className="calendar-header">
        <h2>{monthName}</h2>
        <span>{year}</span>
      </div>

      <div className="calendar-grid">
        {weekdays.map((day) => (
          <span key={day} className="calendar-weekday">
            {day}
          </span>
        ))}

        {Array.from({ length: firstDay }, (_, index) => (
          <span key={`empty-${index}`} aria-hidden="true" />
        ))}

        {Array.from({ length: totalDays }, (_, index) => {
          const date = index + 1;
          const isToday = date === today.getDate();

          return (
            <span
              key={date}
              className={`calendar-day${isToday ? " today" : ""}`}
              aria-current={isToday ? "date" : undefined}
            >
              {date}
            </span>
          );
        })}
      </div>
    </section>
  );
}

export default Calendar;