"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardDescription, CardTitle } from "@/src/components/ui/card";
import { Headphones, Mail, MessageSquare } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { apiFetch } from "@/src/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";

export default function SupportPage() {
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([
    { sender: "support", text: "Hi! How can we help with your candidate profile or resume?" },
  ]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const text = chatInput.trim();
    setMessages((prev) => [...prev, { sender: "user", text }]);
    setChatInput("");
    try {
      const res = await apiFetch<{ reply: string }>("/support/chat", {
        method: "POST",
        body: JSON.stringify({ message: text, context: "candidate" }),
      });
      setMessages((prev) => [...prev, { sender: "support", text: res.reply }]);
    } catch {
      setMessages((prev) => [...prev, { sender: "support", text: "Message logged for candidate support." }]);
    }
  };

  const handleEmailClick = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText("support@talentlens.ai").catch(() => {});
    }
    toast.success("Copied support@talentlens.ai to clipboard!");
  };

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
          <Button onClick={() => setChatOpen(true)} className="w-full bg-green-600 hover:bg-green-700 text-white">Start Chat</Button>
        </Card>

        <Card className="bg-white/80 dark:bg-[#1c2d2b]/80 border-green-200 dark:border-green-800 shadow-sm text-center p-6">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-blue-600" />
          </div>
          <CardTitle className="text-green-800 dark:text-green-100 mb-2">Email Support</CardTitle>
          <CardDescription className="text-green-600/70 dark:text-green-300/70 mb-6">
            Send us an email and we&apos;ll get back to you within 24 hours.
          </CardDescription>
          <a href="mailto:support@talentlens.ai" onClick={handleEmailClick} className="block">
            <Button variant="outline" className="w-full border-green-200 text-green-700 hover:bg-green-50 dark:border-green-800 dark:text-green-300 dark:hover:bg-green-900/50">
              support@talentlens.ai
            </Button>
          </a>
        </Card>
      </div>

      <Dialog open={chatOpen} onOpenChange={setChatOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Candidate Support Chat</DialogTitle>
            <DialogDescription>Ask us anything about your resume or applications.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-60 overflow-y-auto p-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-2 rounded-lg text-sm ${
                  m.sender === "user"
                    ? "bg-green-600 text-white ml-8"
                    : "bg-white dark:bg-gray-800 border mr-8"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <form onSubmit={handleSend} className="flex gap-2">
            <Input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Type your message..." />
            <Button type="submit" className="bg-green-600 text-white">Send</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
