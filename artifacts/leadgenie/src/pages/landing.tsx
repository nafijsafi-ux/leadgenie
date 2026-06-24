import { Link } from "wouter";
import { motion } from "framer-motion";
import { Zap, Brain, Mail, Bell, BarChart3, Settings, ArrowRight, CheckCircle } from "lucide-react";
import { Logo } from "@/components/logo";

function DotGrid() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: "radial-gradient(circle, hsl(262 83% 58% / 0.5) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
    </div>
  );
}

const features = [
  { icon: Brain, title: "AI Scoring", desc: "Every lead gets scored 0-100 automatically using advanced LLM analysis." },
  { icon: CheckCircle, title: "Company Research", desc: "AI researches the lead's company and website so you walk in prepared." },
  { icon: Mail, title: "Email Drafts", desc: "Get a personalized reply email ready to send for every single lead." },
  { icon: Bell, title: "Telegram Alerts", desc: "Get notified instantly when a hot lead submits. Never miss one." },
  { icon: BarChart3, title: "Analytics Dashboard", desc: "See trends, score distributions, and your best lead sources at a glance." },
  { icon: Settings, title: "Custom Criteria", desc: "Set your minimum budget and ideal client description to tune the AI." },
];

const steps = [
  { num: "01", title: "Share your form link", desc: "Send potential clients to your custom intake form. They fill it in and submit." },
  { num: "02", title: "AI analyzes every submission", desc: "LeadGenie scores each lead 0-100 based on budget, brief quality, and timeline." },
  { num: "03", title: "Get instant scores and notifications", desc: "Hot leads go straight to the top. You always know who to contact first." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Logo />
          <Link href="/dashboard">
            <button className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity" data-testid="button-go-to-dashboard">
              Go to Dashboard
            </button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        <DotGrid />
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4 py-24">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-6">
              <Zap size={14} className="fill-current" />
              AI-Powered Lead Qualification
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-6">
              <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                Stop Wasting Time
              </span>
              <br />
              <span className="text-foreground">on the Wrong Leads</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              LeadGenie uses AI to score every inquiry automatically — so you always know who to contact first.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/dashboard">
                <button className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-base hover:opacity-90 transition-all flex items-center gap-2" data-testid="button-view-dashboard">
                  View My Dashboard <ArrowRight size={18} />
                </button>
              </Link>
              <a href="#how-it-works" className="px-6 py-3 rounded-xl border border-border text-foreground font-semibold text-base hover:bg-secondary transition-colors">
                See How It Works
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black mb-4">How It Works</h2>
          <p className="text-muted-foreground text-lg">Three simple steps to smarter lead management.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className="rounded-2xl border border-border bg-card p-8"
            >
              <div className="text-5xl font-black text-primary/20 mb-4">{step.num}</div>
              <h3 className="text-xl font-bold mb-3">{step.title}</h3>
              <p className="text-muted-foreground">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Everything You Need</h2>
            <p className="text-muted-foreground text-lg">Built specifically for freelancers who value their time.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
                className="rounded-2xl border border-border bg-card p-6 hover:border-primary/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon size={20} className="text-primary" />
                </div>
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-3 gap-8 text-center">
          {[
            { stat: "< 60s", label: "To analyze every lead" },
            { stat: "100%", label: "Automated scoring" },
            { stat: "0", label: "Hot leads missed" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-border bg-card p-8">
              <div className="text-5xl font-black text-primary mb-3">{s.stat}</div>
              <div className="text-muted-foreground font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Logo size="sm" />
          <p className="text-muted-foreground text-sm">&copy; {new Date().getFullYear()} LeadGenie. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
