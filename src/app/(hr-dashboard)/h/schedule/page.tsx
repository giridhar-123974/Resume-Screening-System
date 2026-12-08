"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Clock, Calendar as CalendarIcon, UserRound } from "lucide-react";
import { format, isSameDay } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import { Calendar } from "@/src/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { apiFetch } from "@/src/lib/api";

type Interview = {
  id: string;
  date_str: string;
  candidate_name: string;
  candidate_email: string;
  role: string;
  start_time: string;
  end_time: string;
};

export default function SchedulePage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [role, setRole] = useState("Technical Interview");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInterviews = () => {
    apiFetch<{ interviews: Interview[] }>("/interviews")
      .then((res) => setInterviews(res.interviews || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadInterviews();
  }, []);

  const addInterview = async () => {
    if (!date || !candidateName.trim() || !startTime || !endTime) return;
    setError(null);
    try {
      const dateStr = format(date, "yyyy-MM-dd");
      const res = await apiFetch<{ interview: Interview }>("/interviews", {
        method: "POST",
        body: JSON.stringify({
          candidate_name: candidateName.trim(),
          candidate_email: candidateEmail.trim(),
          role: role.trim() || "Technical Interview",
          date_str: dateStr,
          start_time: startTime,
          end_time: endTime,
        }),
      });
      setInterviews((prev) => [...prev, res.interview]);
      setCandidateName("");
      setCandidateEmail("");
      setStartTime("");
      setEndTime("");
      setIsDialogOpen(false);
      toast.success("Interview scheduled and saved!");
    } catch (err: any) {
      setError(err.message || "Failed to schedule interview.");
    }
  };

  const removeInterview = async (id: string) => {
    try {
      await apiFetch(`/interviews/${id}`, { method: "DELETE" });
      setInterviews((prev) => prev.filter((item) => item.id !== id));
      toast.success("Interview removed.");
    } catch (err: any) {
      toast.error(err.message || "Failed to remove interview");
    }
  };

  const selectedDateStr = date ? format(date, "yyyy-MM-dd") : "";
  const dayInterviews = interviews.filter((i) => i.date_str === selectedDateStr);
  const isDateBusy = (day: Date) => {
    const str = format(day, "yyyy-MM-dd");
    return interviews.some((i) => i.date_str === str);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 p-6 my-10">
      <div className="flex-1 bg-white dark:bg-gray-900 rounded-xl shadow-md border border-purple-100 dark:border-purple-900/20 p-6 flex flex-col items-center">
        <h2 className="text-xl font-semibold mb-6 text-gray-800 dark:text-gray-200 flex items-center">
          <span className="w-1 h-5 bg-purple-500 rounded-full mr-3 inline-block"></span>
          Schedule an Interview
        </h2>
        <div className="flex justify-center w-full">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border border-gray-200 dark:border-gray-800/50 shadow-sm bg-white dark:bg-gray-900"
            modifiers={{ busy: isDateBusy }}
            modifiersStyles={{
              busy: {
                backgroundColor: "rgba(147, 51, 234, 0.1)",
                color: "#9333ea",
                fontWeight: "bold",
              },
            }}
          />
        </div>
      </div>

      <div className="lg:w-2/5 bg-white dark:bg-gray-900 rounded-xl shadow-md border border-green-100 dark:border-green-900/20 p-6">
        <h2 className="text-xl font-semibold mb-6 text-gray-800 dark:text-gray-200 flex items-center">
          <span className="w-1 h-5 bg-green-500 rounded-full mr-3 inline-block"></span>
          Interviews on {date ? format(date, "MMMM d, yyyy") : "Selected Date"}
        </h2>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="mb-6 w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white flex items-center justify-center"
              onClick={() => {
                setError(null);
                setIsDialogOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" /> Schedule Interview
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] bg-white dark:bg-gray-900 rounded-xl shadow-md border border-green-100 dark:border-green-900/20">
            <DialogHeader>
              <DialogTitle>Schedule New Interview</DialogTitle>
              <DialogDescription>Enter candidate details and interview time.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="flex items-center">
                  <UserRound className="w-4 h-4 mr-2 text-green-600" />
                  Candidate Name *
                </Label>
                <Input
                  id="name"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="Enter candidate name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="candEmail">Candidate Email (optional)</Label>
                <Input
                  id="candEmail"
                  type="email"
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  placeholder="candidate@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="role">Interview Round / Role</Label>
                <Input
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g., System Design Round"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="startTime" className="flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-green-600" /> Start Time
                  </Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="endTime" className="flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-green-600" /> End Time
                  </Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                </div>
              </div>
              {error && (
                <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg border border-red-200">
                  {error}
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                onClick={addInterview}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                disabled={!candidateName || !startTime || !endTime}
              >
                Schedule Interview
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {dayInterviews.length > 0 ? (
          <ul className="space-y-3">
            {dayInterviews.map((interview) => (
              <li
                key={interview.id}
                className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border flex justify-between items-center"
              >
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-200">{interview.candidate_name}</p>
                  <p className="text-xs text-purple-600">{interview.role}</p>
                  <div className="flex items-center text-sm text-gray-500 mt-1">
                    <CalendarIcon className="w-4 h-4 mr-1" />
                    <span>{interview.date_str}</span>
                    <span className="mx-1">•</span>
                    <Clock className="w-4 h-4 mr-1" />
                    <span>{interview.start_time} - {interview.end_time}</span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeInterview(interview.id)}
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-10 text-gray-500 bg-gray-50/50 dark:bg-gray-800/20 rounded-lg border border-dashed">
            <CalendarIcon className="w-10 h-10 mx-auto mb-3 opacity-50" />
            <p>No interviews scheduled for this day</p>
          </div>
        )}
      </div>
    </div>
  );
}
