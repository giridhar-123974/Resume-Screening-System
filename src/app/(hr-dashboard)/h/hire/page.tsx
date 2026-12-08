"use client";
import { useState, useEffect } from "react";
import { Search, FileText, UserPlus, Star, Briefcase, Users } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { API_BASE_URL, apiFetch } from "@/src/lib/api";

interface CandidateRecord {
  id: string;
  candidate_name: string;
  user_email: string;
  target_role: string;
  skills: string[];
  ats_score: number;
  status: string;
  file_url: string;
  summary: string;
}

export default function HirePage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [candidates, setCandidates] = useState<CandidateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateRecord | null>(null);

  const loadCandidates = () => {
    setLoading(true);
    apiFetch<{ candidates: CandidateRecord[] }>("/candidates")
      .then((res) => setCandidates(res.candidates || []))
      .catch((err) => toast.error(err.message || "Failed to load candidates"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCandidates();
  }, []);

  const filteredUsers = candidates.filter((user) => {
    const q = searchTerm.toLowerCase();
    return (
      user.candidate_name.toLowerCase().includes(q) ||
      user.target_role.toLowerCase().includes(q) ||
      user.skills.join(", ").toLowerCase().includes(q)
    );
  });

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await apiFetch(`/candidates/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Candidate marked as ${status}`);
      loadCandidates();
      setSelectedCandidate(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  const hiredCount = candidates.filter((c) => c.status === "HIRED").length;
  const avgScore = candidates.length
    ? Math.round(candidates.reduce((acc, c) => acc + c.ats_score, 0) / candidates.length)
    : 0;

  return (
    <div className="flex flex-col p-6">
      <div className="mb-8 my-6">
        <h1 className="text-2xl font-bold mb-2 text-gray-800 dark:text-gray-200">Hiring Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Review candidates from your live database and manage hiring statuses.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-purple-100 dark:border-purple-900/20">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
              <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Candidates</p>
              <p className="text-xl font-semibold text-gray-800 dark:text-gray-200">{candidates.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-green-100 dark:border-green-900/20">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <Briefcase className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Hired</p>
              <p className="text-xl font-semibold text-gray-800 dark:text-gray-200">{hiredCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-purple-100 dark:border-purple-900/20">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
              <Briefcase className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">In Screening</p>
              <p className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                {candidates.filter((c) => c.status !== "HIRED").length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-green-100 dark:border-green-900/20">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <Star className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Avg. ATS Score</p>
              <p className="text-xl font-semibold text-gray-800 dark:text-gray-200">{avgScore}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-md border border-purple-100 dark:border-purple-900/20 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search candidates by name, role, or skill..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg"
            />
          </div>

          <Button
            onClick={() => router.push("/h/hire/new")}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white flex items-center"
          >
            <UserPlus className="mr-2 h-4 w-4" /> Hire New Candidate
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-md border border-purple-100 dark:border-purple-900/20">
        <h2 className="text-base font-semibold mb-6 text-gray-800 dark:text-gray-200 flex items-center">
          <span className="w-1 h-5 bg-purple-500 rounded-full mr-3 inline-block"></span>
          Candidates ({filteredUsers.length})
        </h2>

        {loading ? (
          <p className="text-sm text-gray-500 py-6 text-center">Loading candidates from database...</p>
        ) : filteredUsers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-700/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-lg">
                      {user.candidate_name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 font-medium">
                        ATS: {user.ats_score}%
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 font-medium">
                        {user.target_role}
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium">
                        {user.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium text-gray-700 dark:text-gray-300">Skills: </span>
                      {user.skills.length > 0 ? user.skills.join(", ") : "None listed"}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedCandidate(user)}
                    className="text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20"
                  >
                    <FileText className="h-4 w-4 mr-1" /> View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-50" />
            <p>No candidates found yet. Add a candidate or have candidates upload resumes.</p>
          </div>
        )}
      </div>

      <Dialog open={!!selectedCandidate} onOpenChange={(open) => !open && setSelectedCandidate(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedCandidate?.candidate_name}</DialogTitle>
            <DialogDescription>
              {selectedCandidate?.target_role} • ATS {selectedCandidate?.ats_score}% • {selectedCandidate?.status}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-sm">
            <p><span className="font-semibold">Email:</span> {selectedCandidate?.user_email}</p>
            <p><span className="font-semibold">Skills:</span> {selectedCandidate?.skills.join(", ") || "N/A"}</p>
            {selectedCandidate?.summary && (
              <p><span className="font-semibold">Summary:</span> {selectedCandidate.summary}</p>
            )}
            {selectedCandidate?.file_url && (
              <a
                href={`${API_BASE_URL}${selectedCandidate.file_url}`}
                target="_blank"
                rel="noreferrer"
                className="inline-block text-purple-600 hover:underline font-medium"
              >
                Open Uploaded Resume File
              </a>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            {selectedCandidate && selectedCandidate.status !== "HIRED" && (
              <Button onClick={() => handleStatusChange(selectedCandidate.id, "HIRED")} className="bg-green-600 text-white">
                Mark Hired
              </Button>
            )}
            <Button onClick={() => { setSelectedCandidate(null); router.push("/h/schedule"); }} className="bg-purple-600 text-white">
              Schedule Interview
            </Button>
            <Button variant="outline" onClick={() => setSelectedCandidate(null)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
