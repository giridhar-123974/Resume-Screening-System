"use server";

import { prisma as db } from "@/src/lib/db";
import { revalidatePath } from "next/cache";

export async function createJob(data: {
  employerId: string;
  title: string;
  description: string;
  requirements: string[];
  location?: string;
  salaryRange?: string;
}) {
  try {
    const job = await db.job.create({
      data: {
        employerId: data.employerId,
        title: data.title,
        description: data.description,
        requirements: data.requirements,
        location: data.location,
        salaryRange: data.salaryRange,
        status: "OPEN",
      },
    });
    revalidatePath("/dashboard/jobs");
    return { success: true, job };
  } catch (error) {
    console.error("Failed to create job:", error);
    return { success: false, error: "Failed to create job" };
  }
}

export async function getJobsByEmployer(employerId: string) {
  try {
    const jobs = await db.job.findMany({
      where: { employerId },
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
