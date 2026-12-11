import { useEffect, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Reveal from '../components/Reveal.jsx'
import RobotStage, { robotSay } from '../components/RobotStage.jsx'
import { site } from '../data/site.js'

const JOIN_LINES = {
  Wave: 'Ready to join? I’ll show you the way.',
  ThumbsUp: 'Pick any team — you can explore later.',
  Yes: 'It only takes about five minutes.',
  Jump: 'You’ve got this!',
}

const steps = [
  ['Open the recruitment website', 'All AUCIS applications are filled in on our official recruitment portal.'],
  ['Tell us about you', 'Your name, registration ID, department and how we can reach you.'],
  ['Choose your team', 'Technical, Media, Design, Events and more. Not sure yet? Choose General Member.'],
  ['Join the WhatsApp group', 'After applying, join the community group so you don’t miss any updates.'],
]

/** Theme currently applied to the page by the header switch. */
function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

/** The recruitment portal opens on the theme we are already using. */
function recruitmentHref(theme) {
  return `${site.recruitmentUrl}t?q=${theme}`
}

const RecruitLink = ({ href, className, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={className}
    onMouseEnter={() => robotSay('ThumbsUp', 'Great choice. See you there!')}
    onFocus={() => robotSay('ThumbsUp', 'Great choice. See you there!')}
  >
    {children}
  </a>
)

export default function Join() {
  const [theme, setTheme] = useState(currentTheme)

  // Follow the header switch so the link always matches the visible theme.
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(currentTheme()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  const recruitHref = recruitmentHref(theme)

  return (
    <>
      <section className="border-b border-line bg-soft">
        <div className="container-page grid items-center gap-8 py-10 sm:py-14 md:grid-cols-[1.25fr_0.75fr] lg:gap-14">
          <Reveal className="min-w-0">
            <span className="eyebrow eyebrow-line">Join AUCIS</span>
            <h1 className="h-display mt-5 text-balance">
              Find your place <span className="accent">in the society.</span>
            </h1>
            <p className="lead mt-6 max-w-xl">
              Every department and every experience level is welcome. Applications are open on the AUCIS recruitment website.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <RecruitLink href={recruitHref} className="btn-primary px-6">
                Apply on the recruitment website
                <Icon name="arrowUpRight" size={17} />
              </RecruitLink>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-[0.9rem] text-ink">
              <li className="flex items-center gap-2.5"><Icon name="clock" size={17} className="text-brand" />About 5 minutes</li>
              <li className="flex items-center gap-2.5"><Icon name="cap" size={17} className="text-brand" />All departments</li>
              <li className="flex items-center gap-2.5"><Icon name="users" size={17} className="text-brand" />No experience needed</li>
            </ul>
          </Reveal>

          <Reveal delay={100} className="min-w-0">
            <div className="blueprint relative mx-auto aspect-square w-full max-w-[15rem] overflow-hidden rounded-xl border border-line sm:max-w-[19rem] md:max-w-none">
              <RobotStage lines={JOIN_LINES} greeting="Ready to join? I’ll show you the way." hint={null} />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <Reveal className="min-w-0">
          <span className="eyebrow">How to apply</span>
          <h2 className="h-section mt-4">Four simple steps.</h2>
          <ol className="mt-8 space-y-6">
            {steps.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-tint font-display text-[0.85rem] font-extrabold text-brand">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-semibold text-ink">{title}</span>
                  <span className="mt-1 block text-[0.9rem] leading-relaxed text-body">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal delay={80} className="min-w-0">
          <div className="card overflow-hidden">
            <div className="blueprint border-b border-line p-6 sm:p-8">
              <span className="eyebrow">Recruitment portal</span>
              <h3 className="mt-4 text-[clamp(1.5rem,1.2rem+1.2vw,2rem)]">
                The application form lives on our recruitment website.
              </h3>
              <p className="mt-4 max-w-lg text-[0.95rem] leading-relaxed text-body">
                It opens in a new tab. Fill in your details, choose the team you want to join, and submit. The AUCIS recruitment team will review it and get back to you.
              </p>
              <p className="mt-5 inline-flex max-w-full items-center gap-2 rounded-md border border-line bg-card px-3 py-2 text-[0.85rem] text-ink">
                <Icon name="compass" size={16} className="text-brand" />
                <span className="truncate">aucis-recruitment.vercel.app</span>
              </p>
            </div>

            <div className="p-6 sm:p-8">
              <RecruitLink href={recruitHref} className="btn-primary w-full">
                Open the application form
                <Icon name="arrowUpRight" size={17} />
              </RecruitLink>
              <a
                href={site.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline mt-3 w-full"
              >
                <Icon name="whatsapp" size={17} />
                Join the WhatsApp community
              </a>
              <p className="mt-6 text-center text-[0.82rem] leading-relaxed text-muted">
                Having trouble applying? Email{' '}
                <a href={site.emailHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">
                  {site.email}
                </a>
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
