import { useState } from "react";
import {
  User,
  Bell,
  Palette,
  BookOpen,
  Shield,
  LogOut,
  Camera,
  ChevronRight,
  Check,
  Moon,
  Sun,
  Globe,
  Volume2,
  VolumeX,
  Smartphone,
  Mail,
  Lock,
  Trash2,
  Save,
  Zap,
  Clock,
  Target,
  Eye,
  EyeOff,
} from "lucide-react";

// ── Palette ───────────────────────────────────────────────────
const P = {
  bg: "#F7FBFF",
  s1: "#EAF4FB",
  s2: "#D6EAF8",
  s3: "#C2DFF5",
  s4: "#A7C7E7",
  accent: "#6FA8DC",
  teal: "#51B8B8",
  text: "#2F3A4A",
  muted: "#8FB8E0",
  subtle: "#9BB0C6",
};

// ── Reusable Toggle ───────────────────────────────────────────
function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      onClick={onChange}
      style={{
        width: 44,
        height: 24,
        borderRadius: 99,
        background: checked
          ? `linear-gradient(90deg, ${P.teal}, ${P.accent})`
          : P.s3,
        border: "none",
        cursor: "pointer",
        position: "relative",
        transition: "background 0.25s",
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 3,
          left: checked ? 23 : 3,
          width: 18,
          height: 18,
          borderRadius: "50%",
          background: "#fff",
          boxShadow: "0 1px 4px rgba(0,0,0,0.18)",
          transition: "left 0.25s",
          display: "block",
        }}
      />
    </button>
  );
}

// ── Section wrapper ───────────────────────────────────────────
function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h2
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: P.teal,
          textTransform: "uppercase",
          letterSpacing: 1,
          marginBottom: 12,
        }}
      >
        {title}
      </h2>
      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          border: `1px solid ${P.s2}`,
          boxShadow: "0 2px 12px rgba(111,168,220,0.07)",
          overflow: "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ── Row variants ──────────────────────���───────────────────────
function ToggleRow({
  icon: Icon,
  label,
  description,
  value,
  onChange,
  iconColor = P.teal,
}: {
  icon: any;
  label: string;
  description?: string;
  value: boolean;
  onChange: () => void;
  iconColor?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 20px",
        borderBottom: `1px solid ${P.s1}`,
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: `${iconColor}18`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon size={17} color={iconColor} />
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: P.text }}>{label}</p>
        {description && (
          <p style={{ fontSize: 11, color: P.subtle, marginTop: 1 }}>
            {description}
          </p>
        )}
      </div>
      <Toggle checked={value} onChange={onChange} />
    </div>
  );
}

function LinkRow({
  icon: Icon,
  label,
  description,
  value,
  danger = false,
  iconColor = P.teal,
  onClick,
}: {
  icon: any;
  label: string;
  description?: string;
  value?: string;
  danger?: boolean;
  iconColor?: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 20px",
        borderBottom: `1px solid ${P.s1}`,
        width: "100%",
        background: "none",
        border: "none",
        borderBottom: `1px solid ${P.s1}` as any,
        cursor: "pointer",
        textAlign: "left",
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) =>
        ((e.currentTarget as HTMLButtonElement).style.background = P.bg)
      }
      onMouseLeave={(e) =>
        ((e.currentTarget as HTMLButtonElement).style.background = "none")
      }
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: danger ? "#FFF0F0" : `${iconColor}18`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon size={17} color={danger ? "#EF4444" : iconColor} />
      </div>
      <div style={{ flex: 1 }}>
        <p
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: danger ? "#EF4444" : P.text,
          }}
        >
          {label}
        </p>
        {description && (
          <p style={{ fontSize: 11, color: P.subtle, marginTop: 1 }}>
            {description}
          </p>
        )}
      </div>
      {value && (
        <span style={{ fontSize: 12, color: P.subtle, marginRight: 4 }}>
          {value}
        </span>
      )}
      <ChevronRight size={15} color={danger ? "#EF4444" : P.subtle} />
    </button>
  );
}

function Divider() {
  return (
    <div style={{ height: 1, background: P.s1, margin: "0" }} />
  );
}

