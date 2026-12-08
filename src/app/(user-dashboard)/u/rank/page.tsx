"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Award, Target, TrendingUp, Medal, Upload } from "lucide-react";
import { apiFetch } from "@/src/lib/api";

interface ResumeMetrics {
  candidate_name: string;
  target_role: string;
  ats_score: number;
  role_fit: number;
  skills: string[];
  matched_keywords: string[];
  missing_keywords: string[];
}

export default function RankPage() {
  const [resume, setResume] = useState<ResumeMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ resume: ResumeMetrics | null }>("/resumes/me")
      .then((res) => setResume(res.resume))
      .catch(() => setResume(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-sm text-gray-500">Loading your ATS analysis...</div>;
  }

  if (!resume) {
    return (
      <div className="space-y-6 p-6 min-h-screen w-full bg-gradient-to-r from-[#D8F9E6] to-[#ECFEF5] dark:from-[#0f1d1b] dark:to-[#132b27]">
        <Card className="max-w-xl bg-white/90 dark:bg-[#1c2d2b]/90 border-green-200 dark:border-green-800">
          <CardHeader>
            <CardTitle>No Resume Analyzed Yet</CardTitle>
            <CardDescription>Upload your resume to see your live ATS score, role fit, and missing keywords.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/u/resume">
              <Button className="bg-green-600 hover:bg-green-700 text-white">
                <Upload className="w-4 h-4 mr-2" /> Upload Resume Now
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const circumference = 2 * Math.PI * 60;
  const dashOffset = circumference * (1 - Math.min(100, Math.max(0, resume.ats_score)) / 100);

  return (
    <div className="space-y-6 p-6 min-h-screen w-full bg-gradient-to-r from-[#D8F9E6] to-[#ECFEF5] dark:from-[#0f1d1b] dark:to-[#132b27]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-xl">
          <Medal className="w-6 h-6 text-green-700 dark:text-green-300" />
        </div>
        <h1 className="text-2xl font-bold text-green-900 dark:text-green-50">Candidate Rank & ATS Score</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800 shadow-lg">
          <CardHeader>
            <CardTitle className="text-green-800 dark:text-green-100 flex items-center gap-2">
              <Award className="w-6 h-6 text-yellow-500" /> {resume.target_role} Evaluation
            </CardTitle>
            <CardDescription>Computed from your uploaded resume for {resume.candidate_name}.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col items-center justify-center p-4">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="64" cy="64" r="60" className="stroke-green-100 dark:stroke-green-900/50" strokeWidth="8" fill="none" />
                  <circle
                    cx="64"
                    cy="64"
                    r="60"
                    className="stroke-green-500"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-green-700 dark:text-green-300">{resume.ats_score}</span>
                  <span className="text-xs text-green-600/70">ATS Score</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800/50">
                <Target className="w-5 h-5 text-green-600 mx-auto mb-2" />
                <p className="text-lg font-bold">{resume.matched_keywords.length}</p>
                <p className="text-xs text-gray-500">Keywords Matched</p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800/50">
                <TrendingUp className="w-5 h-5 text-green-600 mx-auto mb-2" />
                <p className="text-lg font-bold">{resume.role_fit}%</p>
                <p className="text-xs text-gray-500">Role Fit</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800 shadow-lg">
          <CardHeader>
            <CardTitle className="text-green-800 dark:text-green-100">Skill & Keyword Breakdown</CardTitle>
            <CardDescription>Improve your score by adding relevant missing skills if applicable.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="font-semibold mb-1 text-green-700 dark:text-green-300">Detected Skills ({resume.skills.length})</p>
              <p className="text-gray-600 dark:text-gray-300">{resume.skills.join(", ") || "None detected"}</p>
            </div>
            <div>
              <p className="font-semibold mb-1 text-emerald-700 dark:text-emerald-300">Matched Role Keywords</p>
              <p className="text-gray-600 dark:text-gray-300">{resume.matched_keywords.join(", ") || "None"}</p>
            </div>
            <div>
              <p className="font-semibold mb-1 text-amber-700 dark:text-amber-300">Missing Recommended Keywords</p>
              <p className="text-gray-600 dark:text-gray-300">{resume.missing_keywords.join(", ") || "None — great match!"}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
