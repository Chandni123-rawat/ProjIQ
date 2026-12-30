import { useState } from 'react'
import { Link } from 'react-router-dom'
import heroGalaxy from '../assets/hero-galaxy.jpg'
import FadeContent from '../components/reactbits/FadeContent'
import { QUESTION_CATEGORIES } from '../data/mockData'

const HERO_STARS = [
  { top: '6%', left: '5%', size: 'h-1 w-1', delay: '0s' },
  { top: '12%', left: '13%', size: 'h-1.5 w-1.5', delay: '1.1s' },
  { top: '8%', left: '24%', size: 'h-1 w-1', delay: '2.1s' },
  { top: '16%', left: '34%', size: 'h-1 w-1', delay: '0.6s' },
  { top: '9%', left: '46%', size: 'h-1 w-1', delay: '1.7s' },
  { top: '11%', left: '64%', size: 'h-1.5 w-1.5', delay: '0.8s' },
  { top: '17%', left: '74%', size: 'h-1 w-1', delay: '2.4s' },
  { top: '8%', left: '84%', size: 'h-1.5 w-1.5', delay: '0.3s' },
  { top: '14%', left: '93%', size: 'h-1 w-1', delay: '1.5s' },
  { top: '28%', left: '8%', size: 'h-1 w-1', delay: '1.9s' },
  { top: '34%', left: '19%', size: 'h-1.5 w-1.5', delay: '0.4s' },
  { top: '30%', left: '82%', size: 'h-1 w-1', delay: '1.2s' },
  { top: '38%', left: '91%', size: 'h-1.5 w-1.5', delay: '2.5s' },
  { top: '48%', left: '6%', size: 'h-1 w-1', delay: '0.9s' },
  { top: '52%', left: '94%', size: 'h-1 w-1', delay: '1.6s' },
  { top: '62%', left: '15%', size: 'h-1 w-1', delay: '2.2s' },
  { top: '66%', left: '85%', size: 'h-1 w-1', delay: '0.5s' },
  { top: '76%', left: '26%', size: 'h-1.5 w-1.5', delay: '1.3s' },
  { top: '80%', left: '74%', size: 'h-1 w-1', delay: '0.2s' },
  { top: '88%', left: '48%', size: 'h-1 w-1', delay: '2.0s' },
]

const HERO_SPARKLES = [
  { top: '13%', left: '11%', size: 'h-4 w-4', color: 'text-indigo-200', delay: '0.2s' },
  { top: '26%', left: '7%', size: 'h-3 w-3', color: 'text-amber-100', delay: '1.4s' },
  { top: '19%', left: '22%', size: 'h-2.5 w-2.5', color: 'text-white', delay: '0.8s' },
  { top: '11%', left: '86%', size: 'h-4 w-4', color: 'text-cyan-200', delay: '0.5s' },
  { top: '27%', left: '90%', size: 'h-3 w-3', color: 'text-violet-200', delay: '1.9s' },
  { top: '17%', left: '76%', size: 'h-2.5 w-2.5', color: 'text-amber-100', delay: '1.1s' },
  { top: '48%', left: '93%', size: 'h-3 w-3', color: 'text-indigo-200', delay: '2.3s' },
  { top: '54%', left: '8%', size: 'h-2.5 w-2.5', color: 'text-cyan-100', delay: '0.6s' },
]

function Sparkle({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4L12 1z" />
    </svg>
  )
}

