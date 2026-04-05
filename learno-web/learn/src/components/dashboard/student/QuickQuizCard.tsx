import Link from "next/link";
import { Trophy, Target, ChevronRight, Zap } from "lucide-react";

export function QuickQuizCard() {

  const featuredQuizzes = [
    {
      emoji: "🧬",
      subject: "Biology",
      title: "Cell Biology",
      questions: 5,
      xp: 50,
      color: "bg-teal-500"
    },
    {
      emoji: "📐",
      subject: "Mathematics",
      title: "Algebra Basics",
      questions: 4,
      xp: 75,
      color: "bg-blue-500"
    },
    {
      emoji: "📚",
      subject: "English",
      title: "Literary Devices",
      questions: 3,
      xp: 50,
      color: "bg-rose-500"
    }
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-50">
            <Trophy className="w-4 h-4 text-blue-600" strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">Quick Quiz</h3>
            <p className="text-xs text-gray-500">Test your knowledge</p>
          </div>
        </div>
        <Link
          href="/student/quizzes"
          className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          View all
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
        </Link>
      </div>

      {/* Featured Quizzes */}
      <div className="space-y-2">
        {featuredQuizzes.map((quiz, index) => (
          <Link
            key={index}
            href="/student/quizzes"
            className="w-full flex items-center gap-3 p-3 bg-gray-50 border border-gray-100 rounded-lg hover:border-gray-200 hover:bg-white transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-white border border-gray-100 flex items-center justify-center text-xl shrink-0">
              {quiz.emoji}
            </div>
            
            <div className="flex-1 text-left min-w-0">
              <p className="text-xs font-semibold text-gray-800 truncate">{quiz.title}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] text-gray-500">{quiz.subject}</span>
                <span className="text-[10px] text-gray-300">•</span>
                <span className="text-[10px] text-gray-500 flex items-center gap-0.5">
                  <Target className="w-2.5 h-2.5" strokeWidth={2} />
                  {quiz.questions}q
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-0.5 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded">
                <Zap className="w-2.5 h-2.5 text-amber-500" strokeWidth={2} />
                <span className="text-[10px] font-semibold text-amber-600">+{quiz.xp}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" strokeWidth={2} />
            </div>
          </Link>
        ))}
      </div>

      {/* CTA */}
      <Link
        href="/student/quizzes"
        className="w-full mt-3 bg-blue-500 text-white rounded-lg py-2.5 px-4 text-sm font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
      >
        <Trophy className="w-4 h-4" strokeWidth={2} />
        Browse All Quizzes
      </Link>
    </div>
  );
}
