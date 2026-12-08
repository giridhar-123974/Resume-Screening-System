"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Bell, CheckCircle, Info } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { apiFetch } from "@/src/lib/api";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  unread: boolean;
  created_at: string | null;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    apiFetch<{ notifications: NotificationItem[] }>("/notifications")
      .then((res) => setNotifications(res.notifications || []))
      .catch(() => {});
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = async () => {
    try {
      await apiFetch("/notifications/mark-read", { method: "POST" });
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
      toast.success("All notifications marked as read.");
    } catch (err: any) {
      toast.error(err.message || "Failed to update notifications");
    }
  };

  return (
    <div className="space-y-6 p-6 min-h-screen w-full bg-gradient-to-r from-[#D8F9E6] to-[#ECFEF5] dark:from-[#0f1d1b] dark:to-[#132b27]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-xl">
          <Bell className="w-6 h-6 text-green-700 dark:text-green-300" />
        </div>
        <h1 className="text-2xl font-bold text-green-900 dark:text-green-50">Notifications</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-green-800 dark:text-green-100">Recent Alerts</CardTitle>
              <CardDescription className="text-green-600/70 dark:text-green-300/70">
                You have {unreadCount} unread {unreadCount === 1 ? "notification" : "notifications"}.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={unreadCount === 0}
              onClick={markAllRead}
              className="border-green-200 text-green-700 dark:border-green-800 dark:text-green-300"
            >
              Mark all as read
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`flex gap-4 p-4 rounded-xl border relative ${
                    n.unread
                      ? "bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800/50"
                      : "bg-white dark:bg-[#152321] border-gray-100 dark:border-gray-800"
                  }`}
                >
                  {n.unread && <div className="absolute top-4 right-4 w-2 h-2 bg-green-500 rounded-full"></div>}
                  <div className="mt-1">
                    {n.type === "success" ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <Info className="w-5 h-5 text-blue-500" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200">{n.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{n.message}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No notifications yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
