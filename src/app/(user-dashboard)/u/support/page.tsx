import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Headphones, Mail, MessageSquare } from "lucide-react";
import { Button } from "@/src/components/ui/button";

export default function SupportPage() {
  return (
    <div className="space-y-6 p-6 min-h-screen w-full bg-gradient-to-r from-[#D8F9E6] to-[#ECFEF5] dark:from-[#0f1d1b] dark:to-[#132b27]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-xl">
          <Headphones className="w-6 h-6 text-green-700 dark:text-green-300" />
        </div>
        <h1 className="text-2xl font-bold text-green-900 dark:text-green-50">Help & Support</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800 shadow-sm text-center p-6">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-green-600" />
          </div>
          <CardTitle className="text-green-800 dark:text-green-100 mb-2">Live Chat</CardTitle>
          <CardDescription className="text-green-600/70 dark:text-green-300/70 mb-6">
            Chat with our support team to get immediate help with your application.
          </CardDescription>
          <Button className="w-full bg-green-600 hover:bg-green-700 text-white">Start Chat</Button>
        </Card>

        <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800 shadow-sm text-center p-6">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-blue-600" />
          </div>
          <CardTitle className="text-green-800 dark:text-green-100 mb-2">Email Support</CardTitle>
          <CardDescription className="text-green-600/70 dark:text-green-300/70 mb-6">
            Send us an email and we'll get back to you within 24 hours.
          </CardDescription>
          <Button variant="outline" className="w-full border-green-200 text-green-700 hover:bg-green-50 dark:border-green-800 dark:text-green-300 dark:hover:bg-green-900/50">
            support@talentlens.ai
          </Button>
        </Card>
      </div>
    </div>
  );
}