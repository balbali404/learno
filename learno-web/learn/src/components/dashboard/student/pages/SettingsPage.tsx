"use client";

import { useEffect, useState } from "react";
import { Bell, Loader2, Save, Shield, User } from "lucide-react";
import { ApiError, authApi, studentApi } from "@/lib/api";
import type {
  StudentNotificationSettings,
  StudentProfile,
  UpdateStudentProfileInput,
} from "@/lib/api/student";
import { setStoredUser, type StoredUser } from "@/lib/auth/storage";
import { useStoredAuth } from "@/hooks/useStoredAuth";

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors ${
        checked ? "bg-[#54C3EF]" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

const defaultSettings: StudentNotificationSettings = {
  id: "",
  userId: "",
  urgentAlerts: true,
  environmentWarnings: true,
  sessionSummaries: true,
  weeklyReports: false,
  soundAlerts: false,
};

const defaultProfile: StudentProfile = {
  id: "",
  fullName: "",
  email: "",
  role: "STUDENT",
  dateOfBirth: null,
  profile: {
    avatarUrl: null,
    phone: null,
    bio: null,
  },
};

export function SettingsPage() {
  const { token, user } = useStoredAuth();

  const [profile, setProfile] = useState<StudentProfile>(defaultProfile);
  const [settings, setSettings] = useState<StudentNotificationSettings>(defaultSettings);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      const [profileResult, settingsResult] = await Promise.allSettled([
        studentApi.getProfile(),
        studentApi.getSettings(),
      ]);

      if (profileResult.status === "fulfilled") {
        const value = profileResult.value;
        setProfile({
          ...defaultProfile,
          ...value,
          profile: {
            avatarUrl: value.profile?.avatarUrl ?? null,
            phone: value.profile?.phone ?? null,
            bio: value.profile?.bio ?? null,
          },
        });
      }

      if (settingsResult.status === "fulfilled") {
        setSettings({
          ...defaultSettings,
          ...settingsResult.value,
        });
      }

      if (profileResult.status === "rejected" && settingsResult.status === "rejected") {
        const reason = profileResult.reason;
        if (reason instanceof ApiError) {
          setError(reason.message);
        } else {
          setError("Failed to load student settings.");
        }
      }

      setIsLoading(false);
    };

    loadData().catch(() => null);
  }, [token]);

  const saveChanges = async () => {
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    const profileInput: UpdateStudentProfileInput = {
      fullName: profile.fullName,
      dateOfBirth: profile.dateOfBirth ?? null,
      avatarUrl: profile.profile?.avatarUrl ?? null,
      phone: profile.profile?.phone ?? null,
      bio: profile.profile?.bio ?? null,
    };

    try {
      const [profileResponse] = await Promise.all([
        studentApi.updateProfile(profileInput),
        studentApi.updateSettings({
          urgentAlerts: settings.urgentAlerts,
          environmentWarnings: settings.environmentWarnings,
          sessionSummaries: settings.sessionSummaries,
          weeklyReports: settings.weeklyReports,
          soundAlerts: settings.soundAlerts,
        }),
      ]);

      const updatedUser = profileResponse.user;
      const storedUser: StoredUser = {
        id: updatedUser.id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        role: updatedUser.role,
        schoolId: updatedUser.schoolId ?? null,
      };
      setStoredUser(storedUser);

      setSuccessMessage("Settings updated successfully.");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Failed to save settings.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const changePassword = async () => {
    setError(null);
    setSuccessMessage(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill all password fields.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setIsChangingPassword(true);
    try {
      await authApi.changePassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccessMessage("Password updated successfully.");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to update password right now.");
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (!token) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-slate-800">Settings</h1>
        <p className="mt-2 text-sm text-slate-500">Sign in first to manage your settings.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-3xl mx-auto pb-20">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your student profile, alerts, and password.</p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {successMessage ? (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successMessage}
        </div>
      ) : null}

      <section className="rounded-xl border border-slate-100 bg-white overflow-hidden">
        <header className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center">
            <User size={16} className="text-slate-500" />
          </div>
          <h2 className="font-semibold text-slate-800">Profile</h2>
        </header>

        <div className="px-5 py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
            <input
              value={profile.fullName}
              onChange={(event) =>
                setProfile((prev) => ({ ...prev, fullName: event.target.value }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input
              value={profile.email ?? user?.email ?? ""}
              disabled
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Date of Birth</label>
            <input
              type="date"
              value={profile.dateOfBirth ? profile.dateOfBirth.slice(0, 10) : ""}
              onChange={(event) =>
                setProfile((prev) => ({
                  ...prev,
                  dateOfBirth: event.target.value ? event.target.value : null,
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Avatar URL</label>
            <input
              value={profile.profile?.avatarUrl ?? ""}
              onChange={(event) =>
                setProfile((prev) => ({
                  ...prev,
                  profile: {
                    avatarUrl: event.target.value,
                    phone: prev.profile?.phone ?? null,
                    bio: prev.profile?.bio ?? null,
                  },
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Phone</label>
            <input
              value={profile.profile?.phone ?? ""}
              onChange={(event) =>
                setProfile((prev) => ({
                  ...prev,
                  profile: {
                    avatarUrl: prev.profile?.avatarUrl ?? null,
                    phone: event.target.value,
                    bio: prev.profile?.bio ?? null,
                  },
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">Bio</label>
            <textarea
              rows={3}
              value={profile.profile?.bio ?? ""}
              onChange={(event) =>
                setProfile((prev) => ({
                  ...prev,
                  profile: {
                    avatarUrl: prev.profile?.avatarUrl ?? null,
                    phone: prev.profile?.phone ?? null,
                    bio: event.target.value,
                  },
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30 resize-none"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-100 bg-white overflow-hidden">
        <header className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center">
            <Bell size={16} className="text-slate-500" />
          </div>
          <h2 className="font-semibold text-slate-800">Notifications</h2>
        </header>

        <div className="px-5 py-4 space-y-3">
          {[
            {
              key: "urgentAlerts" as const,
              title: "Urgent Alerts",
              subtitle: "Critical updates from your learning environment",
            },
            {
              key: "environmentWarnings" as const,
              title: "Environment Warnings",
              subtitle: "Alerts for focus-impacting conditions",
            },
            {
              key: "sessionSummaries" as const,
              title: "Session Summaries",
              subtitle: "Summary notifications after learning sessions",
            },
            {
              key: "weeklyReports" as const,
              title: "Weekly Reports",
              subtitle: "Weekly learning digest",
            },
            {
              key: "soundAlerts" as const,
              title: "Sound Alerts",
              subtitle: "Enable sounds for real-time notifications",
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-slate-700">{item.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.subtitle}</p>
              </div>
              <Toggle
                checked={settings[item.key]}
                onChange={(value) =>
                  setSettings((prev) => ({ ...prev, [item.key]: value }))
                }
              />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-100 bg-white overflow-hidden">
        <header className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center">
            <Shield size={16} className="text-slate-500" />
          </div>
          <h2 className="font-semibold text-slate-800">Password</h2>
        </header>

        <div className="px-5 py-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            placeholder="Current password"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder="New password"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm new password"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30"
          />

          <button
            type="button"
            onClick={() => void changePassword()}
            disabled={isChangingPassword}
            className="md:col-span-3 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {isChangingPassword ? <Loader2 size={15} className="animate-spin" /> : <Shield size={15} />}
            Update Password
          </button>
        </div>
      </section>

      <button
        type="button"
        onClick={saveChanges}
        disabled={isLoading || isSaving}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#54C3EF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#38b6e8] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading || isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
        Save Settings
      </button>
    </div>
  );
}
