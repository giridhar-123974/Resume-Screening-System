"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { BrainCircuit, Briefcase, Loader2, Lock, Mail, User } from "lucide-react";
import { apiFetch, ensureDemoSession, setAuthSession, AuthUser } from "@/src/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<"employee" | "employer" | null>(null);

  const routeAfterAuth = async (user: AuthUser) => {
    if (user.role === "employer") {
      try {
        const res = await apiFetch<{ profile: any }>("/employer/profile");
        if (res.profile) {
          router.push("/h/dashboard");
          return;
        }
      } catch {}
      router.push("/employer-onboarding");
    } else {
      try {
        const res = await apiFetch<{ resume: any }>("/resumes/me");
        if (res.resume) {
          router.push("/u/dashboard");
          return;
        }
      } catch {}
      router.push("/upload-resume");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiFetch<{ access_token: string; user: AuthUser }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setAuthSession(data.access_token, data.user);
      toast.success(`Welcome back, ${data.user.first_name}!`);
      await routeAfterAuth(data.user);
    } catch (error: any) {
      toast.error(error.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role: "employee" | "employer") => {
    setDemoLoading(role);
    try {
      const user = await ensureDemoSession(role);
      toast.success(`Signed in as demo ${role === "employer" ? "HR Recruiter" : "Candidate"}!`);
      await routeAfterAuth(user);
    } catch (error: any) {
      toast.error(error.message || "Failed to connect to backend server.");
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-gradient-to-br from-green-50 to-teal-50 dark:from-[#0a1714] dark:to-[#12221e]">
      <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-green-100/40 via-transparent to-transparent dark:from-green-900/20 dark:via-transparent dark:to-transparent -z-10" />

        <Link href="/" className="flex items-center gap-2 mb-8 group absolute top-8 left-8">
          <div className="bg-gradient-to-br from-green-500 to-teal-600 p-2 rounded-xl text-white shadow-lg shadow-green-500/20">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-teal-600">
            TalentLens AI
          </span>
        </Link>

        <div className="w-full max-w-md bg-white/90 dark:bg-[#152321]/90 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-green-100 dark:border-green-800/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-bl-full" />

          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 relative z-10">Sign In</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6 relative z-10 text-sm">
            Sign in to your TalentLens AI account or create a new one.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-green-500 outline-none transition"
                  placeholder="you@company.com"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-green-500 outline-none transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white rounded-xl py-3 font-semibold transition flex items-center justify-center gap-2 shadow-lg shadow-green-500/20"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-4">
            New to TalentLens AI?{" "}
            <Link href="/register" className="text-green-600 dark:text-green-400 font-semibold hover:underline">
              Create an account
            </Link>
          </p>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-[#152321] px-2 text-slate-400">Or instant demo access</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 relative z-10">
            <button
              type="button"
              disabled={demoLoading !== null}
              onClick={() => handleQuickDemo("employee")}
              className="flex items-center justify-center gap-2 bg-white dark:bg-[#1c2d2b] border border-green-500 text-green-700 dark:text-green-300 hover:bg-green-50 dark:hover:bg-[#2a4944] rounded-xl py-2.5 px-3 text-sm font-semibold transition"
            >
              {demoLoading === "employee" ? <Loader2 className="w-4 h-4 animate-spin" /> : <User className="w-4 h-4" />}
              Candidate Demo
            </button>
            <button
              type="button"
              disabled={demoLoading !== null}
              onClick={() => handleQuickDemo("employer")}
              className="flex items-center justify-center gap-2 bg-white dark:bg-[#1c2d2b] border border-teal-500 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-[#223d38] rounded-xl py-2.5 px-3 text-sm font-semibold transition"
            >
              {demoLoading === "employer" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Briefcase className="w-4 h-4" />}
              HR Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
