"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Calendar as CalendarIcon, Clock, Video } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { apiFetch } from "@/src/lib/api";

interface InterviewItem {
  id: string;
  candidate_name: string;
  role: string;
  company_name: string;
  date_str: string;
  start_time: string;
  end_time: string;
  meeting_url: string;
  status: string;
}

export default function SchedulePage() {
  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [selectedMeeting, setSelectedMeeting] = useState<InterviewItem | null>(null);

  useEffect(() => {
    apiFetch<{ interviews: InterviewItem[] }>("/interviews")
      .then((res) => setInterviews(res.interviews || []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6 p-6 min-h-screen w-full bg-gradient-to-r from-[#D8F9E6] to-[#ECFEF5] dark:from-[#0f1d1b] dark:to-[#132b27]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-xl">
          <CalendarIcon className="w-6 h-6 text-green-700 dark:text-green-300" />
        </div>
        <h1 className="text-2xl font-bold text-green-900 dark:text-green-50">Interviews & Schedule</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {interviews.length > 0 ? (
          interviews.map((interview) => (
            <Card key={interview.id} className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800 shadow-sm">
              <CardHeader>
                <CardTitle className="text-green-800 dark:text-green-100">{interview.role}</CardTitle>
                <CardDescription className="text-green-600/70 dark:text-green-300/70">
                  {interview.company_name} • {interview.status}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                    <CalendarIcon className="w-4 h-4 mr-2 text-green-600" /> {interview.date_str}
                  </div>
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                    <Clock className="w-4 h-4 mr-2 text-green-600" /> {interview.start_time} - {interview.end_time}
                  </div>
                </div>
                <Button onClick={() => setSelectedMeeting(interview)} className="w-full bg-green-600 hover:bg-green-700 text-white">
                  <Video className="w-4 h-4 mr-2" /> Join Meeting
                </Button>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800 shadow-sm">
            <CardHeader>
              <CardTitle className="text-green-800 dark:text-green-100">No Upcoming Interviews</CardTitle>
              <CardDescription>When an HR team schedules an interview with you, it will appear here.</CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>

      <Dialog open={!!selectedMeeting} onOpenChange={(open) => !open && setSelectedMeeting(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedMeeting?.role}</DialogTitle>
            <DialogDescription>
              {selectedMeeting?.company_name} • {selectedMeeting?.date_str} ({selectedMeeting?.start_time} - {selectedMeeting?.end_time})
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Your video interview room is ready.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setSelectedMeeting(null)}>Close</Button>
            <a href={selectedMeeting?.meeting_url || "https://meet.google.com"} target="_blank" rel="noreferrer">
              <Button className="bg-green-600 text-white">Open Video Room</Button>
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
