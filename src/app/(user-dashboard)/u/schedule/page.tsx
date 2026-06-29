import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Calendar as CalendarIcon, Clock, Video } from "lucide-react";
import { Button } from "@/src/components/ui/button";

export default function SchedulePage() {
  return (
    <div className="space-y-6 p-6 min-h-screen w-full bg-gradient-to-r from-[#D8F9E6] to-[#ECFEF5] dark:from-[#0f1d1b] dark:to-[#132b27]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-xl">
          <CalendarIcon className="w-6 h-6 text-green-700 dark:text-green-300" />
        </div>
        <h1 className="text-2xl font-bold text-green-900 dark:text-green-50">Interviews & Schedule</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800 shadow-sm">
          <CardHeader>
            <CardTitle className="text-green-800 dark:text-green-100">Upcoming Interviews</CardTitle>
            <CardDescription className="text-green-600/70 dark:text-green-300/70">
              Your scheduled technical and HR rounds.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="p-4 border border-green-200 dark:border-green-800 rounded-xl bg-white dark:bg-[#152321] relative overflow-hidden group">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500"></div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-gray-800 dark:text-gray-200">System Design Round</h3>
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium">TalentLens AI Inc.</p>
                </div>
                <div className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs rounded-full font-semibold">
                  Confirmed
                </div>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                  <CalendarIcon className="w-4 h-4 mr-2 text-green-600" /> Oct 24, 2026
                </div>
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                  <Clock className="w-4 h-4 mr-2 text-green-600" /> 2:00 PM - 3:00 PM PST
                </div>
              </div>
              
              <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                <Video className="w-4 h-4 mr-2" /> Join Meeting
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}