"use server";

import { prisma } from "../../db";
import { UserRole } from "@prisma/client";

export async function saveEmployerProfile(data: any) {
  try {
    let user = await prisma.user.findFirst({
      where: { role: UserRole.RECRUITER }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: "employer_mock@example.com",
          firstName: "Mock",
          lastName: "Employer",
          role: UserRole.RECRUITER
        }
      });
    }

    // Check if recruiter profile already exists
    const existingRecruiter = await prisma.recruiterProfile.findUnique({
      where: { userId: user.id }
    });

    if (!existingRecruiter) {
      const company = await prisma.company.create({
        data: {
          name: data.companyName,
          website: data.companyUrl,
          logoUrl: data.companyLogo || "",
          description: data.description,
        }
      });

      await prisma.recruiterProfile.create({
        data: {
          userId: user.id,
          companyId: company.id,
          title: data.post,
        }
      });
    }

    return { success: true, persistedToDb: true };
  } catch (error) {
    console.warn("Database unavailable; using local profile persistence:", error);
    return { success: true, persistedToDb: false };
  }
}
