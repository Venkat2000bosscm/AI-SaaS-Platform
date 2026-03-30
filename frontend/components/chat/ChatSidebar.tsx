"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageSquare, Plus, Trash2 } from "lucide-react";
import { Chat } from "@/types";

interface ChatSidebarProps {
  chats: Chat[];
  activeChatId?: string;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
}

export function ChatSidebar({
  chats,
  activeChatId,
  onNewChat,
  onDeleteChat,
}: ChatSidebarProps) {
  return (
    <div className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col h-full">
      <div className="p-3 border-b border-gray-800">
        <button
          onClick={onNewChat}
          className="flex items-center gap-2 w-full bg-blue-600 hover:bg-blue-500 transition-colors text-white px-4 py-2.5 rounded-xl text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto chat-scroll p-2 space-y-1">
        {chats.length === 0 && (
          <p className="text-gray-500 text-xs text-center py-6">No chats yet</p>
        )}
        {chats.map((chat) => (
          <div key={chat.id} className="group relative">
            <Link
              href={`/chat/${chat.id}`}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors truncate ${
                chat.id === activeChatId
                  ? "bg-gray-800 text-white"
                  : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{chat.title}</span>
            </Link>
            <button
              onClick={() => onDeleteChat(chat.id)}
              className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400 rounded transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
