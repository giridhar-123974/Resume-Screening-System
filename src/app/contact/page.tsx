"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { apiFetch } from "@/src/lib/api";
import Navbar from "@/src/app/(Landing-Page)/NavBar";
import Footer from "@/src/components/Footer";
import { 
  MapPin, Clock, Mail, MessageSquare, Headphones, 
  Handshake, Code, ChevronDown, Github, Linkedin, 
  Twitter, CheckCircle2, ArrowRight, BrainCircuit
} from "lucide-react";
import { Button } from "@/src/components/ui/button";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [purpose, setPurpose] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [policyModal, setPolicyModal] = useState<"privacy" | "terms" | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const inputs = form.querySelectorAll("input, select, textarea");
    const values = Array.from(inputs).map((el: any) => el.value || "");
    try {
      await apiFetch("/contact", {
        method: "POST",
        body: JSON.stringify({
          name: values[0] || "Contact User",
          email: values[1] || "contact@talentlens.ai",
          company: values[2] || "",
          phone: values[3] || "",
          company_size: values[4] || "",
          job_role: values[5] || "",
          purpose: purpose || values[6] || "",
          message: values[7] || "Consultation request",
          kind: "contact",
        }),
      });
      setSubmitted(true);
      toast.success("Message sent and saved! Our team will get back to you shortly.");
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err: any) {
      toast.error(err.message || "Failed to send message");
    }
  };

  const scrollToForm = (presetPurpose: string) => {
    setSubmitted(false);
    setPurpose(presetPurpose);
    document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      await apiFetch("/newsletter", {
        method: "POST",
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      toast.success(`Subscribed ${newsletterEmail} to TalentLens AI updates!`);
      setNewsletterEmail("");
    } catch (err: any) {
      toast.error(err.message || "Subscription failed");
    }
  };

  const faqs = [
    { q: "How quickly will someone respond?", a: "Our support team typically responds within 2 hours during business hours, and within 24 hours on weekends." },
    { q: "Can I request a custom AI solution?", a: "Yes! Our enterprise tier allows for custom integrations and dedicated AI models tailored to your hiring workflows." },
    { q: "Do you provide enterprise pricing?", a: "Absolutely. Contact our sales team using the form above to discuss volume discounts and custom enterprise SLAs." },
    { q: "Can I integrate with my ATS?", a: "TalentLens AI integrates with major ATS platforms like Workday, Greenhouse, and Lever via our secure API." },
    { q: "Is my resume data secure?", a: "We take security seriously. All data is encrypted at rest and in transit, and we are fully GDPR and SOC2 compliant." }
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-500 overflow-x-hidden text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="pt-32 pb-20">
        {/* HEADER SECTION */}
        <section className="max-w-7xl mx-auto px-6 mb-20 grid lg:grid-cols-2 gap-12 items-center relative">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 dark:bg-blue-900/20 rounded-full blur-3xl -z-10" />
          
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium mb-6"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Get In Touch</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6"
            >
              Contact <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-violet-600">TalentLens AI</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-slate-600 dark:text-slate-400"
            >
              We're here to help you streamline recruitment with AI. Whether you need a product demo, technical assistance, partnership information, or enterprise solutions, our team is ready to assist.
            </motion.p>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="hidden lg:flex justify-center relative"
          >
            {/* Animated Illustration Mockup */}
            <div className="w-80 h-80 relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-violet-600 rounded-full opacity-10 animate-pulse" />
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-4 border-2 border-dashed border-blue-200 dark:border-blue-800 rounded-full"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col items-center gap-4">
                  <div className="p-4 bg-gradient-to-br from-blue-600 to-violet-600 rounded-2xl text-white shadow-lg">
                    <BrainCircuit className="w-12 h-12" />
                  </div>
                  <div className="text-center">
                    <h3 className="font-bold text-lg">AI Assistant</h3>
                    <p className="text-sm text-slate-500">Ready to help 24/7</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* CONTACT FORM & INFO SECTION */}
        <section id="contact-form" className="max-w-7xl mx-auto px-6 mb-24">
          <div className="grid lg:grid-cols-5 gap-12">
            
            {/* Form (Left - 3 columns) */}
            <div className="lg:col-span-3">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 md:p-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-bl-full" />
                
                {submitted ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center text-center py-20"
                  >
                    <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mb-6">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Message Sent Successfully!</h3>
                    <p className="text-slate-600 dark:text-slate-400">
                      Thank you for reaching out. A member of our team will get back to you shortly.
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <h2 className="text-2xl font-bold mb-6">Send us a message</h2>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                        <input required type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" placeholder="Jane Doe" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Business Email</label>
                        <input required type="email" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" placeholder="jane@company.com" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Company Name</label>
                        <input required type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" placeholder="Acme Corp" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Phone Number</label>
                        <input type="tel" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" placeholder="+1 (555) 000-0000" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Company Size</label>
                        <select className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow">
                          <option>1-50 employees</option>
                          <option>51-200 employees</option>
                          <option>201-1000 employees</option>
                          <option>1000+ employees</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Role</label>
                        <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" placeholder="HR Director" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Purpose of Contact</label>
                      <select
                        required
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                      >
                        <option value="">Select a topic...</option>
                        <option>Product Demo</option>
                        <option>Sales Inquiry</option>
                        <option>Technical Support</option>
                        <option>Partnership</option>
                        <option>Enterprise Plan</option>
                        <option>General Question</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Message</label>
                      <textarea required rows={4} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow resize-none" placeholder="How can we help you today?"></textarea>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Preferred Contact Method</label>
                      <div className="flex flex-wrap gap-4">
                        {['Email', 'Phone', 'Google Meet'].map(method => (
                          <label key={method} className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="contactMethod" value={method} className="text-blue-600 focus:ring-blue-500" defaultChecked={method === 'Email'} />
                            <span className="text-sm">{method}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-start gap-3 pt-2">
                      <input required type="checkbox" id="terms" className="mt-1 rounded text-blue-600 focus:ring-blue-500 border-slate-300" />
                      <label htmlFor="terms" className="text-sm text-slate-500 dark:text-slate-400">
                        I agree to the{" "}
                        <button type="button" onClick={() => setPolicyModal("privacy")} className="text-blue-600 hover:underline">Privacy Policy</button>
                        {" "}and{" "}
                        <button type="button" onClick={() => setPolicyModal("terms")} className="text-blue-600 hover:underline">Terms of Service</button>.
                      </label>
                    </div>

                    <Button type="submit" size="lg" className="w-full bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white rounded-xl h-14 text-lg font-bold shadow-lg shadow-blue-500/25">
                      Request Consultation
                    </Button>
                  </form>
                )}
              </div>
            </div>

            {/* Info Cards (Right - 2 columns) */}
            <div className="lg:col-span-2 space-y-6">
              {[
                { title: "Sales Team", icon: <BrainCircuit />, email: "sales@talentlens.ai", desc: "Helping organizations adopt AI-powered hiring." },
                { title: "Technical Support", icon: <Headphones />, email: "support@talentlens.ai", desc: "Available Monday–Friday\n9:00 AM – 6:00 PM IST" },
                { title: "Partnerships", icon: <Handshake />, email: "partnerships@talentlens.ai", desc: "Let's collaborate to build better hiring solutions." },
                { title: "Careers", icon: <Code />, email: "careers@talentlens.ai", desc: "Join our growing AI engineering team." }
              ].map((card, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow group"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl group-hover:scale-110 transition-transform">
                      {card.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg mb-1">{card.title}</h3>
                      <a href={`mailto:${card.email}`} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mb-2">
                        <Mail className="w-3 h-3" /> {card.email}
                      </a>
                      <p className="text-sm text-slate-500 dark:text-slate-400 whitespace-pre-line">{card.desc}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* OFFICE & DEMO SECTION */}
        <section className="max-w-7xl mx-auto px-6 mb-24 grid md:grid-cols-2 gap-8">
          {/* Office */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <div className="p-8 pb-6 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-2xl font-bold mb-6">Our Headquarters</h2>
              <div className="flex items-start gap-4 mb-6">
                <MapPin className="w-6 h-6 text-blue-600 shrink-0" />
                <div>
                  <h4 className="font-semibold">TalentLens AI</h4>
                  <p className="text-slate-500">Bengaluru, Karnataka<br/>India</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Clock className="w-6 h-6 text-blue-600 shrink-0" />
                <div>
                  <h4 className="font-semibold">Business Hours</h4>
                  <p className="text-slate-500">Monday – Friday<br/>9:00 AM – 6:00 PM IST</p>
                </div>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-slate-800 min-h-[200px] relative flex items-center justify-center">
              {/* Map Placeholder */}
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cartographer.png')] opacity-20" />
              <div className="z-10 flex flex-col items-center text-slate-400 dark:text-slate-500">
                <MapPin className="w-10 h-10 mb-2" />
                <span className="text-sm font-medium">Google Maps Placeholder</span>
              </div>
            </div>
          </div>

          {/* Schedule Demo */}
          <div className="bg-gradient-to-br from-blue-600 to-violet-600 rounded-3xl shadow-xl p-8 md:p-12 text-white flex flex-col justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md">
                <BrainCircuit className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-bold mb-4">Book a Live Product Demo</h2>
              <p className="text-blue-100 text-lg mb-8 max-w-sm">
                Experience TalentLens AI in action with a personalized walkthrough from our product specialists.
              </p>
              <Button
                size="lg"
                onClick={() => scrollToForm("Product Demo")}
                className="bg-white text-blue-700 hover:bg-slate-50 rounded-full px-8 font-bold shadow-lg shadow-black/10 self-start"
              >
                Schedule Demo
              </Button>
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section id="faq" className="max-w-3xl mx-auto px-6 mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-slate-600 dark:text-slate-400">Everything you need to know about working with us.</p>
          </div>
          
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div 
                key={i} 
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm"
              >
                <button 
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                  className="w-full px-6 py-5 flex items-center justify-between font-semibold text-left focus:outline-none"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${activeFaq === i ? 'rotate-180' : ''}`} />
                </button>
                <motion.div 
                  initial={false}
                  animate={{ height: activeFaq === i ? 'auto' : 0, opacity: activeFaq === i ? 1 : 0 }}
                  className="overflow-hidden"
                >
                  <p className="px-6 pb-5 text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4">
                    {faq.a}
                  </p>
                </motion.div>
              </div>
            ))}
          </div>
        </section>

        {/* SOCIALS & NEWSLETTER */}
        <section className="max-w-7xl mx-auto px-6 mb-24">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-8 md:p-12 grid md:grid-cols-2 gap-12 items-center">
            
            <div>
              <h3 className="text-2xl font-bold mb-4">Connect With Us</h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">Follow us on social media for the latest AI recruitment trends.</p>
              <div className="flex flex-wrap gap-4">
                {[
                  { name: "GitHub", icon: <Github className="w-5 h-5" />, url: "https://github.com" },
                  { name: "LinkedIn", icon: <Linkedin className="w-5 h-5" />, url: "https://linkedin.com" },
                  { name: "Twitter/X", icon: <Twitter className="w-5 h-5" />, url: "https://x.com" },
                  { name: "Discord", icon: <MessageSquare className="w-5 h-5" />, url: "https://discord.com" },
                ].map(social => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-500 hover:text-blue-600 transition-colors text-sm font-medium"
                  >
                    {social.icon} {social.name}
                  </a>
                ))}
              </div>
            </div>

            <div className="border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 pt-8 md:pt-0 md:pl-12">
              <h3 className="text-2xl font-bold mb-4">Stay Updated</h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">Receive product updates, AI hiring insights, and feature releases.</p>
              <form className="flex flex-col sm:flex-row gap-3" onSubmit={handleNewsletterSubmit}>
                <input 
                  type="email" 
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Email Address" 
                  className="flex-1 px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Button type="submit" className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-blue-600 rounded-full h-12 px-8 shadow-sm">
                  Subscribe
                </Button>
              </form>
            </div>
            
          </div>
        </section>

        {/* CTA */}
        <section className="text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-8">Let's Build Smarter Hiring Together</h2>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button
              size="lg"
              onClick={() => scrollToForm("Product Demo")}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full h-14 px-8 text-lg font-bold shadow-lg shadow-blue-500/25"
            >
              Book Demo
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => scrollToForm("Sales Inquiry")}
              className="rounded-full h-14 px-8 text-lg border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Contact Sales
            </Button>
          </div>
        </section>

        {policyModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setPolicyModal(null)}>
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-xl font-bold mb-2">
                {policyModal === "privacy" ? "Privacy Policy" : "Terms of Service"}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                {policyModal === "privacy"
                  ? "TalentLens AI processes contact and resume information solely to deliver recruitment workflows and never sells candidate data."
                  : "By using TalentLens AI, you agree to use the platform solely for lawful recruitment and candidate evaluation purposes."}
              </p>
              <Button onClick={() => setPolicyModal(null)} className="w-full">Close</Button>
            </div>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
