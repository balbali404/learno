import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, BookOpen, Target, Brain, Pencil, X } from "lucide-react";

const actions = [
  { icon: Target,   label: "Focus Mode",      color: "bg-blue-500 hover:bg-blue-600",   shadow: "shadow-blue-200"   },
  { icon: BookOpen, label: "Quick Lesson",     color: "bg-teal-500 hover:bg-teal-600",   shadow: "shadow-teal-200"   },
  { icon: Brain,    label: "Brain Challenge",  color: "bg-violet-500 hover:bg-violet-600", shadow: "shadow-violet-200" },
  { icon: Pencil,   label: "Take Notes",       color: "bg-amber-500 hover:bg-amber-600", shadow: "shadow-amber-200"  },
];

export function FloatingActionButton() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {/* Action items */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-end gap-2"
          >
            {actions.map((action, i) => (
              <motion.div
                key={action.label}
                initial={{ opacity: 0, y: 12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.9 }}
                transition={{ delay: i * 0.05, duration: 0.2 }}
                className="flex items-center gap-2"
              >
                {/* Label */}
                <div className="bg-gray-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-sm whitespace-nowrap">
                  {action.label}
                </div>

                {/* Icon button */}
                <button
                  className={`w-10 h-10 rounded-xl ${action.color} text-white flex items-center justify-center shadow-md ${action.shadow} transition-colors`}
                >
                  <action.icon size={17} strokeWidth={2} />
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main FAB */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-12 h-12 rounded-xl bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-200 transition-colors"
      >
        <motion.div
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.25 }}
        >
          {open ? <X size={20} strokeWidth={2.5} /> : <Plus size={20} strokeWidth={2.5} />}
        </motion.div>
      </button>
    </div>
  );
}
