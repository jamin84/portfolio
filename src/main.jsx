import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles.css'

const resumeUrl = '/assets/cv-benjamin-van-wagner.pdf'

const proofPoints = [
  { metric: '5 days → 1 day', label: 'Attestation-tree creation cycle' },
  { metric: '2 weeks → 2 hours', label: 'Prior-authorization processing workflow' },
  { metric: '30% faster', label: 'Critical React rendering workflows' },
  { metric: '4 of 5 promoted', label: 'Engineers developed and advocated for' },
]

const caseStudies = [
  {
    number: '01',
    title: 'Modernizing a customer-facing healthcare platform on AWS',
    problem:
      'A customer-facing prior-authorization application needed to move from legacy systems to AWS while internal healthcare platforms continued to ship and operate reliably.',
    scope:
      'Led a distributed team of five full-stack engineers responsible for the application and internal healthcare platforms.',
    decisions:
      'Directed the year-long migration, coordinated dependencies across service and infrastructure teams, and stayed involved in architecture, production delivery, and operational health.',
    outcome:
      'Completed the platform modernization while maintaining ownership of production support through primary and secondary on-call rotations, application logging, and PagerDuty.',
    technologies: ['TypeScript', 'C#', 'AWS modernization', 'On-call operations'],
  },
  {
    number: '02',
    title: 'Improving performance in critical React workflows',
    problem:
      'Legacy component architecture was slowing critical workflows in a customer-facing React application.',
    scope:
      'Led the engineering team while remaining hands-on in frontend architecture, technical decisions, and code quality.',
    decisions:
      'Focused the work on targeted component refactoring and memoization, measuring improvements in the workflows that mattered most.',
    outcome: 'Improved rendering performance in critical React workflows by 30%.',
    technologies: ['React', 'Frontend architecture', 'Performance', 'Code quality'],
  },
  {
    number: '03',
    title: 'Building a team where engineers could grow',
    problem:
      'A five-person distributed team needed clear expectations, meaningful ownership, and individual paths for growth.',
    scope:
      'Led the team through structured feedback, individual growth planning, and ongoing technical and delivery coaching.',
    decisions:
      'Created clarity around outcomes and standards, trusted engineers with ownership, and paired autonomy with direct advocacy for expanded responsibility.',
    outcome:
      'Successfully advocated for promotions for four of the five engineers; one engineer was promoted twice.',
    technologies: ['Team development', 'Distributed leadership', 'Technical standards', 'Ownership'],
  },
]

const projects = [
  {
    number: '01',
    name: 'PlanPrep',
    domain: 'planprep.ai',
    url: 'https://planprep.ai',
    image: '/screenshots/planprep.png',
    preview: '/previews/planprep.gif',
    alt: 'PlanPrep grocery planning product showing a personalized weekly shopping plan',
    statement: 'Know where to shop before you leave.',
    description:
      'PlanPrep ingests purchase history, learns recurring shopping patterns, and generates personalized, store-optimized shopping plans.',
    facts: [
      ['Role', 'Solo product design, architecture, engineering, deployment, and operations'],
      ['Stack', 'React, Node.js, PostgreSQL, Render'],
      ['Infrastructure', 'Managed PostgreSQL, automated deployments, cron jobs, and background workers'],
      ['Status', 'Live product'],
    ],
    tags: ['Product engineering', 'Full-stack systems', 'Production operations'],
    tone: 'mint',
  },
  {
    number: '02',
    name: 'Is Left Handed',
    domain: 'islefthanded.com',
    url: 'https://www.islefthanded.com',
    image: '/screenshots/islefthanded.png',
    preview: '/previews/islefthanded.gif',
    alt: 'Is Left Handed evidence-first profile search homepage',
    statement: 'The internet’s handiest question, answered.',
    description:
      'An evidence-first directory for checking the handedness of celebrities, athletes, musicians, and public figures.',
    facts: [
      ['Role', 'Independent product design and engineering'],
      ['Challenge', 'Turning fragmented public evidence into a clear, searchable directory'],
      ['Demonstrates', 'Search, structured content, and evidence-led product design'],
      ['Status', 'Live product'],
    ],
    tags: ['Publishing', 'Search', 'Structured data'],
    tone: 'acid',
  },
  {
    number: '03',
    name: 'Forray',
    domain: 'forray.ai',
    url: 'https://forray.ai',
    image: '/screenshots/forray.png',
    preview: '/previews/forray.gif',
    alt: 'Forray multi-model AI studio homepage',
    statement: 'Run every model. Compare instantly.',
    description:
      'A unified AI studio for running leading creative models in parallel and comparing the results side by side.',
    facts: [
      ['Role', 'Independent product design and engineering'],
      ['Challenge', 'Making different creative-model outputs easy to run and compare in one workflow'],
      ['Demonstrates', 'AI product design, workflow orchestration, and interface systems'],
      ['Status', 'Live product'],
    ],
    tags: ['AI workflows', 'Creative tools', 'Product systems'],
    tone: 'lime',
  },
]

