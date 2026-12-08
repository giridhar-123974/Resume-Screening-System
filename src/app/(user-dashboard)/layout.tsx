import type React from "react";
import { DashboardShell } from "@/src/components/dashboard-shell";

export default function CandidateLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell variant="candidate">{children}</DashboardShell>;
}
