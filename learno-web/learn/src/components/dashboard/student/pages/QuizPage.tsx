"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, RotateCcw, Trophy, XCircle } from "lucide-react";
import confetti from "canvas-confetti";
import { useStudentDashboardContext } from "../StudentContext";

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
}

interface QuizTemplate {
  id: string;
  title: string;
  subject: string;
  xpReward: number;
  questions: QuizQuestion[];
}

const QUIZZES: QuizTemplate[] = [
  {
    id: "bio-quick",
    title: "Cell Biology Quick Check",
    subject: "Biology",
    xpReward: 60,
    questions: [
      {
        id: 1,
        question: "What is the powerhouse of the cell?",
        options: ["Nucleus", "Mitochondria", "Ribosome", "Cytoplasm"],
        correctAnswer: 1,
      },
      {
        id: 2,
        question: "DNA is mainly stored in which organelle?",
        options: ["Golgi", "Nucleus", "Lysosome", "Membrane"],
        correctAnswer: 1,
      },
      {
        id: 3,
        question: "Ribosomes are responsible for:",
        options: ["Protein synthesis", "Energy storage", "Cell division", "Digestion"],
        correctAnswer: 0,
      },
    ],
  },
  {
    id: "math-quick",
    title: "Algebra Warmup",
    subject: "Mathematics",
    xpReward: 70,
    questions: [
      {
        id: 1,
        question: "Solve: 2x + 6 = 14",
        options: ["x = 2", "x = 3", "x = 4", "x = 5"],
        correctAnswer: 2,
      },
      {
        id: 2,
        question: "Simplify: (x^2)^3",
        options: ["x^5", "x^6", "x^8", "x^9"],
        correctAnswer: 1,
      },
      {
        id: 3,
        question: "Slope of y = 4x - 1 is:",
        options: ["-1", "0", "1", "4"],
        correctAnswer: 3,
      },
    ],
  },
];

type QuizState = "selection" | "inProgress" | "results";

