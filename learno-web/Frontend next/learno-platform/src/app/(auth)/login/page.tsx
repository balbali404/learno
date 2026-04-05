"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  User, Shield, GraduationCap, Users, ArrowRight,
  Lock, Mail, Lightbulb, Settings, Sparkles, Loader2
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import type { UserRole } from "@/lib/api";

// Map UI role IDs to API role values
const roleMapping: Record<string, UserRole> = {
  admin: 'SCHOOL_ADMIN',
  teacher: 'TEACHER',
  guardian: 'GUARDIAN',
  student: 'STUDENT',
};

// Map API roles to dashboard paths
const rolePaths: Record<UserRole, string> = {
  SCHOOL_ADMIN: '/admin',
  TEACHER: '/teacher',
  GUARDIAN: '/guardian',
  STUDENT: '/student',
};

export default function LoginPage() {
  const router = useRouter();
  const { login, register, isAuthenticated, user, isLoading: authLoading } = useAuth();

  const [role, setRole] = useState("admin");
  const [isRegistering, setIsRegistering] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      router.push(rolePaths[user.role]);
    }
  }, [authLoading, isAuthenticated, user, router]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (isRegistering && role === 'guardian') {
        // Register new guardian
        await register({ fullName, email, password });
        router.push('/guardian');
      } else {
        // Login with selected role
        const apiRole = roleMapping[role];
        await login({ email, password, role: apiRole });
        router.push(rolePaths[apiRole]);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Authentication failed';
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const roles = [
    { id: 'admin', label: 'Admin', icon: <Shield className="w-6 h-6" /> },
    { id: 'teacher', label: 'Teacher', icon: <GraduationCap className="w-6 h-6" /> },
    { id: 'guardian', label: 'Guardian', icon: <Users className="w-6 h-6" /> },
    { id: 'student', label: 'Student', icon: <User className="w-6 h-6" /> }
  ];

  if (!mounted || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#BDC5D1]/30">
        <Loader2 className="w-8 h-8 animate-spin text-[#4182FF]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#BDC5D1]/30 overflow-y-auto selection:bg-blue-100" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="w-full max-w-[1140px] min-h-[780px] grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[3rem] shadow-[0_50px_120px_-20px_rgba(0,0,0,0.12)] overflow-hidden animate-scale-in border border-white">

        {/* Left Side: Lead Panel (Blue) */}
        <div className="bg-[#4182FF] p-12 lg:p-20 flex flex-col justify-center relative overflow-hidden text-white hidden lg:flex">
          {/* Decorative Circles from Image */}
          <div className="absolute top-[20%] left-[10%] w-[400px] h-[400px] bg-white/5 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 text-center mb-12">
            <h2 className="text-[42px] font-bold leading-tight mb-4 tracking-tight">
               Empowering Every Learner
            </h2>
            <p className="text-white/80 text-[17px] font-medium max-w-[380px] mx-auto leading-relaxed">
               Your unified gateway to success, insights, and academic excellence.
            </p>
          </div>

          {/* Educational Hero Illustration (SVG Based) */}
          <div className="relative z-10 flex justify-center py-8">
             <div className="relative w-[380px] h-[380px]">
                {/* Central Figure (Stylized) */}
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-64 h-64 bg-white/10 rounded-full flex items-center justify-center animate-pulse">
                      <div className="w-48 h-48 bg-white/20 rounded-full backdrop-blur-sm border border-white/30 flex items-center justify-center">
                         <User className="w-24 h-24 text-white opacity-90" />
                      </div>
                   </div>
                </div>

                {/* Floating Icons from Reference Image */}
                {/* A+ Paper */}
                <div className="absolute top-[5%] left-[10%] w-16 h-16 bg-white rounded-2xl shadow-xl flex flex-col p-3 animate-bounce [animation-duration:3s]">
                   <span className="text-rose-500 font-bold text-lg leading-none">A+</span>
                   <div className="mt-2 space-y-1">
                      <div className="h-1 w-full bg-slate-100 rounded"></div>
                      <div className="h-1 w-2/3 bg-slate-100 rounded"></div>
                   </div>
                </div>

                {/* Graduation Cap */}
                <div className="absolute top-[-5%] right-[15%] animate-bounce [animation-duration:4s]">
                   <div className="p-4 bg-[#6366F1] rounded-2xl shadow-2xl border border-white/20">
                      <GraduationCap className="w-10 h-10 text-white" />
                   </div>
                </div>

                {/* Lightbulb (Idea) */}
                <div className="absolute right-[5%] top-[40%] animate-pulse">
                   <div className="p-5 bg-amber-400 rounded-full shadow-[0_0_40px_rgba(251,191,36,0.5)] border-4 border-white">
                      <Lightbulb className="w-8 h-8 text-white" />
                   </div>
                </div>

                {/* Settings/Gears (System) */}
                <div className="absolute left-[0%] bottom-[20%] flex gap-2 animate-spin-slow">
                   <Settings className="w-12 h-12 text-blue-200" />
                   <Settings className="w-8 h-8 text-blue-100 mt-4" />
                </div>

                {/* Sparkles (Excellence) */}
                <div className="absolute bottom-0 right-[20%] animate-pulse">
                   <Sparkles className="w-12 h-12 text-white opacity-50" />
                </div>
             </div>
          </div>
        </div>

        {/* Right Side: Auth Panel (White) */}
        <div className="p-10 lg:p-20 flex flex-col">
          {/* Header/Branding */}
          <div className="mb-20 flex items-center gap-4">
             <div className="w-10 h-10 rounded-2xl bg-[#0F172A] flex items-center justify-center p-2 shadow-lg">
                <img src="/logo.png" alt="L" className="w-full h-full object-cover invert" />
             </div>
             <div>
                <h3 className="text-lg font-bold text-[#0F172A] leading-none mb-1">Learno Company</h3>
                <p className="text-[12px] text-slate-400 font-bold uppercase tracking-widest">Portal Access</p>
             </div>
          </div>

          <div className="flex-1 flex flex-col justify-center max-w-[420px] mx-auto w-full">
            <div className="mb-10 text-center lg:text-left">
              <h1 className="text-3xl font-black text-[#0F172A] mb-2 tracking-tight">
                 Login | <span className="font-medium text-slate-300">Sign Up</span>
              </h1>
              <p className="text-[15px] text-slate-400 font-medium">
                 {isRegistering ? "Register your new account." : "Select your identity and enter credentials."}
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl">
                <p className="text-sm text-red-600 font-medium">{error}</p>
              </div>
            )}

            {/* IDENTITY CARDS */}
            <div className="grid grid-cols-2 gap-4 mb-14">
               {roles.map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRole(r.id);
                      setError(null);
                      if (r.id !== 'guardian') setIsRegistering(false);
                    }}
                    className={`flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all duration-300 border-2 text-center group active:scale-95 ${
                      role === r.id
                      ? 'bg-[#4182FF] border-[#4182FF] text-white shadow-[0_20px_40px_-10px_rgba(65,130,255,0.4)] scale-105 z-10'
                      : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`mb-3 p-3 rounded-2xl transition-colors ${role === r.id ? 'bg-white/20' : 'bg-slate-50 group-hover:bg-white'}`}>
                      {r.icon}
                    </div>
                    <span className={`text-sm font-black uppercase tracking-widest ${role === r.id ? 'text-white' : 'text-slate-500'}`}>
                      {r.label}
                    </span>
                  </button>
               ))}
            </div>

            <div className="h-4"></div>

            <form onSubmit={handleAuth} className="space-y-6">
              {isRegistering && (role === 'guardian') && (
                <div className="space-y-2">
                  <label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Full Legal Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-6 py-4.5 bg-slate-50/50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-[#4182FF] focus:bg-white outline-none transition-all placeholder:text-slate-300 font-bold text-slate-700 shadow-sm"
                    placeholder="e.g. Mahmoud S.D."
                    required
                    disabled={isSubmitting}
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Account Identifier</label>
                <div className="relative">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-14 pr-6 py-4.5 bg-slate-50/50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-[#4182FF] focus:bg-white outline-none transition-all placeholder:text-slate-300 font-bold text-slate-700 shadow-sm"
                    placeholder="name@organization.com"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                   <label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Access Key</label>
                   {!isRegistering && (
                     <button type="button" className="text-[11px] font-black text-blue-500 hover:underline">RECOVERY</button>
                   )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-14 pr-6 py-4.5 bg-slate-50/50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-[#4182FF] focus:bg-white outline-none transition-all placeholder:text-slate-300 font-bold text-slate-700 shadow-sm"
                    placeholder="••••••••••••"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#4182FF] hover:bg-[#3270F0] disabled:bg-[#4182FF]/70 text-white font-black py-5 px-8 rounded-2xl transition-all shadow-xl shadow-blue-500/20 flex items-center justify-center gap-3 group transform active:scale-[0.98] mt-4 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <span className="uppercase tracking-[0.2em] text-[15px]">{isRegistering ? 'Submit Application' : 'Gateway Access'}</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8">
               <button
                type="button"
                className="w-full bg-white hover:bg-slate-50 text-slate-500 font-bold py-5 px-8 rounded-2xl transition-all border border-slate-100 flex items-center justify-center gap-3 group"
               >
                 <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" alt="G" className="w-5 h-5 opacity-80 group-hover:opacity-100" />
                 <span className="text-sm">Sign in with Institutional Google</span>
               </button>
            </div>

            {role === 'guardian' && (
               <p className="mt-10 text-center text-[13px] font-bold text-slate-400">
                  {isRegistering ? "Already have an account?" : "Need a new account?"}
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegistering(!isRegistering);
                      setError(null);
                    }}
                    className="ml-2 text-[#4182FF] hover:underline uppercase tracking-widest text-[11px]"
                  >
                    {isRegistering ? "Sign In" : "Register Now"}
                  </button>
               </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
