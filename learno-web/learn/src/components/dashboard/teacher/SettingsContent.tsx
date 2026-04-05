'use client';

import { useState } from 'react';
import { Bell, Shield, Monitor, User, Sliders, Save } from 'lucide-react';

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)}
      className={`relative rounded-full transition-colors duration-200 focus:outline-none ${checked ? 'bg-[#54C3EF]' : 'bg-slate-200'}`}
      style={{ width: 40, height: 22 }}>
      <span className={`absolute top-0.5 left-0.5 bg-white rounded-full shadow transition-transform duration-200 ${checked ? 'translate-x-[18px]' : 'translate-x-0'}`}
        style={{ width: 18, height: 18 }} />
    </button>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center">
          <Icon size={16} className="text-slate-400" />
        </div>
        <h2 className="font-semibold text-slate-800">{title}</h2>
      </div>
      <div className="px-5 py-4 space-y-4">{children}</div>
    </div>
  );
}

function SettingRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1">
        <p className="text-sm font-medium text-slate-700">{label}</p>
        {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

export function SettingsContent() {
  const [notifs, setNotifs] = useState({ urgentAlerts: true, environmentWarnings: true, sessionSummaries: true, weeklyReports: false, soundAlerts: false });
  const [display, setDisplay] = useState({ focusMode: false, compactView: false, showStudentNames: true, highContrast: false });
  const [privacy, setPrivacy] = useState({ cameraEnabled: true, audioAnalysis: true, behaviorInsights: true, shareWithAdmin: false });

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-4">
      <div className="mb-2">
        <h1 className="text-xl font-bold text-slate-800">Settings</h1>
        <p className="text-slate-400 text-sm mt-1">Customize your dashboard experience and preferences</p>
      </div>

      <Section title="My Profile" icon={User}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#54C3EF] flex items-center justify-center text-white font-bold flex-shrink-0">AT</div>
          <div className="flex-1">
            <p className="font-semibold text-slate-800">Ahmed Teacher</p>
            <p className="text-sm text-slate-500">Mathematics Teacher · ISIM Monastir</p>
            <p className="text-sm text-slate-400">ahmed.teacher@isim.edu.tn</p>
          </div>
          <button className="text-sm text-[#54C3EF] font-medium bg-[#54C3EF]/10 hover:bg-[#54C3EF]/20 px-4 py-2 rounded-lg transition-colors">Edit Profile</button>
        </div>
      </Section>

      <Section title="Notifications" icon={Bell}>
        <SettingRow label="Urgent Alerts" description="Receive instant alerts for critical classroom signals"><Toggle checked={notifs.urgentAlerts} onChange={v => setNotifs(n => ({ ...n, urgentAlerts: v }))} /></SettingRow>
        <SettingRow label="Environment Warnings" description="Alerts for noise, CO₂, and light issues"><Toggle checked={notifs.environmentWarnings} onChange={v => setNotifs(n => ({ ...n, environmentWarnings: v }))} /></SettingRow>
        <SettingRow label="Session Summaries" description="Post-session AI-generated feedback drafts"><Toggle checked={notifs.sessionSummaries} onChange={v => setNotifs(n => ({ ...n, sessionSummaries: v }))} /></SettingRow>
        <SettingRow label="Weekly Reports" description="Weekly digest of class performance"><Toggle checked={notifs.weeklyReports} onChange={v => setNotifs(n => ({ ...n, weeklyReports: v }))} /></SettingRow>
        <SettingRow label="Sound Alerts" description="Play audio notifications during session"><Toggle checked={notifs.soundAlerts} onChange={v => setNotifs(n => ({ ...n, soundAlerts: v }))} /></SettingRow>
      </Section>

      <Section title="Display & Interface" icon={Monitor}>
        <SettingRow label="Focus Mode" description="Hide secondary elements during active teaching sessions"><Toggle checked={display.focusMode} onChange={v => setDisplay(d => ({ ...d, focusMode: v }))} /></SettingRow>
        <SettingRow label="Compact View" description="Reduce spacing for more information density"><Toggle checked={display.compactView} onChange={v => setDisplay(d => ({ ...d, compactView: v }))} /></SettingRow>
        <SettingRow label="Show Student Names" description="Display full names in live classroom view"><Toggle checked={display.showStudentNames} onChange={v => setDisplay(d => ({ ...d, showStudentNames: v }))} /></SettingRow>
        <SettingRow label="High Contrast Mode" description="Increase contrast for accessibility needs"><Toggle checked={display.highContrast} onChange={v => setDisplay(d => ({ ...d, highContrast: v }))} /></SettingRow>
      </Section>

      <Section title="Privacy & Sensors" icon={Shield}>
        <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2.5 mb-2">
          <p className="text-xs text-amber-700 font-medium">Privacy-aware design</p>
          <p className="text-xs text-amber-600 mt-0.5">Camera is used for posture analysis only. No faces are stored as identity records. All data is processed locally.</p>
        </div>
        <SettingRow label="Camera (Posture Analysis)" description="Enable YOLOv8 attention & posture detection"><Toggle checked={privacy.cameraEnabled} onChange={v => setPrivacy(p => ({ ...p, cameraEnabled: v }))} /></SettingRow>
        <SettingRow label="Audio Analysis" description="Enable speech pattern & noise level monitoring"><Toggle checked={privacy.audioAnalysis} onChange={v => setPrivacy(p => ({ ...p, audioAnalysis: v }))} /></SettingRow>
        <SettingRow label="Behavioral Insights" description="Show non-diagnostic behavioral pattern suggestions"><Toggle checked={privacy.behaviorInsights} onChange={v => setPrivacy(p => ({ ...p, behaviorInsights: v }))} /></SettingRow>
        <SettingRow label="Share Data with Admin" description="Allow school admin to view your class analytics"><Toggle checked={privacy.shareWithAdmin} onChange={v => setPrivacy(p => ({ ...p, shareWithAdmin: v }))} /></SettingRow>
      </Section>

      <Section title="Alert Thresholds" icon={Sliders}>
        {[
          { label: 'Attention Alert Threshold', value: 50,  unit: '%',   description: 'Alert when class attention falls below this level', max: 100  },
          { label: 'Inactivity Duration',       value: 4,   unit: 'min', description: 'Alert when students are inactive for this long',   max: 30   },
          { label: 'Noise Level Alert',         value: 60,  unit: 'dB',  description: 'Alert when classroom noise exceeds this level',    max: 100  },
          { label: 'CO₂ Alert Threshold',       value: 450, unit: 'ppm', description: 'Alert when CO₂ concentration reaches this level', max: 1000 },
        ].map(item => (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700">{item.label}</p>
              <span className="text-sm font-bold text-[#54C3EF]">{item.value} {item.unit}</span>
            </div>
            <p className="text-xs text-slate-400">{item.description}</p>
            <input type="range" defaultValue={item.value} min={0} max={item.max}
              className="w-full h-1.5" style={{ accentColor: '#54C3EF' }} />
          </div>
        ))}
      </Section>

      <button className="w-full flex items-center justify-center gap-2 bg-[#54C3EF] hover:bg-[#38b6e8] text-white font-medium py-3 rounded-xl transition-colors">
        <Save size={15} /> Save Settings
      </button>

      <div className="h-2" />
    </div>
  );
}
