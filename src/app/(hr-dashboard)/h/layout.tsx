import type React from "react";
import { DashboardShell } from "@/src/components/dashboard-shell";

export default function HrLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell variant="hr">{children}</DashboardShell>;
}
