import { createFileRoute } from "@tanstack/react-router";
import { Zap, Workflow, MessageSquare, Users, ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import heroVisual from "../assets/hero-visual.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Quick — Automate Your Work" },
      { name: "description", content: "The intelligent workspace that connects your tools, automates your workflows, and lets you query everything in one place." },
      { property: "og:title", content: "Quick — Automate Your Work" },
      { property: "og:description", content: "The intelligent workspace that connects your tools, automates your workflows, and lets you query everything in one place." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="flex flex-col">
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CtaSection />
      <Footer />
    </main>
  );
}

function HeroSection() {
  return (
    <section className="relative flex flex-col items-center justify-center overflow-hidden px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
      <div className="mx-auto max-w-5xl text-center">
        <div className="mb-6 inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary">
          <Zap className="mr-2 h-4 w-4" />
          Now in public beta
        </div>
        <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
          Automate your work.
          <br />
          <span className="text-primary">Own your queries.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
          The intelligent workspace that connects your tools, automates your workflows, and lets you query everything in one place.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            to="/auth"
            className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-3 text-base font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-primary/30"
          >
            Get Started Free
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
          <Link
            to="/auth"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-8 py-3 text-base font-medium text-foreground transition-colors hover:bg-accent"
          >
            View Demo
          </Link>
        </div>
        <div className="mt-16">
          <img
            src={heroVisual}
            alt="Quick platform visualization"
            className="mx-auto w-full max-w-4xl rounded-2xl border border-border shadow-2xl"
            width={1280}
            height={720}
          />
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    {
      icon: Workflow,
      title: "Automate Workflows",
      description: "Connect your favorite apps and run powerful automations without writing a single line of code.",
    },
    {
      icon: MessageSquare,
      title: "Own Your Queries",
      description: "Ask natural language questions across all your data sources and get instant, actionable answers.",
    },
    {
      icon: Users,
      title: "Stay in Sync",
      description: "Real-time collaboration keeps your entire team aligned, updated, and moving fast together.",
    },
  ];

  return (
    <section id="features" className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything you need to move faster
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Quick brings your tools, data, and team together in one intelligent workspace.
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group relative rounded-2xl border border-border bg-card p-8 shadow-sm transition-all hover:shadow-md"
            >
              <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3 text-primary">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-semibold text-card-foreground">{feature.title}</h3>
              <p className="mt-2 text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      title: "Connect your tools",
      description: "Integrate with the apps you already use in seconds. No complex setup required.",
    },
    {
      title: "Build or ask",
      description: "Create automations with a visual builder, or simply ask questions in plain English.",
    },
    {
      title: "Focus on what matters",
      description: "Let Quick handle the busywork so you can spend time on high-impact work.",
    },
  ];

  return (
    <section id="how-it-works" className="bg-secondary/30 px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            How it works
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Get up and running in minutes, not days.
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-3">
          {steps.map((step, idx) => (
            <div key={step.title} className="relative flex flex-col items-center text-center">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary font-display text-lg font-bold text-primary-foreground">
                {idx + 1}
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaSection() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl rounded-3xl bg-primary px-6 py-16 text-center sm:px-12 lg:px-16">
        <h2 className="font-display text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
          Ready to work smarter?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-primary-foreground/80">
          Join thousands of teams using Quick to automate their work and own their queries.
        </p>
        <div className="mt-10">
          <Link
            to="/auth"
            className="inline-flex items-center justify-center rounded-md bg-background px-8 py-3 text-base font-medium text-primary shadow-lg transition-all hover:bg-background/90"
          >
            Get Started Free
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          <span className="font-display text-lg font-bold">Quick</span>
        </div>
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Quick. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
