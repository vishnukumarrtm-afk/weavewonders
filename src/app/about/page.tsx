"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Heart,
  Globe,
  Users,
  ShieldCheck,
  Sparkles,
  Truck,
  Search,
  CheckCircle,
  Award,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";

/* ------------------------------------------------------------------ */
/*  Animation helpers                                                  */
/* ------------------------------------------------------------------ */
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

/* ------------------------------------------------------------------ */
/*  Content data                                                       */
/* ------------------------------------------------------------------ */
const stats = [
  { value: "2,500+", label: "Weavers Empowered" },
  { value: "50,000+", label: "Products Listed" },
  { value: "1,00,000+", label: "Happy Customers" },
  { value: "15+", label: "States Covered" },
];

const processSteps = [
  {
    icon: Search,
    title: "Sourcing",
    desc: "We identify and partner with talented handloom weavers across India, ensuring authentic craftsmanship.",
  },
  {
    icon: Sparkles,
    title: "Crafting",
    desc: "Artisans create each piece on traditional looms using time-honoured techniques passed through generations.",
  },
  {
    icon: CheckCircle,
    title: "Quality Check",
    desc: "Rigorous inspection ensures every textile meets our standards for weave quality, colour fastness, and finish.",
  },
  {
    icon: Truck,
    title: "Delivery",
    desc: "Carefully packaged and shipped to your doorstep with tracking, ensuring your handloom arrives in perfect condition.",
  },
];

const values = [
  {
    icon: Heart,
    title: "Passion for Heritage",
    desc: "We are driven by a deep love for India's weaving traditions and the stories woven into every thread.",
  },
  {
    icon: Users,
    title: "Community First",
    desc: "Weavers are our partners, not suppliers. We ensure fair wages, training, and sustainable livelihoods.",
  },
  {
    icon: Globe,
    title: "Global Reach",
    desc: "Bringing India's handloom excellence to a worldwide audience while preserving local identity and skills.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Transparency",
    desc: "Open pricing, verified artisans, and GI-tagged products — so you always know what you're getting.",
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-amber-50/30">
      <Header />

      {/* ===== HERO SECTION ===== */}
      <section className="relative overflow-hidden bg-linear-to-br from-amber-900 via-amber-800 to-orange-900">
        <div className="pointer-events-none absolute inset-0 opacity-10">
          <div className="absolute -left-32 -top-32 size-96 rounded-full bg-orange-400/40 blur-3xl" />
          <div className="absolute -bottom-32 -right-32 size-96 rounded-full bg-amber-300/40 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:py-28">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/20 px-3 py-1 text-sm font-medium text-orange-200 backdrop-blur-sm">
              <Sparkles className="size-3.5" />
              Our Story
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Weaving Stories,{" "}
              <span className="text-orange-300">Bridging Worlds</span>
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-amber-200/90">
              WeaveWonders was born from a simple belief: that the magic
              of India&apos;s handloom heritage deserves to reach every corner of the
              world — while uplifting the artisans who keep it alive.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ===== MISSION & VISION ===== */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid grid-cols-1 gap-8 md:grid-cols-2"
          >
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-amber-100 bg-linear-to-br from-amber-50 to-orange-50 p-8 sm:p-10"
            >
              <h2 className="text-2xl font-bold text-amber-950">Our Mission</h2>
              <p className="mt-4 leading-relaxed text-amber-700">
                To create a fair, transparent marketplace that empowers handloom
                weavers by connecting them directly with conscious consumers.
                We strive to eliminate middlemen, ensure artisans receive fair
                compensation, and make authentic handloom accessible to all.
              </p>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-amber-100 bg-linear-to-br from-orange-50 to-amber-50 p-8 sm:p-10"
            >
              <h2 className="text-2xl font-bold text-amber-950">Our Vision</h2>
              <p className="mt-4 leading-relaxed text-amber-700">
                A world where every handloom weaver thrives, where traditional
                crafts are celebrated and sustained, and where each piece of
                fabric tells an authentic story of culture, skill, and human
                connection that transcends borders.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ===== EMPOWERING WEAVERS — STATS ===== */}
      <section className="bg-linear-to-r from-amber-800 via-orange-700 to-amber-800 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Empowering Weavers Across India
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-amber-200/90">
              Our growing community of artisans and customers is reviving
              India&apos;s handloom heritage — one weave at a time.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4"
          >
            {stats.map((stat) => (
              <motion.div
                key={stat.label}
                variants={fadeInUp}
                transition={{ duration: 0.5 }}
                className="rounded-xl bg-white/10 p-6 backdrop-blur-sm"
              >
                <p className="text-3xl font-bold text-white sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm text-amber-200">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== OUR PROCESS ===== */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-amber-950 sm:text-4xl">
              Our Process
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-amber-700">
              From the weaver&apos;s loom to your doorstep — every step rooted in
              care and authenticity.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="relative mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {/* connecting line (desktop) */}
            <div className="pointer-events-none absolute left-0 right-0 top-12 hidden h-0.5 bg-linear-to-r from-transparent via-amber-300 to-transparent lg:block" />

            {processSteps.map((step, idx) => (
              <motion.div
                key={step.title}
                variants={fadeInUp}
                transition={{ duration: 0.5 }}
                className="relative flex flex-col items-center text-center"
              >
                <div className="relative z-10 flex size-16 items-center justify-center rounded-full bg-linear-to-br from-orange-500 to-amber-600 text-white shadow-lg">
                  <step.icon className="size-7" />
                </div>
                <span className="mt-2 text-xs font-semibold text-amber-500">
                  Step {idx + 1}
                </span>
                <h3 className="mt-2 text-lg font-semibold text-amber-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-amber-700">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== VALUES ===== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:py-20">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="text-3xl font-bold text-amber-950 sm:text-4xl">
            What We Stand For
          </h2>
          <p className="mt-2 text-amber-700">
            The principles that guide everything we do
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {values.map((val) => (
            <motion.div
              key={val.title}
              variants={fadeInUp}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center rounded-2xl border border-amber-100 bg-white p-8 text-center shadow-sm transition-shadow hover:shadow-lg"
            >
              <div className="flex size-14 items-center justify-center rounded-full bg-linear-to-br from-orange-500 to-amber-600 text-white shadow-md">
                <val.icon className="size-6" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-amber-950">
                {val.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-amber-700">
                {val.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ===== CTA ===== */}
      <motion.section
        variants={fadeInUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6 }}
        className="bg-linear-to-br from-amber-900 via-amber-800 to-orange-900"
      >
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 py-16 text-center sm:py-20">
          <Award className="size-12 text-orange-300" />
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Experience the Handloom Difference
          </h2>
          <p className="max-w-xl text-lg text-amber-200/90">
            Every purchase supports a weaver&apos;s livelihood and keeps a
            centuries-old tradition alive. Start exploring today.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              asChild
              size="lg"
              className="h-12 bg-orange-500 px-8 text-base font-semibold text-white shadow-lg shadow-orange-600/30 hover:bg-orange-600"
            >
              <Link href="/products">
                Shop Collection
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-white/30 bg-transparent px-8 text-base font-semibold text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/contact">Become a Seller</Link>
            </Button>
          </div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
