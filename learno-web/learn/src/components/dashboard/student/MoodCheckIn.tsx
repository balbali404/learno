"use client";

import { useState } from "react";

const moods = ["😴", "😐", "🙂", "😊", "🤩"];
const moodLabels = ["Exhausted", "Meh", "Okay", "Good", "Amazing"];

export function MoodCheckIn() {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <section
      className="flex flex-wrap items-center gap-4 rounded-2xl p-4"
      style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
    >
      <span className="text-sm font-semibold" style={{ color: "#2F3A4A" }}>
        How are you feeling today?
      </span>

      <div className="flex gap-2">
        {moods.map((mood, index) => (
          <button
            key={mood + index}
            type="button"
            onClick={() => setSelected(index)}
            title={moodLabels[index]}
            className="flex h-9 w-9 items-center justify-center rounded-full text-xl transition-transform hover:scale-110"
            style={{
              background: selected === index ? "#EAF4FB" : "transparent",
              border:
                selected === index
                  ? "2px solid #6FA8DC"
                  : "2px solid transparent",
            }}
          >
            {mood}
          </button>
        ))}
      </div>

      {selected !== null ? (
        <span className="ml-auto text-xs" style={{ color: "#8FB8E0" }}>
          Feeling {moodLabels[selected]} — noted! ✨
        </span>
      ) : null}
    </section>
  );
}
