"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Bell, Lock, Shield, Eye, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { apiFetch } from "@/src/lib/api";

export default function SettingsPage() {
  const [interviewInvites, setInterviewInvites] = useState(true);
  const [appUpdates, setAppUpdates] = useState(true);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [publicProfile, setPublicProfile] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("talentlens_user_settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (typeof parsed.interviewInvites === "boolean") setInterviewInvites(parsed.interviewInvites);
        if (typeof parsed.appUpdates === "boolean") setAppUpdates(parsed.appUpdates);
        if (typeof parsed.publicProfile === "boolean") setPublicProfile(parsed.publicProfile);
      } catch {}
    }
  }, []);

  const persist = (next: { interviewInvites: boolean; appUpdates: boolean; publicProfile: boolean }) => {
    localStorage.setItem("talentlens_user_settings", JSON.stringify(next));
  };

  const toggleInvites = () => {
    const next = !interviewInvites;
    setInterviewInvites(next);
    persist({ interviewInvites: next, appUpdates, publicProfile });
    toast.success(`Interview invite emails ${next ? "enabled" : "disabled"}.`);
  };

  const toggleUpdates = () => {
    const next = !appUpdates;
    setAppUpdates(next);
    persist({ interviewInvites, appUpdates: next, publicProfile });
    toast.success(`Application update alerts ${next ? "enabled" : "disabled"}.`);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error("Enter both current and new password.");
      return;
    }
    try {
      await apiFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setPasswordOpen(false);
      toast.success("Password updated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to update password");
    }
  };

  return (
    <div className="space-y-6 p-6 min-h-screen w-full bg-gradient-to-r from-[#D8F9E6] to-[#ECFEF5] dark:from-[#0f1d1b] dark:to-[#132b27]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-xl">
          <SettingsIcon className="w-6 h-6 text-green-700 dark:text-green-300" />
        </div>
        <h1 className="text-2xl font-bold text-green-900 dark:text-green-50">Account Settings</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800">
            <CardHeader>
              <CardTitle className="text-green-800 dark:text-green-100 flex items-center gap-2">
                <Bell className="w-5 h-5 text-green-600" /> Notifications
              </CardTitle>
              <CardDescription className="text-green-600/70 dark:text-green-300/70">
                Manage your email and push notification preferences.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-200">Interview Invites</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Receive emails when you get an interview.</p>
                </div>
                <button
                  type="button"
                  aria-label="Toggle Interview Invites"
                  onClick={toggleInvites}
                  className={`w-10 h-6 rounded-full relative cursor-pointer shadow-inner transition-colors ${
                    interviewInvites ? "bg-green-500" : "bg-gray-300 dark:bg-gray-700"
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${
                      interviewInvites ? "right-1" : "left-1"
                    }`}
                  ></div>
                </button>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-green-100 dark:border-green-900/50">
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-200">Application Updates</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Notify me about my application status.</p>
                </div>
                <button
                  type="button"
                  aria-label="Toggle Application Updates"
                  onClick={toggleUpdates}
                  className={`w-10 h-6 rounded-full relative cursor-pointer shadow-inner transition-colors ${
                    appUpdates ? "bg-green-500" : "bg-gray-300 dark:bg-gray-700"
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${
                      appUpdates ? "right-1" : "left-1"
                    }`}
                  ></div>
                </button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800">
            <CardHeader>
              <CardTitle className="text-green-800 dark:text-green-100 flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" /> Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                variant="outline"
                onClick={() => setPasswordOpen(true)}
                className="w-full justify-start border-green-200 text-green-700 hover:bg-green-50 dark:border-green-800 dark:text-green-300 dark:hover:bg-green-900/50"
              >
                <Lock className="w-4 h-4 mr-2"/> Change Password
              </Button>
              <Button
                variant="outline"
                onClick={() => setPrivacyOpen(true)}
                className="w-full justify-start border-green-200 text-green-700 hover:bg-green-50 dark:border-green-800 dark:text-green-300 dark:hover:bg-green-900/50"
              >
                <Eye className="w-4 h-4 mr-2"/> Privacy Settings
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={passwordOpen} onOpenChange={setPasswordOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>Update your account password.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Current Password</Label>
              <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>New Password</Label>
              <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setPasswordOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-green-600 text-white">Save Password</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Privacy Settings</DialogTitle>
            <DialogDescription>Control how recruiters view your profile.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm font-medium">Visible to Hiring Teams</span>
            <button
              type="button"
              onClick={() => {
                const next = !publicProfile;
                setPublicProfile(next);
                persist({ interviewInvites, appUpdates, publicProfile: next });
                toast.success("Privacy preference saved.");
              }}
              className={`w-10 h-6 rounded-full relative ${publicProfile ? "bg-green-500" : "bg-gray-300"}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full ${publicProfile ? "right-1" : "left-1"}`} />
            </button>
          </div>
          <div className="flex justify-end">
            <Button onClick={() => setPrivacyOpen(false)}>Done</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
