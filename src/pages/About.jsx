import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import Icon from '../components/Icon.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { objectives, pillars } from '../data/site.js'

const blocks = [
  {
    label: 'Mission',
    icon: 'target',
    text: 'To turn curious students into capable builders — by giving them the tools, the practice and the community they need to create technology that matters.',
  },
  {
    label: 'Vision',
    icon: 'eye',
    text: 'An Air University Kamra where every student, whatever their discipline, has the confidence to design, build and ship software — and the ambition to compete at the national level.',
  },
]

export default function About() {
  return (
    <>
      <PageHeader
        eyebrow="About the society"
        title="More than a club."
        accent="A workshop floor."
        intro="AUCIS exists to make technical skill a normal part of student life at Air University Kamra — not something a few people happen to have."
      />

      <section className="section container-page">
        <Reveal>
          <SectionHeading index={1} eyebrow="Our foundation" title="A community with purpose." side
            description="A clear mission and an ambitious vision shape every AUCIS initiative." />
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {blocks.map((block, i) => (
            <Reveal key={block.label} delay={i * 80}>
              <div className="card h-full p-6 sm:p-8">
                <span className="icon-chip"><Icon name={block.icon} size={19} /></span>
                <h3 className="mt-6 text-[1.5rem]">{block.label}</h3>
                <p className="mt-3 leading-relaxed text-body">{block.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section border-y border-line bg-soft">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <Reveal>
            <SectionHeading index={2} eyebrow="Our focus"
              title={<>What we set out <span className="accent">to do.</span></>}
              description="The principles that turn our purpose into practical work." />
          </Reveal>
          <ol className="divide-y divide-line">
            {objectives.map((objective, i) => (
              <Reveal as="li" key={objective} delay={i * 50} className="flex gap-5 py-5 first:pt-0">
                <span className="font-mono text-[0.78rem] text-brand">{String(i + 1).padStart(2, '0')}</span>
                <span className="leading-relaxed text-ink">{objective}</span>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section container-page">
        <Reveal>
          <SectionHeading index={3} eyebrow="What we do" title="Four ways to put ideas into practice." side
            description="From learning a new skill to sharing a finished project, there is a way to take part." />
        </Reveal>
        <Reveal delay={80}>
          <div className="cell-grid mt-10 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar, i) => (
              <article key={pillar.title} className="p-6">
                <div className="flex items-start justify-between">
                  <span className="icon-chip"><Icon name={pillar.icon} size={19} /></span>
                  <span className="font-mono text-[0.72rem] text-muted">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-6 text-[1.2rem] tracking-[-0.02em]">{pillar.title}</h3>
                <p className="mt-3 text-[0.92rem] leading-relaxed text-body">{pillar.text}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="container-page pb-20 sm:pb-28">
        <Reveal>
          <div className="grid gap-8 rounded-lg bg-brand p-7 text-white sm:p-12 lg:grid-cols-[1fr_1fr] lg:gap-14">
            <div>
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-white/80">Why it exists</p>
              <h2 className="mt-4 text-[clamp(1.7rem,1.3rem+1.6vw,2.4rem)] text-white">
                Degrees teach theory. Practice needs a room full of people.
              </h2>
              <Link to="/join" className="mt-8 inline-flex min-h-[2.875rem] items-center gap-2 rounded-md bg-white px-5 font-semibold text-[#0755be] transition hover:bg-white/90">
                Join AUCIS
                <Icon name="arrowUpRight" size={16} />
              </Link>
            </div>
            <div className="space-y-4 leading-relaxed text-white/85">
              <p>
                Students arrive with ambition and leave with a transcript — often without a single project they can point to. The gap is not talent. It is practice, feedback and someone to build alongside.
              </p>
              <p>
                AUCIS is that room. A place where a first-year and a final-year student work on the same problem, where a failed build is a normal Tuesday, and where the work you do outside class is taken as seriously as the work inside it.
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
