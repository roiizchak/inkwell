import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  LayoutGrid,
  ListChecks,
  Paperclip,
  Search,
  SlidersHorizontal,
  SquarePen,
} from "lucide-react";

import { AppFrame } from "@/components/marketing/app-frame";
import { Reveal } from "@/components/marketing/reveal";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

export const metadata: Metadata = {
  title: "Inkwell — Know where your content stands",
  description:
    "Inkwell gives your content orders one calm home. Place a request in two minutes, then watch every piece move from brief to delivered, without the email back-and-forth.",
  openGraph: {
    title: "Inkwell — Know where your content stands",
    description:
      "Place a content request in two minutes, then track every piece from brief to delivered. One calm dashboard for your content orders.",
    type: "website",
    siteName: "Inkwell",
  },
};

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const PRIMARY_CTA =
  `bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center justify-center gap-2 rounded-xl font-semibold shadow-sm transition-colors ${FOCUS_RING}`;

const WORKFLOW = [
  { label: "Brief", tone: "var(--status-draft)" },
  { label: "Submitted", tone: "var(--status-submitted)" },
  { label: "In progress", tone: "var(--status-progress)" },
  { label: "In review", tone: "var(--status-review)" },
  { label: "Delivered", tone: "var(--status-completed)" },
];

const FEATURES = [
  {
    title: "Every order, at a glance",
    body: "Open the dashboard and see exactly where things stand: what's in progress, what's in review, and what needs your attention next. No status meetings, no chasing.",
    points: [
      "Live counts for in-progress and completed work",
      "A focused list of what's due soonest",
      "Overdue work surfaced before it bites",
    ],
    image: "/marketing/marketing-dashboard.png",
    alt: "Inkwell dashboard showing order counts, recent orders, and a needs-attention panel",
    icon: LayoutGrid,
  },
  {
    title: "Request content in two minutes",
    body: "One short form captures everything a writer needs: type, length, tone, due date, and a brief. Sensible defaults mean you only fill in what matters, then send.",
    points: [
      "Pick a content type and target word count",
      "Set tone and priority, or keep the defaults",
      "Attach briefs and brand guides to any order",
    ],
    image: "/marketing/marketing-neworder.png",
    alt: "Inkwell new-order form with title, content type, brief, and an order options panel",
    icon: SquarePen,
  },
  {
    title: "Track brief to delivered",
    body: "Every request lives in one searchable list with a clear status on each row. Filter by what's active, find anything in seconds, and open an order for its full timeline.",
    points: [
      "Search and filter across all your orders",
      "Status, due date, and word count on every row",
      "A per-order timeline from draft to delivered",
    ],
    image: "/marketing/marketing-orders.png",
    alt: "Inkwell orders table listing content orders with status badges and due dates",
    icon: ListChecks,
  },
];

const EXTRAS = [
  {
    icon: Paperclip,
    title: "Attachments on every order",
    body: "Keep briefs, outlines, and brand guides attached to the work they belong to.",
  },
  {
    icon: SlidersHorizontal,
    title: "Defaults that fit you",
    body: "Set a house tone and notification preference once; new orders inherit them.",
  },
  {
    icon: Search,
    title: "Find anything fast",
    body: "Search by title and filter by status to pull up any piece in seconds.",
  },
  {
    icon: Clock,
    title: "Due dates you can trust",
    body: "Relative due dates and overdue flags keep deadlines honest at a glance.",
  },
];

const STEPS = [
  {
    title: "Create your account",
    body: "Sign up with an email and password. Your dashboard is ready immediately, no setup call.",
  },
  {
    title: "Place an order",
    body: "Tell us what you need in one short form. Add a brief and any reference files, then send.",
  },
  {
    title: "Track to delivered",
    body: "Watch each piece move through the pipeline and pick up the final draft when it's ready.",
  },
];

const PRICING = [
  {
    name: "Starter",
    price: "$290",
    cadence: "/mo",
    blurb: "For founders shipping content solo.",
    features: [
      "4 pieces per month",
      "Blog posts and emails",
      "48-hour first draft",
      "Email and dashboard updates",
    ],
    cta: "Get started",
    href: "/sign-up",
    featured: false,
  },
  {
    name: "Studio",
    price: "$690",
    cadence: "/mo",
    blurb: "For teams publishing every week.",
    features: [
      "12 pieces per month",
      "Every content type",
      "Priority queue",
      "A dedicated writer",
      "Revisions included",
    ],
    cta: "Start with Studio",
    href: "/sign-up",
    featured: true,
  },
  {
    name: "Agency",
    price: "Custom",
    cadence: "",
    blurb: "For multi-brand content at scale.",
    features: [
      "Unlimited pieces",
      "Multiple brands",
      "Dedicated team and SLA",
      "Shared Slack channel",
    ],
    cta: "Talk to us",
    href: "mailto:hello@inkwell.com",
    featured: false,
  },
];

