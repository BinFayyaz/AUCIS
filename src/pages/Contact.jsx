import { useId, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import Icon from '../components/Icon.jsx'
import { postJson } from '../lib/api.js'
import { site } from '../data/site.js'

const initialForm = { name: '', email: '', subject: '', message: '' }

const channels = [
  {
    icon: 'mail',
    title: 'Email',
    value: site.email,
    href: site.emailHref,
    external: true,
  },
  {
    icon: 'instagram',
    title: 'Instagram',
    value: '@aucis.au',
    href: site.socials.find((s) => s.label === 'Instagram')?.href || 'https://www.instagram.com/aucis.au/',
    external: true,
  },
  {
    icon: 'whatsapp',
    title: 'WhatsApp',
    value: 'AUCIS WhatsApp Community',
    href: site.whatsapp,
    external: true,
  },
  {
    icon: 'pin',
    title: 'Campus',
    value: `${site.location.line1}, ${site.location.line2}`,
  },
]

export default function Contact() {
  const uid = useId()
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const onSubmit = async (event) => {
    event.preventDefault()
    if (status === 'sending') return
    setError('')
    setStatus('sending')
    try {
      await postJson('/api/messages', form)
      setStatus('sent')
      setForm(initialForm)
    } catch (err) {
      setError(err.message)
      setStatus('idle')
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Connect with"
        accent="AUCIS."
        intro="For memberships, events, partnerships or general questions, the AUCIS team is here to help."
      />

      <section className="section container-page grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-14">
        <div className="min-w-0">
          <Reveal>
            <span className="eyebrow">01 / Get in touch</span>
            <h2 className="h-section mt-4">Start a conversation.</h2>
            <p className="mt-4 max-w-md leading-relaxed text-body">
              Reach the executive council about membership, technical workshops, hackathons or academic partnerships.
            </p>
          </Reveal>

          <Reveal delay={80}>
            <ul className="cell-grid mt-8">
              {channels.map((c) => {
                const inner = (
                  <>
                    <span className="icon-chip"><Icon name={c.icon} size={18} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-muted">{c.title}</span>
                      <span className="mt-0.5 block break-words font-medium text-ink">{c.value}</span>
                    </span>
                    {c.href && <Icon name="arrowUpRight" size={16} className="text-muted" />}
                  </>
                )
                return (
                  <li key={c.title}>
                    {c.href ? (
                      <a
                        href={c.href}
                        {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="flex items-center gap-4 p-4 transition hover:bg-soft sm:p-5"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="flex items-center gap-4 p-4 sm:p-5">{inner}</div>
                    )}
                  </li>
                )
              })}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={100} className="min-w-0">
          {status === 'sent' ? (
            <div className="card p-6 sm:p-10" role="status">
              <span className="icon-chip h-12 w-12"><Icon name="check" size={22} /></span>
              <h3 className="mt-6 text-[1.6rem]">Message sent.</h3>
              <p className="mt-3 leading-relaxed text-body">
                Thank you for contacting AUCIS. A member of the executive body will reply to your email.
              </p>
              <button type="button" onClick={() => setStatus('idle')} className="btn-outline mt-7">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="card p-5 sm:p-8">
              <h3 className="text-[1.5rem]">Send a message</h3>
              <p className="mt-1.5 text-[0.92rem] text-body">Your message goes straight to the AUCIS executive committee.</p>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <div className="min-w-0">
                  <label className="label" htmlFor={`${uid}-name`}>Full name</label>
                  <input id={`${uid}-name`} className="field" autoComplete="name" placeholder="e.g. Ayesha Khan"
                    value={form.name} onChange={(e) => update('name', e.target.value)} required />
                </div>
                <div className="min-w-0">
                  <label className="label" htmlFor={`${uid}-email`}>Email</label>
                  <input id={`${uid}-email`} type="email" inputMode="email" autoComplete="email" className="field" placeholder="name@students.au.edu.pk"
                    value={form.email} onChange={(e) => update('email', e.target.value)} required />
                </div>
              </div>

              <div className="mt-5">
                <label className="label" htmlFor={`${uid}-subject`}>Subject</label>
                <input id={`${uid}-subject`} className="field" placeholder="Membership, event collaboration, technical query…"
                  value={form.subject} onChange={(e) => update('subject', e.target.value)} />
              </div>

              <div className="mt-5">
                <label className="label" htmlFor={`${uid}-message`}>Message</label>
                <textarea id={`${uid}-message`} className="field min-h-[9rem] resize-y" placeholder="How can we help?"
                  value={form.message} onChange={(e) => update('message', e.target.value)} required />
              </div>

              {error && (
                <p className="mt-5 rounded-md border border-[#d64545]/40 bg-[#d64545]/10 px-4 py-3 text-[0.9rem] text-ink" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" disabled={status === 'sending'} className="btn-primary mt-7 w-full sm:w-auto">
                {status === 'sending' ? 'Sending…' : 'Send message'}
                {status !== 'sending' && <Icon name="arrowRight" size={16} />}
              </button>
            </form>
          )}
        </Reveal>
      </section>
    </>
  )
}
