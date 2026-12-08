"use client";
import { useState, useEffect } from "react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Search, UserRound, Award, Filter } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/src/lib/api";

interface RankedCandidate {
  id: string;
  rank: number;
  candidate_name: string;
  user_email: string;
  target_role: string;
  ats_score: number;
  match_score?: number;
  skills: string[];
  matched_keywords: string[];
  missing_keywords: string[];
  summary: string;
}

export default function RankPage() {
  const router = useRouter();
  const [candidates, setCandidates] = useState<RankedCandidate[]>([]);
  const [selectedRole, setSelectedRole] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [matching, setMatching] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<RankedCandidate | null>(null);

  useEffect(() => {
    apiFetch<{ candidates: RankedCandidate[] }>("/rank/candidates")
      .then((res) => setCandidates(res.candidates || []))
      .catch((err) => toast.error(err.message || "Failed to load ranked candidates"));
  }, []);

  const handleMatchJD = async () => {
    setMatching(true);
    try {
      const res = await apiFetch<{ candidates: RankedCandidate[] }>("/rank/match", {
        method: "POST",
        body: JSON.stringify({
          job_description: jobDescription,
          role: selectedRole === "All" ? "" : selectedRole,
        }),
      });
      setCandidates(res.candidates || []);
      toast.success("Candidates re-ranked against criteria!");
    } catch (err: any) {
      toast.error(err.message || "Failed to rank candidates");
    } finally {
      setMatching(false);
    }
  };

  const filteredData = candidates.filter((person) => {
    const matchesRole = selectedRole === "All" || person.target_role === selectedRole;
    const matchesSearch =
      person.candidate_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.skills.join(", ").toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const roles = Array.from(new Set(candidates.map((p) => p.target_role).filter(Boolean)));
  const roleData = roles.map((role) => ({
    name: role,
    count: candidates.filter((p) => p.target_role === role).length,
  }));

  return (
    <div className="h-85% w-full flex flex-col overflow-hidden bg-gray-50 dark:bg-gray-950 my-12">
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2 text-gray-800 dark:text-gray-200">Candidate Rankings</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Live NLP ranking of uploaded resumes against your job description.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-purple-100 dark:border-purple-900/20">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <UserRound className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Ranked</p>
                <p className="text-xl font-semibold">{candidates.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-green-100 dark:border-green-900/20">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <Award className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-gray-500 dark:text-gray-400">Top Candidate</p>
                <p className="text-xl font-semibold">{candidates[0]?.candidate_name || "No resumes yet"}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-purple-100 dark:border-purple-900/20">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <Award className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-gray-500 dark:text-gray-400">Highest Score</p>
                <p className="text-xl font-semibold">
                  {candidates[0] ? `${candidates[0].match_score ?? candidates[0].ats_score}%` : "0%"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Job Description Matcher */}
        <div className="bg-white dark:bg-gray-900 p-4 md:p-6 rounded-xl shadow-md border border-purple-100 dark:border-purple-900/20 mb-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <Input
              type="text"
              placeholder="Paste job requirements or skills to rank by (e.g. Python FastAPI React Docker)..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="flex-1 bg-gray-50 dark:bg-gray-800"
            />
            <Button onClick={handleMatchJD} disabled={matching} className="bg-purple-600 hover:bg-purple-700 text-white">
              {matching ? "Ranking..." : "Match & Rank"}
            </Button>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search candidates or skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-gray-50 dark:bg-gray-800"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="p-2 bg-gray-50 dark:bg-gray-800 border rounded-lg text-sm"
              >
                <option value="All">All Roles</option>
                {roles.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Ranked Candidates List */}
        <div className="bg-white dark:bg-gray-900 p-4 md:p-6 rounded-xl shadow-md border border-purple-100 dark:border-purple-900/20 mb-6">
          <h2 className="text-base font-semibold mb-4">Ranked Candidates ({filteredData.length})</h2>
          {filteredData.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredData.map((person) => (
                <div
                  key={person.id}
                  className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border"
                >
                  <div className="flex items-center">
                    <div className="h-10 w-10 flex items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 font-semibold">
                      #{person.rank}
                    </div>
                    <div className="ml-3">
                      <p className="font-medium">{person.candidate_name}</p>
                      <p className="text-xs text-gray-500">
                        {person.target_role} • Score: {person.match_score ?? person.ats_score}%
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedPerson(person)}
                    className="border-purple-200 text-purple-600"
                  >
                    View Profile
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-gray-500">
              No candidates available to rank yet.
            </div>
          )}
        </div>

        {/* Role Distribution Chart */}
        {roleData.length > 0 && (
          <div className="bg-white dark:bg-gray-900 p-4 md:p-6 rounded-xl shadow-md border border-green-100 dark:border-green-900/20 mb-6">
            <h2 className="text-base font-semibold mb-4">Role Distribution</h2>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="99%" height="100%">
                <BarChart data={roleData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#10b981" barSize={40} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <Dialog open={!!selectedPerson} onOpenChange={(open) => !open && setSelectedPerson(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{selectedPerson?.candidate_name}</DialogTitle>
              <DialogDescription>
                {selectedPerson?.target_role} • Rank #{selectedPerson?.rank}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 py-2 text-sm">
              <p><span className="font-semibold">Score:</span> {selectedPerson ? (selectedPerson.match_score ?? selectedPerson.ats_score) : 0}%</p>
              <p><span className="font-semibold">Detected Skills:</span> {selectedPerson?.skills.join(", ") || "None"}</p>
              <p><span className="font-semibold">Matched Keywords:</span> {selectedPerson?.matched_keywords.join(", ") || "None"}</p>
              <p><span className="font-semibold">Missing Keywords:</span> {selectedPerson?.missing_keywords.join(", ") || "None"}</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelectedPerson(null)}>Close</Button>
              <Button onClick={() => { setSelectedPerson(null); router.push("/h/schedule"); }} className="bg-purple-600 text-white">
                Schedule Interview
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
