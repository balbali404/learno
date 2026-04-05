'use client';

import {
  Bell,
  ChevronRight,
  CreditCard,
  Globe,
  HelpCircle,
  Shield,
  User,
} from 'lucide-react';
import { useState } from 'react';

export function SettingsPage() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [weeklyReports, setWeeklyReports] = useState(true);
  const [teacherMessages, setTeacherMessages] = useState(true);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-semibold text-[#2C3E50]">Settings</h2>
        <p className="text-gray-600 mt-1">
          Manage your account preferences and settings
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#EBF4FF] rounded-lg flex items-center justify-center">
                <User className="text-[#2563EB]" size={20} />
              </div>
              <h3 className="text-xl font-semibold text-[#2C3E50]">
                Account Information
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  defaultValue="Ahmed Al-Mansour"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  defaultValue="ahmed.almansour@email.com"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  defaultValue="+971 50 123 4567"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                />
              </div>

              <div className="pt-4">
                <button className="px-6 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-[#1D4ED8]">
                  Save Changes
                </button>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#EBF4FF] rounded-lg flex items-center justify-center">
                <Bell className="text-[#2563EB]" size={20} />
              </div>
              <h3 className="text-xl font-semibold text-[#2C3E50]">
                Notification Preferences
              </h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Email Notifications</p>
                  <p className="text-sm text-gray-600">Receive updates via email</p>
                </div>
                <button
                  onClick={() => setEmailNotifications(!emailNotifications)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    emailNotifications ? 'bg-[#2563EB]' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      emailNotifications ? 'transform translate-x-6' : ''
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Push Notifications</p>
                  <p className="text-sm text-gray-600">Receive alerts on your device</p>
                </div>
                <button
                  onClick={() => setPushNotifications(!pushNotifications)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    pushNotifications ? 'bg-[#2563EB]' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      pushNotifications ? 'transform translate-x-6' : ''
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Weekly Reports</p>
                  <p className="text-sm text-gray-600">Get a summary every week</p>
                </div>
                <button
                  onClick={() => setWeeklyReports(!weeklyReports)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    weeklyReports ? 'bg-[#2563EB]' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      weeklyReports ? 'transform translate-x-6' : ''
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Teacher Messages</p>
                  <p className="text-sm text-gray-600">Instant alerts for new messages</p>
                </div>
                <button
                  onClick={() => setTeacherMessages(!teacherMessages)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    teacherMessages ? 'bg-[#2563EB]' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      teacherMessages ? 'transform translate-x-6' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#EBF4FF] rounded-lg flex items-center justify-center">
                <Shield className="text-[#2563EB]" size={20} />
              </div>
              <h3 className="text-xl font-semibold text-[#2C3E50]">
                Privacy &amp; Security
              </h3>
            </div>

            <div className="space-y-3">
              <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="font-medium text-gray-900">Change Password</span>
                <ChevronRight size={20} className="text-gray-400" />
              </button>

              <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="font-medium text-gray-900">
                  Two-Factor Authentication
                </span>
                <ChevronRight size={20} className="text-gray-400" />
              </button>

              <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="font-medium text-gray-900">Data Privacy Settings</span>
                <ChevronRight size={20} className="text-gray-400" />
              </button>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#EBF4FF] rounded-lg flex items-center justify-center">
                <Globe className="text-[#2563EB]" size={20} />
              </div>
              <h3 className="text-lg font-semibold text-[#2C3E50]">
                Language &amp; Region
              </h3>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Language
                </label>
                <select className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent">
                  <option>English</option>
                  <option>Arabic</option>
                  <option>French</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Timezone
                </label>
                <select className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent">
                  <option>GMT+4 (Dubai)</option>
                  <option>GMT+3 (Riyadh)</option>
                  <option>GMT+2 (Cairo)</option>
                </select>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#DCFCE7] rounded-lg flex items-center justify-center">
                <CreditCard className="text-[#10B981]" size={20} />
              </div>
              <h3 className="text-lg font-semibold text-[#2C3E50]">Subscription</h3>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-[#DCFCE7] rounded-lg border border-[#86EFAC]">
                <p className="text-sm font-medium text-gray-900">Premium Plan</p>
                <p className="text-xs text-gray-600">Active until May 15, 2027</p>
              </div>
              <button className="w-full px-4 py-2 text-sm font-medium text-[#2563EB] hover:bg-[#EBF4FF] rounded-lg border border-[#2563EB]">
                Manage Subscription
              </button>
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#FEF9C3] rounded-lg flex items-center justify-center">
                <HelpCircle className="text-[#CA8A04]" size={20} />
              </div>
              <h3 className="text-lg font-semibold text-[#2C3E50]">Support</h3>
            </div>

            <div className="space-y-2">
              <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-700">Help Center</span>
                <ChevronRight size={16} className="text-gray-400" />
              </button>
              <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-700">Contact Support</span>
                <ChevronRight size={16} className="text-gray-400" />
              </button>
              <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-700">Terms of Service</span>
                <ChevronRight size={16} className="text-gray-400" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}