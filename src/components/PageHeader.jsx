import Reveal from './Reveal.jsx'

/** Shared header for the inner pages (About, Team, Events, Contact). */
export default function PageHeader({ eyebrow, title, accent, intro, children }) {
  return (
    <section className="border-b border-line bg-soft">
      <div className="container-page py-14 sm:py-20">
        <Reveal>
          <span className="eyebrow eyebrow-line">{eyebrow}</span>
          <h1 className="h-display mt-5 max-w-4xl text-balance">
            {title}
            {accent && (
              <>
                {' '}
                <span className="accent">{accent}</span>
              </>
            )}
          </h1>
          {intro && <p className="lead mt-6 max-w-2xl">{intro}</p>}
          {children}
        </Reveal>
      </div>
    </section>
  )
}
