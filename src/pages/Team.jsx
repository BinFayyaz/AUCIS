import TeamAccordion from '../components/TeamAccordion.jsx'
import { CoreTree, PatronCard } from '../components/LeaderCard.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import SectionHeading from '../components/SectionHeading.jsx'

/*
  Photos live in the public folder. A missing photo simply shows initials.
  Keep photos small (about 400×400 px, under 100 KB) so the page stays fast.
*/
const patrons = [
  { name: 'Dr. Muhammad Saud Khan',
    role: 'Chairperson',
    description: 'Chairs AUCIS and oversees its academic and strategic direction.',
    image: '/pictures/dr-saud.jpg',
    alt: 'Dr. Muhammad Saud Khan',
    
  },
  {
    name: 'Mustajab Hassan',
    role: 'Society Mentor',
    description: 'Mentors the society and guides its growth and direction.',
    image: '/pictures/mustajab-hussain.jpg',
    alt: 'Mustajab Hussain',
  },
]

const coreTeam = [
  {
    name: 'Abdul Rehman',
    role: 'President',
    description: 'Leads AUCIS, establishes its vision and represents the society.',
    image: '/picture/member.jpg',
  },
  {
    name: 'Tayyab',
    role: 'Vice President',
    description: 'Assists the President and oversees society operations.',
    image: '/picture/tayyab.jpg',
  },
  {
    name: 'Areeba Noor',
    role: 'Vice President',
    description: 'Supports leadership and coordinates society activities.',
    image: '/picture/areeba-noor.jpg',
  },
  {
    name: 'Jawad Mustafa',
    role: 'General Secretary',
    description: 'Manages official communication, records and administrative coordination.',
    image: '/picture/jawad mustafa.jpg',
  },
  {
    name: 'Samrana Abbas',
    role: 'General Secretary',
    description: 'Coordinates society programmes and supports administrative activities.',
    image: '/picture/samrana-abbass.jpg',
  },
]

export default function Team() {
    // One tree row per role, in the order they appear in coreTeam:
  // President → Vice Presidents → General Secretaries.
  const coreLevels = []
  coreTeam.forEach((person) => {
    const row = coreLevels.find((r) => r[0].role === person.role)
    if (row) row.push(person)
    else coreLevels.push([person])
  })

  return (
    <>
      <PageHeader
        eyebrow="Air University Computing & Innovation Society"
        title="The people behind"
        accent="AUCIS."
        intro="Meet the patrons, leadership and teams driving innovation, collaboration and excellence at AUCIS."
      />

      <section className="section container-page">
        <Reveal>
          <SectionHeading index={1} eyebrow="Society patrons" title="Our patrons." side
            description="The guidance and mentorship behind AUCIS." />
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {patrons.map((person, i) => (
            <Reveal key={person.name} delay={i * 80}>
              <PatronCard person={person}/>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section border-y border-line bg-soft">
        <div className="container-page">
          <Reveal>
            <SectionHeading index={2} eyebrow="Society leadership" title="Core team." side
              description="The leadership guiding the vision and direction of AUCIS." />
          </Reveal>
          <Reveal delay={80} className="mt-12">
            <CoreTree levels={coreLevels} />
          </Reveal>
        </div>
      </section>

      <section className="section container-page">
        <Reveal>
          <SectionHeading index={3} eyebrow="Our departments" title="Our teams." side
            description="Select a team to meet its leads, co-leads and members." />
        </Reveal>
        <Reveal delay={80} className="mt-10">
          <TeamAccordion />
        </Reveal>
      </section>
    </>
  )
}
