import Icon from './Icon.jsx'
import { TeamAvatar } from './TeamAccordion.jsx'

/** Photo with a blue gradient ring around it. */
function RingAvatar({ person, size, light = false }) {
  return (
    <span
      className={`inline-block w-fit shrink-0 rounded-full p-[3px] ${
        light ? 'bg-white/40' : 'bg-gradient-to-br from-brand to-sky'
      }`}
    >
      <TeamAvatar
        person={person}
        className={`${size} border-4 ${light ? 'border-brand' : 'border-card'} shadow-[0_10px_24px_-12px_rgba(7,85,190,0.6)]`}
      />
    </span>
  )
}

function RolePill({ children, light = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.12em] ${
        light ? 'bg-white/15 text-white' : 'bg-tint text-brand'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${light ? 'bg-white' : 'bg-brand'}`} />
      {children}
    </span>
  )
}

/** Big card for the society patrons / mentors. */
export function PatronCard({ person, label = 'Society patron' }) {
  return (
    <article className="card group relative h-full overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_24px_50px_-28px_rgba(7,85,190,0.55)]">
      <div className="blueprint relative h-24 border-b border-line sm:h-28">
        <span className="absolute left-5 top-4 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-body sm:left-7">
          {label}
        </span>
        <Icon name="star" size={18} className="absolute right-5 top-4 text-brand sm:right-7" />
      </div>
      <div className="px-5 pb-7 sm:px-7">
        <div className="-mt-14 sm:-mt-16">
          <RingAvatar person={person} size="h-24 w-24 text-2xl sm:h-28 sm:w-28" />
        </div>
        <h3 className="mt-4 text-[1.45rem] tracking-[-0.03em]">{person.name}</h3>
        <div className="mt-2.5">
          <RolePill>{person.role}</RolePill>
        </div>
        {person.description && (
          <p className="mt-4 text-[0.95rem] leading-relaxed text-body">{person.description}</p>
        )}
      </div>
    </article>
  )
}

/** Centered card used in the core team tree. `featured` = blue card (President). */
export function CoreCard({ person, featured = false }) {
  if (featured) {
    return (
      <article className="relative flex h-full flex-col items-center overflow-hidden rounded-lg bg-brand px-5 pb-7 pt-8 text-center text-white shadow-[0_24px_50px_-26px_rgba(7,85,190,0.8)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '2.25rem 2.25rem',
          }}
        />
        <div className="relative flex flex-col items-center">
          <RingAvatar person={person} size="h-24 w-24 text-2xl" light />
          <h3 className="mt-4 text-[1.4rem] tracking-[-0.03em] text-white">{person.name}</h3>
          <div className="mt-2.5">
            <RolePill light>{person.role}</RolePill>
          </div>
          {person.description && (
            <p className="mt-4 text-[0.92rem] leading-relaxed text-white/85">{person.description}</p>
          )}
        </div>
      </article>
    )
  }

  return (
    <article className="card relative flex h-full flex-col items-center overflow-hidden px-5 pb-7 pt-8 text-center transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_24px_50px_-28px_rgba(7,85,190,0.55)]">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand to-sky" />
      <RingAvatar person={person} size="h-20 w-20 text-xl" />
      <h3 className="mt-4 text-[1.15rem] tracking-[-0.02em]">{person.name}</h3>
      <div className="mt-2.5">
        <RolePill>{person.role}</RolePill>
      </div>
      {person.description && (
        <p className="mt-4 text-[0.9rem] leading-relaxed text-body">{person.description}</p>
      )}
    </article>
  )
}

/* ---------- Tree ---------- */

// Middle of card i in a row of n cards (cards are equal width, --tree-gap apart).
const center = (i, n) => `calc((100% - ${n - 1} * var(--tree-gap)) / ${n} * ${i + 0.5} + ${i} * var(--tree-gap))`

const LINE = 'absolute bg-brand/35'

/** The lines between two rows of the tree (wide screens only). */
function Connector({ parents, children }) {
  const widest = Math.max(parents, children)
  return (
    <div aria-hidden="true" className="relative hidden h-12 sm:block">
      {/* Down from each parent to the middle */}
      {Array.from({ length: parents }, (_, i) => (
        <span key={`p${i}`} className={`${LINE} top-0 h-1/2 w-0.5 -translate-x-1/2`} style={{ left: center(i, parents) }} />
      ))}
      {/* Joining bar */}
      {widest > 1 && (
        <span
          className={`${LINE} top-1/2 h-0.5 -translate-y-1/2`}
          style={{ left: center(0, widest), right: center(0, widest) }}
        />
      )}
      {/* Down from the middle to each child */}
      {Array.from({ length: children }, (_, i) => (
        <span key={`c${i}`} className={`${LINE} bottom-0 h-1/2 w-0.5 -translate-x-1/2`} style={{ left: center(i, children) }}>
          <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-brand" />
        </span>
      ))}
    </div>
  )
}

/**
 * Organisation tree. `levels` is a list of rows, top to bottom,
 * e.g. [[president], [vp1, vp2], [gs1, gs2]].
 * On phones it becomes one column joined by a single line.
 */
export function CoreTree({ levels }) {
  const widest = Math.max(...levels.map((row) => row.length))
  return (
    <div className="relative mx-auto max-w-[46rem]" style={{ '--tree-gap': '1.25rem' }}>
      {/* Phone: one straight line behind the stacked cards */}
      <span aria-hidden="true" className="absolute bottom-6 left-1/2 top-6 w-0.5 -translate-x-1/2 bg-brand/30 sm:hidden" />

      {levels.map((row, level) => (
        <div key={level}>
          {level > 0 && (
            <>
              <div className="h-6 sm:hidden" />
              <Connector parents={levels[level - 1].length} children={row.length} />
            </>
          )}
          <div
            className="relative mx-auto grid gap-6 sm:max-w-[var(--row-w)] sm:grid-cols-[repeat(var(--cols),minmax(0,1fr))] sm:gap-[var(--tree-gap)]"
            style={{
              '--cols': row.length,
              // A row with fewer cards keeps the same card width as the widest row.
              '--row-w': `calc((100% - ${widest - 1} * var(--tree-gap)) / ${widest} * ${row.length} + ${row.length - 1} * var(--tree-gap))`,
            }}
          >
            {row.map((person) => (
              <CoreCard key={person.name} person={person} featured={level === 0} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}