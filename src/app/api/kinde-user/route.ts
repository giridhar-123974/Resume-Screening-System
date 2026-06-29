import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    email: "dev@talentlens.ai",
    id: "local_dev_user",
    firstName: "Mock",
    lastName: "Developer",
    profileImage: "https://github.com/shadcn.png",
  });
}
