"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft, Trophy, Clock, Target, Zap, CheckCircle2, 
  XCircle, ChevronRight, RotateCcw, Award, TrendingUp, Star
} from "lucide-react";
import confetti from "canvas-confetti";

// Quiz data types
interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface Quiz {
  id: string;
  title: string;
  subject: string;
  emoji: string;
  difficulty: "Easy" | "Medium" | "Hard";
  questions: QuizQuestion[];
  timeLimit?: number; // in seconds
  xpReward: number;
}

// Mock quiz data
const quizzes: Quiz[] = [
  {
    id: "bio-101",
    title: "Cell Biology Fundamentals",
    subject: "Biology",
    emoji: "🧬",
    difficulty: "Easy",
    xpReward: 50,
    questions: [
      {
        id: 1,
        question: "What is the powerhouse of the cell?",
        options: ["Nucleus", "Mitochondria", "Ribosome", "Golgi apparatus"],
        correctAnswer: 1,
        explanation: "Mitochondria are known as the powerhouse of the cell because they produce ATP through cellular respiration."
      },
      {
        id: 2,
        question: "Which organelle is responsible for protein synthesis?",
        options: ["Lysosome", "Chloroplast", "Ribosome", "Vacuole"],
        correctAnswer: 2,
        explanation: "Ribosomes are the cellular structures responsible for protein synthesis through the process of translation."
      },
      {
        id: 3,
        question: "What is the function of the cell membrane?",
        options: [
          "Energy production",
          "Protein synthesis",
          "Controls what enters and exits the cell",
          "Stores genetic information"
        ],
        correctAnswer: 2,
        explanation: "The cell membrane acts as a selective barrier, controlling what substances can enter and exit the cell."
      },
      {
        id: 4,
        question: "Where is DNA stored in eukaryotic cells?",
        options: ["Cytoplasm", "Nucleus", "Mitochondria", "Cell wall"],
        correctAnswer: 1,
        explanation: "In eukaryotic cells, DNA is stored in the nucleus, which is enclosed by a nuclear membrane."
      },
      {
        id: 5,
        question: "What process do plant cells use to make food?",
        options: ["Respiration", "Photosynthesis", "Fermentation", "Digestion"],
        correctAnswer: 1,
        explanation: "Plants use photosynthesis to convert light energy, carbon dioxide, and water into glucose and oxygen."
      }
    ]
  },
  {
    id: "math-201",
    title: "Algebra Basics",
    subject: "Mathematics",
    emoji: "📐",
    difficulty: "Medium",
    xpReward: 75,
    questions: [
      {
        id: 1,
        question: "Solve for x: 2x + 5 = 13",
        options: ["x = 3", "x = 4", "x = 5", "x = 6"],
        correctAnswer: 1,
        explanation: "2x + 5 = 13 → 2x = 8 → x = 4"
      },
      {
        id: 2,
        question: "What is the slope of the line y = 3x - 2?",
        options: ["3", "-2", "1", "0"],
        correctAnswer: 0,
        explanation: "In the slope-intercept form y = mx + b, m represents the slope. Here, m = 3."
      },
      {
        id: 3,
        question: "Simplify: (x²)³",
        options: ["x⁵", "x⁶", "x⁹", "x⁸"],
        correctAnswer: 1,
        explanation: "When raising a power to another power, multiply the exponents: (x²)³ = x^(2×3) = x⁶"
      },
      {
        id: 4,
        question: "What is the value of x² - 4x + 4 when x = 3?",
        options: ["1", "2", "3", "4"],
        correctAnswer: 0,
        explanation: "(3)² - 4(3) + 4 = 9 - 12 + 4 = 1"
      }
    ]
  },
  {
    id: "hist-301",
    title: "World War II Timeline",
    subject: "History",
    emoji: "🌍",
    difficulty: "Hard",
    xpReward: 100,
    questions: [
      {
        id: 1,
        question: "In what year did World War II begin?",
        options: ["1937", "1939", "1941", "1943"],
        correctAnswer: 1,
        explanation: "World War II officially began on September 1, 1939, when Germany invaded Poland."
      },
      {
        id: 2,
        question: "Which battle is considered the turning point on the Eastern Front?",
        options: ["Battle of Britain", "Battle of Stalingrad", "Battle of the Bulge", "D-Day"],
        correctAnswer: 1,
        explanation: "The Battle of Stalingrad (1942-1943) marked a major turning point, ending German advances in the East."
      },
      {
        id: 3,
        question: "What was Operation Overlord?",
        options: [
          "The bombing of Pearl Harbor",
          "The D-Day invasion of Normandy",
          "The atomic bombing of Japan",
          "The Battle of Midway"
        ],
        correctAnswer: 1,
        explanation: "Operation Overlord was the codename for the Allied invasion of Normandy on June 6, 1944 (D-Day)."
      }
    ]
  },
  {
    id: "phys-101",
    title: "Newton's Laws of Motion",
    subject: "Physics",
    emoji: "⚡",
    difficulty: "Medium",
    xpReward: 75,
    questions: [
      {
        id: 1,
        question: "What does Newton's First Law state?",
        options: [
          "Force equals mass times acceleration",
          "An object at rest stays at rest unless acted upon",
          "Every action has an equal and opposite reaction",
          "Energy cannot be created or destroyed"
        ],
        correctAnswer: 1,
        explanation: "Newton's First Law (Law of Inertia) states that an object will remain at rest or in uniform motion unless acted upon by a force."
      },
      {
        id: 2,
        question: "According to F = ma, what happens to acceleration if mass doubles and force stays the same?",
        options: [
          "Acceleration doubles",
          "Acceleration halves",
          "Acceleration stays the same",
          "Acceleration quadruples"
        ],
        correctAnswer: 1,
        explanation: "Since F = ma, if F stays constant and m doubles, then a must be halved to maintain the equation."
      },
      {
        id: 3,
        question: "What is Newton's Third Law?",
        options: [
          "Objects resist changes in motion",
          "For every action, there is an equal and opposite reaction",
          "Force equals mass times acceleration",
          "Gravity is proportional to mass"
        ],
        correctAnswer: 1,
        explanation: "Newton's Third Law states that for every action force, there is an equal and opposite reaction force."
      }
    ]
  },
  {
    id: "eng-101",
    title: "Literary Devices",
    subject: "English",
    emoji: "📚",
    difficulty: "Easy",
    xpReward: 50,
    questions: [
      {
        id: 1,
        question: "What literary device compares two things using 'like' or 'as'?",
        options: ["Metaphor", "Simile", "Personification", "Alliteration"],
        correctAnswer: 1,
        explanation: "A simile is a comparison using 'like' or 'as', such as 'brave as a lion.'"
      },
      {
        id: 2,
        question: "What is personification?",
        options: [
          "Giving human qualities to non-human things",
          "Extreme exaggeration",
          "Repetition of consonant sounds",
          "A direct comparison"
        ],
        correctAnswer: 0,
        explanation: "Personification gives human characteristics to non-human objects or ideas, like 'the wind whispered.'"
      },
      {
        id: 3,
        question: "What is alliteration?",
        options: [
          "A comparison without using like or as",
          "Repetition of vowel sounds",
          "Repetition of consonant sounds at the beginning of words",
          "Extreme exaggeration"
        ],
        correctAnswer: 2,
        explanation: "Alliteration is the repetition of consonant sounds at the beginning of words, like 'Peter Piper picked.'"
      }
    ]
  }
];

