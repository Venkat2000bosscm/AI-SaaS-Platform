import Link from "next/link";
import { Bot, BarChart3, Shield, Zap, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-gray-800/60 px-6 py-4 backdrop-blur-sm sticky top-0 z-50 bg-gray-950/80">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 text-xl font-bold">
            <Bot className="w-6 h-6 text-blue-500" />
            <span>AI Chat</span>
          </div>
          <div className="flex gap-6 items-center">
            <Link href="/pricing" className="text-gray-400 hover:text-white transition-colors text-sm">
              Pricing
            </Link>
            <Link href="/sign-in" className="text-gray-400 hover:text-white transition-colors text-sm">
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full px-4 py-1.5 text-sm mb-8">
          <Zap className="w-3.5 h-3.5" />
          Powered by GPT-4o
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold mb-6 leading-tight tracking-tight">
          The AI chat platform
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">
            built to scale
          </span>
        </h1>

        <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          Persistent conversation history, real-time streaming, and enterprise-grade
          security — all in one production-ready SaaS platform.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-8 py-3.5 rounded-xl font-medium transition-colors"
          >
            Start for Free
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 border border-gray-700 hover:border-gray-500 px-8 py-3.5 rounded-xl font-medium transition-colors text-gray-300"
          >
            View Pricing
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-4">Everything you need</h2>
        <p className="text-gray-400 text-center mb-14 max-w-xl mx-auto">
          Built with modern tools so you can focus on shipping, not infrastructure.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Bot,
              title: "Streaming AI Chat",
              description:
                "Real-time token-by-token streaming from GPT-4o via Server-Sent Events. No waiting, just instant responses.",
            },
            {
              icon: Shield,
              title: "Secure by Default",
              description:
                "Clerk JWT authentication on every request. CORS locked to your domain. All secrets managed via env vars.",
            },
            {
              icon: BarChart3,
              title: "Persistent History",
              description:
                "Every conversation stored in PostgreSQL. Pick up exactly where you left off across any device.",
            },
          ].map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-7 hover:border-gray-700 transition-colors"
            >
              <div className="w-11 h-11 bg-blue-500/10 rounded-xl flex items-center justify-center mb-5">
                <Icon className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="bg-gradient-to-br from-blue-600/20 to-violet-600/20 border border-blue-500/20 rounded-3xl p-14 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">
            Join thousands of users building with AI today. Free tier included.
          </p>
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-8 py-3.5 rounded-xl font-medium transition-colors"
          >
            Create Free Account
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 px-6 py-8 mt-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-gray-500 text-sm">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-blue-500" />
            AI Chat Platform
          </div>
          <div>© {new Date().getFullYear()} AI Chat Platform. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
