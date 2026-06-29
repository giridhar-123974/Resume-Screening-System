import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Bell, Lock, Shield, Eye, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/src/components/ui/button";

export default function SettingsPage() {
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
                <div className="w-10 h-6 bg-green-500 rounded-full relative cursor-pointer shadow-inner">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-green-100 dark:border-green-900/50">
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-200">Application Updates</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Notify me about my application status.</p>
                </div>
                <div className="w-10 h-6 bg-green-500 rounded-full relative cursor-pointer shadow-inner">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                </div>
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
              <Button variant="outline" className="w-full justify-start border-green-200 text-green-700 hover:bg-green-50 dark:border-green-800 dark:text-green-300 dark:hover:bg-green-900/50">
                <Lock className="w-4 h-4 mr-2"/> Change Password
              </Button>
              <Button variant="outline" className="w-full justify-start border-green-200 text-green-700 hover:bg-green-50 dark:border-green-800 dark:text-green-300 dark:hover:bg-green-900/50">
                <Eye className="w-4 h-4 mr-2"/> Privacy Settings
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}