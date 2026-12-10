import Icon from './Icon.jsx'

const formatDate = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function EventCard({ event, past = false }) {
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="blueprint relative aspect-[16/10] border-b border-line">
        {event.poster ? (
          <img
            src={event.poster}
            alt={`${event.title} poster`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-brand/40">
            <Icon name="calendar" size={34} />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded bg-card px-2.5 py-1 text-[0.72rem] font-semibold text-ink shadow-sm">
          {formatDate(event.date)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-[1.2rem] tracking-[-0.02em]">{event.title}</h3>
        {event.venue && (
          <p className="mt-2 flex items-center gap-1.5 text-[0.82rem] text-muted">
            <Icon name="pin" size={14} />
            {event.venue}
          </p>
        )}
        <p className="mt-3 text-[0.92rem] leading-relaxed text-body">{event.description}</p>

        {!past && event.registerUrl && (
          <a href={event.registerUrl} target="_blank" rel="noreferrer" className="btn-outline mt-auto w-full">
            Register
            <Icon name="arrowUpRight" size={15} />
          </a>
        )}
      </div>
    </article>
  )
}
