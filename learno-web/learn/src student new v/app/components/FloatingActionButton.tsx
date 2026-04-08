import { useState } from "react";
import { Plus, BookOpen, Brain, Target, X } from "lucide-react";
import { useNavigate } from "react-router";

const actions = [
  { icon: BookOpen, label: "My Lessons", path: "/lessons" },
  { icon: Brain, label: "Brain Challenge", path: "/" },
  { icon: Target, label: "Progress", path: "/progress" },
];

export function FloatingActionButton() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="flex flex-col items-end gap-2 mb-1">
          {actions.map(({ icon: Icon, label, path }) => (
            <button
              key={label}
              onClick={() => {
                navigate(path);
                setOpen(false);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-full shadow-lg text-sm font-medium transition-all hover:scale-105"
              style={{
                background: "#FFFFFF",
                color: "#2F3A4A",
                border: "1px solid #C2DFF5",
              }}
            >
              <Icon size={15} style={{ color: "#51B8B8" }} />
              {label}
            </button>
          ))}
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="w-13 h-13 rounded-full shadow-xl flex items-center justify-center transition-all hover:scale-105"
        style={{
          background: "linear-gradient(135deg, #51B8B8, #A7C7E7)",
          width: 52,
          height: 52,
        }}
      >
        {open ? <X size={20} color="white" /> : <Plus size={22} color="white" />}
      </button>
    </div>
  );
}
