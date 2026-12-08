"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  FileText, Brain, Search, Shield, 
  BarChart, ChevronRight, CheckCircle2,
  MessageSquare, ArrowRight, PlayCircle
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";

export function HeroSection() {
  const [demoOpen, setDemoOpen] = useState(false);
  return (
    <section className="relative min-h-screen pt-32 pb-20 overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background dark:from-primary/10 dark:via-background dark:to-background -z-10" />
      
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20 backdrop-blur-md"
          >
            <Brain className="w-4 h-4" />
            <span>The Future of Intelligent Hiring</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-5xl font-extrabold tracking-tight text-foreground leading-tight"
          >
            AI Recruitment Platform for <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Modern Hiring Teams</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-text-secondary max-w-xl"
          >
            Upload resumes, analyze candidates using AI, rank applicants instantly, schedule interviews, and hire smarter with one intelligent platform.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link href="/login">
              <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary-light text-white rounded-full h-14 px-8 text-lg shadow-premium shadow-primary/20 transition-all hover:-translate-y-1">
                Start Free <ArrowRight className="ml-2 w-5 h-5"/>
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setDemoOpen(true)}
              className="w-full sm:w-auto rounded-full h-14 px-8 text-lg border-border hover:bg-surface/50 backdrop-blur-md transition-all"
            >
              <PlayCircle className="mr-2 w-5 h-5"/> Watch Demo
            </Button>
          </motion.div>

          <Dialog open={demoOpen} onOpenChange={setDemoOpen}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>TalentLens AI Platform Walkthrough</DialogTitle>
                <DialogDescription>
                  Explore how candidates and HR teams use TalentLens AI in seconds.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm text-muted-foreground py-2">
                <p>1. Choose Candidate or HR mode on the login screen.</p>
                <p>2. Candidates upload resumes and review ATS score insights.</p>
                <p>3. HR teams onboard their company, rank applicants, and schedule interviews.</p>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setDemoOpen(false)}>Close</Button>
                <Link href="/login">
                  <Button className="bg-primary text-white">Try Live App</Button>
                </Link>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative lg:h-[600px] hidden md:block perspective-1000"
        >
          {/* Dashboard Preview Mockup */}
          <div className="absolute inset-0 rounded-3xl overflow-hidden p-2 transform rotate-y-12 rotate-x-12 hover:rotate-y-0 hover:rotate-x-0 transition-transform duration-700 shadow-premium shadow-primary/20">
            <div className="relative w-full h-full rounded-2xl overflow-hidden border border-border bg-surface">
              <Image 
                src="/dashboard-mockup.png" 
                alt="TalentLens AI Dashboard" 
                fill 
                className="object-cover object-left-top"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent pointer-events-none" />
            </div>
          </div>
          
          {/* Floating Elements */}
          <motion.div 
            animate={{ y: [-10, 10, -10] }} 
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="absolute -right-6 top-1/4 bg-surface p-4 rounded-2xl shadow-premium border border-border flex items-center gap-3"
          >
            <div className="p-3 bg-primary/10 rounded-xl text-primary">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">98% Match</p>
              <p className="text-xs text-text-secondary">Senior React Developer</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export function StatisticsSection() {
  const stats = [
    { value: "10,000+", label: "Candidates Processed" },
    { value: "95%", label: "Matching Accuracy" },
    { value: "500+", label: "Companies" },
    { value: "80%", label: "Reduction in Hiring Time" },
  ];

  return (
    <section className="py-20 bg-surface border-y border-border relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-border">
          {stats.map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="text-center px-4"
            >
              <h3 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary mb-2">
                {stat.value}
              </h3>
              <p className="text-sm md:text-base font-medium text-text-secondary">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  const [selectedFeature, setSelectedFeature] = useState<{ title: string; desc: string } | null>(null);
  const features = [
    {
      icon: <FileText className="w-8 h-8" />,
      title: "AI Resume Parsing",
      desc: "Automatically extracts experience, skills, education, projects, certifications and achievements.",
      color: "from-primary/20 to-primary/5 text-primary"
    },
    {
      icon: <Brain className="w-8 h-8" />,
      title: "AI Candidate Ranking",
      desc: "Semantic matching using embeddings and intelligent scoring.",
      color: "from-secondary/20 to-secondary/5 text-secondary"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "ATS Compatibility Analysis",
      desc: "Generate ATS score and identify missing keywords.",
      color: "from-accent/20 to-accent/5 text-accent"
    },
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: "AI Interview Generator",
      desc: "Generate technical and HR interview questions.",
      color: "from-primary/20 to-secondary/5 text-primary"
    },
    {
      icon: <BarChart className="w-8 h-8" />,
      title: "Recruitment Analytics",
      desc: "Interactive hiring dashboard with charts and KPIs.",
      color: "from-accent/20 to-secondary/5 text-accent"
    },
    {
      icon: <Search className="w-8 h-8" />,
      title: "AI Recruiter Assistant",
      desc: "Natural language recruiter chatbot powered by RAG.",
      color: "from-secondary/20 to-primary/5 text-secondary"
    }
  ];

  return (
    <section id="features" className="py-24 bg-background relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Intelligent Features for Modern Hiring
          </h2>
          <p className="text-lg text-text-secondary">
            Everything you need to automate your recruitment pipeline, backed by advanced AI and semantic search.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="group relative bg-surface p-8 rounded-3xl border border-border hover:shadow-premium hover:-translate-y-1 transition-all duration-300 overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${feature.color} blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
              
              <div className={`mb-6 inline-flex p-4 rounded-2xl bg-gradient-to-br ${feature.color}`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{feature.title}</h3>
              <p className="text-text-secondary mb-6">{feature.desc}</p>
              
              <button
                type="button"
                onClick={() => setSelectedFeature({ title: feature.title, desc: feature.desc })}
                className="flex items-center text-sm font-semibold text-foreground group-hover:text-primary transition-colors"
              >
                Read More <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          ))}
        </div>

        <Dialog open={!!selectedFeature} onOpenChange={(open) => !open && setSelectedFeature(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{selectedFeature?.title}</DialogTitle>
              <DialogDescription>{selectedFeature?.desc}</DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setSelectedFeature(null)}>Close</Button>
              <Link href="/login">
                <Button className="bg-primary text-white">Get Started</Button>
              </Link>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}

export function WorkflowSection() {
  return (
    <section id="solutions" className="py-24 bg-surface border-y border-border overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <h2 className="text-3xl md:text-5xl font-bold text-foreground">
              Streamlined Hiring <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">From Start to Finish</span>
            </h2>
            
            <div className="space-y-6">
              {[
                { title: "1. Upload Resume", desc: "Candidates upload their resume in PDF or DOCX format." },
                { title: "2. AI Analysis", desc: "Our LLM extracts skills, computes ATS scores, and generates summaries." },
                { title: "3. Smart Ranking", desc: "Recruiters see candidates ranked by semantic fit to the job description." },
                { title: "4. Schedule Interview", desc: "Automated interview generation and scheduling." }
              ].map((step, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-foreground">{step.title}</h4>
                    <p className="text-text-secondary">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <Link href="/login">
              <Button size="lg" className="bg-primary hover:bg-primary-light text-white rounded-full">
                See How It Works
              </Button>
            </Link>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-3xl" />
            <div className="relative bg-background border border-border rounded-3xl p-8 shadow-premium">
              <div className="space-y-4">
                {[1,2,3].map(i => (
                  <div key={i} className="p-4 rounded-xl border border-border bg-surface flex items-center justify-between hover:border-primary/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        C{i}
                      </div>
                      <div>
                        <h5 className="font-bold text-foreground">Candidate {i}</h5>
                        <p className="text-xs text-text-secondary">Software Engineer • 5 Yrs Exp</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-success">{99 - i * 4}%</div>
                      <div className="text-xs text-text-secondary">Match</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// Pricing section removed as requested

export function CTASection() {
  return (
    <section className="py-24 bg-surface border-t border-border">
      <div className="max-w-5xl mx-auto px-6">
        <div className="bg-gradient-to-br from-primary to-secondary rounded-3xl p-12 text-center text-white shadow-premium relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <h2 className="text-3xl md:text-5xl font-bold mb-6 relative z-10">
            Ready to Transform Your Hiring?
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto relative z-10">
            Join thousands of modern recruiting teams building the future of work with TalentLens AI.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
            <Link href="/login">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 rounded-full h-14 px-8 text-lg font-bold">
                Get Started for Free
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
