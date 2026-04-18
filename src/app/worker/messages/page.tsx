"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  MessageSquare,
  Send,
  RefreshCw,
  User,
  Inbox,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { formatPrice } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";


interface Message {
  id: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  senderId: string;
  sender: {
    id: string;
    name: string;
    role: string;
  };
}

interface OrderThread {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  items: {
    id: string;
    product: {
      name: string;
      images: string[];
    };
    quantity: number;
  }[];
  messages: Message[];
  lastMessage?: Message;
  unreadCount: number;
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  PROCESSING: "bg-purple-100 text-purple-800 border-purple-200",
  SHIPPED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-green-100 text-green-800 border-green-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function WorkerMessagesPage() {
  const { user } = useAuth();
  const [threads, setThreads] = useState<OrderThread[]>([]);
  const [selectedThread, setSelectedThread] = useState<OrderThread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messageInput, setMessageInput] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchThreads = useCallback(async () => {
    if (!user) return;
    try {
      const meRes = await fetch(`/api/auth/me?uid=${user.firebaseUid}`);
      if (!meRes.ok) return;
      const meData = await meRes.json();
      const store = meData.data?.worker?.store;
      if (!store) {
        setLoading(false);
        return;
      }

      // Get all orders for the store
      const ordersRes = await fetch(`/api/worker/orders?storeId=${store.id}`);
      if (!ordersRes.ok) {
        setLoading(false);
        return;
      }
      const ordersData = await ordersRes.json();
      const orders = ordersData.orders || ordersData || [];

      // Fetch messages for each order
      const threadsWithMessages: OrderThread[] = [];
      for (const order of orders) {
        try {
          const msgRes = await fetch(`/api/messages?orderId=${order.id}`);
          if (msgRes.ok) {
            const msgData = await msgRes.json();
            const orderMessages: Message[] = msgData.messages || msgData || [];
            const unread = orderMessages.filter(
              (m: Message) => !m.isRead && m.senderId !== user.id
            ).length;

            threadsWithMessages.push({
              ...order,
              messages: orderMessages,
              lastMessage:
                orderMessages.length > 0
                  ? orderMessages[orderMessages.length - 1]
                  : undefined,
              unreadCount: unread,
            });
          }
        } catch {
          // Skip failed message fetches
        }
      }

      // Sort: unread first, then by last message date
      threadsWithMessages.sort((a, b) => {
        if (a.unreadCount > 0 && b.unreadCount === 0) return -1;
        if (b.unreadCount > 0 && a.unreadCount === 0) return 1;
        const aDate = a.lastMessage
          ? new Date(a.lastMessage.createdAt).getTime()
          : new Date(a.createdAt).getTime();
        const bDate = b.lastMessage
          ? new Date(b.lastMessage.createdAt).getTime()
          : new Date(b.createdAt).getTime();
        return bDate - aDate;
      });

      setThreads(threadsWithMessages);
    } catch (error) {
      console.error("Failed to fetch messages:", error);
      toast.error("Failed to load messages");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  const selectThread = async (thread: OrderThread) => {
    setSelectedThread(thread);
    setShowSidebar(false);
    setLoadingMessages(true);
    try {
      const res = await fetch(`/api/messages?orderId=${thread.id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || data || []);
        setTimeout(scrollToBottom, 100);
      }
    } catch {
      toast.error("Failed to load messages");
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedThread || !user) return;
    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedThread.id,
          senderId: user.id,
          content: messageInput.trim(),
        }),
      });
      if (res.ok) {
        setMessageInput("");
        // Refresh messages
        const msgRes = await fetch(
          `/api/messages?orderId=${selectedThread.id}`
        );
        if (msgRes.ok) {
          const data = await msgRes.json();
          setMessages(data.messages || data || []);
          setTimeout(scrollToBottom, 100);
        }
      } else {
        toast.error("Failed to send message");
      }
    } catch {
      toast.error("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    if (selectedThread) {
      try {
        const res = await fetch(
          `/api/messages?orderId=${selectedThread.id}`
        );
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages || data || []);
          setTimeout(scrollToBottom, 100);
        }
      } catch {
        // Silent fail on refresh
      }
    }
    await fetchThreads();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      {/* Header */}
      <motion.div
        variants={itemVariants}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-amber-900">Messages</h1>
          <p className="text-amber-600">
            Communicate with your customers
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={refreshing}
          className="border-amber-200 text-amber-700 hover:bg-amber-50 gap-2"
        >
          <RefreshCw
            className={`size-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </motion.div>

      {/* Messages Layout */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm overflow-hidden">
          <div className="flex h-[calc(100vh-220px)] min-h-125">
            {/* Threads Sidebar */}
            <div
              className={`${
                showSidebar ? "flex" : "hidden md:flex"
              } w-full md:w-80 lg:w-96 flex-col border-r border-amber-100 bg-white`}
            >
              <div className="border-b border-amber-100 p-3">
                <h3 className="text-sm font-semibold text-amber-800">
                  Order Conversations
                </h3>
              </div>
              <div className="flex-1 overflow-y-auto">
                {threads.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-6 text-center">
                    <Inbox className="size-10 text-amber-300 mb-2" />
                    <p className="text-sm text-amber-500">
                      No conversations yet
                    </p>
                  </div>
                ) : (
                  threads.map((thread) => (
                    <button
                      key={thread.id}
                      onClick={() => selectThread(thread)}
                      className={`w-full border-b border-amber-50 p-3 text-left transition-colors hover:bg-amber-50/80 ${
                        selectedThread?.id === thread.id
                          ? "bg-amber-50/80 border-l-2 border-l-amber-600"
                          : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-amber-900 truncate">
                              {thread.orderNumber}
                            </span>
                            {thread.unreadCount > 0 && (
                              <Badge className="bg-amber-700 text-white text-[10px] h-4 min-w-4 px-1">
                                {thread.unreadCount}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-amber-600 truncate mt-0.5">
                            {thread.user.name}
                          </p>
                          {thread.lastMessage && (
                            <p className="text-xs text-amber-400 truncate mt-1">
                              {thread.lastMessage.content}
                            </p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <Badge
                            variant="outline"
                            className={`${
                              statusColors[thread.status]
                            } text-[10px] px-1.5 py-0`}
                          >
                            {thread.status}
                          </Badge>
                          {thread.lastMessage && (
                            <p className="text-[10px] text-amber-400 mt-1">
                              {new Date(
                                thread.lastMessage.createdAt
                              ).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                              })}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Message Thread */}
            <div
              className={`${
                showSidebar ? "hidden md:flex" : "flex"
              } flex-1 flex-col`}
            >
              {!selectedThread ? (
                <div className="flex flex-1 flex-col items-center justify-center text-center p-6">
                  <MessageSquare className="size-12 text-amber-200 mb-3" />
                  <p className="text-sm font-medium text-amber-700">
                    Select a conversation
                  </p>
                  <p className="text-xs text-amber-500 mt-1">
                    Choose an order from the sidebar to view messages
                  </p>
                </div>
              ) : (
                <>
                  {/* Thread Header */}
                  <div className="border-b border-amber-100 bg-white p-3">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setShowSidebar(true)}
                        className="md:hidden size-8 text-amber-600"
                      >
                        <ArrowLeft className="size-4" />
                      </Button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-amber-900">
                            {selectedThread.orderNumber}
                          </span>
                          <Badge
                            variant="outline"
                            className={`${
                              statusColors[selectedThread.status]
                            } text-xs`}
                          >
                            {selectedThread.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-amber-500 mt-0.5">
                          <User className="size-3" />
                          <span>{selectedThread.user.name}</span>
                          <span>&bull;</span>
                          <span>{formatPrice(selectedThread.total)}</span>
                          <span>&bull;</span>
                          <span>
                            {selectedThread.items.length} item
                            {selectedThread.items.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-amber-50/20">
                    {loadingMessages ? (
                      <div className="flex h-full items-center justify-center">
                        <LoadingSpinner size="md" />
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="flex h-full flex-col items-center justify-center text-center">
                        <MessageSquare className="size-8 text-amber-200 mb-2" />
                        <p className="text-sm text-amber-500">
                          No messages yet. Start the conversation!
                        </p>
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isMe = msg.senderId === user?.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${
                              isMe ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                                isMe
                                  ? "bg-amber-700 text-white rounded-br-md"
                                  : "bg-white border border-amber-100 text-amber-800 rounded-bl-md"
                              }`}
                            >
                              {!isMe && (
                                <p
                                  className={`text-[11px] font-medium mb-0.5 ${
                                    isMe ? "text-amber-200" : "text-amber-500"
                                  }`}
                                >
                                  {msg.sender.name}
                                </p>
                              )}
                              <p className="text-sm leading-relaxed">
                                {msg.content}
                              </p>
                              <p
                                className={`text-[10px] mt-1 text-right ${
                                  isMe ? "text-amber-300" : "text-amber-400"
                                }`}
                              >
                                {new Date(msg.createdAt).toLocaleTimeString(
                                  "en-IN",
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }
                                )}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Send Message */}
                  <div className="border-t border-amber-100 bg-white p-3">
                    <div className="flex items-center gap-2">
                      <Input
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        placeholder="Type your message..."
                        className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        disabled={sending}
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={sending || !messageInput.trim()}
                        className="bg-amber-700 text-white hover:bg-amber-800 shrink-0"
                        size="icon"
                      >
                        {sending ? (
                          <LoadingSpinner size="sm" label="" />
                        ) : (
                          <Send className="size-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
