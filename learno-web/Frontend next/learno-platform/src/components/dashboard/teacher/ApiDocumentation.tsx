"use client";

import React, { useState, useEffect } from "react";
import { 
  Book, 
  Search, 
  ChevronDown, 
  ChevronRight, 
  Code, 
  Play,
  Copy,
  Check,
  ExternalLink,
  Tag,
  Globe,
  Lock,
  Zap
} from "lucide-react";

interface ApiEndpoint {
  method: string;
  path: string;
  title: string;
  description: string;
  auth: boolean;
  body?: object;
  response?: object;
  section: string;
}

const API_ENDPOINTS: ApiEndpoint[] = [
  {
    method: "GET",
    path: "/teacher/dashboard",
    title: "Get Teacher Dashboard",
    description: "Retrieve comprehensive dashboard data including current session, upcoming sessions, and key metrics",
    auth: true,
    section: "Teacher",
    response: {
      teacher: {
        id: "teacher_123",
        fullName: "Ahmed Teacher",
        email: "ahmed@school.edu"
      },
      currentSession: {
        id: "session_456",
        class: { name: "Math 4A" },
        subject: { name: "Algebra" }
      },
      stats: {
        averageAttention: 78,
        averageEngagement: 82
      }
    }
  },
  {
    method: "GET",
    path: "/teacher/classes",
    title: "Get Teacher Classes",
    description: "Retrieve all classes assigned to the authenticated teacher",
    auth: true,
    section: "Teacher",
    response: {
      classes: [
        {
          id: "class_123",
          name: "Math 4A",
          subject: "Mathematics",
          studentsCount: 28
        }
      ]
    }
  },
  {
    method: "POST",
    path: "/auth/login",
    title: "Teacher Login",
    description: "Authenticate as a teacher with email and password",
    auth: false,
    section: "Authentication",
    body: {
      email: "teacher@school.edu",
      password: "password123",
      role: "TEACHER"
    },
    response: {
      accessToken: "eyJhbGciOiJIUzI1NiIs...",
      user: {
        id: "teacher_123",
        fullName: "Ahmed Teacher",
        email: "teacher@school.edu",
        role: "TEACHER"
      }
    }
  },
  {
    method: "GET",
    path: "/teacher/students",
    title: "Get Teacher Students",
    description: "Retrieve all students from classes taught by the teacher",
    auth: true,
    section: "Teacher",
    response: {
      students: [
        {
          id: "enrollment_123",
          student: {
            id: "student_456",
            fullName: "Sara Ahmad",
            email: "sara@school.edu"
          },
          class: {
            id: "class_123",
            name: "Math 4A"
          }
        }
      ]
    }
  },
  {
    method: "GET",
    path: "/teacher/notifications",
    title: "Get Notifications",
    description: "Retrieve teacher notifications and alerts",
    auth: true,
    section: "Teacher",
    response: {
      notifications: [
        {
          id: "notif_123",
          title: "Low Attention Alert",
          message: "Student attention dropped below threshold",
          type: "attention",
          createdAt: "2026-04-04T10:30:00Z"
        }
      ]
    }
  }
];

const API_SECTIONS = ["All", "Authentication", "Teacher", "Student", "Guardian", "School Management"];

const METHOD_COLORS = {
  GET: "bg-green-100 text-green-700 border-green-200",
  POST: "bg-blue-100 text-blue-700 border-blue-200",
  PUT: "bg-orange-100 text-orange-700 border-orange-200",
  DELETE: "bg-red-100 text-red-700 border-red-200",
  PATCH: "bg-purple-100 text-purple-700 border-purple-200"
};

