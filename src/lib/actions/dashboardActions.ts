"use server";

import { prisma as db } from "@/src/lib/db";
import { JobStatus } from "@prisma/client";

export async function getDashboardStats(companyId?: string) {
  try {
    const totalJobs = await db.job.count({
      where: companyId ? { companyId } : undefined,
    });

    const openJobs = await db.job.count({
      where: companyId ? { companyId, status: JobStatus.PUBLISHED } : { status: JobStatus.PUBLISHED },
    });

    const totalApplications = await db.application.count({
      where: companyId ? { job: { companyId } } : undefined,
    });

    const recentActivities = await db.auditLog.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    return { 
      success: true, 
      stats: { totalJobs, openJobs, totalApplications },
      recentActivities
    };
  } catch (error) {
    console.error("Failed to fetch dashboard stats:", error);
    return { success: false, error: "Failed to fetch stats" };
  }
}
