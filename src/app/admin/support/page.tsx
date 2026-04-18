"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  HelpCircle,
  Search,
  MessageSquare,
  Send,
  CheckCircle,
  Clock,
  XCircle,
  ChevronDown,
  ChevronUp,
  User,

} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getInitials } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  reply: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
  };
}

const ticketStatusColors: Record<string, string> = {
  OPEN: "bg-yellow-100 text-yellow-800 border-yellow-200",
  IN_PROGRESS: "bg-blue-100 text-blue-800 border-blue-200",
  CLOSED: "bg-gray-100 text-gray-800 border-gray-200",
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminSupportPage() {
  useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("OPEN");
  const [expandedTicket, setExpandedTicket] = useState<string | null>(null);
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>(
    {}
  );

  const fetchTickets = useCallback(async () => {
    try {
      const res = await fetch("/api/support");
      if (res.ok) {
        const data = await res.json();
        setTickets(data.tickets || data);
      }
    } catch (error) {
      console.error("Failed to fetch tickets:", error);
      toast.error("Failed to load support tickets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleReply = async (ticket: SupportTicket) => {
    const reply = replyTexts[ticket.id]?.trim();
    if (!reply) {
      toast.error("Please enter a reply");
      return;
    }

    setActionLoading((prev) => ({ ...prev, [ticket.id]: true }));
    try {
      const res = await fetch("/api/support", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: ticket.id,
          reply,
          status: "IN_PROGRESS",
        }),
      });
      if (res.ok) {
        toast.success("Reply sent successfully");
        setReplyTexts((prev) => ({ ...prev, [ticket.id]: "" }));
        fetchTickets();
      } else {
        toast.error("Failed to send reply");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading((prev) => ({ ...prev, [ticket.id]: false }));
    }
  };

  const handleCloseTicket = async (ticket: SupportTicket) => {
    setActionLoading((prev) => ({ ...prev, [ticket.id]: true }));
    try {
      const res = await fetch("/api/support", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: ticket.id,
          status: "CLOSED",
        }),
      });
      if (res.ok) {
        toast.success("Ticket closed successfully");
        fetchTickets();
      } else {
        toast.error("Failed to close ticket");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading((prev) => ({ ...prev, [ticket.id]: false }));
    }
  };

  const handleReopenTicket = async (ticket: SupportTicket) => {
    setActionLoading((prev) => ({ ...prev, [ticket.id]: true }));
    try {
      const res = await fetch("/api/support", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: ticket.id,
          status: "OPEN",
        }),
      });
      if (res.ok) {
        toast.success("Ticket reopened");
        fetchTickets();
      } else {
        toast.error("Failed to reopen ticket");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading((prev) => ({ ...prev, [ticket.id]: false }));
    }
  };

  const toggleExpand = (ticketId: string) => {
    setExpandedTicket(expandedTicket === ticketId ? null : ticketId);
  };

  const filteredTickets = tickets.filter((t) => {
    const matchSearch =
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchTab = t.status === activeTab;
    return matchSearch && matchTab;
  });

  const openCount = tickets.filter((t) => t.status === "OPEN").length;
  const inProgressCount = tickets.filter(
    (t) => t.status === "IN_PROGRESS"
  ).length;
  const closedCount = tickets.filter((t) => t.status === "CLOSED").length;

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
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">Support Center</h1>
          <p className="text-amber-600">
            Manage customer support tickets
          </p>
        </div>
        <div className="flex items-center gap-2">
          {openCount > 0 && (
            <Badge variant="outline" className="border-yellow-200 text-yellow-700">
              <Clock className="size-3 mr-1" />
              {openCount} open
            </Badge>
          )}
          <Badge variant="outline" className="border-amber-200 text-amber-700">
            {tickets.length} total
          </Badge>
        </div>
      </motion.div>

      {/* Search */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
              <Input
                placeholder="Search by subject, user name, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-amber-100/50 border border-amber-200">
            <TabsTrigger
              value="OPEN"
              className="data-[state=active]:bg-white data-[state=active]:text-amber-900 gap-2"
            >
              <Clock className="size-4" />
              Open
              {openCount > 0 && (
                <Badge className="bg-yellow-500 text-white text-xs h-5 px-1.5 ml-1">
                  {openCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="IN_PROGRESS"
              className="data-[state=active]:bg-white data-[state=active]:text-amber-900 gap-2"
            >
              <MessageSquare className="size-4" />
              In Progress
              {inProgressCount > 0 && (
                <Badge className="bg-blue-500 text-white text-xs h-5 px-1.5 ml-1">
                  {inProgressCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="CLOSED"
              className="data-[state=active]:bg-white data-[state=active]:text-amber-900 gap-2"
            >
              <CheckCircle className="size-4" />
              Closed
              {closedCount > 0 && (
                <Badge className="bg-gray-500 text-white text-xs h-5 px-1.5 ml-1">
                  {closedCount}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {["OPEN", "IN_PROGRESS", "CLOSED"].map((status) => (
            <TabsContent key={status} value={status} className="mt-6">
              {filteredTickets.length === 0 ? (
                <EmptyState
                  icon={HelpCircle}
                  title={`No ${
                    status === "OPEN"
                      ? "Open"
                      : status === "IN_PROGRESS"
                      ? "In Progress"
                      : "Closed"
                  } Tickets`}
                  description={
                    searchQuery
                      ? "No tickets match your search."
                      : `No ${status.toLowerCase().replace("_", " ")} tickets.`
                  }
                />
              ) : (
                <div className="space-y-3">
                  {filteredTickets.map((ticket) => {
                    const isExpanded = expandedTicket === ticket.id;
                    const isTicketLoading = actionLoading[ticket.id];

                    return (
                      <Card
                        key={ticket.id}
                        className="border-amber-100 shadow-sm overflow-hidden"
                      >
                        {/* Ticket Header - Always visible */}
                        <button
                          onClick={() => toggleExpand(ticket.id)}
                          className="w-full p-4 flex items-center justify-between hover:bg-amber-50/50 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <Avatar className="size-9 shrink-0">
                              <AvatarFallback className="bg-amber-100 text-amber-800 text-xs font-medium">
                                {getInitials(ticket.user.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium text-amber-900 text-sm truncate">
                                  {ticket.subject}
                                </h4>
                                <Badge
                                  variant="outline"
                                  className={
                                    ticketStatusColors[ticket.status] ||
                                    "bg-gray-100 text-gray-800"
                                  }
                                >
                                  {ticket.status.replace("_", " ")}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-3 mt-0.5">
                                <span className="text-xs text-amber-600">
                                  {ticket.user.name}
                                </span>
                                <span className="text-xs text-amber-400">
                                  {ticket.user.email}
                                </span>
                                <span className="text-xs text-amber-400">
                                  {new Date(
                                    ticket.createdAt
                                  ).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              </div>
                            </div>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="size-4 text-amber-500 shrink-0" />
                          ) : (
                            <ChevronDown className="size-4 text-amber-500 shrink-0" />
                          )}
                        </button>

                        {/* Expanded Content */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <Separator className="bg-amber-100" />
                              <div className="p-4 space-y-4">
                                {/* User Message */}
                                <div>
                                  <div className="flex items-center gap-2 mb-2">
                                    <User className="size-4 text-amber-500" />
                                    <span className="text-sm font-medium text-amber-800">
                                      {ticket.user.name}
                                    </span>
                                    <span className="text-xs text-amber-400">
                                      {new Date(
                                        ticket.createdAt
                                      ).toLocaleString("en-IN", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </span>
                                  </div>
                                  <div className="rounded-lg bg-amber-50 border border-amber-100 p-3 text-sm text-amber-800 whitespace-pre-wrap">
                                    {ticket.message}
                                  </div>
                                </div>

                                {/* Admin Reply (if exists) */}
                                {ticket.reply && (
                                  <div>
                                    <div className="flex items-center gap-2 mb-2">
                                      <MessageSquare className="size-4 text-blue-500" />
                                      <span className="text-sm font-medium text-blue-800">
                                        Admin Reply
                                      </span>
                                      <span className="text-xs text-amber-400">
                                        {new Date(
                                          ticket.updatedAt
                                        ).toLocaleString("en-IN", {
                                          day: "numeric",
                                          month: "short",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}
                                      </span>
                                    </div>
                                    <div className="rounded-lg bg-blue-50 border border-blue-100 p-3 text-sm text-blue-800 whitespace-pre-wrap">
                                      {ticket.reply}
                                    </div>
                                  </div>
                                )}

                                {/* Reply Input */}
                                {ticket.status !== "CLOSED" && (
                                  <div className="space-y-2">
                                    <Textarea
                                      placeholder="Type your reply..."
                                      value={replyTexts[ticket.id] || ""}
                                      onChange={(e) =>
                                        setReplyTexts((prev) => ({
                                          ...prev,
                                          [ticket.id]: e.target.value,
                                        }))
                                      }
                                      className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                                      rows={3}
                                    />
                                    <div className="flex items-center gap-2">
                                      <Button
                                        size="sm"
                                        className="bg-amber-700 hover:bg-amber-800 text-white"
                                        onClick={() => handleReply(ticket)}
                                        disabled={
                                          isTicketLoading ||
                                          !replyTexts[ticket.id]?.trim()
                                        }
                                      >
                                        {isTicketLoading ? (
                                          "Sending..."
                                        ) : (
                                          <>
                                            <Send className="size-4 mr-1" />
                                            Send Reply
                                          </>
                                        )}
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="border-gray-200 text-gray-700 hover:bg-gray-50"
                                        onClick={() =>
                                          handleCloseTicket(ticket)
                                        }
                                        disabled={isTicketLoading}
                                      >
                                        <XCircle className="size-4 mr-1" />
                                        Close Ticket
                                      </Button>
                                    </div>
                                  </div>
                                )}

                                {/* Reopen Button for Closed Tickets */}
                                {ticket.status === "CLOSED" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-amber-200 text-amber-700 hover:bg-amber-50"
                                    onClick={() => handleReopenTicket(ticket)}
                                    disabled={isTicketLoading}
                                  >
                                    <Clock className="size-4 mr-1" />
                                    Reopen Ticket
                                  </Button>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </motion.div>
    </motion.div>
  );
}
