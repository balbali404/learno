"use client";

import { useState } from "react";
import { Brain } from "lucide-react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { useStudentDashboardContext } from "./StudentContext";

const questions = [
  {
    key: "bio-cell",
    question: "What is the powerhouse of the cell?",
    options: ["Nucleus", "Mitochondria", "Ribosome", "Golgi Apparatus"],
    answer: 1,
    subject: "Biology 🌿",
    xp: 20,
  },
  {
    key: "math-percent",
    question: "What is 15% of 200?",
    options: ["25", "30", "35", "40"],
    answer: 1,
    subject: "Math 🔢",
    xp: 20,
  },
  {
    key: "history-ww2",
    question: "In which year did World War II end?",
    options: ["1943", "1944", "1945", "1946"],
    answer: 2,
    subject: "History 📜",
    xp: 20,
  },
];

export function DailyChallenge() {
  const { completeBrainChallenge, refresh } = useStudentDashboardContext();

  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const question = questions[questionIndex % questions.length];

  const handleSelect = async (optionIndex: number) => {
    if (selected !== null || isSaving) {
      return;
    }

    setSelected(optionIndex);
    const isCorrect = optionIndex === question.answer;

    if (isCorrect) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#6FA8DC", "#8FB8E0", "#A7C7E7", "#C2DFF5", "#D6EAF8"],
      });
    }

    setIsSaving(true);
    try {
      await completeBrainChallenge({
        challengeKey: `dashboard-${question.key}-${Date.now()}`,
        subject: question.subject,
        isCorrect,
        xpEarned: question.xp,
      });

      await refresh();
    } catch {
      toast.error("Could not save challenge result.");
    } finally {
      setIsSaving(false);
    }
  };

  const nextQuestion = () => {
    setQuestionIndex((index) => index + 1);
    setSelected(null);
  };

  return (
    <section
      className="rounded-2xl p-5"
      style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
    >
      <div className="mb-3 flex items-center gap-2">
        <Brain size={18} style={{ color: "#51B8B8" }} />
        <span className="text-sm font-bold" style={{ color: "#2F3A4A" }}>
          Daily Brain Challenge
        </span>
        <span
          className="ml-auto rounded-full px-2 py-0.5 text-xs"
          style={{ background: "#EAF4FB", color: "#000000" }}
        >
          +{question.xp} XP
        </span>
      </div>

      <p className="mb-3 text-sm" style={{ color: "#2F3A4A" }}>
        {question.question}
      </p>

      <div className="flex flex-col gap-2">
        {question.options.map((option, index) => {
          const isCorrect = index === question.answer;
          const isSelected = selected === index;

          let background = "#F7FBFF";
          let border = "#D6EAF8";

          if (selected !== null) {
            if (isCorrect) {
              background = "#E8F5E9";
              border = "#81C784";
            } else if (isSelected) {
              background = "#FDECEA";
              border = "#E57373";
            }
          }

          return (
            <button
              key={option}
              type="button"
              disabled={selected !== null || isSaving}
              onClick={() => void handleSelect(index)}
              className="rounded-xl px-3 py-2 text-left text-sm transition-all"
              style={{
                background,
                border: `1px solid ${border}`,
                color: "#2F3A4A",
              }}
            >
              {option}
            </button>
          );
        })}
      </div>

      {selected !== null ? (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p
            className="text-xs"
            style={{
              color: selected === question.answer ? "#388E3C" : "#D32F2F",
            }}
          >
            {selected === question.answer
              ? `🎉 Correct! +${question.xp} XP added.`
              : `❌ Not quite — the answer is ${question.options[question.answer]}.`}
          </p>

          <button
            type="button"
            onClick={nextQuestion}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #A7C7E7, #6FA8DC)" }}
          >
            Next
          </button>
        </div>
      ) : null}
    </section>
  );
}
