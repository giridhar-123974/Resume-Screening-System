"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card";
import { apiFetch } from "@/src/lib/api";

export default function HireNewCandidatePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [hiringPost, setHiringPost] = useState("Frontend Developer");
  const [skills, setSkills] = useState("");
  const [atsScore, setAtsScore] = useState("88");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !hiringPost.trim() || !skills.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/candidates", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          hiring_post: hiringPost.trim(),
          skills: skills.trim(),
          ats_score: Number(atsScore) || 85,
          status: "HIRED",
        }),
      });
      toast.success(`${name.trim()} added to candidates!`);
      router.push("/h/hire");
    } catch (error: any) {
      toast.error(error.message || "Failed to add candidate");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 my-8">
      <Link href="/h/hire" className="inline-flex items-center text-sm text-purple-600 dark:text-purple-400 hover:underline mb-6">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Hiring Dashboard
      </Link>

      <Card className="bg-white dark:bg-gray-900 border border-purple-100 dark:border-purple-900/20 shadow-md">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <UserPlus className="w-6 h-6 text-green-600" />
            Hire New Candidate
          </CardTitle>
          <CardDescription>
            Save a candidate to your hiring roster in the backend database.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="candidate-name">Candidate Name *</Label>
              <Input
                id="candidate-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Priya Sharma"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="candidate-email">Candidate Email</Label>
              <Input
                id="candidate-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g., priya@example.com"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hiring-post">Role / Position *</Label>
                <Input
                  id="hiring-post"
                  required
                  value={hiringPost}
                  onChange={(e) => setHiringPost(e.target.value)}
                  placeholder="e.g., Frontend Developer"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="candidate-score">ATS / Evaluation Score (0-100)</Label>
                <Input
                  id="candidate-score"
                  type="number"
                  min={0}
                  max={100}
                  value={atsScore}
                  onChange={(e) => setAtsScore(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="candidate-skills">Key Skills *</Label>
              <Input
                id="candidate-skills"
                required
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g., React, TypeScript, Next.js"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Link href="/h/hire">
                <Button type="button" variant="outline">Cancel</Button>
              </Link>
              <Button type="submit" disabled={submitting} className="bg-green-600 hover:bg-green-700 text-white">
                {submitting ? "Saving..." : "Add Candidate"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
