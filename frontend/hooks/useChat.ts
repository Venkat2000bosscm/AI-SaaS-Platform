"use client";

import { useCallback, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Chat, Message } from "@/types";
import api, { authHeaders } from "@/lib/api";

export function useChat() {
  const { getToken } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const fetchChats = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    const { data } = await api.get<Chat[]>("/api/chats", {
      headers: authHeaders(token),
    });
    setChats(data);
  }, [getToken]);

  const createChat = useCallback(
    async (title = "New Chat"): Promise<Chat> => {
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");
      const { data } = await api.post<Chat>(
        "/api/chats",
        { title },
        { headers: authHeaders(token) }
      );
      setChats((prev) => [data, ...prev]);
      return data;
    },
    [getToken]
  );

  const deleteChat = useCallback(
    async (chatId: string) => {
      const token = await getToken();
      if (!token) return;
      await api.delete(`/api/chats/${chatId}`, { headers: authHeaders(token) });
      setChats((prev) => prev.filter((c) => c.id !== chatId));
    },
    [getToken]
  );

  const fetchMessages = useCallback(
    async (chatId: string) => {
      const token = await getToken();
      if (!token) return;
      const { data } = await api.get<Message[]>(`/api/chats/${chatId}/messages`, {
        headers: authHeaders(token),
      });
      setMessages(data);
    },
    [getToken]
  );

  const sendMessage = useCallback(
    async (chatId: string, content: string) => {
      const token = await getToken();
      if (!token) return;

      // Optimistic user message
      const userMsg: Message = {
        id: crypto.randomUUID(),
        chat_id: chatId,
        role: "user",
        content,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);

      // Placeholder for assistant reply (shows cursor blink)
      const assistantId = crypto.randomUUID();
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          chat_id: chatId,
          role: "assistant",
          content: "",
          created_at: new Date().toISOString(),
        },
      ]);

      setIsStreaming(true);

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/chats/${chatId}/messages`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ content }),
          }
        );

        if (!response.ok || !response.body) {
          throw new Error(`HTTP ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const text = decoder.decode(value, { stream: true });
          for (const line of text.split("\n")) {
            if (!line.startsWith("data: ")) continue;
            const raw = line.slice(6).trim();
            if (raw === "[DONE]") continue;
            try {
              const parsed: { content: string } = JSON.parse(raw);
              if (parsed.content) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? { ...m, content: m.content + parsed.content }
                      : m
                  )
                );
              }
            } catch {
              // skip malformed SSE line
            }
          }
        }
      } finally {
        setIsStreaming(false);
      }
    },
    [getToken]
  );

  return {
    chats,
    messages,
    isStreaming,
    fetchChats,
    createChat,
    deleteChat,
    fetchMessages,
    sendMessage,
  };
}
