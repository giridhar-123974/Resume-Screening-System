"use client";

import React, { useState, useEffect } from "react";
import { DashboardHeader } from "@/src/components/dashboard-header";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { toast } from "sonner";
import { apiFetch } from "@/src/lib/api";

interface Task {
  id: string;
  content: string;
}

interface Column {
  title: string;
  items: Task[];
}

export default function DashboardPage() {
  const [columns, setColumns] = useState<Column[]>([
    { title: "To Do List", items: [] },
    { title: "In Progress", items: [] },
    { title: "In Review", items: [] },
    { title: "Done", items: [] },
  ]);

  const [isDialogOpen, setDialogOpen] = useState(false);
  const [newItemContent, setNewItemContent] = useState("");
  const [activeColumn, setActiveColumn] = useState<number | null>(null);

  const [stats, setStats] = useState({
    total_candidates: 0,
    scheduled_interviews: 0,
    total_jobs: 0,
    open_jobs: 0,
    avg_ats_score: 0,
  });
  const [roleDistribution, setRoleDistribution] = useState<{ name: string; value: number }[]>([]);
  const [scoreDistribution, setScoreDistribution] = useState<{ name: string; value: number }[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  useEffect(() => {
    apiFetch<{
      stats: typeof stats;
      role_distribution: { name: string; value: number }[];
      score_distribution: { name: string; value: number }[];
      recent_activities: any[];
    }>("/dashboard/hr-stats")
      .then((res) => {
        setStats(res.stats);
        setRoleDistribution(res.role_distribution || []);
        setScoreDistribution(res.score_distribution || []);
        setRecentActivities(res.recent_activities || []);
      })
      .catch(() => {});

    apiFetch<{ tasks: { id: string; column_title: string; content: string }[] }>("/kanban?board_type=hr")
      .then((res) => {
        const grouped: Record<string, Task[]> = {
          "To Do List": [],
          "In Progress": [],
          "In Review": [],
          Done: [],
        };
        for (const t of res.tasks || []) {
          if (grouped[t.column_title]) {
            grouped[t.column_title].push({ id: t.id, content: t.content });
          }
        }
        setColumns(Object.entries(grouped).map(([title, items]) => ({ title, items })));
      })
      .catch(() => {});
  }, []);

  const openDialog = (columnIndex: number) => {
    setActiveColumn(columnIndex);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setNewItemContent("");
    setActiveColumn(null);
  };

  const addItem = async () => {
    if (newItemContent.trim() === "" || activeColumn === null) return;
    const columnTitle = columns[activeColumn].title;
    try {
      const res = await apiFetch<{ task: { id: string; content: string } }>("/kanban", {
        method: "POST",
        body: JSON.stringify({
          board_type: "hr",
          column_title: columnTitle,
          content: newItemContent.trim(),
        }),
      });
      setColumns((prev) =>
        prev.map((col, idx) =>
          idx === activeColumn
            ? { ...col, items: [...col.items, { id: res.task.id, content: res.task.content }] }
            : col,
        ),
      );
      closeDialog();
    } catch (error: any) {
      toast.error(error.message || "Failed to save task");
    }
  };

  const removeItem = async (colIdx: number, taskId: string) => {
    try {
      await apiFetch(`/kanban/${taskId}`, { method: "DELETE" });
      setColumns((prev) =>
        prev.map((col, idx) =>
          idx === colIdx ? { ...col, items: col.items.filter((t) => t.id !== taskId) } : col,
        ),
      );
    } catch (error: any) {
      toast.error(error.message || "Failed to delete task");
    }
  };

  return (
    <div className="h-85% flex flex-col p-4 lg:p-6 bg-white dark:bg-gray-950 my-12 rounded-2xl shadow-lg relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-86 bg-purple-100/30 dark:bg-purple-900/10 rounded-full filter blur-3xl -z-10 transform translate-x-1/3 -translate-y-1/3"></div>
      <div className="absolute bottom-0 left-0 w-96 h-86 bg-purple-100/30 dark:bg-purple-900/10 rounded-full filter blur-3xl -z-10 transform -translate-x-1/3 translate-y-1/3"></div>

      <DashboardHeader variant="hr" />

      {/* Live DB Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 mt-8">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-md border border-purple-100 dark:border-purple-900/20 hover:shadow-lg transition-shadow">
          <h3 className="text-sm font-medium uppercase text-purple-700 dark:text-purple-400">Total Candidates</h3>
          <p className="text-3xl font-bold mt-2 text-gray-800 dark:text-gray-100">{stats.total_candidates}</p>
          <p className="text-sm text-purple-600 dark:text-purple-400 mt-2">Avg ATS Score: {stats.avg_ats_score}%</p>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-md border border-purple-100 dark:border-purple-900/20 hover:shadow-lg transition-shadow">
          <h3 className="text-sm font-medium uppercase text-purple-700 dark:text-purple-400">Interviews</h3>
          <p className="text-3xl font-bold mt-2 text-gray-800 dark:text-gray-100">{stats.scheduled_interviews}</p>
          <p className="text-sm text-purple-600 dark:text-purple-400 mt-2">Scheduled in system</p>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-md border border-green-100 dark:border-green-900/20 hover:shadow-lg transition-shadow">
          <h3 className="text-sm font-medium uppercase text-green-700 dark:text-green-400">Total Jobs</h3>
          <p className="text-3xl font-bold mt-2 text-gray-800 dark:text-gray-100">{stats.total_jobs}</p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-2">{stats.open_jobs} Published roles</p>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-md border border-green-100 dark:border-green-900/20 hover:shadow-lg transition-shadow">
          <h3 className="text-sm font-medium uppercase text-green-700 dark:text-green-400">Active Tasks</h3>
          <p className="text-3xl font-bold mt-2 text-gray-800 dark:text-gray-100">
            {columns.reduce((sum, c) => sum + c.items.length, 0)}
          </p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-2">Synced recruitment board</p>
        </div>
      </div>

      {/* Live Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-md border border-purple-100 dark:border-purple-900/20 h-[350px]">
          <h2 className="text-base font-semibold mb-6 text-gray-800 dark:text-gray-200 flex items-center">
            <span className="w-1 h-5 bg-purple-500 rounded-full mr-3 inline-block"></span>
            ATS Score Distribution
          </h2>
          <ResponsiveContainer width="100%" height="85%">
            <LineChart data={scoreDistribution} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
              <CartesianGrid stroke="#e0e0e0" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="#9ca3af" axisLine={false} tickLine={false} />
              <YAxis stroke="#9ca3af" axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-md border border-green-100 dark:border-green-900/20 h-[350px]">
          <h2 className="text-base font-semibold mb-6 text-gray-800 dark:text-gray-200 flex items-center">
            <span className="w-1 h-5 bg-green-500 rounded-full mr-3 inline-block"></span>
            Candidates by Target Role
          </h2>
          {roleDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={roleDistribution} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
                <CartesianGrid stroke="#e0e0e0" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#9ca3af" axisLine={false} tickLine={false} />
                <YAxis stroke="#9ca3af" axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#10b981" barSize={40} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[80%] flex items-center justify-center text-sm text-gray-500">
              No candidate resumes uploaded yet.
            </div>
          )}
        </div>
      </div>

      {/* Persistent HR Kanban */}
      <div className="mt-10">
        <h2 className="text-base font-semibold mb-4 text-gray-800 dark:text-gray-200">Hiring Pipeline Tasks</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((column, colIdx) => (
            <div key={column.title} className="bg-gray-50 dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm">{column.title} ({column.items.length})</h3>
                <button
                  type="button"
                  onClick={() => openDialog(colIdx)}
                  className="text-xs px-2 py-1 rounded bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300"
                >
                  + Add
                </button>
              </div>
              <div className="space-y-2">
                {column.items.map((item) => (
                  <div key={item.id} className="p-2.5 bg-white dark:bg-gray-800 rounded-lg border text-sm flex justify-between items-center gap-2">
                    <span>{item.content}</span>
                    <button
                      type="button"
                      onClick={() => removeItem(colIdx, item.id)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={closeDialog}>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 max-w-sm w-full space-y-4 border" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-lg">Add Task</h3>
            <input
              type="text"
              value={newItemContent}
              onChange={(e) => setNewItemContent(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addItem()}
              placeholder="Task description..."
              className="w-full px-3 py-2 border rounded-lg bg-gray-50 dark:bg-gray-800"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={closeDialog} className="px-3 py-1.5 border rounded-lg text-sm">Cancel</button>
              <button type="button" onClick={addItem} className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-sm">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="mt-10 bg-white dark:bg-gray-900 p-6 rounded-xl shadow-md border border-purple-100 dark:border-purple-900/20">
        <h2 className="text-base font-semibold mb-6 text-gray-800 dark:text-gray-200 flex items-center">
          <span className="w-1 h-5 bg-purple-500 rounded-full mr-3 inline-block"></span>
          Recent Activity
        </h2>
        <div className="space-y-3">
          {recentActivities.length > 0 ? (
            recentActivities.map((item, idx) => (
              <div key={item.id} className="flex items-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-700/30">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <span className="text-purple-600 dark:text-purple-400 font-medium">{idx + 1}</span>
                </div>
                <div className="ml-4 flex-grow">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-200">{item.action}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.details}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">No recent activity yet. Actions on resumes, jobs, and interviews appear here.</p>
          )}
        </div>
      </div>
    </div>
  );
}