export function QuizPage() {
  const { completeBrainChallenge, refresh } = useStudentDashboardContext();

  const [state, setState] = useState<QuizState>("selection");
  const [selectedQuiz, setSelectedQuiz] = useState<QuizTemplate | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const score = useMemo(() => {
    if (!selectedQuiz) return 0;
    return answers.filter((answer, index) => answer === selectedQuiz.questions[index].correctAnswer)
      .length;
  }, [answers, selectedQuiz]);

  const percentage = useMemo(() => {
    if (!selectedQuiz || selectedQuiz.questions.length === 0) return 0;
    return Math.round((score / selectedQuiz.questions.length) * 100);
  }, [score, selectedQuiz]);

  const startQuiz = (quiz: QuizTemplate) => {
    setSelectedQuiz(quiz);
    setCurrentQuestionIndex(0);
    setAnswers(new Array(quiz.questions.length).fill(null));
    setSubmitError(null);
    setState("inProgress");
  };

  const answerCurrent = (answerIndex: number) => {
    if (!selectedQuiz) return;
    const next = [...answers];
    next[currentQuestionIndex] = answerIndex;
    setAnswers(next);
  };

  const goNext = () => {
    if (!selectedQuiz) return;
    if (currentQuestionIndex < selectedQuiz.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      return;
    }
    void finishQuiz();
  };

  const finishQuiz = async () => {
    if (!selectedQuiz) return;

    const correctAnswers = answers.filter((answer, index) => answer === selectedQuiz.questions[index].correctAnswer).length;
    const pct = Math.round((correctAnswers / selectedQuiz.questions.length) * 100);
    const earnedXp = Math.max(10, Math.round((selectedQuiz.xpReward * pct) / 100));

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await completeBrainChallenge({
        challengeKey: `quiz-${selectedQuiz.id}`,
        subject: selectedQuiz.subject,
        isCorrect: pct >= 60,
        xpEarned: earnedXp,
      });
      await refresh();

      if (pct >= 60) {
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
      setState("results");
    } catch {
      setSubmitError("Could not save quiz result. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetQuiz = () => {
    setState("selection");
    setSelectedQuiz(null);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setSubmitError(null);
  };

  if (state === "selection") {
    return (
      <div className="flex flex-col gap-6 pb-24">
        <div className="flex items-center gap-3">
          <Link
            href="/student"
            className="p-2 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Quizzes</h1>
            <p className="text-sm text-gray-500 mt-0.5">Complete quizzes and save XP to your profile.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {QUIZZES.map((quiz) => (
            <div key={quiz.id} className="bg-white border border-gray-200 rounded-xl p-5">
              <p className="text-xs text-gray-500">{quiz.subject}</p>
              <h3 className="text-sm font-semibold text-gray-800 mt-0.5">{quiz.title}</h3>
              <div className="mt-3 text-xs text-gray-500 flex items-center justify-between">
                <span>{quiz.questions.length} questions</span>
                <span className="text-amber-600 font-semibold">+{quiz.xpReward} XP max</span>
              </div>
              <button
                type="button"
                onClick={() => startQuiz(quiz)}
                className="mt-4 w-full rounded-lg bg-blue-500 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-600"
              >
                Start Quiz
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (state === "inProgress" && selectedQuiz) {
    const question = selectedQuiz.questions[currentQuestionIndex];
    const selectedAnswer = answers[currentQuestionIndex];

    return (
      <div className="max-w-3xl mx-auto flex flex-col gap-6 pb-24">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{selectedQuiz.title}</h2>
            <p className="text-xs text-gray-500">
              Question {currentQuestionIndex + 1} of {selectedQuiz.questions.length}
            </p>
          </div>
          <button
            type="button"
            onClick={resetQuiz}
            className="text-xs rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-600 hover:bg-gray-50"
          >
            Exit
          </button>
        </div>

        {submitError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        ) : null}

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">{question.question}</h3>
          <div className="space-y-2">
            {question.options.map((option, index) => {
              const active = selectedAnswer === index;
              return (
                <button
                  key={`${question.id}-${index}`}
                  type="button"
                  onClick={() => answerCurrent(index)}
                  className={`w-full text-left rounded-lg border px-4 py-3 text-sm transition-colors ${
                    active
                      ? "border-blue-500 bg-blue-50 text-blue-900"
                      : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNext}
            disabled={selectedAnswer === null || isSubmitting}
            className="mt-4 w-full rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-60"
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 size={14} className="animate-spin" /> Saving result...
              </span>
            ) : currentQuestionIndex < selectedQuiz.questions.length - 1 ? (
              "Next Question"
            ) : (
              "Finish Quiz"
            )}
          </button>
        </div>
      </div>
    );
  }

  if (state === "results" && selectedQuiz) {
    const passed = percentage >= 60;
    const earnedXp = Math.max(10, Math.round((selectedQuiz.xpReward * percentage) / 100));

    return (
      <div className="max-w-2xl mx-auto flex flex-col gap-6 pb-24">
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-500 flex items-center justify-center">
            <Trophy className="w-8 h-8 text-white" strokeWidth={2} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">
            {passed ? "Great Job" : "Keep Practicing"}
          </h2>
          <p className="text-sm text-gray-500 mb-6">Your quiz result was saved to your student XP profile.</p>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xl font-bold text-gray-900">{score}/{selectedQuiz.questions.length}</p>
              <p className="text-[11px] text-gray-500">Correct</p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xl font-bold text-gray-900">{percentage}%</p>
              <p className="text-[11px] text-gray-500">Score</p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-xl font-bold text-amber-700">+{earnedXp}</p>
              <p className="text-[11px] text-gray-500">XP</p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => startQuiz(selectedQuiz)}
              className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 inline-flex items-center justify-center gap-2"
            >
              <RotateCcw size={14} /> Retake
            </button>
            <button
              type="button"
              onClick={resetQuiz}
              className="flex-1 rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-600"
            >
              More Quizzes
            </button>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Review Answers</h3>
          <div className="space-y-3">
            {selectedQuiz.questions.map((question, index) => {
              const userAnswer = answers[index];
              const correct = userAnswer === question.correctAnswer;
              return (
                <div key={question.id} className="rounded-lg border border-gray-200 p-3">
                  <div className="flex items-start gap-2">
                    {correct ? (
                      <CheckCircle2 size={16} className="text-green-600 mt-0.5" />
                    ) : (
                      <XCircle size={16} className="text-red-600 mt-0.5" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-800">{question.question}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Your answer: {userAnswer !== null ? question.options[userAnswer] : "Not answered"}
                      </p>
                      {!correct ? (
                        <p className="text-xs text-green-700 mt-0.5">Correct: {question.options[question.correctAnswer]}</p>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