// ── Theme Picker ──────────────────────────────────────────────
const themes = [
  { id: "blue", label: "Ocean Blue", colors: ["#6FA8DC", "#A7C7E7"] },
  { id: "teal", label: "Teal Mint", colors: ["#51B8B8", "#A8D8D8"] },
  { id: "purple", label: "Lavender", colors: ["#9B8FDC", "#C4B8F0"] },
  { id: "rose", label: "Rose", colors: ["#E07AA0", "#F4B8CC"] },
];

function ThemePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div
      style={{
        padding: "16px 20px",
        display: "flex",
        gap: 12,
        flexWrap: "wrap",
      }}
    >
      {themes.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          title={t.label}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 0,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: `linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]})`,
              border: value === t.id ? `3px solid ${P.text}` : `3px solid transparent`,
              boxShadow: value === t.id ? `0 0 0 2px ${t.colors[0]}55` : "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s",
            }}
          >
            {value === t.id && <Check size={18} color="#fff" strokeWidth={3} />}
          </div>
          <span
            style={{
              fontSize: 10,
              fontWeight: 600,
              color: value === t.id ? P.text : P.subtle,
            }}
          >
            {t.label}
          </span>
        </button>
      ))}
    </div>
  );
}

// ── Language Picker ───────────────────────────────────────────
const languages = ["English", "Français", "Español", "Deutsch", "中文"];

