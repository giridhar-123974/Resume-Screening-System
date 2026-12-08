"use server";

import { prisma as db } from "@/src/lib/db";
import { JobStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

export async function createJob(data: {
  companyId: string;
  title: string;
  description: string;
  requirements: string[];
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
}) {
  try {
    const job = await db.job.create({
      data: {
        companyId: data.companyId,
        title: data.title,
        description: data.description,
        requirements: data.requirements,
        location: data.location,
        salaryMin: data.salaryMin,
        salaryMax: data.salaryMax,
        status: JobStatus.PUBLISHED,
      },
    });
    revalidatePath("/dashboard/jobs");
    return { success: true, job };
  } catch (error) {
    console.error("Failed to create job:", error);
    return { success: false, error: "Failed to create job" };
  }
}

export async function getJobsByEmployer(companyId: string) {
  try {
    const jobs = await db.job.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, jobs };
  } catch (error) {
    console.error("Failed to fetch jobs:", error);
    return { success: false, error: "Failed to fetch jobs" };
  }
}

export async function deleteJob(jobId: string) {
  try {
    await db.job.delete({
      where: { id: jobId },
    });
    revalidatePath("/dashboard/jobs");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete job:", error);
    return { success: false, error: "Failed to delete job" };
  }
}
