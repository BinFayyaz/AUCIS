/**
 * Section heading in the "01 / LABEL" style.
 * With `side`, the description sits to the right of the title on wide screens.
 */
export default function SectionHeading({ index, eyebrow, title, description, side = false, className = '' }) {
  const label = index ? `${String(index).padStart(2, '0')} / ${eyebrow}` : eyebrow

  return (
    <div
      className={`${
        side ? 'grid gap-5 md:grid-cols-[1.2fr_1fr] md:items-end md:gap-12' : ''
      } ${className}`}
    >
      <div className="min-w-0">
        {label && <span className="eyebrow">{label}</span>}
        <h2 className="h-section mt-4 text-balance">{title}</h2>
      </div>
      {description && (
        <p className={`max-w-xl text-[0.98rem] leading-relaxed text-body ${side ? 'md:justify-self-end' : 'mt-4'}`}>
          {description}
        </p>
      )}
    </div>
  )
}
