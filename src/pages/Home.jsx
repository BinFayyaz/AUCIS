import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import Reveal from '../components/Reveal.jsx'
import RobotStage, { robotSay } from '../components/RobotStage.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { memberBenefits, pillars, site, upcomingEvents } from '../data/site.js'
import { teams } from '../data/teams.js'

// Real numbers, counted from the team data (no made-up stats).
const PATRONS = 2
const CORE_TEAM = 5
const teamPeople = teams.reduce((sum, t) => sum + t.leaders.length + t.members.length, 0)
const stats = [
  { value: teams.length, label: 'Teams', note: 'From technical to décor' },
  { value: teamPeople + CORE_TEAM, label: 'Members', note: 'Students running the society' },
  { value: PATRONS, label: 'Faculty patrons', note: 'Guiding our direction' },
  { value: pillars.length, label: 'Ways to take part', note: pillars.map((p) => p.title).join(' · ') },
]

const formatDate = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="container-page grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1fr_1fr] lg:gap-12 lg:py-16">
        <Reveal className="min-w-0">
          <span className="eyebrow eyebrow-line">{site.campus}</span>
          <h1 className="h-display mt-6">
            Learn. Lead.
            <br />
            <span className="accent">Innovate.</span>
          </h1>
          <p className="lead mt-6 max-w-[33rem]">{site.intro}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/join"
              className="btn-primary px-6"
              onMouseEnter={() => robotSay('ThumbsUp', 'Great choice. See you inside!')}
              onFocus={() => robotSay('ThumbsUp', 'Great choice. See you inside!')}
            >
              Join AUCIS
              <Icon name="arrowUpRight" size={17} />
            </Link>
            <Link to="/team" className="btn-outline px-6">
              Meet the team
            </Link>
          </div>
          <ul className="mt-9 flex flex-wrap gap-2">
            {pillars.map((p) => (
              <li key={p.title} className="inline-flex items-center gap-2 rounded-md border border-line bg-soft px-3 py-1.5 text-[0.82rem] font-medium text-ink">
                <Icon name={p.icon} size={15} className="text-brand" />
                {p.title}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={100} className="min-w-0">
          <div className="blueprint relative mx-auto aspect-[4/5] w-full max-w-[30rem] overflow-hidden rounded-xl border border-line sm:aspect-square">
            <span className="absolute left-4 top-4 z-10 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-body sm:left-5 sm:top-5">
              AUCIS · Mascot
            </span>
            <span className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-brand sm:right-5 sm:top-5">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              Online
            </span>
            <div className="absolute inset-x-0 bottom-0 top-8">
              <RobotStage greeting="Hi! Welcome to AUCIS." />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Stats() {
  return (
    <section className="border-y border-line bg-soft">
      <div className="container-page py-8 sm:py-10">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 60} className="min-w-0 border-l-2 border-brand pl-4">
              <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-body">{s.label}</dt>
              <dd className="mt-1 font-display text-[clamp(2rem,1.6rem+1.6vw,2.8rem)] font-extrabold leading-none tracking-[-0.04em] text-ink">
                {s.value}
              </dd>
              <dd className="mt-2 text-[0.8rem] leading-snug text-muted">{s.note}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}

function WhatWeDo() {
  return (
    <section className="section container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
      <Reveal className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
        <SectionHeading
          index={1}
          eyebrow="What we do"
          title={<>Four ways to turn ideas <span className="accent">into practice.</span></>}
          description="Everything we run is member-led — built by students, for students, and reviewed by our faculty patrons."
        />
        <Link to="/about" className="link mt-7">
          More about AUCIS
          <Icon name="arrowRight" size={15} />
        </Link>
      </Reveal>

      <ol className="grid gap-4 sm:grid-cols-2">
        {pillars.map((p, i) => (
          <Reveal as="li" key={p.title} delay={i * 70}>
            <article className="card group h-full p-6 transition hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-[0_18px_40px_-24px_rgba(7,85,190,0.45)]">
              <div className="flex items-center justify-between">
                <span className="icon-chip transition group-hover:bg-brand group-hover:text-white">
                  <Icon name={p.icon} size={19} />
                </span>
                <span className="font-mono text-[0.72rem] text-muted">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-6 text-[1.3rem] tracking-[-0.025em]">{p.title}</h3>
              <p className="mt-2.5 text-[0.92rem] leading-relaxed text-body">{p.text}</p>
            </article>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}

function Benefits() {
  return (
    <section className="section container-page">
      <Reveal>
        <SectionHeading
          index={2}
          eyebrow="Why join"
          side
          title={<>What you get <span className="accent">as a member.</span></>}
          description="Joining AUCIS is free and open to every department. Here is what membership gives you."
        />
      </Reveal>
      <Reveal delay={80}>
        <ul className="cell-grid mt-10 sm:grid-cols-2 lg:grid-cols-3">
          {memberBenefits.map((b) => (
            <li key={b} className="flex items-start gap-3.5 p-5 sm:p-6">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-white">
                <Icon name="check" size={13} strokeWidth={2.6} />
              </span>
              <span className="text-[0.95rem] leading-relaxed text-ink">{b}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}

function EventsAndCta() {
  const nextEvent = upcomingEvents[0]
  return (
    <section className="container-page grid gap-5 pb-20 sm:pb-28 lg:grid-cols-[1fr_1.15fr]">
      <Reveal>
        <div className="card-soft flex h-full flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <span className="eyebrow">03 / Next up</span>
            <Icon name="calendar" size={22} className="text-brand" />
          </div>
          {nextEvent ? (
            <>
              <h3 className="mt-5 text-[1.5rem]">{nextEvent.title}</h3>
              <p className="mt-2 text-[0.88rem] text-body">
                {formatDate(nextEvent.date)}
                {nextEvent.venue ? ` · ${nextEvent.venue}` : ''}
              </p>
              <p className="mt-4 text-[0.92rem] leading-relaxed text-body">{nextEvent.description}</p>
            </>
          ) : (
            <>
              <h3 className="mt-5 text-[1.5rem]">Our first event is being planned.</h3>
              <p className="mt-4 text-[0.92rem] leading-relaxed text-body">
                Dates for workshops, contests and talks will appear on the events page as soon as they are confirmed.
              </p>
            </>
          )}
          <Link to="/events" className="link mt-auto pt-7">
            All events
            <Icon name="arrowRight" size={15} />
          </Link>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <div className="relative flex h-full flex-col overflow-hidden rounded-lg bg-brand p-6 text-white sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
              backgroundSize: '2.25rem 2.25rem',
            }}
          />
          <div className="relative">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-white/80">Become a member</p>
            <h3 className="mt-5 max-w-md text-[clamp(1.6rem,1.3rem+1.2vw,2.2rem)] text-white">
              Ready to build something with us?
            </h3>
            <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-white/85">
              The application takes about five minutes. Pick a team, tell us what interests you, and we’ll take it from there.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/join" className="inline-flex min-h-[2.875rem] items-center gap-2 rounded-md bg-white px-5 font-semibold text-[#0755be] transition hover:bg-white/90">
                Apply now
                <Icon name="arrowUpRight" size={16} />
              </Link>
              <Link to="/contact" className="inline-flex min-h-[2.875rem] items-center gap-2 rounded-md border border-white/40 px-5 font-semibold text-white transition hover:bg-white/10">
                Ask a question
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <WhatWeDo />
      <Benefits />
      <EventsAndCta />
    </>
  )
}