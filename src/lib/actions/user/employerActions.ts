"use server";

import { prisma } from "../../db";

export async function saveEmployerProfile(data: any) {
  try {
    let user = await prisma.user.findFirst({
      where: { role: "employer" }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: "employer_mock@example.com",
          firstName: "Mock",
          lastName: "Employer",
          role: "employer"
        }
      });
    }

    // Check if employer profile already exists
    const existingEmployer = await prisma.employer.findUnique({
      where: { userId: user.id }
    });

    if (!existingEmployer) {
      await prisma.employer.create({
        data: {
          userId: user.id,
          companyName: data.companyName,
          companyUrl: data.companyUrl,
          companyLogo: data.companyLogo || "",
          post: data.post,
          description: data.description,
          rolesInterestedIn: data.rolesInterestedIn
        }
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Failed to save employer profile:", error);
    return { success: false, error: "Failed to save employer profile" };
  }
}
