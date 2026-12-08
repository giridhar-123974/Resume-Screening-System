// app/actions/saveUser.ts
"use server";

import { prisma } from "@/src/lib/db";
import { UserRole } from "@prisma/client";

export async function saveUserToDatabase({
  email,
  id,
  firstName,
  lastName,
  profileImage: _profileImage,
  role,
}: {
  email: string;
  id: string;
  firstName: string;
  lastName: string;
  profileImage?: string;
  role: "employer" | "employee";
}) {
  const prismaRole = role === "employer" ? UserRole.RECRUITER : UserRole.CANDIDATE;

  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      await prisma.user.create({
        data: {
          id,
          email,
          firstName,
          lastName,
          role: prismaRole,
        },
      });
    }
    return { success: true };
  } catch (error) {
    console.warn("Database unavailable; skipping user persistence:", error);
    return { success: false };
  }
}
