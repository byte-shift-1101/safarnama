import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Users,
  Receipt,
  BookOpen,
  Shield,
  Zap,
  Globe,
  MessageCircle,
} from "lucide-react";

const features = [
  {
    icon: MapPin,
    title: "Create & Discover Trips",
    description: "Plan public or private trips and discover adventures created by fellow travelers worldwide.",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    icon: Users,
    title: "Group Coordination",
    description: "Form travel groups, manage join requests, and coordinate plans seamlessly in one place.",
    gradient: "from-violet-500 to-purple-500",
  },
  {
    icon: Receipt,
    title: "Expense Splitting",
    description: "Track shared expenses with Splitwise-like splitting. Equal or custom splits with settlement tracking.",
    gradient: "from-emerald-500 to-green-500",
  },
  {
    icon: MessageCircle,
    title: "Group Chat",
    description: "Real-time messaging within trip groups. Share updates, coordinate meetups, and stay connected.",
    gradient: "from-orange-500 to-amber-500",
  },
  {
    icon: BookOpen,
    title: "Travel Blogs",
    description: "Document your journeys. Share logistics, tips, and experiences to help future travelers.",
    gradient: "from-pink-500 to-rose-500",
  },
  {
    icon: Shield,
    title: "Privacy First",
    description: "Full control over trip visibility. Private trips accessible only via invite links.",
    gradient: "from-slate-500 to-zinc-500",
  },
];

const stats = [
  { value: "1K+", label: "Trips Created" },
  { value: "5K+", label: "Travelers" },
  { value: "₹2M+", label: "Expenses Tracked" },
  { value: "500+", label: "Blog Posts" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 hero-gradient dark:hero-gradient opacity-100 dark:opacity-100" />
        <div className="absolute inset-0 hero-gradient-light dark:opacity-0 opacity-100" />

        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-8 animate-fade-in">
              <Zap className="h-3.5 w-3.5" />
              The GitHub of Travel Planning
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-6 animate-slide-up">
              Plan. Travel.{" "}
              <span className="text-gradient">Share.</span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "0.1s" }}>
              The unified travel platform for trip planning, group coordination,
              expense splitting, and travel storytelling — all in one beautiful place.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Link href="/register">
                <Button size="lg" className="text-base px-8 shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-shadow">
                  <Globe className="h-5 w-5 mr-2" />
                  Start Your Journey
                </Button>
              </Link>
              <Link href="/trips">
                <Button size="lg" variant="outline" className="text-base px-8">
                  Discover Trips
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto animate-slide-up" style={{ animationDelay: "0.3s" }}>
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-gradient">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 sm:py-32 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything you need for{" "}
              <span className="text-gradient">amazing trips</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From planning to execution to documentation — Safarnama covers the complete travel lifecycle.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group relative rounded-2xl border bg-card p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.gradient} text-white shadow-lg mb-5`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-violet-600/5 to-pink-600/5" />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to start your next adventure?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
            Join thousands of travelers who plan, explore, and share their journeys on Safarnama.
          </p>
          <Link href="/register">
            <Button size="lg" className="text-base px-10 shadow-xl shadow-primary/25">
              Create Free Account
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 bg-card/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white font-bold flex items-center justify-center text-sm">
                S
              </div>
              <span className="font-semibold">Safarnama</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 Safarnama. Built with ❤️ for travelers.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