function Arrow({ diagonal = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={diagonal ? 'arrow arrow--diagonal' : 'arrow'}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function Asterisk() {
  return (
    <svg className="asterisk" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 2v28M4 9l24 14M28 9 4 23" />
    </svg>
  )
}

function ActionLink({ children, className = '', external = false, ...props }) {
  return (
    <a
      className={`action-link ${className}`.trim()}
      {...props}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      <span>{children}</span>
      <Arrow diagonal={external} />
    </a>
  )
}

function LeadershipCard({ study }) {
  return (
    <article className="case-study reveal">
      <p className="case-study__number">Case study {study.number}</p>
      <h3>{study.title}</h3>
      <dl>
        <div>
          <dt>The problem</dt>
          <dd>{study.problem}</dd>
        </div>
        <div>
          <dt>Scope &amp; role</dt>
          <dd>{study.scope}</dd>
        </div>
        <div>
          <dt>Leadership &amp; technical decisions</dt>
          <dd>{study.decisions}</dd>
        </div>
        <div>
          <dt>Outcome</dt>
          <dd>{study.outcome}</dd>
        </div>
      </dl>
      <ul className="tag-list" aria-label={`${study.title} technologies and operating concerns`}>
        {study.technologies.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>
    </article>
  )
}

function Project({ project, motionAllowed }) {
  const [hovered, setHovered] = useState(false)
  const previewActive = motionAllowed && hovered

  return (
    <article className={`project project--${project.tone}`}>
      <div className="project__header reveal">
        <div className="project__index">
          <span>{project.number}</span>
          <span className="project__line" />
          <span>Independent product</span>
        </div>
        <a
          className="project__title-link"
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.name} in a new tab`}
        >
          <h3>{project.name}</h3>
          <span className="round-arrow">
            <Arrow diagonal />
          </span>
        </a>
      </div>

      <a
        className={`site-frame reveal ${previewActive ? 'is-hovered' : ''}`}
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        <div className="site-frame__topbar">
          <div className="traffic-lights" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <span>{project.domain}</span>
          <span className="secure-dot">Live</span>
        </div>
        <div className="site-frame__viewport">
          <img
            className="site-frame__image site-frame__image--primary"
            src={project.image}
            alt={project.alt}
            width="1440"
            height="960"
            loading="lazy"
            decoding="async"
          />
          {previewActive && (
            <img
              className="site-frame__image site-frame__image--secondary"
              src={project.preview}
              alt=""
              aria-hidden="true"
              width="720"
              height="405"
            />
          )}
          <span className="site-frame__sheen" aria-hidden="true" />
          <span className="site-frame__action">
            <span>View live product</span>
            <Arrow diagonal />
          </span>
          {motionAllowed && (
            <span className="site-frame__hint">
              <i />
              Hover for animated tour
            </span>
          )}
          <span className="site-frame__progress" aria-hidden="true" />
        </div>
      </a>

      <div className="project__details reveal">
        <h4>{project.statement}</h4>
        <p className="project__description">{project.description}</p>
        <dl className="project__facts">
          {project.facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <ul className="tag-list" aria-label={`${project.name} capabilities`}>
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>
    </article>
  )
}

export function App() {
  const cursorRef = useRef(null)
  const navigationRef = useRef(null)
  const [motionAllowed, setMotionAllowed] = useState(false)

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotionPreference = () => setMotionAllowed(!motionQuery.matches)
    updateMotionPreference()
    motionQuery.addEventListener('change', updateMotionPreference)

    const onPointerMove = (event) => {
      if (!cursorRef.current || motionQuery.matches) return
      cursorRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible')
        })
      },
      { threshold: 0.08 },
    )

    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element))
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      revealObserver.disconnect()
      motionQuery.removeEventListener('change', updateMotionPreference)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  const closeNavigation = () => navigationRef.current?.removeAttribute('open')

  return (
    <>
      <div className="cursor" ref={cursorRef} aria-hidden="true" />
      <header className="nav-shell">
        <a className="monogram" href="#top" aria-label="BVW® — Ben Van Wagner, home">
          BVW<span>®</span>
        </a>
        <details className="navigation" ref={navigationRef}>
          <summary>Menu</summary>
          <nav aria-label="Main navigation">
            <a href="#leadership" onClick={closeNavigation}>Leadership</a>
            <a href="#products" onClick={closeNavigation}>Products</a>
            <a href="#about" onClick={closeNavigation}>About</a>
            <a href="#contact" onClick={closeNavigation}>Contact</a>
          </nav>
        </details>
        <div className="status">
          <i />
          Open to remote leadership roles
        </div>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__eyebrow">
            <span>Ben Van Wagner</span>
            <span>Senior Engineering Manager · Product &amp; Platform Engineering</span>
          </div>
          <div className="hero__content">
            <div className="hero__title-wrap">
              <h1 id="hero-title">
                I build strong teams
                <span className="hero__second-line">
                  <em><Asterisk /></em>
                  and useful software.
                </span>
              </h1>
            </div>
            <div className="hero__summary">
              <p>
                Engineering leader with 15+ years in software and 9+ years leading distributed
                teams across healthcare technology, customer-facing web products, and consumer
                streaming. I stay close to React architecture, cloud delivery, code quality, and
                production operations while creating the clarity and autonomy teams need to do
                their best work.
              </p>
              <p className="hero__availability">
                Open to remote Senior Engineering Manager and select Director opportunities in
                healthtech, product engineering, and AI-forward companies.
              </p>
              <div className="hero__actions" aria-label="Contact and resume links">
                <ActionLink href={resumeUrl} className="action-link--primary" external>
                  View Resume
                </ActionLink>
                <ActionLink href="mailto:ben.vanwagner@gmail.com" className="action-link--secondary">
                  Email Ben
                </ActionLink>
                <ActionLink
                  href="https://linkedin.com/in/benvanwagner"
                  className="action-link--quiet"
                  external
                >
                  LinkedIn
                </ActionLink>
              </div>
            </div>
          </div>
          <div className="hero__orb hero__orb--one" aria-hidden="true" />
          <div className="hero__orb hero__orb--two" aria-hidden="true" />
        </section>

        <section className="proof" aria-labelledby="proof-title">
          <div className="proof__heading">
            <p id="proof-title">Selected outcomes</p>
            <span>Leadership measured in team and product impact</span>
          </div>
          <dl className="proof__grid">
            {proofPoints.map((point) => (
              <div key={point.metric} className="proof__item">
                <dt>{point.metric}</dt>
                <dd>{point.label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="leadership" id="leadership" aria-labelledby="leadership-title">
          <div className="section-heading reveal">
            <div>
              <p>Professional experience</p>
              <h2 id="leadership-title">Selected leadership work</h2>
            </div>
            <p>
              Anonymized examples of leading people, architecture, modernization, and production
              delivery in customer-facing systems.
            </p>
          </div>
          <div className="case-studies">
            {caseStudies.map((study) => (
              <LeadershipCard key={study.number} study={study} />
            ))}
          </div>
        </section>

        <section className="work" id="products" aria-labelledby="products-title">
          <div className="section-heading reveal">
            <div>
              <p>Independent work · 03 products</p>
              <h2 id="products-title">Independent products</h2>
            </div>
            <p>
              I still design, build, deploy, and operate software independently. These products
              keep me close to the technical and product decisions engineering teams make every day.
            </p>
          </div>
          <div className="projects-grid">
            {projects.map((project) => (
              <Project key={project.name} project={project} motionAllowed={motionAllowed} />
            ))}
          </div>
        </section>

        <section className="about" id="about" aria-labelledby="about-title">
          <div className="about__kicker reveal">
            <span>About</span>
            <span>Leadership grounded in the work</span>
          </div>
          <div className="about__content reveal">
            <Asterisk />
            <h2 id="about-title">An engineering leader who still builds.</h2>
            <p>
              Ben is an engineering leader with 15+ years in software and 9+ years building and
              leading distributed teams across healthcare technology and consumer streaming. He
              has led teams of 5–13 engineers, directly and through tech leads, while staying close
              to frontend architecture, cloud modernization, code quality, and production delivery.
            </p>
            <p>
              His leadership style centers on creating clarity, giving engineers meaningful
              ownership, maintaining high technical standards, and helping people grow into larger roles.
            </p>
          </div>
          <div className="about__aside reveal">
            <p>Leadership · Architecture · Product delivery · Team development</p>
          </div>
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-title">
          <div className="contact__content reveal">
            <p className="contact__eyebrow">The next chapter</p>
            <h2 id="contact-title">Let’s build the next useful thing.</h2>
            <p>
              I’m exploring remote Senior Engineering Manager and select Director opportunities
              where I can lead strong teams while staying close to architecture, product delivery,
              and production systems.
            </p>
          </div>
          <div className="contact__actions reveal" aria-label="Contact and resume links">
            <ActionLink href="mailto:ben.vanwagner@gmail.com" className="action-link--primary">
              Email Ben
            </ActionLink>
            <ActionLink href={resumeUrl} className="action-link--secondary" external>
              View Resume
            </ActionLink>
            <ActionLink href="https://linkedin.com/in/benvanwagner" external>
              LinkedIn
            </ActionLink>
          </div>
        </section>
      </main>

      <footer id="footer">
        <div className="footer__top">
          <p>Engineering leadership,<br />grounded in the work.</p>
          <a href="#top" className="back-to-top" aria-label="Back to top">
            <Arrow />
          </a>
        </div>
        <div className="footer__links">
          <span>© {new Date().getFullYear()} Ben Van Wagner · benvanwagner.com</span>
          <div>
            <a href="mailto:ben.vanwagner@gmail.com">Email</a>
            <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
              Resume<Arrow diagonal />
            </a>
            <a
              href="https://linkedin.com/in/benvanwagner"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn<Arrow diagonal />
            </a>
            <a href="https://planprep.ai" target="_blank" rel="noopener noreferrer">
              planprep.ai<Arrow diagonal />
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}

if (typeof document !== 'undefined') {
  const container = document.getElementById('root')
  const application = (
    <StrictMode>
      <App />
    </StrictMode>
  )

  if (container.hasChildNodes()) {
    hydrateRoot(container, application)
  } else {
    createRoot(container).render(application)
  }
}
