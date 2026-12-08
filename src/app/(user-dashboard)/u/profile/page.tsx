"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { User, Mail, Briefcase, MapPin } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { toast } from "sonner";
import { apiFetch, AuthUser } from "@/src/lib/api";

export default function ProfilePage() {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    headline: "",
    email: "",
    location: "",
  });

  useEffect(() => {
    apiFetch<AuthUser>("/auth/me")
      .then((me) => {
        setProfile({
          first_name: me.first_name || "",
          last_name: me.last_name || "",
          headline: me.headline || "Candidate",
          email: me.email,
          location: me.location || "",
        });
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    try {
      await apiFetch("/auth/me", {
        method: "PUT",
        body: JSON.stringify({
          first_name: profile.first_name,
          last_name: profile.last_name,
          headline: profile.headline,
          location: profile.location,
        }),
      });
      setEditing(false);
      toast.success("Profile updated in database!");
    } catch (err: any) {
      toast.error(err.message || "Failed to save profile");
    }
  };

  const fullName = `${profile.first_name} ${profile.last_name}`.trim() || "Candidate";

  return (
    <div className="space-y-6 p-6 min-h-screen w-full bg-gradient-to-r from-[#D8F9E6] to-[#ECFEF5] dark:from-[#0f1d1b] dark:to-[#132b27]">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-20 h-20 rounded-full bg-gradient-to-r from-green-500 to-teal-500 flex items-center justify-center text-3xl text-white font-bold shadow-lg">
          {fullName.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-3xl font-bold text-green-900 dark:text-green-50">{fullName}</h1>
          <p className="text-green-700 dark:text-green-300">{profile.headline}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800 shadow-sm backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-green-800 dark:text-green-100 flex items-center gap-2">
              <User className="w-5 h-5 text-green-600" /> Personal Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between border-b border-green-100 dark:border-green-900/50 pb-3 gap-4">
              <span className="text-gray-500 dark:text-gray-400">First Name</span>
              {editing ? (
                <Input value={profile.first_name} onChange={(e) => setProfile({ ...profile, first_name: e.target.value })} className="max-w-xs" />
              ) : (
                <span className="font-medium text-gray-800 dark:text-gray-200">{profile.first_name || "—"}</span>
              )}
            </div>
            <div className="flex items-center justify-between border-b border-green-100 dark:border-green-900/50 pb-3 gap-4">
              <span className="text-gray-500 dark:text-gray-400">Last Name</span>
              {editing ? (
                <Input value={profile.last_name} onChange={(e) => setProfile({ ...profile, last_name: e.target.value })} className="max-w-xs" />
              ) : (
                <span className="font-medium text-gray-800 dark:text-gray-200">{profile.last_name || "—"}</span>
              )}
            </div>
            <div className="flex items-center justify-between border-b border-green-100 dark:border-green-900/50 pb-3 gap-4">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2"><Mail className="w-4 h-4"/> Email</span>
              <span className="font-medium text-gray-800 dark:text-gray-200">{profile.email || "—"}</span>
            </div>
            <div className="flex items-center justify-between border-b border-green-100 dark:border-green-900/50 pb-3 gap-4">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2"><Briefcase className="w-4 h-4"/> Headline</span>
              {editing ? (
                <Input value={profile.headline} onChange={(e) => setProfile({ ...profile, headline: e.target.value })} className="max-w-xs" />
              ) : (
                <span className="font-medium text-gray-800 dark:text-gray-200">{profile.headline || "—"}</span>
              )}
            </div>
            <div className="flex items-center justify-between pb-3 gap-4">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2"><MapPin className="w-4 h-4"/> Location</span>
              {editing ? (
                <Input value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} className="max-w-xs" />
              ) : (
                <span className="font-medium text-gray-800 dark:text-gray-200">{profile.location || "Not set"}</span>
              )}
            </div>
            {editing ? (
              <div className="flex gap-2 mt-4">
                <Button onClick={handleSave} className="flex-1 bg-green-600 hover:bg-green-700 text-white">Save Changes</Button>
                <Button variant="outline" onClick={() => setEditing(false)} className="flex-1">Cancel</Button>
              </div>
            ) : (
              <Button onClick={() => setEditing(true)} className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white">Edit Profile</Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