const ARCH_BADGES = [
  {
    label: 'Py',
    color: 'text-sky-300',
    bg: 'bg-sky-500/15',
    pos: 'left-[2%] top-[56%] sm:left-[12%] sm:top-[50%]',
    rot: '-6deg',
    anim: 'animate-float-a',
    delay: '0s',
  },
  {
    label: 'TS',
    color: 'text-indigo-300',
    bg: 'bg-indigo-500/20',
    pos: 'left-[18%] top-[18%] sm:left-[26%] sm:top-[16%]',
    rot: '-3deg',
    anim: 'animate-float-b',
    delay: '0.4s',
  },
  {
    label: '⚛',
    color: 'text-violet-300',
    bg: 'bg-violet-500/20',
    pos: 'left-1/2 top-[0%] -translate-x-1/2',
    rot: '0deg',
    anim: 'animate-float-a',
    delay: '0.8s',
  },
  {
    label: 'Rs',
    color: 'text-amber-300',
    bg: 'bg-amber-500/15',
    pos: 'right-[18%] top-[18%] sm:right-[26%] sm:top-[16%]',
    rot: '3deg',
    anim: 'animate-float-b',
    delay: '1.1s',
  },
  {
    label: 'Go',
    color: 'text-teal-300',
    bg: 'bg-teal-500/15',
    pos: 'right-[2%] top-[56%] sm:right-[12%] sm:top-[50%]',
    rot: '6deg',
    anim: 'animate-float-a',
    delay: '1.5s',
  },
]

const TIMELINE_STEPS = [
  {
    id: 1,
    meta: 'Step 01 · In-Memory',
    title: 'Upload Your Resume PDF',
    body: 'Parse real project titles, features, and tech stacks strictly in RAM. Your raw PDF is never stored.',
    badge: 'You start here',
    style: 'indigo',
    dot: 'bg-indigo-400 animate-pulse-ring',
  },
  {
    id: 2,
    meta: 'Step 02 · Single-Project Focus',
    title: 'Select Strictly One Project',
    body: 'Lock your interview session onto a single engineering project instead of skimming generic trivia.',
    badge: null,
    style: 'default',
    dot: 'bg-slate-500',
  },
  {
    id: 3,
    meta: 'Step 03 · LangGraph Routing',
    title: 'Pick One Target Track',
    body: 'Route strictly to Technical Fundamentals, Backend Implementation, or System Architecture.',
    badge: 'AI Routed',
    style: 'amber',
    dot: 'bg-amber-400 ring-4 ring-amber-400/20',
  },
  {
    id: 4,
    meta: 'Step 04 · Live SSE Streaming',
    title: 'Practice Real Interview Questions',
    body: 'Stream structured, fresher-level questions grounded in your exact stack, copy them, and track practiced items.',
    badge: null,
    style: 'default',
    dot: 'bg-slate-500',
  },
]

const TRACK_CARDS = [
  {
    id: 'fundamentals',
    filter: 'Fundamentals',
    streakLabel: 'Core CS & Stack',
    statusLabel: 'High Frequency',
    statusStyle: 'emerald',
    title: 'Technical Fundamentals',
    subtitle: 'Language, Runtime & Data Basics',
    description:
      'Tests deep understanding of the languages, frameworks, and database primitives listed on your project.',
    tags: ['React', 'Node.js', 'SQL', 'Async I/O', 'REST'],
    previewLabel: 'EXAMPLE QUESTION',
    previewText:
      'Why did you choose MongoDB over a relational database for this project, and how do indexes affect write latency?',
  },
  {
    id: 'backend',
    filter: 'Backend',
    streakLabel: 'API & Logic',
    statusLabel: 'Most Practiced',
    statusStyle: 'emerald',
    title: 'Backend Implementation',
    subtitle: 'Auth, Caching, Errors & Pipelines',
    description:
      'Drills into middleware design, validation, rate limiting, concurrency, and real implementation trade-offs.',
    tags: ['Express', 'JWT', 'Redis', 'PyMuPDF', 'SSE'],
    previewLabel: 'EXAMPLE QUESTION',
    previewText:
      'How do you prevent race conditions during concurrent writes, and how does your Redis limiter fail safely on outages?',
  },
  {
    id: 'architecture',
    filter: 'Architecture',
    streakLabel: 'Design & Scale',
    statusLabel: 'Senior Edge',
    statusStyle: 'amber',
    title: 'System Architecture',
    subtitle: 'Bottlenecks, Scaling & Trade-offs',
    description:
      'Challenges how your system evolves under 10× traffic, service failures, and hypothetical improvement prompts.',
    tags: ['Docker', 'Queues', 'Scaling', 'Caching', 'Microservices'],
    previewLabel: 'EXAMPLE QUESTION',
    previewText:
      'If traffic spikes 20× during peak hours, which component breaks first and how would you decouple the write path?',
  },
]

