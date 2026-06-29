import Link from "next/link";
import { BrainCircuit, Github, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-background border-t border-border pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-6 group">
              <div className="bg-gradient-to-br from-primary to-secondary p-2 rounded-xl text-white">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                TalentLens AI
              </span>
            </Link>
            <p className="text-text-secondary mb-6 max-w-sm">
              Smarter Hiring Starts with Intelligent Talent Discovery. Automate resume parsing, ranking, and interviewing with our premium AI platform.
            </p>
            <div className="flex items-center gap-4 text-text-secondary">
              <a href="https://github.com" className="hover:text-primary transition-colors"><Github className="w-5 h-5" /></a>
              <a href="https://linkedin.com" className="hover:text-primary transition-colors"><Linkedin className="w-5 h-5" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-6">Product</h4>
            <ul className="space-y-4">
              <li><Link href="#features" className="text-text-secondary hover:text-primary transition-colors">Features</Link></li>
              <li><Link href="#integrations" className="text-text-secondary hover:text-primary transition-colors">Integrations</Link></li>
              <li><Link href="#security" className="text-text-secondary hover:text-primary transition-colors">Security</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-6">Resources</h4>
            <ul className="space-y-4">
              <li><Link href="#" className="text-text-secondary hover:text-primary transition-colors">Documentation</Link></li>
              <li><Link href="#" className="text-text-secondary hover:text-primary transition-colors">API</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-6">Company</h4>
            <ul className="space-y-4">
              <li><Link href="#about" className="text-text-secondary hover:text-primary transition-colors">About</Link></li>
              <li><Link href="#" className="text-text-secondary hover:text-primary transition-colors">Careers</Link></li>
              <li><Link href="/contact" className="text-text-secondary hover:text-primary transition-colors">Contact</Link></li>
              <li><Link href="#" className="text-text-secondary hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="#" className="text-text-secondary hover:text-primary transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

        </div>

        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-text-secondary">
            © 2026 TalentLens AI. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
