"use client";

import React, { useState } from "react";
import { Bell, Shield, Monitor, User, Sliders, Save, ShieldCheck, Mail, Globe, Lock, Eye, Trash2, SlidersHorizontal, LucideIcon } from "lucide-react";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)}
      className={`relative rounded-full transition-all duration-300 focus:outline-none shadow-inner ${checked ? 'bg-[#54C3EF]' : 'bg-slate-200'}`}
      style={{ width: 44, height: 24 }}>
      <span className={`absolute top-1 left-1 bg-white rounded-full shadow-md transition-transform duration-300 ${checked ? 'translate-x-[20px]' : 'translate-x-0'}`}
        style={{ width: 16, height: 16 }} />
    </button>
  );
}

function Section({ title, subtitle, icon: Icon, children }: { title: string; subtitle?: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
      <div className="flex items-center gap-4 px-6 py-5 border-b border-slate-50 bg-slate-50/30">
        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
          <Icon size={18} className="text-[#54C3EF]" />
        </div>
        <div>
          <h2 className="text-base font-black text-slate-800 tracking-tight uppercase tracking-widest">{title}</h2>
          {subtitle && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="p-6 space-y-6">{children}</div>
    </div>
  );
}

function SettingRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 group">
      <div className="flex-1">
        <p className="text-sm font-bold text-slate-700 tracking-tight group-hover:text-slate-900 transition-colors">{label}</p>
        {description && <p className="text-xs font-medium text-slate-400 mt-1 leading-relaxed">{description}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

export default function TeacherSettingsPage() {
  const [notifs, setNotifs] = useState({ urgentAlerts: true, environmentWarnings: true, sessionSummaries: true, weeklyReports: false, soundAlerts: false });
  const [display, setDisplay] = useState({ focusMode: false, compactView: false, showStudentNames: true, highContrast: false });
  const [privacy, setPrivacy] = useState({ cameraEnabled: true, audioAnalysis: true, behaviorInsights: true, shareWithAdmin: false });

  return (
    <div className="p-8 space-y-8 max-w-[1000px] mx-auto animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Configuration Hub</h1>
          <p className="text-slate-400 text-sm font-medium mt-1">Customize your session intelligence parameters and personal preferences</p>
        </div>
        <button className="px-6 py-3 bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] text-white font-bold rounded-xl shadow-lg shadow-[#54C3EF]/20 hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm flex items-center gap-2 active:scale-95">
          <Save size={16} strokeWidth={3} /> Synchronize Config
        </button>
      </div>

      {/* Grid Layout for Sections */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* Profile Section */}
        <Section title="Identity Profile" subtitle="Personal and professional credentials" icon={User}>
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="relative group">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#54C3EF] to-[#2BB5E8] flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-[#54C3EF]/20 ring-4 ring-white group-hover:scale-105 transition-transform duration-500">
                    AH
                </div>
                <button className="absolute -bottom-2 -right-2 bg-slate-800 text-white p-2 rounded-xl shadow-lg border-2 border-white hover:bg-slate-900 transition-colors">
                    <Pencil size={12} />
                </button>
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-slate-800 tracking-tight">Ahmed Teacher</h3>
                <span className="text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-1 rounded-full uppercase tracking-widest border border-green-100">Verified</span>
              </div>
              <p className="text-sm font-bold text-slate-500">Mathematics Faculty · ISIM Monastir</p>
              <div className="flex items-center gap-4 pt-1">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                    <Mail size={12} className="text-[#54C3EF]" /> ahmed.teacher@isim.edu.tn
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                    <Globe size={12} className="text-[#54C3EF]" /> GMT +1 (Tunisia)
                </div>
              </div>
            </div>
            <div className="flex gap-2">
                <button className="px-4 py-2 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl text-xs hover:bg-slate-50 transition-all shadow-sm">
                    Manage Auth
                </button>
                <button className="px-4 py-2 bg-[#54C3EF]/10 text-[#54C3EF] font-bold rounded-xl text-xs hover:bg-[#54C3EF]/20 transition-all">
                    Public Portfolio
                </button>
            </div>
          </div>
        </Section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Notifications Section */}
            <Section title="Signal Delivery" subtitle="Communication preferences and alerts" icon={Bell}>
                <SettingRow label="Urgent Signal Broadcast" description="Instant push notifications for critical classroom events"><Toggle checked={notifs.urgentAlerts} onChange={v => setNotifs(n => ({ ...n, urgentAlerts: v }))} /></SettingRow>
                <SettingRow label="Environmental Quality" description="Threshold alerts for noise, luminosity, and CO₂ levels"><Toggle checked={notifs.environmentWarnings} onChange={v => setNotifs(n => ({ ...n, environmentWarnings: v }))} /></SettingRow>
                <SettingRow label="Intelligence Drafts" description="AI synthesis ready for review and validation notification"><Toggle checked={notifs.sessionSummaries} onChange={v => setNotifs(n => ({ ...n, sessionSummaries: v }))} /></SettingRow>
                <SettingRow label="Weekly Performance Digest" description="Synthesized weekly metrics across all classroom designations"><Toggle checked={notifs.weeklyReports} onChange={v => setNotifs(n => ({ ...n, weeklyReports: v }))} /></SettingRow>
                <SettingRow label="Audio Feedback" description="Tactical sound alerts during live teaching sequences"><Toggle checked={notifs.soundAlerts} onChange={v => setNotifs(n => ({ ...n, soundAlerts: v }))} /></SettingRow>
            </Section>

            {/* Display Section */}
            <Section title="Interface Protocols" subtitle="Visual presentation and focus modes" icon={Monitor}>
                <SettingRow label="Cognitive Focus Mode" description="Automatically hide non-essential UI during active sessions"><Toggle checked={display.focusMode} onChange={v => setDisplay(d => ({ ...d, focusMode: v }))} /></SettingRow>
                <SettingRow label="Telemetry Density" description="High-density data view for complex analytics monitoring"><Toggle checked={display.compactView} onChange={v => setDisplay(d => ({ ...d, compactView: v }))} /></SettingRow>
                <SettingRow label="Identity Redaction" description="Anonymize student profiles in live public-facing views"><Toggle checked={!display.showStudentNames} onChange={v => setDisplay(d => ({ ...d, showStudentNames: !v }))} /></SettingRow>
                <SettingRow label="High Luminosity Contrast" description="Enhanced visual clarity for ambient lighting conditions"><Toggle checked={display.highContrast} onChange={v => setDisplay(d => ({ ...d, highContrast: v }))} /></SettingRow>
            </Section>
        </div>

        {/* Privacy Section */}
        <Section title="Privacy & AI Sensors" subtitle="Multi-modal payload configuration" icon={Shield}>
          <div className="bg-[#54C3EF]/5 border border-[#54C3EF]/10 rounded-2xl p-5 mb-6 shadow-inner">
            <div className="flex items-center gap-3 mb-2">
                <ShieldCheck size={18} className="text-[#54C3EF]" />
                <p className="text-sm font-bold text-[#54C3EF] tracking-tight uppercase tracking-widest">Privacy-First Architecture</p>
            </div>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              Optical sensors prioritize skeletal posture analysis. No biometric identity records or facial data are persisted. All raw audio is transformed into frequency metadata before ingestion.
            </p>
          </div>
          <div className="space-y-6">
            <SettingRow label="Optical Posture Analysis (YOLOv8)" description="Enable neural networks for student attention & posture indexing"><Toggle checked={privacy.cameraEnabled} onChange={v => setPrivacy(p => ({ ...p, cameraEnabled: v }))} /></SettingRow>
            <SettingRow label="Acoustic Frequency Ingestion" description="Identify classroom participation patterns via audio spectrometry"><Toggle checked={privacy.audioAnalysis} onChange={v => setPrivacy(p => ({ ...p, audioAnalysis: v }))} /></SettingRow>
            <SettingRow label="Cognitive Load Insights" description="Derived insights into student mental fatigue and engagement levels"><Toggle checked={privacy.behaviorInsights} onChange={v => setPrivacy(p => ({ ...p, behaviorInsights: v }))} /></SettingRow>
            <SettingRow label="Admin Data Stream" description="Enable metadata synchronization with the School Administrator panel"><Toggle checked={privacy.shareWithAdmin} onChange={v => setPrivacy(p => ({ ...p, shareWithAdmin: v }))} /></SettingRow>
          </div>
        </Section>

        {/* Thresholds Section */}
        <Section title="Sensitivity Thresholds" subtitle="Fine-tune AI signal triggering" icon={SlidersHorizontal}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { label: 'Attention Signal Trigger', value: 50,  unit: '%',   desc: 'Critical threshold for attention deficit alerts', max: 100, color: '#ef4444'  },
              { label: 'Latency Sensitivity',       value: 4,   unit: 'min', desc: 'Interval for student inactivity signal detection',   max: 30, color: '#f59e0b'   },
              { label: 'Acoustic Alert Volume',         value: 62,  unit: 'dB',  desc: 'Threshold for disruptive noise level detection',    max: 100, color: '#54C3EF'  },
              { label: 'Atmospheric CO₂ Limits',       value: 450, unit: 'ppm', desc: 'Trigger point for environmental quality regulation', max: 1000, color: '#10b981' },
            ].map(item => (
              <div key={item.label} className="space-y-3 group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-700 tracking-tight">{item.label}</p>
                    <p className="text-[10px] font-medium text-slate-400 mt-1 leading-snug">{item.desc}</p>
                  </div>
                  <span className="text-xl font-black text-slate-800 tabular-nums">{item.value}<span className="text-xs font-bold text-slate-300 ml-1 uppercase">{item.unit}</span></span>
                </div>
                <div className="relative pt-1">
                    <input type="range" defaultValue={item.value} min={0} max={item.max}
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer range-thumb-blue focus:outline-none" 
                        style={{ accentColor: item.color }} 
                    />
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Danger Zone */}
        <div className="p-8 border-2 border-dashed border-red-100 rounded-3xl bg-red-50/20 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
                <h3 className="text-base font-black text-red-600 tracking-tight uppercase tracking-widest">Protocol Termination</h3>
                <p className="text-xs font-medium text-slate-500 leading-relaxed max-w-md">
                    Permanently delete your profile, academic history, and telemetry data. This action is irreversible and will purge all synchronized cloud records.
                </p>
            </div>
            <button className="flex items-center justify-center gap-2 px-6 py-3 bg-white border border-red-200 text-red-500 font-bold rounded-2xl text-xs uppercase tracking-widest hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-sm active:scale-95">
               <Trash2 size={14} /> Decommission Account
            </button>
        </div>

      </div>

      <div className="flex items-center justify-center gap-4 text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] pt-8">
          <Lock size={10} /> Secure End-to-End Encryption Enabled
      </div>
    </div>
  );
}

function Pencil({ className, size }: { className?: string, size?: number }) {
    return <svg className={className} xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>;
}
