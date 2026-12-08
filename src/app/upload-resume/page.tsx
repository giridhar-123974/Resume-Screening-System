"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, ArrowRight, RefreshCw, FileText, Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import Navbar from "../(Landing-Page)/NavBar";
import { useResumeStore } from "@/src/store/resumeStore";
import { Button } from "@/src/components/ui/button";
import { API_BASE_URL, apiFetch, getStoredUser } from "@/src/lib/api";

const UploadResume = () => {
  const [showText, setShowText] = useState(true);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [targetRole, setTargetRole] = useState("Full Stack Developer");
  const [parsedResult, setParsedResult] = useState<{
    ats_score: number;
    role_fit: number;
    skills: string[];
  } | null>(null);
  const setPdfUrl = useResumeStore((state) => state.setPdfUrl);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowText(false);
      setTimeout(() => setShowText(true), 1000);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleFileUpload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File must be smaller than 5MB.");
      return;
    }

    setUploading(true);
    try {
      const user = getStoredUser();
      const formData = new FormData();
      formData.append("file", file);
      formData.append("target_role", targetRole);
      if (user?.email) formData.append("email", user.email);
      if (user?.first_name) formData.append("name", `${user.first_name} ${user.last_name || ""}`.trim());

      const res = await apiFetch<{
        url: string;
        resume: { ats_score: number; role_fit: number; skills: string[] };
      }>("/upload", {
        method: "POST",
        body: formData,
      });

      const fullUrl = `${API_BASE_URL}${res.url}`;
      setFileUrl(fullUrl);
      setPdfUrl(fullUrl);
      setParsedResult(res.resume);
      setUploadComplete(true);
      toast.success(`Resume analyzed! ATS Score: ${res.resume.ats_score}%`);
    } catch (error: any) {
      toast.error(error.message || "Failed to upload resume");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-[#f0fbf4] dark:bg-[#0a1714] min-h-screen transition-colors duration-500 overflow-x-hidden text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="pt-32 pb-20 relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-green-100/40 via-[#f0fbf4] to-[#f0fbf4] dark:from-green-900/20 dark:via-[#0a1714] dark:to-[#0a1714] -z-10" />
        <div className="absolute -left-40 top-40 w-96 h-96 bg-green-500/10 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-center gap-12 lg:gap-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-xl rounded-3xl bg-white/80 dark:bg-[#12221e]/80 backdrop-blur-xl shadow-2xl border border-green-200 dark:border-green-800 p-8 md:p-12 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-bl-full" />

            {!uploadComplete ? (
              <>
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl font-bold text-green-900 dark:text-green-50">
                    Upload Your Resume
                  </h2>
                  <p className="text-green-700/70 dark:text-green-300/70 mt-2">
                    Supported formats: PDF, DOCX, TXT (Max 5MB)
                  </p>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-green-900 dark:text-green-200 mb-1">
                    Target Role
                  </label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g., Full Stack Developer"
                    className="w-full px-3 py-2 rounded-xl border border-green-200 dark:border-green-800 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>

                <div className="rounded-2xl p-2 border-2 border-dashed border-green-200 hover:border-green-500 dark:border-green-800 dark:hover:border-green-500 transition-colors duration-300 bg-green-50/50 dark:bg-green-900/20">
                  <div className="flex flex-col items-center justify-center p-6 w-full h-[260px]">
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt"
                      disabled={uploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) await handleFileUpload(file);
                        e.target.value = "";
                      }}
                      className="hidden"
                      id="resume-upload"
                    />
                    <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center">
                      {uploading ? (
                        <Loader2 className="w-12 h-12 text-green-500 mb-4 animate-spin" />
                      ) : (
                        <FileText className="w-12 h-12 text-green-500 mb-4" />
                      )}
                      <span className="text-green-600 dark:text-green-400 font-medium hover:underline">
                        {uploading ? "Analyzing your resume..." : "Click to select resume (PDF, DOCX, TXT)"}
                      </span>
                    </label>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center">
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className="mb-4 relative"
                >
                  <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl animate-pulse" />
                  <CheckCircle className="w-20 h-20 text-green-600 dark:text-green-400 relative z-10" />
                </motion.div>

                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 text-center">
                  Resume Analyzed!
                </h3>
                {parsedResult && (
                  <div className="w-full bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 mb-4 text-sm space-y-2">
                    <div className="flex justify-between font-semibold">
                      <span>ATS Compatibility Score:</span>
                      <span className="text-green-700 dark:text-green-300">{parsedResult.ats_score}%</span>
                    </div>
                    <div className="flex justify-between font-semibold">
                      <span>Role Fit ({targetRole}):</span>
                      <span className="text-teal-700 dark:text-teal-300">{parsedResult.role_fit}%</span>
                    </div>
                    <div>
                      <span className="font-semibold">Detected Skills:</span>{" "}
                      {parsedResult.skills.length > 0 ? parsedResult.skills.join(", ") : "None detected"}
                    </div>
                  </div>
                )}

                {fileUrl && fileUrl.endsWith(".pdf") && (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-2 w-full h-[280px] overflow-hidden bg-slate-100 dark:bg-slate-800 mb-6">
                    <iframe
                      src={fileUrl}
                      className="w-full h-full rounded-xl bg-white"
                      title="Uploaded Resume"
                    />
                  </div>
                )}

                <div className="flex flex-col w-full gap-3">
                  <Link href="/u/dashboard" className="w-full">
                    <Button size="lg" className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white rounded-xl h-12 shadow-lg shadow-green-500/25">
                      Continue to Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>

                  <Button
                    variant="outline"
                    onClick={() => {
                      setUploadComplete(false);
                      setFileUrl(null);
                      setParsedResult(null);
                      setPdfUrl(null);
                    }}
                    className="w-full rounded-xl h-12 border-slate-200 dark:border-slate-700"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" /> Re-upload Document
                  </Button>
                </div>
              </div>
            )}
          </motion.div>

          <div className="w-full max-w-md px-4 hidden md:block">
            <AnimatePresence mode="wait">
              {showText && (
                <motion.div
                  key="text"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.8 }}
                  className="space-y-6"
                >
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-sm font-medium">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    AI Processing Active
                  </div>

                  <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight">
                    Intelligent <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-teal-600">Resume Screening</span>
                  </h1>

                  <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                    Upload your resume and let our backend parser extract skills, compute your ATS score, and match you to open roles.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UploadResume;
