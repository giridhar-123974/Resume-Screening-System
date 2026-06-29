"use client";
import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import { BrainCircuit, Briefcase, User } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const handleDirectLogin = (role: "employee" | "employer") => {
    Cookies.set("user_role", role, { expires: 1 });
    router.push("/post-login-handler");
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

        <div className="w-full max-w-md bg-white/80 dark:bg-[#152321]/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-green-100 dark:border-green-800/50 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-bl-full" />
          
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 relative z-10">Direct Login</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8 relative z-10">Select a role to instantly bypass authentication for development.</p>

          <div className="space-y-4 relative z-10">
            <button
              onClick={() => handleDirectLogin("employee")}
              className="w-full flex items-center justify-center gap-3 bg-white dark:bg-[#1c2d2b] border-2 border-green-500 text-green-700 dark:text-green-300 hover:bg-green-50 dark:hover:bg-[#2a4944] hover:shadow-md hover:shadow-green-500/10 rounded-xl py-4 font-semibold transition-all duration-300"
            >
              <User className="w-5 h-5" />
              Log in as Candidate (Employee)
            </button>
            <button
              onClick={() => handleDirectLogin("employer")}
              className="w-full flex items-center justify-center gap-3 bg-white dark:bg-[#1c2d2b] border-2 border-teal-500 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-[#223d38] hover:shadow-md hover:shadow-teal-500/10 rounded-xl py-4 font-semibold transition-all duration-300"
            >
              <Briefcase className="w-5 h-5" />
              Log in as HR (Employer)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
