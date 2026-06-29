import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Award, Target, TrendingUp, Medal } from "lucide-react";

export default function RankPage() {
  return (
    <div className="space-y-6 p-6 min-h-screen w-full bg-gradient-to-r from-[#D8F9E6] to-[#ECFEF5] dark:from-[#0f1d1b] dark:to-[#132b27]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-xl">
          <Medal className="w-6 h-6 text-green-700 dark:text-green-300" />
        </div>
        <h1 className="text-2xl font-bold text-green-900 dark:text-green-50">Candidate Rank</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800 shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-32 bg-green-500/10 rounded-bl-full"></div>
          <CardHeader>
            <CardTitle className="text-green-800 dark:text-green-100 flex items-center gap-2">
              <Award className="w-6 h-6 text-yellow-500" /> Top 5% Applicant
            </CardTitle>
            <CardDescription className="text-green-600/70 dark:text-green-300/70">
              Based on your resume and skill assessments.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col items-center justify-center p-8">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="64" cy="64" r="60" className="stroke-green-100 dark:stroke-green-900/50" strokeWidth="8" fill="none" />
                  <circle cx="64" cy="64" r="60" className="stroke-green-500" strokeWidth="8" fill="none" strokeDasharray="377" strokeDashoffset="37" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-green-700 dark:text-green-300">95</span>
                  <span className="text-xs text-green-600/70 dark:text-green-300/70">ATS Score</span>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800/50">
                <Target className="w-5 h-5 text-green-600 mx-auto mb-2" />
                <p className="text-lg font-bold text-gray-800 dark:text-gray-200">14</p>
                <p className="text-xs text-gray-500">Keywords Matched</p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800/50">
                <TrendingUp className="w-5 h-5 text-green-600 mx-auto mb-2" />
                <p className="text-lg font-bold text-gray-800 dark:text-gray-200">92%</p>
                <p className="text-xs text-gray-500">Role Fit</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
