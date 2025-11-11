import React, { useEffect, useMemo, useState } from "react";
import { addDays, format, isBefore, set } from "date-fns";
import { toZonedTime, fromZonedTime } from "date-fns-tz";
import "./BookingCalendar.css";


const UK_TZ = "Europe/London";
const USER_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;


const bookingDataUK = {
  Sat: { slots: ["10:00", "10:30", "11:00"] },
  Sun: { slots: ["14:00", "14:30", "15:00"] },
  Mon: { slots: ["18:00", "18:30", "19:00"] },
};

const bookedLocal = {
  
};


function toISODateKey(d) {
  return format(d, "yyyy-MM-dd");
}
function toLocalTimeLabel(d) {
  return format(d, "hh:mm a"); // 12-hr
}


function buildRange(startOffset) {
  const base = new Date();
  return Array.from({ length: 7 }, (_, i) => addDays(base, i + 1 + startOffset));
}


function convertWeekToLocalBuckets(days) {
  const buckets = new Map();

  days.forEach((localDay) => {
    const ukWeekday = format(
      toZonedTime(fromZonedTime(localDay, USER_TZ), UK_TZ),
      "EEE"
    );

    const ukSlots = bookingDataUK[ukWeekday]?.slots ?? [];
    ukSlots.forEach((hhmm) => {
      const [h, m] = hhmm.split(":").map(Number);

      const ukWallDate = toZonedTime(fromZonedTime(localDay, USER_TZ), UK_TZ);
      const ukDateTime = set(ukWallDate, {
        hours: h,
        minutes: m,
        seconds: 0,
        milliseconds: 0,
      });

      const utc = fromZonedTime(ukDateTime, UK_TZ);
      const local = toZonedTime(utc, USER_TZ);

      const key = toISODateKey(local);
      if (!buckets.has(key)) {
        buckets.set(key, {
          dayLabel: format(local, "EEE"),
          dateLabel: format(local, "d"),
          items: [],
        });
      }
      buckets.get(key).items.push({
        localDateKey: key,
        localTimeLabel: toLocalTimeLabel(local),
        fullLocal: local,
        specialistTime: `${hhmm} UK`,
      });
    });
  });

  // Ensure all 7 days exist in buckets even if “No Slots”
  days.forEach((d) => {
    const key = toISODateKey(d);
    if (!buckets.has(key)) {
      buckets.set(key, {
        dayLabel: format(d, "EEE"),
        dateLabel: format(d, "d"),
        items: [],
      });
    }
  });

  return Array.from(buckets.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([key, value]) => ({ key, ...value }));
}

export default function BookingCalendar() {
  const [startOffset, setStartOffset] = useState(0);
  const [selected, setSelected] = useState([]);

  const days = useMemo(() => buildRange(startOffset), [startOffset]);
  const buckets = useMemo(() => convertWeekToLocalBuckets(days), [days]);

  const now = new Date();
  const disableBefore = addDays(now, 1); // 24h lockout

  const isDisabled = (d) => isBefore(d, disableBefore);
  const isSelected = (s) =>
    selected.some((x) => x.fullLocal.getTime() === s.fullLocal.getTime());
  const isBooked = (dateKey, timeLabel) =>
    bookedLocal[dateKey]?.[timeLabel] === "booked";

  function toggleSlot(slot) {
    if (isDisabled(slot.fullLocal) || isBooked(slot.localDateKey, slot.localTimeLabel)) return;

    setSelected((prev) => {
      const exists = prev.find((x) => x.fullLocal.getTime() === slot.fullLocal.getTime());
      if (exists) return prev.filter((x) => x.fullLocal.getTime() !== slot.fullLocal.getTime());
      if (prev.length >= 15) {
        alert("You can select a maximum of 15 slots.");
        return prev;
      }
      return [...prev, slot];
    });
  }

  function handleBook() {
    if (selected.length < 1) {
      alert("Please select at least one slot.");
      return;
    }
    const payload = selected.map((s) => ({
      selectedSlot: s.fullLocal.toISOString(),
      displayTime: format(s.fullLocal, "HH:mm"),
      specialistTime: s.specialistTime,
    }));
    console.log(payload);
  }

  return (
    <div className="calendar-wrap">
      <div className="toolbar">
        <div className="title">Booking Calendar</div>
        <div className="spacer" />
        <button
          className="nav-btn"
          onClick={() => setStartOffset((o) => Math.max(0, o - 7))}
          disabled={startOffset <= 0}
          aria-label="Previous 7 days"
        >
          ← Prev
        </button>
        <button
          className="nav-btn"
          onClick={() => setStartOffset((o) => Math.min(56 - 7, o + 7))}
          disabled={startOffset >= 49}
          aria-label="Next 7 days"
        >
          Next →
        </button>
      </div>

      <div className="grid">
        {buckets.map(({ key, dayLabel, dateLabel, items }) => (
          <div key={key} className="col">
            <div className="col-head">
              <div className="day">{dayLabel}</div>
              <div className="date">{dateLabel}</div>
            </div>

            {items.length === 0 ? (
              <div className="no-slots">No Slots</div>
            ) : (
              items.map((slot, idx) => {
                const disabled = isDisabled(slot.fullLocal);
                const booked = isBooked(slot.localDateKey, slot.localTimeLabel);
                const selectedState = isSelected(slot);

                const className = [
                  "slot-btn",
                  disabled ? "is-disabled" : "",
                  booked ? "is-booked" : "",
                  selectedState ? "is-selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <button
                    key={idx}
                    className={className}
                    onClick={() => toggleSlot(slot)}
                    disabled={disabled || booked}
                    aria-pressed={selectedState}
                    aria-label={`${slot.localTimeLabel} ${disabled ? "(disabled)" : ""} ${
                      booked ? "(booked)" : ""
                    }`.trim()}
                  >
                    {slot.localTimeLabel}
                  </button>
                );
              })
            )}
          </div>
        ))}
      </div>

      <div className="footer">
        <div className="selected">
          {selected.length > 0 ? (
            <>
              <div className="selected-title">Selected:</div>
              <div className="chips">
                {selected
                  .sort((a, b) => a.fullLocal - b.fullLocal)
                  .map((s, i) => (
                    <span className="chip" key={i}>
                      {format(s.fullLocal, "EEE d, hh:mm a")}
                    </span>
                  ))}
              </div>
            </>
          ) : (
            <div className="selected-muted">No slots selected</div>
          )}
        </div>
        <button className="book-btn" onClick={handleBook} disabled={selected.length === 0}>
          Book Now
        </button>
      </div>
    </div>
  );
}
