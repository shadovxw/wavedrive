import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Gamepad2, Code2, Package, Camera, Hand, Car } from "lucide-react";
import Footer from "../footer/Footer";

const features = [
  {
    n: "01",
    icon: Gamepad2,
    title: "Live Console",
    text: "Drive the car in real time with hand gestures, watching both camera feeds.",
    to: "/console",
    cta: "Launch console",
  },
  {
    n: "02",
    icon: Code2,
    title: "Codebase",
    text: "Edit the gesture logic and reach the Pi's terminal straight from the browser.",
    to: "/codebase",
    cta: "Open editor",
  },
  {
    n: "03",
    icon: Package,
    title: "Hardware Kit",
    text: "Chassis, camera, motor driver and Pi, everything you need to build your own.",
    to: "/kit",
    cta: "See kits",
  },
];

const steps = [
  { icon: Camera, title: "Capture", text: "Your webcam streams frames to the server." },
  { icon: Hand, title: "Recognise", text: "A hand-tracking model reads the gesture." },
  { icon: Car, title: "Drive", text: "The command reaches the car on the Pi." },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
});

function LandingComponent() {
  return (
    <main className="relative min-h-screen overflow-x-hidden">
      {/* Hero */}
      <section className="relative pt-40 pb-24 px-5">
        <div className="relative mx-auto max-w-6xl">
          <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1 font-mono text-xs text-muted">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            v2.0 · gesture drive
          </motion.div>

          <motion.h1 {...fadeUp(0.05)} className="mt-6 max-w-3xl text-[clamp(2.75rem,7vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-fg">
            Drive with a <span className="text-accent">wave</span>.
          </motion.h1>

          <motion.p {...fadeUp(0.1)} className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Wave Drive turns hand gestures from your webcam into steering commands for a Raspberry Pi car. No controller, no app, just your hand.
          </motion.p>

          <motion.div {...fadeUp(0.15)} className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              to="/console"
              className="group inline-flex h-11 items-center gap-2 rounded-[var(--radius-ui)] bg-invert px-5 text-sm font-medium text-on-invert transition-opacity hover:opacity-90"
            >
              Launch console
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/kit"
              className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-ui)] border border-line px-5 text-sm text-fg transition-colors hover:border-line-strong hover:bg-raised"
            >
              Get the kit
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="px-5 pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid overflow-hidden rounded-[var(--radius-ui)] border border-line md:grid-cols-3">
            {features.map(({ n, icon: Icon, title, text, to, cta }, i) => (
              <motion.div
                key={n}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className={`border-line ${i > 0 ? "border-t md:border-t-0 md:border-l" : ""}`}
              >
                <Link to={to} className="group flex h-full flex-col bg-surface p-8 transition-colors hover:bg-raised">
                  <div className="flex items-center justify-between">
                    <Icon size={20} strokeWidth={1.5} className="text-fg" />
                    <span className="font-mono text-xs text-subtle">{n}</span>
                  </div>
                  <h3 className="mt-12 text-lg font-medium tracking-tight text-fg">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
                  <span className="mt-8 inline-flex items-center gap-1 text-sm text-muted transition-colors group-hover:text-accent">
                    {cta}
                    <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-line px-5 py-24">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-widest text-subtle">How it works</p>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-fg">From your hand to the wheels in three hops.</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-ui)] border border-line bg-surface">
                    <Icon size={17} strokeWidth={1.5} className="text-fg" />
                  </span>
                  {i < steps.length - 1 && <span className="hidden h-px flex-1 bg-line md:block" aria-hidden />}
                </div>
                <h3 className="mt-5 font-medium text-fg">
                  <span className="mr-2 font-mono text-xs text-subtle">{String(i + 1).padStart(2, "0")}</span>
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Footer />
    </main>
  );
}

export default LandingComponent;
