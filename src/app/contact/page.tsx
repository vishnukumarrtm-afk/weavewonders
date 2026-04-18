"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  Facebook,
  Instagram,
  Twitter,
  MessageCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/* ------------------------------------------------------------------ */
/*  Animation                                                          */
/* ------------------------------------------------------------------ */
const fadeIn = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.subject || !form.message) {
      toast.error("Please fill in all fields.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Message sent! We'll get back to you soon.");
        setForm({ name: "", email: "", subject: "", message: "" });
      } else {
        toast.error(json.error || "Something went wrong.");
      }
    } catch {
      toast.error("Failed to send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-amber-50/30">
      <Header />

      {/* Hero */}
      <section className="bg-linear-to-br from-amber-800 to-orange-800 px-4 py-16 text-center sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Get in Touch
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-amber-200/90">
            Have a question, want to partner with us, or need support?
            We&apos;d love to hear from you.
          </p>
        </motion.div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
          {/* ===== CONTACT FORM ===== */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.5 }}
            className="lg:col-span-3"
          >
            <div className="rounded-2xl border border-amber-100 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="mb-1 text-xl font-bold text-amber-950">
                Send Us a Message
              </h2>
              <p className="mb-6 text-sm text-amber-600">
                Fill in the form below and we&apos;ll respond within 24 hours.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="name" className="text-amber-800">
                      Full Name
                    </Label>
                    <Input
                      id="name"
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      className="border-amber-200 focus-visible:border-amber-400 focus-visible:ring-amber-200/50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-amber-800">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      className="border-amber-200 focus-visible:border-amber-400 focus-visible:ring-amber-200/50"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="subject" className="text-amber-800">
                    Subject
                  </Label>
                  <Input
                    id="subject"
                    placeholder="How can we help?"
                    value={form.subject}
                    onChange={(e) => update("subject", e.target.value)}
                    className="border-amber-200 focus-visible:border-amber-400 focus-visible:ring-amber-200/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="message" className="text-amber-800">
                    Message
                  </Label>
                  <Textarea
                    id="message"
                    placeholder="Tell us more…"
                    rows={6}
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    className="border-amber-200 focus-visible:border-amber-400 focus-visible:ring-amber-200/50"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="h-11 w-full bg-amber-700 text-white hover:bg-amber-800 sm:w-auto sm:px-10"
                >
                  <Send className="mr-2 size-4" />
                  {submitting ? "Sending…" : "Send Message"}
                </Button>
              </form>
            </div>
          </motion.div>

          {/* ===== CONTACT INFO SIDEBAR ===== */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.5, delay: 0.15 }}
            className="space-y-6 lg:col-span-2"
          >
            {/* Info cards */}
            <div className="space-y-4">
              {[
                {
                  icon: MapPin,
                  title: "Visit Us",
                  lines: [
                    "No. 158, Weaver Street",
                    "Madurai, Tamil Nadu",
                  ],
                },
                {
                  icon: Phone,
                  title: "Call Us",
                  lines: ["+91 9965131032", "+91 90478 32687"],
                },
                {
                  icon: Mail,
                  title: "Email Us",
                  lines: [
                    "info@weavewonders.com",
                    "support@weavewonders.com",
                  ],
                },
                {
                  icon: Clock,
                  title: "Business Hours",
                  lines: [
                    "Monday – Saturday: 9 AM – 7 PM",
                    "Sunday: 10 AM – 4 PM",
                  ],
                },
              ].map((block) => (
                <div
                  key={block.title}
                  className="flex gap-4 rounded-xl border border-amber-100 bg-white p-5"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-100">
                    <block.icon className="size-5 text-amber-700" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-amber-950">
                      {block.title}
                    </h3>
                    {block.lines.map((line, i) => (
                      <p key={i} className="mt-0.5 text-sm text-amber-600">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Social links */}
            <div className="rounded-xl border border-amber-100 bg-white p-5">
              <h3 className="mb-3 font-semibold text-amber-950">Follow Us</h3>
              <div className="flex gap-3">
                {[
                  {
                    icon: Facebook,
                    href: "https://facebook.com",
                    label: "Facebook",
                    color: "hover:bg-blue-50 hover:text-blue-600",
                  },
                  {
                    icon: Instagram,
                    href: "https://instagram.com",
                    label: "Instagram",
                    color: "hover:bg-pink-50 hover:text-pink-600",
                  },
                  {
                    icon: Twitter,
                    href: "https://twitter.com",
                    label: "Twitter",
                    color: "hover:bg-sky-50 hover:text-sky-600",
                  },
                  {
                    icon: MessageCircle,
                    href: "https://wa.me/919965131032",
                    label: "WhatsApp",
                    color: "hover:bg-green-50 hover:text-green-600",
                  },
                ].map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className={`flex size-10 items-center justify-center rounded-lg border border-amber-100 text-amber-600 transition-colors ${social.color}`}
                  >
                    <social.icon className="size-5" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* ===== MAP PLACEHOLDER ===== */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mt-12"
        >
          <h2 className="mb-4 text-xl font-bold text-amber-950">Find Us</h2>
          <div className="overflow-hidden rounded-2xl border border-amber-100 shadow-sm">
            <iframe
              title="WeaveWonders Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125472.55009557101!2d76.17304565!3d10.5276416!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba7ee15a4263f35%3A0x1f98e1e8e1f0f00d!2sThrissur%2C%20Kerala!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
              width="100%"
              height="350"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full"
            />
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
