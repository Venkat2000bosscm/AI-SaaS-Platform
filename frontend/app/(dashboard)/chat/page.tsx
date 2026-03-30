"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useChat } from "@/hooks/useChat";
import { MessageSquare, Plus, Trash2 } from "lucide-react";

export default function ChatListPage() {
  const router = useRouter();
  const { chats, fetchChats, createChat, deleteChat } = useChat();

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  const handleNewChat = async () => {
    const chat = await createChat();
    router.push(`/chat/${chat.id}`);
  };

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Your Chats</h1>
          <p className="text-gray-400 text-sm mt-1">{chats.length} conversation{chats.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={handleNewChat}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      {chats.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mb-4">
            <MessageSquare className="w-7 h-7 text-gray-500" />
          </div>
          <h2 className="text-lg font-semibold text-gray-300 mb-2">No chats yet</h2>
          <p className="text-gray-500 text-sm mb-6">Start a conversation to get going.</p>
          <button
            onClick={handleNewChat}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            Start your first chat
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {chats.map((chat) => (
            <div
              key={chat.id}
              className="group flex items-center gap-3 p-4 bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 rounded-xl transition-all cursor-pointer"
              onClick={() => router.push(`/chat/${chat.id}`)}
            >
              <div className="w-9 h-9 bg-blue-500/10 rounded-lg flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4 text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium truncate">{chat.title}</p>
                <p className="text-gray-500 text-xs mt-0.5">
                  {new Date(chat.updated_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteChat(chat.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-500 hover:text-red-400 transition-all rounded-lg hover:bg-red-400/10"
                title="Delete chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
