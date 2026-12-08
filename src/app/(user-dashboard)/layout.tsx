"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Inter } from "next/font/google";
import { AppSidebar } from "@/src/components/app-sidebar";
import { Header } from "@/src/components/header";
import type React from "react";
import { apiFetch, AuthUser, getAuthToken, getStoredUser } from "@/src/lib/api";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(256);
  const [user, setUser] = useState({
    given_name: "Candidate",
    family_name: "",
    email: "",
    picture: "/assets/avatar.png",
  });

  useEffect(() => {
    const token = getAuthToken();
    const cached = getStoredUser();
    if (cached) {
      setUser({
        given_name: cached.first_name || "Candidate",
        family_name: cached.last_name || "",
        email: cached.email || "",
        picture: cached.avatar_url || "/assets/avatar.png",
      });
    }
    if (!token) {
      router.replace("/login");
      return;
    }

    apiFetch<AuthUser>("/auth/me")
      .then((me) => {
        setUser({
          given_name: me.first_name || "Candidate",
          family_name: me.last_name || "",
          email: me.email,
          picture: me.avatar_url || "/assets/avatar.png",
        });
      })
      .catch(() => {
        router.replace("/login");
      });
  }, [router]);

  return (
    <div
      className={`${inter.className} py-12 bg-gray-100 dark:bg-[#121212] text-gray-900 dark:text-gray-100`}
    >
      <div className="fixed inset-0 -z-10 transition-all duration-150 dark:bg-black">
        <div className="absolute top-0 h-screen w-screen dark:bg-[radial-gradient(#ffffff20_1px,#000000_1px)] dark:bg-[size:20px_20px]" />
      </div>

      <div className="flex h-screen overflow-hidden">
        <AppSidebar
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
          sidebarWidth={sidebarWidth}
          setSidebarWidth={setSidebarWidth}
          givenName={user.given_name}
          familyName={user.family_name}
          picture={user.picture}
          email={user.email}
        />

        <div
          className="flex flex-col flex-1 transition-all ease-in-out overflow-y-auto"
          style={{
            marginLeft: isSidebarOpen ? sidebarWidth : 72,
          }}
        >
          <Header
            isSidebarOpen={isSidebarOpen}
            sidebarWidth={sidebarWidth}
            givenName={user.given_name}
            familyName={user.family_name}
            picture={user.picture}
          />

          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
