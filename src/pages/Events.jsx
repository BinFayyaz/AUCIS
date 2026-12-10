import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import EventCard from '../components/EventCard.jsx'
import Icon from '../components/Icon.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { pastEvents, site, upcomingEvents } from '../data/site.js'

function EmptyState({ title, text, cta }) {
  return (
    <Reveal>
      <div className="card-soft mt-10 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <span className="icon-chip h-12 w-12 bg-card">
          <Icon name="calendar" size={21} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[1.25rem]">{title}</h3>
          <p className="mt-1.5 text-[0.92rem] leading-relaxed text-body">{text}</p>
        </div>
        {cta}
      </div>
    </Reveal>
  )
}

function EventGrid({ events, past }) {
  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event, i) => (
        <Reveal key={event.title} delay={(i % 3) * 70}>
          <EventCard event={event} past={past} />
        </Reveal>
      ))}
    </div>
  )
}

export default function Events() {
  return (
    <>
      <PageHeader
        eyebrow="Events"
        title="Things we"
        accent="build together."
        intro="Workshops, competitions, tech talks and showcases. Everything the society runs lives here."
      />

      <section className="section container-page">
        <Reveal>
          <SectionHeading index={1} eyebrow="Events programme" title="Upcoming." side
            description={`${upcomingEvents.length} scheduled events and activities.`} />
        </Reveal>
        {upcomingEvents.length === 0 ? (
          <EmptyState
            title="Nothing scheduled yet"
            text="Announcements will be posted here as soon as dates are confirmed. Join the WhatsApp community to hear first."
            cta={
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-outline shrink-0">
                <Icon name="whatsapp" size={16} />
                Get updates
              </a>
            }
          />
        ) : (
          <EventGrid events={upcomingEvents} />
        )}
      </section>

      <section className="section border-t border-line bg-soft">
        <div className="container-page">
          <Reveal>
            <SectionHeading index={2} eyebrow="From the archive" title="Past events." side
              description={`${pastEvents.length} events, workshops, and showcases in our archive.`} />
          </Reveal>
          {pastEvents.length === 0 ? (
            <EmptyState
              title="No past events yet"
              text="Once the society has held its first event, the record will appear here — posters, dates, venues and all."
              cta={
                <Link to="/join" className="btn-primary shrink-0">
                  Join AUCIS
                  <Icon name="arrowUpRight" size={16} />
                </Link>
              }
            />
          ) : (
            <EventGrid events={pastEvents} past />
          )}
        </div>
      </section>
    </>
  )
}
