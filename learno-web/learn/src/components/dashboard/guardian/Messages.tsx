'use client';

import Image from 'next/image';
import { ChevronDown, Filter, Paperclip, Search, Send } from 'lucide-react';
import { useState } from 'react';

export function Messages() {
  const selectedChild = 'Ali - Grade 9';
  const [selectedConversation, setSelectedConversation] = useState(0);
  const [messageText, setMessageText] = useState('');

  const conversations = [
    {
      id: 0,
      teacher: 'Ms. Sarah Johnson',
      subject: 'Mathematics',
      lastMessage:
        'Ali is progressing well in mathematics. His problem-solving skills are improving each week.',
      time: '2 hours ago',
      unread: true,
      avatarSrc: '/guardian/teacher-sj.svg',
    },
    {
      id: 1,
      teacher: 'Mr. Ahmed Hassan',
      subject: 'Physics',
      lastMessage: "Great participation in today's physics lab.",
      time: '1 day ago',
      unread: false,
      avatarSrc: '/guardian/teacher-ah.svg',
    },
    {
      id: 2,
      teacher: 'Mrs. Fatima Ali',
      subject: 'English Literature',
      lastMessage: "I wanted to discuss Ali's recent essay on Shakespeare.",
      time: '3 days ago',
      unread: false,
      avatarSrc: '/guardian/teacher-fa.svg',
    },
  ];

  const messages = [
    {
      sender: 'Ms. Sarah Johnson',
      text: "Good afternoon! I wanted to share some positive news about Ali's progress in mathematics.",
      time: '10:30 AM',
      isTeacher: true,
    },
    {
      sender: 'Ms. Sarah Johnson',
      text: "Ali is progressing well in mathematics. His problem-solving skills are improving each week.",
      time: '10:32 AM',
      isTeacher: true,
    },
    {
      sender: 'You',
      text: "Thank you for the update! That's wonderful to hear. Has he been participating well in class?",
      time: '2:15 PM',
      isTeacher: false,
    },
    {
      sender: 'Ms. Sarah Johnson',
      text: "Yes, absolutely! He's been very engaged and asking thoughtful questions.",
      time: '2:45 PM',
      isTeacher: true,
    },
  ];

  const activeConversation = conversations[selectedConversation];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-[#2C3E50]">Messages</h2>
          <p className="text-gray-600 mt-1">
            Communicate with your children&apos;s teachers
          </p>
        </div>
        <div className="relative">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-300">
            <span className="font-medium text-gray-700">{selectedChild}</span>
            <ChevronDown size={18} className="text-gray-400" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-[calc(100vh-240px)] min-h-[520px]">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col min-h-0">
          <div className="p-4 border-b border-gray-200">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search conversations..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => setSelectedConversation(conversation.id)}
                className={`w-full p-4 border-b border-gray-100 text-left hover:bg-gray-50 transition-colors ${
                  selectedConversation === conversation.id ? 'bg-[#EBF4FF]' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <Image
                    src={conversation.avatarSrc}
                    alt={conversation.teacher}
                    width={40}
                    height={40}
                    className="rounded-full flex-shrink-0"
                    loading="lazy"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1 gap-2">
                      <h4 className="font-semibold text-gray-900 truncate">
                        {conversation.teacher}
                      </h4>
                      {conversation.unread ? (
                        <div className="w-2 h-2 bg-[#2563EB] rounded-full" />
                      ) : null}
                    </div>
                    <p className="text-xs text-gray-500 mb-1">{conversation.subject}</p>
                    <p className="text-sm text-gray-600 truncate">
                      {conversation.lastMessage}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{conversation.time}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="xl:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col min-h-0">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Image
                  src={activeConversation.avatarSrc}
                  alt={activeConversation.teacher}
                  width={40}
                  height={40}
                  className="rounded-full"
                  loading="lazy"
                />
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {activeConversation.teacher}
                  </h3>
                  <p className="text-sm text-gray-500 truncate">
                    {activeConversation.subject}
                  </p>
                </div>
              </div>
              <button className="p-2 hover:bg-gray-50 rounded-lg">
                <Filter size={20} className="text-gray-600" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message, index) => (
              <div
                key={`${message.sender}-${message.time}-${index}`}
                className={`flex ${message.isTeacher ? 'justify-start' : 'justify-end'}`}
              >
                <div className={`max-w-[70%] ${message.isTeacher ? '' : 'order-2'}`}>
                  <div
                    className={`rounded-lg p-4 ${
                      message.isTeacher ? 'bg-gray-100 text-gray-900' : 'bg-[#2563EB] text-white'
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                  </div>
                  <p
                    className={`text-xs text-gray-500 mt-1 ${
                      message.isTeacher ? 'text-left' : 'text-right'
                    }`}
                  >
                    {message.time}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-gray-200">
            <div className="flex items-end gap-3">
              <button className="p-2 hover:bg-gray-50 rounded-lg">
                <Paperclip size={20} className="text-gray-600" />
              </button>
              <div className="flex-1">
                <textarea
                  value={messageText}
                  onChange={(event) => setMessageText(event.target.value)}
                  placeholder="Type your message..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent resize-none"
                  rows={3}
                />
              </div>
              <button className="px-6 py-3 bg-[#2563EB] text-white rounded-lg hover:bg-[#1D4ED8] flex items-center gap-2">
                <Send size={18} />
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}