type QuizState = "selection" | "inProgress" | "results";

export function QuizPage() {
  const [quizState, setQuizState] = useState<QuizState>("selection");
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);

  const startQuiz = (quiz: Quiz) => {
    setSelectedQuiz(quiz);
    setSelectedAnswers(new Array(quiz.questions.length).fill(null));
    setCurrentQuestionIndex(0);
    setQuizState("inProgress");
    setTimeElapsed(0);
    setShowExplanation(false);
  };

  const selectAnswer = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (selectedQuiz && currentQuestionIndex < selectedQuiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    if (selectedQuiz) {
      const score = selectedAnswers.filter((answer, idx) => 
        answer === selectedQuiz.questions[idx].correctAnswer
      ).length;
      
      // Show confetti if passed (60% or higher)
      if (score / selectedQuiz.questions.length >= 0.6) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    }
    setQuizState("results");
  };

  const resetQuiz = () => {
    setQuizState("selection");
    setSelectedQuiz(null);
    setCurrentQuestionIndex(0);
    setSelectedAnswers([]);
    setShowExplanation(false);
    setTimeElapsed(0);
  };

  const retakeQuiz = () => {
    if (selectedQuiz) {
      startQuiz(selectedQuiz);
    }
  };

  // Quiz Selection Screen
  if (quizState === "selection") {
    return (
      <div className="flex flex-col gap-6 pb-24">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <Link
                href="/student"
                className="p-2 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={2} />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Quizzes</h1>
                <p className="text-sm text-gray-500 mt-0.5">Test your knowledge and earn XP</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 px-3 py-2 rounded-lg">
            <Trophy className="w-4 h-4 text-blue-600" strokeWidth={2} />
            <span className="text-sm font-semibold text-blue-600">
              {quizzes.reduce((sum, q) => sum + q.xpReward, 0)} XP Available
            </span>
          </div>
        </div>

        {/* Quiz Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((quiz) => {
            const difficultyStyles = {
              Easy: "bg-green-50 text-green-700 border-green-200",
              Medium: "bg-amber-50 text-amber-700 border-amber-200",
              Hard: "bg-red-50 text-red-700 border-red-200"
            };

            const subjectColors: Record<string, string> = {
              Biology: "bg-teal-500",
              Mathematics: "bg-blue-500",
              History: "bg-amber-500",
              Physics: "bg-violet-500",
              English: "bg-rose-500"
            };
            const color = subjectColors[quiz.subject] || "bg-blue-500";

            return (
              <motion.div
                key={quiz.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 hover:shadow-md transition-all flex flex-col"
              >
                {/* Card Header */}
                <div className="relative h-32 bg-gray-50 flex items-center justify-center border-b border-gray-100">
                  <div className={`absolute top-0 left-0 right-0 h-0.5 ${color}`} />
                  <span className="text-5xl">{quiz.emoji}</span>
                  
                  <div className="absolute top-3 right-3">
                    <div className={`text-[10px] font-medium px-2 py-1 rounded border ${difficultyStyles[quiz.difficulty]}`}>
                      {quiz.difficulty}
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="mb-3">
                    <span className="text-xs text-gray-500">{quiz.subject}</span>
                    <h3 className="text-sm font-semibold text-gray-800 mt-0.5 leading-tight">
                      {quiz.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                    <div className="flex items-center gap-1">
                      <Target className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>{quiz.questions.length} questions</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-500" strokeWidth={2} />
                      <span className="font-semibold text-amber-600">+{quiz.xpReward} XP</span>
                    </div>
                  </div>

                  <button
                    onClick={() => startQuiz(quiz)}
                    className={`w-full ${color} text-white rounded-lg py-2 px-4 text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2 mt-auto`}
                  >
                    Start Quiz
                    <ChevronRight className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // Quiz In Progress
  if (quizState === "inProgress" && selectedQuiz) {
    const currentQuestion = selectedQuiz.questions[currentQuestionIndex];
    const selectedAnswer = selectedAnswers[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    const progress = ((currentQuestionIndex + 1) / selectedQuiz.questions.length) * 100;

    const subjectColors: Record<string, string> = {
      Biology: "bg-teal-500",
      Mathematics: "bg-blue-500",
      History: "bg-amber-500",
      Physics: "bg-violet-500",
      English: "bg-rose-500"
    };
    const color = subjectColors[selectedQuiz.subject] || "bg-blue-500";

    return (
      <div className="max-w-3xl mx-auto flex flex-col gap-6 pb-24">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={resetQuiz}
              className="p-2 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={2} />
            </button>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">{selectedQuiz.title}</h2>
              <p className="text-xs text-gray-500">
                Question {currentQuestionIndex + 1} of {selectedQuiz.questions.length}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-600">Progress</span>
            <span className="text-xs font-semibold text-gray-800">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
              className={color}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white border border-gray-200 rounded-xl p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              {currentQuestion.question}
            </h3>

            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrectAnswer = index === currentQuestion.correctAnswer;
                const showCorrect = showExplanation && isCorrectAnswer;
                const showIncorrect = showExplanation && isSelected && !isCorrect;

                let optionStyle = "bg-white border-gray-200 hover:border-gray-300 text-gray-700";
                if (showCorrect) {
                  optionStyle = "bg-green-50 border-green-500 text-green-900";
                } else if (showIncorrect) {
                  optionStyle = "bg-red-50 border-red-500 text-red-900";
                } else if (isSelected) {
                  optionStyle = "bg-blue-50 border-blue-500 text-blue-900";
                }

                return (
                  <button
                    key={index}
                    onClick={() => !showExplanation && selectAnswer(index)}
                    disabled={showExplanation}
                    className={`w-full text-left border-2 rounded-lg p-4 transition-all ${optionStyle} ${
                      showExplanation ? "cursor-not-allowed" : "cursor-pointer"
                    } flex items-center justify-between group`}
                  >
                    <span className="text-sm font-medium">{option}</span>
                    {showCorrect && <CheckCircle2 className="w-5 h-5 text-green-600" strokeWidth={2} />}
                    {showIncorrect && <XCircle className="w-5 h-5 text-red-600" strokeWidth={2} />}
                  </button>
                );
              })}
            </div>

            {/* Explanation */}
            <AnimatePresence>
              {showExplanation && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-lg"
                >
                  <div className="flex items-start gap-2">
                    <div className={`p-1 rounded ${isCorrect ? "bg-green-100" : "bg-amber-100"}`}>
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600" strokeWidth={2} />
                      ) : (
                        <Target className="w-4 h-4 text-amber-600" strokeWidth={2} />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-gray-800 mb-1">
                        {isCorrect ? "Correct! 🎉" : "Not quite..."}
                      </p>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {currentQuestion.explanation}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Next Button */}
            {showExplanation && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={nextQuestion}
                className={`w-full mt-4 ${color} text-white rounded-lg py-3 px-4 text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2`}
              >
                {currentQuestionIndex < selectedQuiz.questions.length - 1 ? "Next Question" : "Finish Quiz"}
                <ChevronRight className="w-4 h-4" strokeWidth={2} />
              </motion.button>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // Results Screen
  if (quizState === "results" && selectedQuiz) {
    const score = selectedAnswers.filter((answer, idx) => 
      answer === selectedQuiz.questions[idx].correctAnswer
    ).length;
    const percentage = Math.round((score / selectedQuiz.questions.length) * 100);
    const passed = percentage >= 60;

    const subjectColors: Record<string, string> = {
      Biology: "bg-teal-500",
      Mathematics: "bg-blue-500",
      History: "bg-amber-500",
      Physics: "bg-violet-500",
      English: "bg-rose-500"
    };
    const color = subjectColors[selectedQuiz.subject] || "bg-blue-500";

    return (
      <div className="max-w-2xl mx-auto flex flex-col gap-6 pb-24">
        {/* Results Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-gray-200 rounded-xl p-8 text-center"
        >
          <div className={`w-20 h-20 mx-auto mb-4 ${color} rounded-full flex items-center justify-center`}>
            {passed ? (
              <Trophy className="w-10 h-10 text-white" strokeWidth={2} />
            ) : (
              <TrendingUp className="w-10 h-10 text-white" strokeWidth={2} />
            )}
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {passed ? "Great Job! 🎉" : "Keep Practicing! 💪"}
          </h2>
          <p className="text-sm text-gray-600 mb-6">
            {passed 
              ? "You've mastered this quiz!" 
              : "Review the material and try again"}
          </p>

          {/* Score Display */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
              <p className="text-2xl font-bold text-gray-900">{score}/{selectedQuiz.questions.length}</p>
              <p className="text-xs text-gray-500 mt-1">Correct</p>
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
              <p className="text-2xl font-bold text-gray-900">{percentage}%</p>
              <p className="text-xs text-gray-500 mt-1">Score</p>
            </div>
            <div className="bg-amber-50 border border-amber-100 rounded-lg p-4">
              <p className="text-2xl font-bold text-amber-600">+{passed ? selectedQuiz.xpReward : Math.round(selectedQuiz.xpReward * 0.5)}</p>
              <p className="text-xs text-gray-500 mt-1">XP Earned</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={retakeQuiz}
              className="flex-1 bg-white border border-gray-200 text-gray-700 rounded-lg py-3 px-4 text-sm font-medium hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={2} />
              Retake Quiz
            </button>
            <button
              onClick={resetQuiz}
              className={`flex-1 ${color} text-white rounded-lg py-3 px-4 text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2`}
            >
              <Award className="w-4 h-4" strokeWidth={2} />
              More Quizzes
            </button>
          </div>
        </motion.div>

        {/* Review Answers */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500" strokeWidth={2} />
            Review Your Answers
          </h3>

          <div className="space-y-4">
            {selectedQuiz.questions.map((question, idx) => {
              const userAnswer = selectedAnswers[idx];
              const isCorrect = userAnswer === question.correctAnswer;

              return (
                <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-1.5 rounded ${isCorrect ? "bg-green-100" : "bg-red-100"}`}>
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600" strokeWidth={2} />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" strokeWidth={2} />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800 mb-2">
                        {idx + 1}. {question.question}
                      </p>
                      <p className="text-xs text-gray-600 mb-1">
                        <span className="font-medium">Your answer:</span>{" "}
                        {userAnswer !== null ? question.options[userAnswer] : "Not answered"}
                      </p>
                      {!isCorrect && (
                        <p className="text-xs text-green-700 mb-2">
                          <span className="font-medium">Correct answer:</span>{" "}
                          {question.options[question.correctAnswer]}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 italic">{question.explanation}</p>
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
