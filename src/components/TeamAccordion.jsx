import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Icon from './Icon.jsx'
import { teams } from '../data/teams.js'

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

const PHOTO_DIR = '/picture/team' // = public/picture/team/<team-id>/<name>.jpg

const slugify = (name) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const getInitials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

/** Round photo. Shows initials if there is no photo or it fails to load. */
export function TeamAvatar({ person, className = 'h-14 w-14 text-base' }) {
  const [imgError, setImgError] = useState(false)

  return (
    <span className={`avatar ${className}`}>
      <span aria-hidden="true">{getInitials(person.name)}</span>
      {person.image && !imgError && (
        <img
          src={person.image}
          alt={person.alt || person.name}
          loading="lazy"
          decoding="async"
          width="160"
          height="160"
          onError={() => setImgError(true)}
        />
      )}
    </span>
  )
}

/** Card for a lead / co-lead / coordinator or a core team member. */
export function PersonCard({ person, size = 'md' }) {
  const big = size === 'lg'
  return (
    <article className="card flex h-full gap-4 p-5 sm:p-6">
      <TeamAvatar person={person} className={big ? 'h-20 w-20 text-xl' : 'h-14 w-14 text-base'} />
      <div className="min-w-0">
        <h4 className={big ? 'text-[1.2rem] tracking-[-0.02em]' : 'text-[1.02rem] tracking-[-0.02em]'}>{person.name}</h4>
        <p className="mt-1 text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-brand">{person.role}</p>
        {person.description && (
          <p className="mt-2.5 text-[0.88rem] leading-relaxed text-body">{person.description}</p>
        )}
      </div>
    </article>
  )
}

function MemberChip({ person, role }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-md border border-line bg-card p-3">
      <TeamAvatar person={person} className="h-10 w-10 text-[0.75rem]" />
      <div className="min-w-0">
        <p className="truncate text-[0.9rem] font-semibold text-ink" title={person.name}>{person.name}</p>
        <p className="truncate text-[0.75rem] text-muted">{role}</p>
      </div>
    </div>
  )
}

function TeamItem({ team, index, isOpen, onToggle }) {
  // Give everyone a photo path (unless one is set by hand). A name that repeats
  // inside the team gets -2, -3 ... so two people never share one file.
  const seen = {}
  const withPhoto = (person) => {
    if (person.image) return person
    const base = slugify(person.name)
    seen[base] = (seen[base] || 0) + 1
    const file = seen[base] > 1 ? `${base}-${seen[base]}` : base
    return { ...person, image: `${PHOTO_DIR}/${team.id}/${file}.jpg` }
  }

  const leaders = team.leaders.map(withPhoto)
  const members = team.members.map((m) => (typeof m === 'string' ? { name: m } : m)).map(withPhoto)
  const meta = [
    leaders.length ? plural(leaders.length, 'leader') : null,
    members.length ? plural(members.length, 'member') : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
        <div id={team.id} className={`scroll-mt-[calc(var(--header-h)+1rem)] bg-tint`}>
      <h3>
        <button
          type="button"
          id={`team-tab-${team.id}`}
          aria-expanded={isOpen}
          aria-controls={`team-panel-${team.id}`}
          onClick={onToggle}
          className="flex w-full items-center gap-4 px-5 py-5 text-left transition hover:bg-brand/10 sm:px-7"
        >
          <span className="font-mono text-[0.78rem] text-brand">{String(index + 1).padStart(2, '0')}</span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[1.1rem] font-bold tracking-[-0.02em] text-ink">{team.name}</span>
            <span className="mt-0.5 block font-sans text-[0.8rem] font-normal tracking-normal text-muted">{meta}</span>
          </span>
          <Icon
            name="chevronDown"
            size={20}
            className={`text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </h3>

      {isOpen && (
        <div
          id={`team-panel-${team.id}`}
          role="region"
          aria-labelledby={`team-tab-${team.id}`}
          className="px-5 pb-7 sm:px-7"
        >
          {leaders.length > 0 && (
            <>
              <p className="eyebrow mb-4">Leadership</p>
              <div className="grid gap-3 md:grid-cols-2">
                {leaders.map((person, i) => (
                  <PersonCard key={`${person.name}-${i}`} person={person} />
                ))}
              </div>
            </>
          )}

          {members.length > 0 && (
            <>
              <p className="eyebrow mb-4 mt-8">Members</p>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-2.5">
                {members.map((person, i) => (
                  <MemberChip key={`${person.name}-${i}`} person={person} role={team.memberRole} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default function TeamAccordion() {
  // Only one team open at a time. Click the open team again to close it.
  // /team#technical opens that team straight away.
  const { hash } = useLocation()
  const fromHash = () => {
    const id = hash.slice(1)
    return teams.some((t) => t.id === id) ? id : null
  }
  const [openId, setOpenId] = useState(fromHash)
  useEffect(() => {
    const id = fromHash()
    if (id) setOpenId(id)
  }, [hash]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid gap-4">
      {teams.map((team, i) => (
        <TeamItem
          key={team.id}
          team={team}
          index={i}
          isOpen={openId === team.id}
          onToggle={() => setOpenId(openId === team.id ? null : team.id)}
        />
      ))}
    </div>
  )
}