export function ApiDocumentation() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSection, setSelectedSection] = useState("All");
  const [expandedEndpoints, setExpandedEndpoints] = useState<Set<string>>(new Set());
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filteredEndpoints = API_ENDPOINTS.filter(endpoint => {
    const matchesSearch = endpoint.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         endpoint.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         endpoint.path.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSection = selectedSection === "All" || endpoint.section === selectedSection;
    
    return matchesSearch && matchesSection;
  });

  const toggleEndpoint = (endpointKey: string) => {
    const newExpanded = new Set(expandedEndpoints);
    if (newExpanded.has(endpointKey)) {
      newExpanded.delete(endpointKey);
    } else {
      newExpanded.add(endpointKey);
    }
    setExpandedEndpoints(newExpanded);
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(key);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const generateCurlCommand = (endpoint: ApiEndpoint) => {
    const baseUrl = "http://localhost:4000/api";
    let curl = `curl -X ${endpoint.method} "${baseUrl}${endpoint.path}"`;
    
    if (endpoint.auth) {
      curl += ` \\\n  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"`;
    }
    
    curl += ` \\\n  -H "Content-Type: application/json"`;
    
    if (endpoint.body) {
      curl += ` \\\n  -d '${JSON.stringify(endpoint.body, null, 2)}'`;
    }
    
    return curl;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#54C3EF]/10 border border-[#54C3EF]/20 flex items-center justify-center">
            <Book className="text-[#54C3EF]" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">API Documentation</h2>
            <p className="text-sm text-slate-500">Interactive teacher API reference and testing</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 bg-slate-100 rounded-lg">
            <span className="text-xs font-bold text-slate-600">Base URL: </span>
            <code className="text-xs font-mono text-slate-800">http://localhost:4000/api</code>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative group">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#54C3EF] transition-colors" />
          <input 
            type="text" 
            placeholder="Search API endpoints..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-[#54C3EF]/10 focus:border-[#54C3EF] transition-all"
          />
        </div>
        <div className="flex gap-2">
          {API_SECTIONS.map(section => (
            <button
              key={section}
              onClick={() => setSelectedSection(section)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                selectedSection === section
                  ? "bg-[#54C3EF] text-white shadow-lg shadow-[#54C3EF]/20"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50 border border-slate-200"
              }`}
            >
              {section}
            </button>
          ))}
        </div>
      </div>

      {/* API Endpoints */}
      <div className="space-y-4">
        {filteredEndpoints.map((endpoint, idx) => {
          const endpointKey = `${endpoint.method}-${endpoint.path}`;
          const isExpanded = expandedEndpoints.has(endpointKey);
          
          return (
            <div 
              key={endpointKey}
              className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-all animate-slide-up"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              {/* Endpoint Header */}
              <div 
                className="p-6 cursor-pointer hover:bg-slate-50/50 transition-colors"
                onClick={() => toggleEndpoint(endpointKey)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border ${METHOD_COLORS[endpoint.method as keyof typeof METHOD_COLORS]}`}>
                      {endpoint.method}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <code className="text-sm font-mono text-slate-800">{endpoint.path}</code>
                        {endpoint.auth && (
                          <div className="flex items-center gap-1 px-2 py-0.5 bg-orange-50 border border-orange-200 rounded-lg">
                            <Lock size={12} className="text-orange-600" />
                            <span className="text-xs font-bold text-orange-600">Auth Required</span>
                          </div>
                        )}
                      </div>
                      <h3 className="font-bold text-slate-800 mt-1">{endpoint.title}</h3>
                      <p className="text-sm text-slate-600 mt-1">{endpoint.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 uppercase tracking-wider">
                      {endpoint.section}
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="text-slate-400" size={20} />
                    ) : (
                      <ChevronRight className="text-slate-400" size={20} />
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-slate-100 bg-slate-50/30 animate-fade-in">
                  <div className="p-6 space-y-6">
                    {/* cURL Example */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-bold text-slate-700 text-sm flex items-center gap-2">
                          <Code size={16} className="text-[#54C3EF]" />
                          cURL Example
                        </h4>
                        <button
                          onClick={() => copyToClipboard(generateCurlCommand(endpoint), `curl-${endpointKey}`)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                          {copiedCode === `curl-${endpointKey}` ? (
                            <Check size={14} className="text-green-500" />
                          ) : (
                            <Copy size={14} />
                          )}
                          Copy
                        </button>
                      </div>
                      <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto">
                        <pre className="text-green-400 text-xs font-mono whitespace-pre">
                          {generateCurlCommand(endpoint)}
                        </pre>
                      </div>
                    </div>

                    {/* Request Body */}
                    {endpoint.body && (
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-bold text-slate-700 text-sm flex items-center gap-2">
                            <Tag size={16} className="text-orange-500" />
                            Request Body
                          </h4>
                          <button
                            onClick={() => copyToClipboard(JSON.stringify(endpoint.body, null, 2), `body-${endpointKey}`)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                          >
                            {copiedCode === `body-${endpointKey}` ? (
                              <Check size={14} className="text-green-500" />
                            ) : (
                              <Copy size={14} />
                            )}
                            Copy
                          </button>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-200 p-4 overflow-x-auto">
                          <pre className="text-slate-800 text-xs font-mono">
                            {JSON.stringify(endpoint.body, null, 2)}
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* Response Example */}
                    {endpoint.response && (
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-bold text-slate-700 text-sm flex items-center gap-2">
                            <Zap size={16} className="text-green-500" />
                            Response Example
                          </h4>
                          <button
                            onClick={() => copyToClipboard(JSON.stringify(endpoint.response, null, 2), `response-${endpointKey}`)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                          >
                            {copiedCode === `response-${endpointKey}` ? (
                              <Check size={14} className="text-green-500" />
                            ) : (
                              <Copy size={14} />
                            )}
                            Copy
                          </button>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-200 p-4 overflow-x-auto">
                          <pre className="text-slate-800 text-xs font-mono">
                            {JSON.stringify(endpoint.response, null, 2)}
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* Try It Out */}
                    <div className="pt-4 border-t border-slate-200">
                      <button className="w-full px-4 py-3 bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] text-white font-bold rounded-xl shadow-lg shadow-[#54C3EF]/20 hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm flex items-center justify-center gap-2">
                        <Play size={16} strokeWidth={3} />
                        Try This Endpoint
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredEndpoints.length === 0 && (
        <div className="text-center py-16">
          <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <Book size={32} className="text-slate-300" />
          </div>
          <h3 className="text-lg font-bold text-slate-600 mb-2">No API endpoints found</h3>
          <p className="text-slate-400 text-sm">Try adjusting your search or filter criteria.</p>
        </div>
      )}

      {/* Footer Info */}
      <div className="bg-gradient-to-r from-[#54C3EF]/10 to-[#2BB5E8]/10 rounded-2xl p-6 border border-[#54C3EF]/20">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#54C3EF]/20 flex items-center justify-center flex-shrink-0">
            <Globe className="text-[#54C3EF]" size={20} />
          </div>
          <div>
            <h4 className="font-bold text-slate-800 mb-2">Authentication</h4>
            <p className="text-sm text-slate-600 mb-3">
              Most endpoints require authentication using Bearer tokens. Include your access token in the Authorization header.
            </p>
            <div className="bg-white/60 rounded-lg p-3 border border-[#54C3EF]/20">
              <code className="text-xs font-mono text-slate-800">
                Authorization: Bearer YOUR_ACCESS_TOKEN
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}