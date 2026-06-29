import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card";
import { User, Mail, Briefcase, MapPin } from "lucide-react";
import { Button } from "@/src/components/ui/button";

export default function ProfilePage() {
  return (
    <div className="space-y-6 p-6 min-h-screen w-full bg-gradient-to-r from-[#D8F9E6] to-[#ECFEF5] dark:from-[#0f1d1b] dark:to-[#132b27]">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-20 h-20 rounded-full bg-gradient-to-r from-green-500 to-teal-500 flex items-center justify-center text-3xl text-white font-bold shadow-lg">
          M
        </div>
        <div>
          <h1 className="text-3xl font-bold text-green-900 dark:text-green-50">Mock Developer</h1>
          <p className="text-green-700 dark:text-green-300">Senior React Engineer</p>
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
            <div className="flex items-center justify-between border-b border-green-100 dark:border-green-900/50 pb-3">
              <span className="text-gray-500 dark:text-gray-400">Full Name</span>
              <span className="font-medium text-gray-800 dark:text-gray-200">Mock Developer</span>
            </div>
            <div className="flex items-center justify-between border-b border-green-100 dark:border-green-900/50 pb-3">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2"><Mail className="w-4 h-4"/> Email</span>
              <span className="font-medium text-gray-800 dark:text-gray-200">dev@talentlens.ai</span>
            </div>
            <div className="flex items-center justify-between border-b border-green-100 dark:border-green-900/50 pb-3">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2"><Briefcase className="w-4 h-4"/> Role</span>
              <span className="font-medium text-gray-800 dark:text-gray-200">Software Engineer</span>
            </div>
            <div className="flex items-center justify-between pb-3">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2"><MapPin className="w-4 h-4"/> Location</span>
              <span className="font-medium text-gray-800 dark:text-gray-200">San Francisco, CA</span>
            </div>
            <Button className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white">Edit Profile</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}