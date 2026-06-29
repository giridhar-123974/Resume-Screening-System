"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { CheckCircle, ArrowRight, RefreshCw, FileText } from "lucide-react";
import Navbar from "../(Landing-Page)/NavBar";
import { useResumeStore } from "@/src/store/resumeStore";
import axios from "axios";

import Link from "next/link";
import { Button } from "@/src/components/ui/button";

const UploadResume = () => {
  const [showText, setShowText] = useState(true);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState<string | null>(null);
  const [uploadComplete, setUploadComplete] = useState(false);
  const setPdfUrl = useResumeStore((state) => state.setPdfUrl);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowText(false);
      setTimeout(() => setShowText(true), 1000);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#f0fbf4] dark:bg-[#0a1714] min-h-screen transition-colors duration-500 overflow-x-hidden text-slate-900 dark:text-slate-100">
      <Navbar />
      
      <main className="pt-32 pb-20 relative">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-green-100/40 via-[#f0fbf4] to-[#f0fbf4] dark:from-green-900/20 dark:via-[#0a1714] dark:to-[#0a1714] -z-10" />
        <div className="absolute -left-40 top-40 w-96 h-96 bg-green-500/10 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-center gap-12 lg:gap-20">
          
          {/* Upload Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-xl rounded-3xl bg-white/80 dark:bg-[#12221e]/80 backdrop-blur-xl shadow-2xl border border-green-200 dark:border-green-800 p-8 md:p-12 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-bl-full" />

            {!uploadComplete ? (
              <>
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl font-bold text-green-900 dark:text-green-50">
                    Upload Your Resume
                  </h2>
                  <p className="text-green-700/70 dark:text-green-300/70 mt-2">Supported formats: PDF (Max 2MB)</p>
                </div>
                
                <div className="rounded-2xl p-2 border-2 border-dashed border-green-200 hover:border-green-500 dark:border-green-800 dark:hover:border-green-500 transition-colors duration-300 bg-green-50/50 dark:bg-green-900/20">
                  <div className="flex flex-col items-center justify-center p-6 w-full h-[300px]">
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        
                        const url = URL.createObjectURL(file);
                        setFileUrl(url);
                        setFileKey("local-file");
                        setUploadComplete(true);
                        setPdfUrl(url);
                      }}
                      className="hidden"
                      id="resume-upload"
                    />
                    <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center">
                      <FileText className="w-12 h-12 text-green-500 mb-4" />
                      <span className="text-green-600 dark:text-green-400 font-medium hover:underline">Click to select resume PDF</span>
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
                  className="mb-6 relative"
                >
                  <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl animate-pulse" />
                  <CheckCircle className="w-24 h-24 text-green-600 dark:text-green-400 relative z-10" />
                </motion.div>
                
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 text-center">
                  Upload Successful!
                </h3>
                <p className="text-center text-sm text-slate-500 mb-8">
                  Your resume is now being analyzed by TalentLens AI.
                </p>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-2 w-full h-[350px] overflow-hidden bg-slate-100 dark:bg-slate-800 mb-8">
                  <iframe
                    src={fileUrl!}
                    className="w-full h-full rounded-xl bg-white"
                    title="Uploaded Resume"
                  />
                </div>
                
                <div className="flex flex-col w-full gap-3">
                  <Link href="/u/dashboard" className="w-full">
                    <Button size="lg" className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white rounded-xl h-12 shadow-lg shadow-green-500/25">
                      Continue to Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                  
                  <Button
                    variant="outline"
                    onClick={async () => {
                      // In phase 1, fake deletion
                      setUploadComplete(false);
                      setFileUrl(null);
                      setFileKey(null);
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

          {/* Animated Text Section */}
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
                    Intelligent <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-teal-600">Resume Screening</span>
                  </h1>
                  
                  <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                    Upload your resume and let our advanced AI do the heavy lifting. We extract skills, summarize your experience, and generate deep hiring insights in seconds.
                  </p>
                  
                  <div className="pt-4 flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {[1,2,3].map(i => (
                        <div key={i} className={`w-10 h-10 rounded-full border-2 border-white dark:border-slate-950 bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-500`}>
                          AI
                        </div>
                      ))}
                    </div>
                    <p className="text-sm font-medium text-slate-500">
                      Powered by next-gen LLMs
                    </p>
                  </div>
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
