"use client";

import { User, GraduationCap, X, ArrowRight, Building2, Calendar, Mail, Loader2, CheckCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useSchools, useSchoolClasses, useRegisterStudent } from "@/hooks/useGuardianData";

interface RegisterStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface FormData {
  fullName: string;
  email: string;
  dateOfBirth: string;
  schoolId: string;
  classId: string;
}

export function RegisterStudentModal({ isOpen, onClose, onSuccess }: RegisterStudentModalProps) {
  const { schools, isLoading: schoolsLoading } = useSchools();
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>("");
  const { classes, isLoading: classesLoading } = useSchoolClasses(selectedSchoolId || null);
  const { registerStudent, isLoading: isSubmitting, error } = useRegisterStudent();

  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    dateOfBirth: "",
    schoolId: "",
    classId: "",
  });

  const [result, setResult] = useState<{
    success: boolean;
    password?: string;
    message?: string;
  } | null>(null);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        fullName: "",
        email: "",
        dateOfBirth: "",
        schoolId: "",
        classId: "",
      });
      setSelectedSchoolId("");
      setResult(null);
    }
  }, [isOpen]);

  // Update classId when school changes
  useEffect(() => {
    setFormData((prev) => ({ ...prev, classId: "" }));
  }, [selectedSchoolId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await registerStudent({
        fullName: formData.fullName,
        email: formData.email,
        dateOfBirth: formData.dateOfBirth,
        schoolId: formData.schoolId,
        classId: formData.classId,
      });
      setResult({
        success: true,
        password: response.generatedPassword,
        message: response.message,
      });
      onSuccess?.();
    } catch (err) {
      setResult({
        success: false,
        message: error?.message || "Failed to register student",
      });
    }
  };

  const handleSchoolChange = (schoolId: string) => {
    setSelectedSchoolId(schoolId);
    setFormData((prev) => ({ ...prev, schoolId }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
              <User className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">Register Student</h3>
              <p className="text-sm text-slate-500 font-medium">Link a new child to your account</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {result?.success ? (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Student Registered!</h3>
              <p className="text-slate-500 text-sm">{result.message}</p>
            </div>

            {result.password && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-2">Student Password</p>
                <p className="text-lg font-mono font-bold text-amber-900 select-all">{result.password}</p>
                <p className="text-xs text-amber-600 mt-2">
                  Save this password! The student will need it to log in.
                </p>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full py-4 bg-[#81D4FA] hover:bg-[#4FC3F7] text-white rounded-2xl font-bold shadow-lg transition-all"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {result?.success === false && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-600">
                {result.message}
              </div>
            )}

            {/* Full Name */}
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
                Student Full Name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Jane Doe"
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder:text-slate-300"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
                Student Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="jane.doe@example.com"
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder:text-slate-300"
                />
              </div>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
                Date of Birth
              </label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <input
                  type="date"
                  required
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* School Selection */}
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
                Select School
              </label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <select
                  required
                  value={formData.schoolId}
                  onChange={(e) => handleSchoolChange(e.target.value)}
                  disabled={schoolsLoading}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none"
                >
                  <option value="">
                    {schoolsLoading ? "Loading schools..." : "Choose a school"}
                  </option>
                  {schools.map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Class Selection */}
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
                Select Class
              </label>
              <div className="relative">
                <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <select
                  required
                  value={formData.classId}
                  onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                  disabled={!formData.schoolId || classesLoading}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none disabled:bg-slate-100 disabled:cursor-not-allowed"
                >
                  <option value="">
                    {!formData.schoolId
                      ? "Select a school first"
                      : classesLoading
                      ? "Loading classes..."
                      : "Choose a class"}
                  </option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-[#81D4FA] hover:bg-[#4FC3F7] disabled:bg-slate-300 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 group disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Confirm Registration
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
              <p className="text-[11px] text-center text-slate-400 mt-4 font-medium italic">
                Note: The school administrator will verify this enrollment within 24 hours.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
