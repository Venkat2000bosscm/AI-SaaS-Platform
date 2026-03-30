import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { MessageSquare, BarChart3, Clock, Zap, ArrowRight } from "lucide-react";

export default async function DashboardPage() {
  const user = await currentUser();

  const stats = [
    { label: "Total Chats", value: "—", icon: MessageSquare, color: "blue" },
    { label: "Messages Today", value: "—", icon: BarChart3, color: "green" },
    { label: "Avg Response", value: "~1.2s", icon: Clock, color: "purple" },
    { label: "Plan", value: "Free", icon: Zap, color: "yellow" },
  ] as const;

  const colorMap: Record<string, string> = {
    blue: "bg-blue-500/10 text-blue-400",
    green: "bg-green-500/10 text-green-400",
    purple: "bg-purple-500/10 text-purple-400",
    yellow: "bg-yellow-500/10 text-yellow-400",
  };

  return (
    <div className="p-8 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          Welcome back{user?.firstName ? `, ${user.firstName}` : ""}!
        </h1>
        <p className="text-gray-400 mt-1 text-sm">
          Here&apos;s an overview of your activity.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="bg-gray-900 border border-gray-800 rounded-xl p-5"
          >
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${colorMap[color]}`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-gray-500 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick start */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-7">
        <h2 className="text-lg font-semibold text-white mb-2">Quick Start</h2>
        <p className="text-gray-400 text-sm mb-5">
          Start a new conversation with the AI assistant and get instant streaming responses.
        </p>
        <Link
          href="/chat"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          New Chat
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