const FAQS = [
  {
    q: "How fast will I get my first draft?",
    a: "Most orders return a first draft within 48 hours. Priority and Studio orders move to the front of the queue, and you can always set a specific due date when you place an order.",
  },
  {
    q: "Who actually writes the content?",
    a: "Vetted human writers who work in your tone and to your brief. On Studio and Agency plans you get a dedicated writer who learns your voice over time.",
  },
  {
    q: "Can I ask for revisions?",
    a: "Yes. Send an order back to review with notes and your writer revises it. Revisions are included on every paid plan.",
  },
  {
    q: "What types of content can I order?",
    a: "Blog posts, articles, emails, landing-page copy, and more. Pick a content type when you create the order, or choose Other and describe what you need in the brief.",
  },
  {
    q: "How do I keep track of everything?",
    a: "Every order lives in your Inkwell dashboard with a clear status, a due date, and a full timeline. Search, filter, and open any piece to see exactly where it stands.",
  },
];

export default function LandingPage() {
  return (
    <div className="bg-background min-h-screen">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px]"
            style={{
              background:
                "radial-gradient(60% 60% at 50% 0%, oklch(0.63 0.2 27 / 0.10), transparent 70%)",
            }}
          />
          <div className="mx-auto max-w-6xl px-5 pt-28 pb-16 text-center sm:px-8 sm:pt-32">
            <div className="ink-rise">
              <span className="bg-card text-muted-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium shadow-sm">
                <span className="bg-primary size-1.5 rounded-full" />
                Content ordering, minus the chaos
              </span>
            </div>
            <h1
              className="ink-rise font-heading mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl"
              style={{ animationDelay: "60ms", letterSpacing: "-0.03em" }}
            >
              Know where your content stands
            </h1>
            <p
              className="ink-rise text-muted-foreground mx-auto mt-5 max-w-xl text-base leading-relaxed text-pretty sm:text-lg"
              style={{ animationDelay: "120ms" }}
            >
              Inkwell gives your content orders one calm home. Place a request in
              two minutes, then watch every piece move from brief to delivered,
              without the email back-and-forth.
            </p>
            <div
              className="ink-rise mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
              style={{ animationDelay: "180ms" }}
            >
              <Link href="/sign-up" className={`${PRIMARY_CTA} h-12 px-6 text-base`}>
                Get started
                <ArrowRight className="size-4" />
              </Link>
              <a
                href="#how"
                className={`border-border bg-card hover:bg-muted inline-flex h-12 items-center justify-center rounded-xl border px-6 text-base font-medium transition-colors ${FOCUS_RING}`}
              >
                See how it works
              </a>
            </div>
            <p
              className="ink-rise text-muted-foreground mt-4 text-xs"
              style={{ animationDelay: "220ms" }}
            >
              No credit card to start. Your first order takes two minutes.
            </p>
          </div>

          <div className="mx-auto max-w-6xl px-5 pb-8 sm:px-8">
            <div
              className="ink-rise relative"
              style={{ animationDelay: "260ms" }}
            >
              <AppFrame
                src="/marketing/marketing-dashboard.png"
                alt="Inkwell dashboard showing order counts, recent orders, and a needs-attention panel"
                width={1440}
                height={772}
                priority
                sizes="(min-width: 1152px) 1088px, 92vw"
              />
            </div>
          </div>
        </section>

        {/* Trust / workflow band */}
        <section className="border-y bg-card/40">
          <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
            <p className="text-muted-foreground text-center text-sm">
              Every order moves through the same clear pipeline.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-3">
              {WORKFLOW.map((step, i) => (
                <div key={step.label} className="flex items-center gap-2">
                  <span
                    className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium"
                    style={{
                      backgroundColor: `color-mix(in oklch, ${step.tone} 14%, transparent)`,
                      color: `color-mix(in oklch, ${step.tone} 72%, var(--foreground))`,
                    }}
                  >
                    <span
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: step.tone }}
                    />
                    {step.label}
                  </span>
                  {i < WORKFLOW.length - 1 ? (
                    <ArrowRight className="text-muted-foreground/50 size-4" />
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              A calmer way to run your content
            </h2>
            <p className="text-muted-foreground mt-4 text-base leading-relaxed">
              Three things you do constantly, made fast and obvious. The rest of
              the noise, gone.
            </p>
          </Reveal>

          <div className="mt-16 space-y-20 lg:space-y-28">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              const flip = i % 2 === 1;
              return (
                <Reveal
                  key={f.title}
                  className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
                >
                  <div className={flip ? "lg:order-2" : undefined}>
                    <span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-xl">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="font-heading mt-5 text-2xl font-semibold tracking-tight">
                      {f.title}
                    </h3>
                    <p className="text-muted-foreground mt-3 text-base leading-relaxed">
                      {f.body}
                    </p>
                    <ul className="mt-6 space-y-3">
                      {f.points.map((p) => (
                        <li key={p} className="flex items-start gap-3">
                          <span className="bg-positive/15 text-positive mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                            <Check className="size-3" />
                          </span>
                          <span className="text-sm leading-relaxed">{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={flip ? "lg:order-1" : undefined}>
                    <AppFrame
                      src={f.image}
                      alt={f.alt}
                      width={1440}
                      height={772}
                      sizes="(min-width: 1024px) 540px, 92vw"
                    />
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* Secondary features */}
          <Reveal className="mt-24 grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {EXTRAS.map((x) => {
              const Icon = x.icon;
              return (
                <div key={x.title} className="bg-card p-6">
                  <Icon className="text-primary size-5" />
                  <h3 className="mt-4 text-sm font-semibold">{x.title}</h3>
                  <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
                    {x.body}
                  </p>
                </div>
              );
            })}
          </Reveal>
        </section>

        {/* How it works */}
        <section id="how" className="border-t bg-card/40">
          <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <h2 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                From sign-up to delivered in three steps
              </h2>
              <p className="text-muted-foreground mt-4 text-base leading-relaxed">
                No onboarding maze. You can place your first order the minute you
                sign in.
              </p>
            </Reveal>

            <ol className="mt-14 grid gap-8 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <Reveal as="li" key={step.title} delay={i * 80}>
                  <div className="bg-primary/10 text-primary font-heading flex size-10 items-center justify-center rounded-xl text-base font-semibold">
                    {i + 1}
                  </div>
                  <h3 className="font-heading mt-5 text-lg font-semibold">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                    {step.body}
                  </p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Plans that scale with your output
            </h2>
            <p className="text-muted-foreground mt-4 text-base leading-relaxed">
              Pick a monthly volume, change it whenever your needs do. Every plan
              includes the full dashboard.
            </p>
          </Reveal>

          <div className="mt-14 grid items-start gap-6 lg:grid-cols-3">
            {PRICING.map((tier) => (
              <Reveal
                key={tier.name}
                className={
                  tier.featured
                    ? "border-primary/40 bg-card relative rounded-2xl border-2 p-7 shadow-lg"
                    : "bg-card relative rounded-2xl border p-7 shadow-sm"
                }
              >
                {tier.featured ? (
                  <span className="bg-primary text-primary-foreground absolute -top-3 left-7 rounded-full px-3 py-1 text-xs font-semibold shadow-sm">
                    Most popular
                  </span>
                ) : null}
                <h3 className="font-heading text-lg font-semibold">
                  {tier.name}
                </h3>
                <p className="text-muted-foreground mt-1 text-sm">
                  {tier.blurb}
                </p>
                <p className="mt-5 flex items-baseline gap-1">
                  <span className="font-heading text-4xl font-bold tracking-tight">
                    {tier.price}
                  </span>
                  {tier.cadence ? (
                    <span className="text-muted-foreground text-sm">
                      {tier.cadence}
                    </span>
                  ) : null}
                </p>
                <Link
                  href={tier.href}
                  className={
                    tier.featured
                      ? `${PRIMARY_CTA} mt-6 h-11 w-full px-4 text-sm`
                      : `border-border bg-background hover:bg-muted mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl border px-4 text-sm font-semibold transition-colors ${FOCUS_RING}`
                  }
                >
                  {tier.cta}
                </Link>
                <ul className="mt-6 space-y-3 border-t pt-6">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-3">
                      <span className="bg-positive/15 text-positive mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                        <Check className="size-3" />
                      </span>
                      <span className="text-sm leading-relaxed">{feat}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t bg-card/40">
          <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
            <Reveal className="text-center">
              <h2 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                Questions, answered
              </h2>
            </Reveal>
            <Reveal className="mt-12 divide-y rounded-2xl border bg-card">
              {FAQS.map((item) => (
                <details key={item.q} className="group px-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-base font-medium [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span className="text-muted-foreground transition-transform duration-200 group-open:rotate-45">
                      <PlusGlyph />
                    </span>
                  </summary>
                  <p className="text-muted-foreground pb-5 text-sm leading-relaxed">
                    {item.a}
                  </p>
                </details>
              ))}
            </Reveal>
          </div>
        </section>

        {/* CTA band */}
        <section className="bg-sidebar text-white">
          <div className="mx-auto max-w-6xl px-5 py-20 text-center sm:px-8">
            <Reveal>
              <h2 className="font-heading mx-auto max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                Put your content on autopilot
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-white/70">
                Create an account, place your first order, and see where your
                content stands, all before your coffee gets cold.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/sign-up"
                  className={`${PRIMARY_CTA} h-12 px-6 text-base`}
                >
                  Get started
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/login"
                  className="focus-visible:ring-offset-sidebar inline-flex h-12 items-center justify-center rounded-xl border border-white/20 px-6 text-base font-medium text-white transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  Log in
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function PlusGlyph() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className="block"
    >
      <path
        d="M8 3v10M3 8h10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