function SelectRow({
  icon: Icon,
  label,
  options,
  value,
  onChange,
  iconColor = P.teal,
}: {
  icon: any;
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  iconColor?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 20px",
        borderBottom: `1px solid ${P.s1}`,
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: `${iconColor}18`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon size={17} color={iconColor} />
      </div>
      <p style={{ flex: 1, fontSize: 13, fontWeight: 600, color: P.text }}>
        {label}
      </p>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          padding: "6px 10px",
          borderRadius: 8,
          border: `1px solid ${P.s2}`,
          background: P.s1,
          fontSize: 12,
          color: P.text,
          fontWeight: 600,
          cursor: "pointer",
          outline: "none",
        }}
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export function SettingsPage() {
  // Profile
  const [name, setName] = useState("Alex Lambert");
  const [username, setUsername] = useState("alex_l");
  const [email, setEmail] = useState("alex@learno.app");
  const [bio, setBio] = useState("Passionate learner · Biology & Math nerd 🧬");
  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Notifications
  const [pushNotifs, setPushNotifs] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [streakReminder, setStreakReminder] = useState(true);
  const [challengeAlerts, setChallengeAlerts] = useState(true);
  const [soundEffects, setSoundEffects] = useState(false);

  // Appearance
  const [theme, setTheme] = useState("blue");
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState("English");

  // Learning
  const [focusMode, setFocusMode] = useState(true);
  const [attentionTracker, setAttentionTracker] = useState(true);
  const [dailyGoal, setDailyGoal] = useState("30");
  const [difficulty, setDifficulty] = useState("Medium");

  // Privacy
  const [showProfile, setShowProfile] = useState(true);
  const [showLeaderboard, setShowLeaderboard] = useState(true);
  const [dataCollection, setDataCollection] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: P.bg,
        padding: "36px 40px 100px",
        maxWidth: 760,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 32,
        }}
      >
        <div>
          <h1
            style={{ fontSize: 26, fontWeight: 800, color: P.text, marginBottom: 4 }}
          >
            Settings
          </h1>
          <p style={{ fontSize: 13, color: P.subtle }}>
            Manage your profile, preferences, and account
          </p>
        </div>
        <button
          onClick={handleSave}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            padding: "10px 22px",
            borderRadius: 12,
            border: "none",
            background: saved
              ? "#4CAF50"
              : `linear-gradient(135deg, ${P.teal}, ${P.accent})`,
            color: "#fff",
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            transition: "background 0.3s",
            boxShadow: "0 4px 14px rgba(81,184,184,0.3)",
          }}
        >
          {saved ? <Check size={15} /> : <Save size={15} />}
          {saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      {/* ── Profile Section ───────────────────────────── */}
      <Section title="Profile">
        {/* Avatar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "20px 20px",
            borderBottom: `1px solid ${P.s1}`,
          }}
        >
          <div style={{ position: "relative" }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: `linear-gradient(135deg, ${P.teal}, ${P.accent})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 26,
                fontWeight: 800,
                color: "#fff",
                letterSpacing: -1,
              }}
            >
              AL
            </div>
            <button
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: P.text,
                border: "2px solid #fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <Camera size={12} color="#fff" />
            </button>
          </div>
          <div>
            <p style={{ fontSize: 16, fontWeight: 800, color: P.text }}>
              Alex Lambert
            </p>
            <p style={{ fontSize: 12, color: P.teal, fontWeight: 600 }}>
              Level 7 · Scholar ⚡
            </p>
            <p style={{ fontSize: 11, color: P.subtle, marginTop: 2 }}>
              Member since Sept 2024
            </p>
          </div>
        </div>

        {/* Name field */}
        <div
          style={{
            padding: "14px 20px",
            borderBottom: `1px solid ${P.s1}`,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: `${P.teal}18`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <User size={17} color={P.teal} />
          </div>
          <div style={{ flex: 1 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: P.subtle,
                marginBottom: 4,
              }}
            >
              Full Name
            </p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                fontSize: 13,
                fontWeight: 600,
                color: P.text,
                background: "transparent",
              }}
            />
          </div>
        </div>

        {/* Username */}
        <div
          style={{
            padding: "14px 20px",
            borderBottom: `1px solid ${P.s1}`,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: `${P.teal}18`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 800, color: P.teal }}>@</span>
          </div>
          <div style={{ flex: 1 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: P.subtle,
                marginBottom: 4,
              }}
            >
              Username
            </p>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                fontSize: 13,
                fontWeight: 600,
                color: P.text,
                background: "transparent",
              }}
            />
          </div>
        </div>

        {/* Email */}
        <div
          style={{
            padding: "14px 20px",
            borderBottom: `1px solid ${P.s1}`,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: `${P.teal}18`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Mail size={17} color={P.teal} />
          </div>
          <div style={{ flex: 1 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: P.subtle,
                marginBottom: 4,
              }}
            >
              Email
            </p>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                fontSize: 13,
                fontWeight: 600,
                color: P.text,
                background: "transparent",
              }}
            />
          </div>
        </div>

        {/* Bio */}
        <div
          style={{
            padding: "14px 20px",
            display: "flex",
            alignItems: "flex-start",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: `${P.teal}18`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              marginTop: 2,
            }}
          >
            <BookOpen size={17} color={P.teal} />
          </div>
          <div style={{ flex: 1 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: P.subtle,
                marginBottom: 4,
              }}
            >
              Bio
            </p>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                fontSize: 13,
                fontWeight: 600,
                color: P.text,
                background: "transparent",
                resize: "none",
                fontFamily: "inherit",
              }}
            />
          </div>
        </div>
      </Section>

      {/* ── Notifications ─────────────────────────────── */}
      <Section title="Notifications">
        <ToggleRow
          icon={Bell}
          label="Push Notifications"
          description="Receive alerts on your device"
          value={pushNotifs}
          onChange={() => setPushNotifs((v) => !v)}
        />
        <ToggleRow
          icon={Mail}
          label="Email Digests"
          description="Weekly progress summary in your inbox"
          value={emailNotifs}
          onChange={() => setEmailNotifs((v) => !v)}
        />
        <ToggleRow
          icon={Zap}
          label="Streak Reminders"
          description="Don't let your streak break!"
          value={streakReminder}
          onChange={() => setStreakReminder((v) => !v)}
        />
        <ToggleRow
          icon={Target}
          label="Challenge Alerts"
          description="New daily brain challenges"
          value={challengeAlerts}
          onChange={() => setChallengeAlerts((v) => !v)}
        />
        <div style={{ borderBottom: "none" }}>
          <ToggleRow
            icon={soundEffects ? Volume2 : VolumeX}
            label="Sound Effects"
            description="Play sounds on XP gain and achievements"
            value={soundEffects}
            onChange={() => setSoundEffects((v) => !v)}
          />
        </div>
      </Section>

      {/* ── Appearance ────────────────────────────────── */}
      <Section title="Appearance">
        {/* Theme picker */}
        <div style={{ borderBottom: `1px solid ${P.s1}` }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "14px 20px 0",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: `${P.teal}18`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Palette size={17} color={P.teal} />
            </div>
            <p style={{ fontSize: 13, fontWeight: 600, color: P.text }}>
              Colour Theme
            </p>
          </div>
          <ThemePicker value={theme} onChange={setTheme} />
        </div>

        <ToggleRow
          icon={darkMode ? Moon : Sun}
          label="Dark Mode"
          description="Easy on the eyes at night"
          value={darkMode}
          onChange={() => setDarkMode((v) => !v)}
        />

        <div style={{ borderBottom: "none" }}>
          <SelectRow
            icon={Globe}
            label="Language"
            options={languages}
            value={language}
            onChange={setLanguage}
          />
        </div>
      </Section>

      {/* ── Learning Preferences ──────────────────────── */}
      <Section title="Learning Preferences">
        <ToggleRow
          icon={Eye}
          label="Focus Mode"
          description="Pomodoro timer while studying"
          value={focusMode}
          onChange={() => setFocusMode((v) => !v)}
        />
        <ToggleRow
          icon={Target}
          label="Attention Tracker"
          description="Smart AI monitors your concentration"
          value={attentionTracker}
          onChange={() => setAttentionTracker((v) => !v)}
        />
        <SelectRow
          icon={Clock}
          label="Daily Study Goal"
          options={["15 min", "30 min", "45 min", "1 hour", "2 hours"]}
          value={`${dailyGoal} min`}
          onChange={(v) => setDailyGoal(v.split(" ")[0])}
        />
        <div style={{ borderBottom: "none" }}>
          <SelectRow
            icon={Zap}
            label="Default Difficulty"
            options={["Easy", "Medium", "Hard"]}
            value={difficulty}
            onChange={setDifficulty}
          />
        </div>
      </Section>

      {/* ── Privacy ───────────────────────────────────── */}
      <Section title="Privacy">
        <ToggleRow
          icon={Eye}
          label="Public Profile"
          description="Let classmates view your profile"
          value={showProfile}
          onChange={() => setShowProfile((v) => !v)}
        />
        <ToggleRow
          icon={Target}
          label="Show on Leaderboard"
          description="Appear in class rankings"
          value={showLeaderboard}
          onChange={() => setShowLeaderboard((v) => !v)}
        />
        <div style={{ borderBottom: "none" }}>
          <ToggleRow
            icon={Shield}
            label="Usage Analytics"
            description="Help us improve Learno (anonymous)"
            value={dataCollection}
            onChange={() => setDataCollection((v) => !v)}
          />
        </div>
      </Section>

      {/* ── Security ──────────────────────────────────── */}
      <Section title="Security">
        <LinkRow
          icon={Lock}
          label="Change Password"
          description="Last updated 3 months ago"
          iconColor={P.accent}
        />
        <LinkRow
          icon={Smartphone}
          label="Two-Factor Authentication"
          description="Add an extra layer of protection"
          value="Off"
          iconColor={P.accent}
        />
        <div style={{ borderBottom: "none" }}>
          <LinkRow
            icon={Shield}
            label="Active Sessions"
            description="Manage where you're logged in"
            value="2 devices"
            iconColor={P.accent}
          />
        </div>
      </Section>

      {/* ── Account ───────────────────────────────────── */}
      <Section title="Account">
        <LinkRow
          icon={LogOut}
          label="Log Out"
          description="You'll need to sign in again"
          iconColor={P.accent}
        />
        <div style={{ borderBottom: "none" }}>
          <LinkRow
            icon={Trash2}
            label="Delete Account"
            description="Permanently remove all your data"
            danger
          />
        </div>
      </Section>

      {/* Version tag */}
      <p
        style={{
          textAlign: "center",
          fontSize: 11,
          color: P.s3,
          marginTop: 16,
          fontWeight: 600,
        }}
      >
        Learno v2.4.1 · Made with 💙
      </p>
    </div>
  );
}
