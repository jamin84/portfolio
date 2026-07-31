import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles.css'

const projects = [
  {
    number: '01',
    name: 'PrepAI',
    domain: 'planprep.ai',
    url: 'https://planprep.ai',
    image: '/screenshots/planprep.png',
    preview: '/previews/planprep.gif',
    alt: 'PrepAI grocery planning website homepage',
    statement: 'Know where to shop before you leave.',
    description:
      'A smarter grocery planning experience that compares stores, prices, and coupons to turn one list into the best plan.',
    tags: ['Product', 'AI', 'Consumer'],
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
    tags: ['Publishing', 'Search', 'Data'],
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
    tags: ['AI Studio', 'Creative Tools', 'Platform'],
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

function Project({ project, index }) {
  const [hovered, setHovered] = useState(false)

  return (
    <article className={`project project--${project.tone}`} id={`project-${index + 1}`}>
      <div className="project__header reveal">
        <div className="project__index">
          <span>{project.number}</span>
          <span className="project__line" />
          <span>Selected work</span>
        </div>
        <a
          className="project__title-link"
          href={project.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${project.name} in a new tab`}
        >
          <h2>{project.name}</h2>
          <span className="round-arrow">
            <Arrow diagonal />
          </span>
        </a>
      </div>

      <a
        className={`site-frame reveal ${hovered ? 'is-hovered' : ''}`}
        href={project.url}
        target="_blank"
        rel="noreferrer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        aria-label={`Visit ${project.domain}`}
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
          />
          <img
            className="site-frame__image site-frame__image--secondary"
            src={hovered ? project.preview : project.image}
            alt=""
            aria-hidden="true"
          />
          <span className="site-frame__sheen" />
          <span className="site-frame__action">
            <span>View live site</span>
            <Arrow diagonal />
          </span>
          <span className="site-frame__hint">
            <i />
            Hover for animated tour
          </span>
          <span className="site-frame__progress" aria-hidden="true" />
        </div>
      </a>

      <div className="project__details reveal">
        <h3>{project.statement}</h3>
        <div className="project__meta">
          <p>{project.description}</p>
          <ul aria-label={`${project.name} categories`}>
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  )
}

export function App() {
  const cursorRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onPointerMove = (event) => {
      if (!cursorRef.current) return
      cursorRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible')
        })
      },
      { threshold: 0.12 },
    )

    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element))
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      revealObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  return (
    <>
      <div className="cursor" ref={cursorRef} aria-hidden="true" />
      <header className="nav-shell">
        <a className="monogram" href="#top" aria-label="Ben Van Wagner, home">
          BVW<span>®</span>
        </a>
        <button
          className="menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span>{menuOpen ? 'Close' : 'Menu'}</span>
          <i />
        </button>
        <nav id="site-nav" className={menuOpen ? 'is-open' : ''} aria-label="Main navigation">
          <a href="#work" onClick={() => setMenuOpen(false)}>
            Work
          </a>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            About
          </a>
          <a href="#footer" onClick={() => setMenuOpen(false)}>
            Links
          </a>
        </nav>
        <div className="status">
          <i />
          Building on the internet
        </div>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__eyebrow">
            <span>Ben Van Wagner</span>
            <span>Digital maker · 2026</span>
          </div>
          <div className="hero__title-wrap">
            <h1 id="hero-title">
              Ideas into
              <span className="hero__second-line">
                <em>
                  <Asterisk />
                </em>
                useful things.
              </span>
            </h1>
          </div>
          <div className="hero__footer">
            <p>
              I build focused digital products where technology, curiosity, and everyday
              usefulness meet.
            </p>
            <a href="#work" className="scroll-link">
              <span>Explore selected work</span>
              <Arrow />
            </a>
          </div>
          <div className="hero__orb hero__orb--one" />
          <div className="hero__orb hero__orb--two" />
        </section>

        <section className="work" id="work" aria-label="Selected projects">
          <div className="section-intro reveal">
            <p>Selected projects</p>
            <span>(03)</span>
            <p>Built for real people, out in the world.</p>
          </div>
          <div className="projects-grid">
            {projects.map((project, index) => (
              <Project key={project.name} project={project} index={index} />
            ))}
          </div>
        </section>

        <section className="about" id="about">
          <div className="about__kicker reveal">
            <span>About</span>
            <span>(A short version)</span>
          </div>
          <div className="about__content reveal">
            <Asterisk />
            <p>
              Ben is an independent builder creating useful, curious products across
              <span> AI, search, publishing, and consumer software.</span>
            </p>
          </div>
          <div className="about__aside reveal">
            <p>From zero to live.</p>
            <p>Strategy · Product · Design · Code</p>
          </div>
        </section>
      </main>

      <footer id="footer">
        <div className="footer__top">
          <p>Three products.<br />Plenty more ideas.</p>
          <a href="#top" className="back-to-top" aria-label="Back to top">
            <Arrow />
          </a>
        </div>
        <div className="footer__links">
          <span>© {new Date().getFullYear()} Ben Van Wagner</span>
          <div>
            <a
              href="https://www.linkedin.com/in/benvanwagner"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
              <Arrow diagonal />
            </a>
            {projects.map((project) => (
              <a key={project.domain} href={project.url} target="_blank" rel="noreferrer">
                {project.domain}
                <Arrow diagonal />
              </a>
            ))}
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
