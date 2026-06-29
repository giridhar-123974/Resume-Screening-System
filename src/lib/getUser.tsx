"use server";
import { saveUserToDatabase } from "@/src/lib/actions/user/saveUser";

export async function fetchUser() {
  const user = {
    id: "local_dev_user",
    given_name: "Mock",
    family_name: "Developer",
    firstName: "Mock",
    lastName: "Developer",
    email: "dev@talentlens.ai",
    picture: "https://github.com/shadcn.png",
    profileImage: "https://github.com/shadcn.png",
  };
  
  try {
    await saveUserToDatabase({ ...user, role: "employee" });
  } catch (e) {
    console.error("Failed to mock insert user", e);
  }

  return user;
}