const PLAYBOOK = [
  {
    step: '01 · UPLOAD',
    color: 'text-indigo-300',
    title: 'Extract Your Real Projects',
    body: 'Upload a selectable-text PDF so ProjIQ builds clean, structured project cards grounded in what you actually shipped.',
  },
  {
    step: '02 · FOCUS',
    color: 'text-emerald-300',
    title: 'One Project × One Track',
    body: 'Avoid shallow prep by isolating one project and one engineering lens at a time before moving on to architecture.',
  },
  {
    step: '03 · PRACTICE',
    color: 'text-amber-300',
    title: 'Drill Tough Follow-Ups',
    body: 'Answer every streamed prompt out loud, especially the highlighted',
    code: 'Hypothetical Improvement',
    bodyAfter: 'questions interviewers love to ask freshers.',
  },
]

export default function LandingPage() {
  const [activeFilter, setActiveFilter] = useState('All')

  const visibleTracks =
    activeFilter === 'All'
      ? TRACK_CARDS
      : TRACK_CARDS.filter((t) => t.filter === activeFilter)

  return (
    <div>
      {/* ─── Hero: Galaxy, planets, stars & text ALL slide together as ONE page ─── */}
      <section className="relative flex min-h-[calc(100vh-73px)] flex-col items-center justify-center overflow-hidden bg-[#050816] pt-8 pb-24 sm:pt-10 sm:pb-32">
        <img
          src={heroGalaxy}
          alt=""
          aria-hidden="true"
          className="animate-galaxy-drift pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-95 select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050816]/35 via-transparent to-[#070B1E]/95"
        />
        {/* Drifting luminous cosmic clouds clearly visible across the sky */}
        <div aria-hidden="true" className="animate-cloud-left pointer-events-none absolute -top-8 -left-20 h-60 w-[34rem] rounded-full bg-indigo-400/30 blur-[70px]" />
        <div aria-hidden="true" className="animate-cloud-right pointer-events-none absolute top-6 left-[24%] h-44 w-[32rem] rounded-full bg-violet-400/25 blur-[75px]" />
        <div aria-hidden="true" className="animate-cloud-right pointer-events-none absolute -top-6 -right-16 h-60 w-[32rem] rounded-full bg-cyan-400/24 blur-[70px]" />
        <div aria-hidden="true" className="animate-cloud-left pointer-events-none absolute top-[28%] left-[4%] h-44 w-96 rounded-full bg-fuchsia-400/20 blur-[72px]" />
        <div aria-hidden="true" className="animate-cloud-right pointer-events-none absolute top-[26%] right-[4%] h-48 w-[26rem] rounded-full bg-indigo-300/22 blur-[75px]" />
        <div aria-hidden="true" className="animate-cloud-left pointer-events-none absolute bottom-[18%] left-[28%] h-36 w-[30rem] rounded-full bg-violet-300/18 blur-[65px]" />

        {/* Twinkling stars & sparkles bound INSIDE Hero so everything slides together */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {HERO_STARS.map((s, i) => (
            <span
              key={i}
              style={{ top: s.top, left: s.left, animationDelay: s.delay }}
              className={`animate-twinkle absolute rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.95)] ${s.size}`}
            />
          ))}
          {HERO_SPARKLES.map((sp, i) => (
            <span
              key={`hero-sp-${i}`}
              style={{ top: sp.top, left: sp.left, animationDelay: sp.delay }}
              className={`animate-twinkle absolute drop-shadow-[0_0_8px_rgba(255,255,255,0.75)] ${sp.color}`}
            >
              <Sparkle className={sp.size} />
            </span>
          ))}
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div className="relative mx-auto mb-8 h-36 max-w-xl sm:mb-7 sm:h-40">
            {ARCH_BADGES.map((b) => (
              <div
                key={b.label}
                style={{ '--badge-rot': b.rot, animationDelay: b.delay }}
                className={`absolute ${b.pos} ${b.anim}`}
              >
                <div className="flex h-12 w-12 cursor-default items-center justify-center rounded-2xl border border-white/15 bg-[#0D1330]/80 shadow-[0_10px_30px_rgba(0,0,0,0.45),0_0_20px_rgba(99,102,241,0.18)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-1.5 hover:scale-110 sm:h-[52px] sm:w-[52px]">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold sm:text-sm ${b.bg} ${b.color}`}>
                    {b.label}
                  </span>
                </div>
              </div>
            ))}

            <div
              className="animate-fade-up absolute inset-x-0 bottom-0 flex justify-center"
              style={{ animationDelay: '0.1s' }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0D1330]/80 px-4 py-1.5 text-[10px] font-semibold tracking-wider text-[#E2E8F0] uppercase shadow-[0_4px_20px_rgba(0,0,0,0.35)] backdrop-blur-md sm:text-[11px]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400" />
                AI-POWERED • PROJECT-BASED INTERVIEW PREPARATION
              </span>
            </div>
          </div>

          <div className="animate-headline-float">
            <h1
              className="animate-fade-up font-display text-4xl leading-[1.06] tracking-[-0.02em] text-white sm:text-6xl lg:text-[72px]"
              style={{ animationDelay: '0.2s' }}
            >
              Your Projects. Your Skills.
              <br />
              Your Success.
            </h1>
            <p
              className="animate-fade-up animate-text-shimmer mt-3 bg-gradient-to-r from-indigo-200 via-white via-40% to-cyan-200 bg-clip-text font-display text-2xl italic tracking-tight text-transparent sm:text-4xl"
              style={{ animationDelay: '0.28s' }}
            >
              Prepare Smarter. Interview Confidently.
            </p>
          </div>

          <p
            className="animate-fade-up mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base"
            style={{ animationDelay: '0.36s' }}
          >
            Upload your resume, select a project, and practice AI-generated technical
            questions tailored to your projects and tech stack.
          </p>

          <div
            className="animate-fade-up mt-8 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: '0.44s' }}
          >
            <Link to="/upload" className="haven-btn-dark px-7 py-3.5 text-sm">
              Explore Studio →
            </Link>
            <Link to="/register" className="haven-btn-outline px-6 py-3.5 text-sm">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Below-the-fold: Each section has its own solid cosmic shade (zero star/planet bleed!) ─── */}
      <div className="relative z-20">
        {/* ─── Split Workflow Timeline + Cosmic Stat Card ─── */}
        <section className="border-t border-white/[0.06] bg-[#070B1E]">
          <FadeContent>
            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
              <div className="grid items-start gap-12 lg:grid-cols-12">
                <div className="lg:sticky lg:top-24 lg:col-span-5">
                  <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-wider text-indigo-300 uppercase">
                    <span>✦</span>
                    <span>Structured Workflow</span>
                  </div>

                  <h2 className="font-display mt-3 text-4xl leading-tight text-white sm:text-5xl">
                    4-Step Prep <span className="italic text-indigo-200">Timeline</span>
                  </h2>

                  <p className="mt-4 max-w-md text-sm leading-relaxed text-[#94A3B8] sm:text-[15px]">
                    Work systematically from your uploaded resume PDF to streamed, Pydantic-validated
                    interview questions — keeping every session deep and focused.
                  </p>

                  <div className="mt-8 rounded-3xl border border-indigo-400/25 bg-[#0F1533] p-6 text-white shadow-[0_16px_44px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:-translate-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold tracking-wider text-indigo-300 uppercase">
                        Focus Rule Per Session
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-[#E5E7EB]">
                        Enforced
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-medium text-[#F3F4F6]">
                      Strictly scoped for deep interview readiness
                    </p>
                    <div className="mt-5 grid grid-cols-3 gap-3">
                      {[
                        { num: '01', lbl: 'RESUME' },
                        { num: '01', lbl: 'PROJECT' },
                        { num: '01', lbl: 'TRACK' },
                      ].map((m) => (
                        <div
                          key={m.lbl}
                          className="rounded-2xl border border-white/10 bg-[#151D44] py-4 text-center transition-colors hover:bg-[#1B2556]"
                        >
                          <div className="text-2xl font-bold tracking-tight text-white">
                            {m.num}
                          </div>
                          <div className="mt-1 text-[10px] font-medium tracking-wider text-[#94A3B8]">
                            {m.lbl}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="relative pl-8 lg:col-span-7">
                  <div
                    aria-hidden="true"
                    className="absolute top-6 bottom-6 left-[9px] w-[2px] bg-gradient-to-b from-indigo-400/60 via-white/15 to-transparent"
                  />

                  <div className="space-y-4">
                    {TIMELINE_STEPS.map((s) => (
                      <div key={s.id} className="relative">
                        <span
                          aria-hidden="true"
                          className={`absolute top-7 -left-[29px] h-3.5 w-3.5 rounded-full ${s.dot}`}
                        />
                        <div
                          className={`rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 ${
                            s.style === 'indigo'
                              ? 'border-indigo-400/40 bg-[#161D46]'
                              : s.style === 'amber'
                                ? 'border-amber-400/35 bg-[#1F1A14]'
                                : 'border-white/10 bg-[#0D1330] hover:border-indigo-400/30'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-xs font-semibold ${
                                s.style === 'indigo'
                                  ? 'text-indigo-300'
                                  : s.style === 'amber'
                                    ? 'text-amber-300'
                                    : 'text-[#94A3B8]'
                              }`}
                            >
                              {s.meta}
                            </span>
                            {s.badge && (
                              <span
                                className={
                                  s.style === 'indigo'
                                    ? 'rounded-full bg-indigo-500 px-3 py-0.5 text-[11px] font-semibold text-white'
                                    : 'rounded-full border border-amber-400/30 bg-amber-500/20 px-3 py-0.5 text-[11px] font-semibold text-amber-200'
                                }
                              >
                                {s.badge}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 text-lg font-semibold text-white">
                            {s.title}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">
                            {s.body}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </FadeContent>
        </section>

        {/* ─── Filter Bar + 3-Column Track Cards Grid ─── */}
        <section className="border-t border-white/[0.06] bg-[#0A0F28]">
          <FadeContent delay={80}>
            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-wider text-indigo-300 uppercase">
                    <span>⌄</span>
                    <span>Interview Track Explorer</span>
                  </div>
                  <h2 className="font-display mt-2 text-4xl leading-tight text-white sm:text-5xl">
                    Find Your <span className="italic text-indigo-200">Target</span> Track
                  </h2>
                </div>
                <p className="max-w-sm text-sm text-[#94A3B8]">
                  Filter the three specialized question lenses grounded directly in your project tech stack.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#101635] p-2.5">
                <span className="px-3 text-xs font-medium text-[#94A3B8]">Track:</span>
                {['All', 'Fundamentals', 'Backend', 'Architecture'].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                      activeFilter === filter
                        ? 'scale-[1.03] bg-white text-[#0B0F26]'
                        : 'border border-white/10 bg-[#151D44] text-[#CBD5E1] hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
                <span className="ml-auto hidden px-3 text-xs text-[#94A3B8] sm:inline">
                  Showing <strong className="text-white">{visibleTracks.length}</strong> track(s)
                </span>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {visibleTracks.map((card) => (
                  <div
                    key={card.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#101635] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/40 hover:shadow-[0_14px_36px_rgba(0,0,0,0.3)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="haven-pill-amber">{card.streakLabel}</span>
                        <span className={card.statusStyle === 'emerald' ? 'haven-pill-emerald' : 'haven-pill-amber'}>
                          <span className={`h-1.5 w-1.5 rounded-full ${card.statusStyle === 'emerald' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                          {card.statusLabel}
                        </span>
                      </div>

                      <h3 className="mt-4 text-xl font-semibold tracking-tight text-white">
                        {card.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#94A3B8]">{card.subtitle}</p>
                      <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                        {card.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {card.tags.map((tag) => (
                          <span key={tag} className="haven-pill-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-indigo-400/20 bg-[#171F4A] p-4">
                      <div className="text-[10px] font-semibold tracking-wider text-indigo-300 uppercase">
                        {card.previewLabel}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#E2E8F0]">
                        {card.previewText}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </FadeContent>
        </section>

        {/* ─── Nebula Lavender Feature Banner ─── */}
        <section className="border-t border-white/[0.06] bg-[#070B1E]">
          <FadeContent delay={100}>
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
              <div className="rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-[#161D45] via-[#101533] to-[#1F1742] p-8 shadow-[0_16px_48px_rgba(0,0,0,0.35)] sm:p-12">
                <div className="grid items-center gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    <span className="haven-pill-indigo">✨ Privacy-First &amp; Real-Time</span>
                    <h2 className="font-display mt-4 text-4xl leading-tight text-white sm:text-5xl">
                      Practice Real Interviews with{' '}
                      <span className="italic text-indigo-300">ProjIQ</span>
                    </h2>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-[15px]">
                      Jumping straight into technical interviews without drilling your own projects
                      can feel intimidating. ProjIQ extracts your projects in memory and guides you
                      through structured, realistic questions built directly around your code.
                    </p>

                    <div className="mt-7 grid gap-3 sm:grid-cols-3">
                      {[
                        {
                          t: 'RAM-Only PDFs',
                          d: 'Your original resume file is parsed in memory and never permanently saved.',
                        },
                        {
                          t: 'Single-Focus Mode',
                          d: 'Choose 1 project and 1 category per session for deeper readiness.',
                        },
                        {
                          t: 'Live SSE Stream',
                          d: 'Watch structured interview questions arrive in real time via LangGraph.',
                        },
                      ].map((box) => (
                        <div
                          key={box.t}
                          className="rounded-2xl border border-white/10 bg-[#0B1028] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/40"
                        >
                          <div className="text-xs font-semibold text-white">{box.t}</div>
                          <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{box.d}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-2.5 lg:col-span-4 lg:items-center">
                    <Link to="/register" className="haven-btn-dark px-7 py-3.5">
                      Start Preparing Free ↗
                    </Link>
                    <span className="text-xs text-[#94A3B8]">
                      {QUESTION_CATEGORIES.length} targeted tracks · Free to start
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </FadeContent>
        </section>

        {/* ─── Deep Obsidian Playbook Card ─── */}
        <section className="border-t border-white/[0.06] bg-[#0A0F28]">
          <FadeContent delay={120}>
            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
              <div className="rounded-3xl border border-white/10 bg-[#0D1330] p-8 text-white shadow-[0_20px_50px_rgba(0,0,0,0.4)] sm:p-12">
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-wider text-indigo-300 uppercase">
                  <span>✧</span>
                  <span>Interview Preparation Playbook</span>
                </div>
                <h2 className="font-display mt-3 text-4xl leading-tight text-white sm:text-5xl">
                  How to use your own projects to crack interviews
                </h2>

                <div className="mt-8 grid gap-4 md:grid-cols-3">
                  {PLAYBOOK.map((item) => (
                    <div
                      key={item.step}
                      className="rounded-2xl border border-white/10 bg-[#131B42] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/20"
                    >
                      <div className={`text-[11px] font-semibold tracking-wider uppercase ${item.color}`}>
                        {item.step}
                      </div>
                      <h3 className="mt-2.5 text-lg font-semibold text-white">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                        {item.body}{' '}
                        {item.code && (
                          <code className="font-mono-tech rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                            {item.code}
                          </code>
                        )}{' '}
                        {item.bodyAfter || ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </FadeContent>
        </section>
      </div>
    </div>
  )
}
