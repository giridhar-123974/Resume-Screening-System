"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";
import { Upload, CheckCircle2 } from "lucide-react";
import { apiFetch, getStoredUser } from "@/src/lib/api";

export default function ResumePage() {
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    candidate_name: "",
    target_role: "Full Stack Developer",
    summary: "",
    experience: "",
    education: "",
    skills: "",
  });

  useEffect(() => {
    apiFetch<{ resume: any }>("/resumes/me")
      .then((res) => {
        if (res.resume) {
          setUploadedFileName(res.resume.file_name || null);
          setForm({
            candidate_name: res.resume.candidate_name || "",
            target_role: res.resume.target_role || "Full Stack Developer",
            summary: res.resume.summary || "",
            experience: res.resume.experience || "",
            education: res.resume.education || "",
            skills: (res.resume.skills || []).join(", "),
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be 5MB or less.");
      return;
    }

    setUploading(true);
    try {
      const user = getStoredUser();
      const formData = new FormData();
      formData.append("file", file);
      formData.append("target_role", form.target_role);
      if (user?.email) formData.append("email", user.email);

      const res = await apiFetch<{ resume: any }>("/upload", {
        method: "POST",
        body: formData,
      });

      setUploadedFileName(file.name);
      setForm({
        candidate_name: res.resume.candidate_name || form.candidate_name,
        target_role: res.resume.target_role || form.target_role,
        summary: res.resume.summary || form.summary,
        experience: res.resume.experience || form.experience,
        education: res.resume.education || form.education,
        skills: (res.resume.skills || []).join(", "),
      });
      toast.success(`Parsed ${file.name}! ATS Score: ${res.resume.ats_score}%`);
    } catch (err: any) {
      toast.error(err.message || "Failed to upload resume");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await apiFetch<{ resume: any }>("/resumes/me", {
        method: "PUT",
        body: JSON.stringify({
          candidate_name: form.candidate_name,
          target_role: form.target_role,
          summary: form.summary,
          experience: form.experience,
          education: form.education,
          skills: form.skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      toast.success(`Resume saved! Updated ATS Score: ${res.resume.ats_score}%`);
    } catch (err: any) {
      toast.error(err.message || "Failed to save resume details");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 p-6 min-h-screen w-full bg-gradient-to-r from-[#D8F9E6] to-[#ECFEF5] dark:from-[#0f1d1b] dark:to-[#132b27]">
      <Card className="bg-white dark:bg-[#1c2d2b] border border-[#CDEBD8] dark:border-[#2f4d49] rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle className="text-[#007F3B] dark:text-green-100">Upload Resume</CardTitle>
          <CardDescription className="text-[#3C6255] dark:text-green-200">
            Upload your resume to auto-extract skills, experience, and compute your ATS score
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center w-full">
            <label
              htmlFor="dropzone-file"
              className="flex flex-col items-center justify-center w-full h-56 border-2 border-dashed rounded-lg cursor-pointer bg-green-50 dark:bg-[#2a4944] hover:bg-green-100 dark:hover:bg-[#2f4d49] border-[#CDEBD8] dark:border-[#3c5e58] transition-colors"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {uploadedFileName ? (
                  <CheckCircle2 className="w-8 h-8 mb-4 text-green-600 dark:text-green-300" />
                ) : (
                  <Upload className="w-8 h-8 mb-4 text-[#5B8F77] dark:text-green-300" />
                )}
                <p className="mb-2 text-sm text-[#3C6255] dark:text-green-200">
                  {uploading
                    ? "Uploading & parsing..."
                    : uploadedFileName
                      ? `Current File: ${uploadedFileName} (click to replace)`
                      : "Click to upload PDF, DOCX, or TXT"}
                </p>
                <p className="text-xs text-[#4F7C66] dark:text-green-300">PDF, DOCX, TXT (MAX. 5MB)</p>
              </div>
              <input
                id="dropzone-file"
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white dark:bg-[#1c2d2b] border border-[#CDEBD8] dark:border-[#2f4d49] rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle className="text-[#007F3B] dark:text-green-100">Edit Resume Details</CardTitle>
          <CardDescription className="text-[#3C6255] dark:text-green-200">
            Saving recalculates your ATS score and updates recruiter search rankings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={form.candidate_name}
                onChange={(e) => setForm({ ...form, candidate_name: e.target.value })}
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="targetRole">Target Role</Label>
              <Input
                id="targetRole"
                value={form.target_role}
                onChange={(e) => setForm({ ...form, target_role: e.target.value })}
                placeholder="Full Stack Developer"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="summary">Professional Summary</Label>
            <Textarea
              id="summary"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="Brief overview of your professional experience and skills"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="experience">Work Experience</Label>
            <Textarea
              id="experience"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              placeholder="List your work experience"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="education">Education</Label>
            <Textarea
              id="education"
              value={form.education}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
              placeholder="List your educational background"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="skills">Skills (comma-separated)</Label>
            <Input
              id="skills"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="Python, React, TypeScript, SQL"
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleSave} disabled={saving} className="bg-[#007F3B] hover:bg-green-600 text-white">
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
