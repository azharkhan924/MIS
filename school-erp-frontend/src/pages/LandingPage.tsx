import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import './LandingPage.css'

export function LandingPage() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')
  const [preloaderHidden, setPreloaderHidden] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)

  // Testimonial slider state
  const [testiIndex, setTestiIndex] = useState(0)
  const testimonials = [
    {
      stars: '★★★★★',
      quote: '"Minha International School has given my daughter more than an education — it has given her confidence, discipline and values that will stay with her for life."',
      avatar: 'F',
      name: 'Fatima Sheikh',
      role: 'Parent, Grade 3',
    },
    {
      stars: '★★★★★',
      quote: '"The teachers genuinely care. Every term I see real growth in my son — academically and as a person. The campus always feels safe and warm."',
      avatar: 'A',
      name: 'Aslam Qureshi',
      role: 'Parent, Grade 5',
    },
    {
      stars: '★★★★★',
      quote: '"I love how the school balances modern learning with our Islamic values. It feels like an extension of home — nurturing, respectful and inspiring."',
      avatar: 'R',
      name: 'Rukhsar Ahmed',
      role: 'Parent, Nursery',
    },
  ]

  // Gallery filters state
  const [galleryFilter, setGalleryFilter] = useState('all')
  const galleryData = [
    { cat: 'campus', label: 'Main Campus Entrance', h: 280, grad: 'linear-gradient(135deg,#0E2E56,#071D3A)' },
    { cat: 'events', label: 'Annual Prize Distribution', h: 340, grad: 'linear-gradient(135deg,#C89A2B,#9A7620)' },
    { cat: 'activities', label: 'Art & Craft Workshop', h: 230, grad: 'linear-gradient(135deg,#1a3a63,#071D3A)' },
    { cat: 'sports', label: 'Inter-House Sports Meet', h: 300, grad: 'linear-gradient(135deg,#E4C567,#C89A2B)' },
    { cat: 'annual', label: 'Annual Day Performance', h: 260, grad: 'linear-gradient(135deg,#0E2E56,#071D3A)' },
    { cat: 'campus', label: 'Smart Classroom', h: 250, grad: 'linear-gradient(135deg,#C89A2B,#9A7620)' },
    { cat: 'activities', label: 'Science Exhibition', h: 320, grad: 'linear-gradient(135deg,#1a3a63,#071D3A)' },
    { cat: 'events', label: 'Independence Day Celebration', h: 280, grad: 'linear-gradient(135deg,#E4C567,#C89A2B)' },
    { cat: 'sports', label: 'Athletics Day', h: 230, grad: 'linear-gradient(135deg,#0E2E56,#071D3A)' },
    { cat: 'campus', label: 'School Library', h: 300, grad: 'linear-gradient(135deg,#C89A2B,#9A7620)' },
    { cat: 'annual', label: 'Cultural Dance Showcase', h: 340, grad: 'linear-gradient(135deg,#1a3a63,#071D3A)' },
    { cat: 'activities', label: 'Islamic Studies Circle', h: 260, grad: 'linear-gradient(135deg,#E4C567,#C89A2B)' },
  ]

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxGrad, setLightboxGrad] = useState('')
  const [lightboxLabel, setLightboxLabel] = useState('')

  // FAQ accordion state (index of open item)
  const [faqOpenIdx, setFaqOpenIdx] = useState<number | null>(0)

  // Animated counters references
  const countersRef = useRef<Record<string, number>>({
    students: 0,
    teachers: 0,
    classrooms: 0,
    safety: 0,
    awards: 0,
    competitions: 0,
    olympiads: 0,
    results: 0,
  })
  const [counts, setCounts] = useState({
    students: 0,
    teachers: 0,
    classrooms: 0,
    safety: 0,
    awards: 0,
    competitions: 0,
    olympiads: 0,
    results: 0,
  })

  useEffect(() => {
    // Preloader timeout
    const t = setTimeout(() => setPreloaderHidden(true), 800)

    // Scroll listeners
    const handleScroll = () => {
      // Scrolled state for navbar
      if (window.scrollY > 60) {
        setScrolled(true)
      } else {
        setScrolled(false)
      }

      // Scroll progress indicator
      const h = document.documentElement
      const progress = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100
      setScrollProgress(progress)

      // Active section selector
      const sections = ['hero', 'why', 'about', 'academics', 'facilities', 'admissions', 'gallery', 'achievements', 'testimonials', 'news', 'faq', 'contact']
      let currentSection = 'hero'
      const scrollPos = window.scrollY + 140
      for (const sectionId of sections) {
        const el = document.getElementById(sectionId)
        if (el && el.offsetTop <= scrollPos) {
          currentSection = sectionId
        }
      }
      setActiveSection(currentSection)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    // Testimonials auto-cycling
    const testiInterval = setInterval(() => {
      setTestiIndex((prev) => (prev + 1) % testimonials.length)
    }, 5500)

    // Scroll Reveal (Intersection Observer)
    const revealEls = document.querySelectorAll('[data-reveal]')
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    )
    revealEls.forEach((el) => revealObserver.observe(el))

    // Counter animation trigger
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounters()
            countObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.2 }
    )
    const statsEl = document.querySelector('.about-stats')
    if (statsEl) countObserver.observe(statsEl)

    return () => {
      clearTimeout(t)
      window.removeEventListener('scroll', handleScroll)
      clearInterval(testiInterval)
      revealObserver.disconnect()
      countObserver.disconnect()
    }
  }, [])

  const animateCounters = () => {
    const targets = {
      students: 500,
      teachers: 30,
      classrooms: 15,
      safety: 100,
      awards: 24,
      competitions: 18,
      olympiads: 40,
      results: 98,
    }
    const duration = 1800
    const start = performance.now()

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)

      setCounts({
        students: Math.floor(eased * targets.students),
        teachers: Math.floor(eased * targets.teachers),
        classrooms: Math.floor(eased * targets.classrooms),
        safety: Math.floor(eased * targets.safety),
        awards: Math.floor(eased * targets.awards),
        competitions: Math.floor(eased * targets.competitions),
        olympiads: Math.floor(eased * targets.olympiads),
        results: Math.floor(eased * targets.results),
      })

      if (progress < 1) {
        requestAnimationFrame(tick)
      } else {
        setCounts(targets)
      }
    }
    requestAnimationFrame(tick)
  }

  // Smooth scroll helper
  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    setMobileMenuOpen(false)
    const target = document.getElementById(id)
    if (target) {
      const offset = 90
      const top = target.getBoundingClientRect().top + window.scrollY - offset
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  // Enquiry Form Submit Handler
  const [enquirySuccess, setEnquirySuccess] = useState(false)
  const handleEnquirySubmit = (e: FormEvent) => {
    e.preventDefault()
    setEnquirySuccess(true)
    const form = e.target as HTMLFormElement
    form.reset()
    setTimeout(() => setEnquirySuccess(false), 3000)
  }

  return (
    <div className="landing-root">
      {/* PRELOADER */}
      <div id="preloader" className={preloaderHidden ? 'hidden' : ''}>
        <div className="preload-emblem"><img src="/logo.png" alt="Minha Logo" /></div>
        <div className="preload-text">Minha International School</div>
        <div className="preload-bar"></div>
      </div>

      <div id="scroll-progress" style={{ width: `${scrollProgress}%` }}></div>

      {/* NAVBAR */}
      <header id="navbar" className={scrolled ? 'scrolled' : ''}>
        <div className="container nav-inner">
          <a href="#hero" onClick={(e) => handleAnchorClick(e, 'hero')} className="nav-logo">
            <img src="/logo.png" alt="Minha International School Logo" />
            <span className="nav-logo-text">
              <span className="l1">Minha</span>
              <span className="l2">International School</span>
            </span>
          </a>
          <nav className="nav-links">
            {[
              { id: 'hero', label: 'Home' },
              { id: 'about', label: 'About' },
              { id: 'academics', label: 'Academics' },
              { id: 'admissions', label: 'Admissions' },
              { id: 'gallery', label: 'Gallery' },
              { id: 'achievements', label: 'Achievements' },
              { id: 'news', label: 'News & Events' },
              { id: 'contact', label: 'Contact' },
            ].map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => handleAnchorClick(e, link.id)}
                className={activeSection === link.id ? 'active' : ''}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="nav-cta flex items-center gap-2">
            <Link to="/login" className="btn btn-primary" style={{ padding: '12px 22px', fontSize: '12px', borderRadius: '30px' }}>
              <span>School Portal</span>
            </Link>
            <a href="#admissions" onClick={(e) => handleAnchorClick(e, 'admissions')} className="btn btn-gold" style={{ padding: '12px 22px', fontSize: '12px', borderRadius: '30px' }}>
              <span>Admission Open</span>
            </a>
          </div>
          <div className="nav-burger" id="navBurger" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <span></span><span></span><span></span>
          </div>
        </div>
      </header>

      {/* MOBILE MENU */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`} id="mobileMenu">
        {[
          { id: 'hero', label: 'Home' },
          { id: 'about', label: 'About' },
          { id: 'academics', label: 'Academics' },
          { id: 'admissions', label: 'Admissions' },
          { id: 'gallery', label: 'Gallery' },
          { id: 'achievements', label: 'Achievements' },
          { id: 'news', label: 'News & Events' },
          { id: 'contact', label: 'Contact' },
        ].map((link) => (
          <a key={link.id} href={`#${link.id}`} onClick={(e) => handleAnchorClick(e, link.id)}>
            {link.label}
          </a>
        ))}
        <Link to="/login" className="btn btn-primary mt-4 w-4/5 text-center py-3">
          <span>School Portal</span>
        </Link>
      </div>

      {/* HERO */}
      <section id="hero">
        <div className="hero-bg-arch"></div>
        <div className="hero-pattern"></div>

        <div className="container">
          <div className="hero-grid">
            <div className="hero-copy" data-reveal="fade-left">
              <div className="eyebrow">Shalimar Colony, Mandsaur (M.P.)</div>
              <h1 className="hero-brandline">MINHA<span className="accent">INTERNATIONAL SCHOOL</span></h1>
              <div className="hero-motto">Knowledge <span className="dot"></span> Integrity <span className="dot"></span> Wisdom</div>
              <p className="hero-headline">"Building Character, Characterizing Education &amp; Inspiring Excellence."</p>
              <p className="hero-desc">Empowering young minds through quality education, Urdu &amp; Islamic values, discipline, creativity and modern learning — nurturing responsible, compassionate and confident global citizens.</p>
              <div className="hero-btns">
                <a href="#about" onClick={(e) => handleAnchorClick(e, 'about')} className="btn btn-primary">
                  <span>Explore School</span>
                </a>
                <a href="#admissions" onClick={(e) => handleAnchorClick(e, 'admissions')} className="btn btn-outline" style={{ color: 'var(--navy)', borderColor: 'rgba(7,29,58,.25)' }}>
                  <span>Admission Open</span>
                </a>
              </div>
            </div>

            <div className="hero-visual" data-reveal="scale">
              <div className="hero-photo-wrap">
                <div className="hero-glow-ring"></div>
                <div className="hero-photo-frame">
                  <img src="/hero-girl.jpg" alt="Smiling Minha International School student in uniform" />
                </div>

                <div className="float-card fc1"><span class="fc-icon">A</span>English Medium</div>
                <div className="float-card fc2"><span class="fc-icon">☾</span>Islamic Studies</div>
                <div className="float-card fc3"><span class="fc-icon">✎</span>Activity Learning</div>
                <div className="float-card fc4"><span class="fc-icon">✦</span>Character Building</div>
              </div>
            </div>
          </div>

          <div className="hero-strip animate-pulse" data-reveal>
            <div className="hero-strip-item"><span className="hsi-icon">📖</span><span className="hsi-text"><b>English Medium</b>Education</span></div>
            <div className="hero-strip-item"><span className="hsi-icon">☾</span><span className="hsi-text"><b>Urdu &amp; Islamic</b>Studies</span></div>
            <div className="hero-strip-item"><span className="hsi-icon">🎨</span><span className="hsi-text"><b>Activity Based</b>Learning</span></div>
            <div className="hero-strip-item"><span className="hsi-icon">🛡️</span><span className="hsi-text"><b>Safe &amp; Caring</b>Environment</span></div>
            <div className="hero-strip-item"><span className="hsi-icon">📈</span><span className="hsi-text"><b>Overall</b>Development</span></div>
          </div>
        </div>

        <div className="scroll-cue"><span>Scroll</span><div className="sc-line"></div></div>
      </section>

      {/* WHY CHOOSE US */}
      <section id="why" className="section-pad">
        <div className="container">
          <div className="center" data-reveal>
            <div className="eyebrow">Why Families Choose Us</div>
            <h2 className="section-title">An Education Rooted in<br />Excellence &amp; Values</h2>
            <div className="divider-orn"><span></span></div>
          </div>

          <div className="why-grid">
            <div className="why-card" data-reveal><div className="why-icon">📖</div><h3>English Medium Education</h3><p>A strong academic foundation delivered through modern, English-medium instruction aligned to national standards.</p></div>
            <div className="why-card" data-reveal><div class="why-icon">☾</div><h3>Urdu &amp; Islamic Studies</h3><p>Dedicated Urdu language and Islamic studies curriculum nurturing faith, identity and moral grounding.</p></div>
            <div className="why-card" data-reveal><div class="why-icon">🎨</div><h3>Activity Based Learning</h3><p>Hands-on, experiential lessons that turn curiosity into understanding across every subject.</p></div>
            <div className="why-card" data-reveal><div class="why-icon">💻</div><h3>Modern Smart Classrooms</h3><p>Interactive digital classrooms that bring lessons to life with technology-enabled teaching.</p></div>
            <div className="why-card" data-reveal><div class="why-icon">🎓</div><h3>Qualified Teachers</h3><p>An experienced, caring faculty dedicated to the academic and personal growth of every child.</p></div>
            <div className="why-card" data-reveal><div class="why-icon">✦</div><h3>Character Building</h3><p>A values-first culture instilling discipline, respect, compassion and integrity from an early age.</p></div>
            <div className="why-card" data-reveal><div class="why-icon">🛡️</div><h3>Safe Campus</h3><p>A secure, nurturing environment with vigilant supervision so every child can learn with confidence.</p></div>
            <div className="why-card" data-reveal><div class="why-icon">🏆</div><h3>Sports &amp; Cultural Activities</h3><p>A vibrant calendar of sports, arts and cultural events that build teamwork and self-expression.</p></div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" class="section-pad">
        <div className="islamic-pattern-overlay"></div>
        <div className="container about-grid">
          <div data-reveal="fade-left">
            <div className="eyebrow">About Minha International School</div>
            <h2 className="section-title">Nurturing Minds, Building Character, Inspiring Excellence</h2>
            <p className="section-sub">Minha International School is committed to providing quality education combined with Islamic values and modern teaching. We believe in building character, instilling discipline and inspiring excellence in every student who walks through our doors.</p>

            <div className="about-stats">
              <div className="stat-box"><div className="stat-num">{counts.students}</div><sup style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--gold-light)' }}>+</sup><div className="stat-label">Students</div></div>
              <div className="stat-box"><div className="stat-num">{counts.teachers}</div><sup style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--gold-light)' }}>+</sup><div className="stat-label">Teachers</div></div>
              <div className="stat-box"><div className="stat-num">{counts.classrooms}</div><sup style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--gold-light)' }}>+</sup><div className="stat-label">Smart Rooms</div></div>
              <div className="stat-box"><div className="stat-num">{counts.safety}</div><sup style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--gold-light)' }}>%</sup><div className="stat-label">Safe Campus</div></div>
            </div>
          </div>

          <div className="about-cards" data-reveal="fade-right">
            <div className="about-card">
              <h4>◈ Our Mission</h4>
              <p>To provide holistic education that empowers students academically, spiritually and socially — preparing them for a life of purpose and contribution.</p>
            </div>
            <div className="about-card">
              <h4>◈ Our Vision</h4>
              <p>To be a leading institution that shapes future leaders with strong values, sound knowledge and the skills to thrive in a changing world.</p>
            </div>
            <div className="about-card">
              <h4>◈ Our Values</h4>
              <p>Knowledge, Integrity, Wisdom, Respect, Compassion and Excellence — the six pillars that guide everything we do at Minha International School.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ACADEMICS */}
      <section id="academics" className="section-pad">
        <div className="container">
          <div className="center" data-reveal>
            <div className="eyebrow">Academic Programs</div>
            <h2 className="section-title">A Learning Journey for<br />Every Stage of Childhood</h2>
            <div className="divider-orn"><span></span></div>
          </div>

          <div className="academics-grid">
            <div className="acad-card" data-reveal><div className="acad-num">01</div><div className="acad-icon">🧸</div><h3>Playgroup</h3><p>Early sensory &amp; play activities</p></div>
            <div className="acad-card" data-reveal><div className="acad-num">02</div><div className="acad-icon">🎈</div><h3>Nursery</h3><p>Foundational language &amp; speech</p></div>
            <div className="acad-card" data-reveal><div className="acad-num">03</div><div className="acad-icon">✏️</div><h3>Kindergarten</h3><p>Pre-primary writing and reading</p></div>
            <div className="acad-card" data-reveal><div className="acad-num">04</div><div className="acad-icon">📘</div><h3>Primary</h3><p>Core curriculum and subjects</p></div>
            <div className="acad-card expand" data-reveal><div className="acad-num">05</div><div className="acad-icon">🎓</div><h3>Middle School</h3><p>Depth, discipline &amp; growth</p></div>
          </div>
        </div>
      </section>

      {/* FACILITIES */}
      <section id="facilities" className="section-pad">
        <div className="container">
          <div className="center" data-reveal>
            <div className="eyebrow">Campus &amp; Facilities</div>
            <h2 className="section-title">Everything a Child Needs<br />to Thrive</h2>
            <div className="divider-orn"><span></span></div>
          </div>

          <div className="fac-grid" data-reveal="scale">
            <div className="fac-item"><div className="fac-icon">💻</div><h4>Smart Classrooms</h4><p>Interactive digital learning</p></div>
            <div className="fac-item"><div className="fac-icon">🔬</div><h4>Science Lab</h4><p>Hands-on experimentation</p></div>
            <div className="fac-item"><div className="fac-icon">🖥️</div><h4>Computer Lab</h4><p>Digital literacy &amp; coding</p></div>
            <div className="fac-item"><div className="fac-icon">📚</div><h4>Library</h4><p>A world of books &amp; ideas</p></div>
            <div className="fac-item"><div className="fac-icon">🏃</div><h4>Sports Area</h4><p>Fitness &amp; team spirit</p></div>
            <div className="fac-item"><div className="fac-icon">🚌</div><h4>Transport</h4><p>Safe, monitored school routes</p></div>
            <div className="fac-item"><div className="fac-icon">📹</div><h4>CCTV Security</h4><p>Round-the-clock campus safety</p></div>
            <div className="fac-item"><div className="fac-icon">🕌</div><h4>Prayer Area</h4><p>A quiet space for reflection</p></div>
          </div>
        </div>
      </section>

      {/* ADMISSIONS */}
      <section id="admissions" className="section-pad">
        <div className="container">
          <div className="center" data-reveal>
            <div className="eyebrow">Admissions 2026–27</div>
            <h2 className="section-title">A Simple, Personal<br />Admission Journey</h2>
            <p className="section-sub center">From your first enquiry to your child's first day — we guide every family with care.</p>
            <div className="divider-orn"><span></span></div>
          </div>

          <div className="timeline">
            <div className="tl-step" data-reveal><div className="tl-num">1</div><h4>Apply</h4><p>Submit the admission enquiry form online or visit our front office.</p></div>
            <div className="tl-step" data-reveal><div class="tl-num">2</div><h4>Visit Campus</h4><p>Tour our classrooms, labs and facilities with our admissions team.</p></div>
            <div className="tl-step" data-reveal><div class="tl-num">3</div><h4>Interaction</h4><p>A friendly conversation with the child and parents to understand fit.</p></div>
            <div className="tl-step" data-reveal><div class="tl-num">4</div><h4>Confirmation</h4><p>Complete documentation and secure your child's seat for the session.</p></div>
          </div>

          <div className="admission-cta" data-reveal>
            <h3>Admissions open for <span>Playgroup to 12th</span> — Academic Session 2026–27.</h3>
            <a href="#contact" onClick={(e) => handleAnchorClick(e, 'contact')} className="btn btn-gold">
              <span>Apply Now</span>
            </a>
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="gallery" className="section-pad">
        <div className="container">
          <div className="center" data-reveal>
            <div className="eyebrow">Life at Minha</div>
            <h2 className="section-title">Moments From<br />Our Campus</h2>
            <div className="divider-orn"><span></span></div>
          </div>

          <div className="gallery-filters" data-reveal>
            {['all', 'campus', 'events', 'activities', 'sports', 'annual'].map((cat) => (
              <button
                key={cat}
                onClick={() => setGalleryFilter(cat)}
                className={`gfilter ${galleryFilter === cat ? 'active' : ''}`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          <div className="gallery-grid" id="galleryGrid">
            {galleryData
              .filter((g) => galleryFilter === 'all' || g.cat === galleryFilter)
              .map((g, idx) => (
                <div
                  key={idx}
                  className="g-item"
                  onClick={() => {
                    setLightboxGrad(g.grad)
                    setLightboxLabel(g.label)
                    setLightboxOpen(true)
                  }}
                  style={{ breakInside: 'avoid', marginBottom: '18px' }}
                >
                  <div
                    className="flex items-center justify-center rounded-xl overflow-hidden"
                    style={{ width: '100%', height: `${g.h}px`, background: g.grad }}
                  >
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#FFF9EF" strokeWidth="1">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                  </div>
                  <div className="g-overlay"><span>{g.label}</span></div>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* LIGHTBOX */}
      {lightboxOpen && (
        <div id="lightbox" className="open" onClick={() => setLightboxOpen(false)}>
          <span className="lightbox-close" onClick={() => setLightboxOpen(false)}>&times;</span>
          <div
            className="rounded-xl flex items-center justify-center border border-[#C89A2B]/40"
            style={{ width: 'min(500px, 90vw)', height: '360px', background: lightboxGrad }}
          >
            <span className="text-white font-[var(--font-accent)] text-lg">{lightboxLabel}</span>
          </div>
        </div>
      )}

      {/* ACHIEVEMENTS */}
      <section id="achievements" className="section-pad">
        <div className="container">
          <div className="center" data-reveal>
            <div className="eyebrow">Our Pride</div>
            <h2 className="section-title">Achievements &amp; Recognition</h2>
            <div className="divider-orn"><span></span></div>
          </div>

          <div className="ach-grid">
            <div className="ach-card" data-reveal><div className="ach-icon">🏆</div><h3>{counts.awards}</h3><p>Awards Won</p></div>
            <div className="ach-card" data-reveal><div className="ach-icon">🎖️</div><h3>{counts.competitions}</h3><p>Competitions</p></div>
            <div className="ach-card" data-reveal><div className="ach-icon">🥇</div><h3>{counts.olympiads}</h3><p>Olympiad Ranks</p></div>
            <div className="ach-card" data-reveal><div className="ach-icon">📊</div><h3>{counts.results}%</h3><p>Top Results</p></div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" class="section-pad">
        <div className="islamic-pattern-overlay"></div>
        <div className="container">
          <div className="center" data-reveal>
            <div className="eyebrow">Testimonials</div>
            <h2 className="section-title">What Our Families Say</h2>
          </div>

          <div className="testi-track-wrap" data-reveal>
            {testimonials.map((testi, idx) => (
              <div key={idx} className={`testi-slide ${testiIndex === idx ? 'active' : ''}`}>
                <div className="testi-stars">{testi.stars}</div>
                <p className="testi-quote">{testi.quote}</p>
                <div className="testi-person">
                  <div className="testi-avatar">{testi.avatar}</div>
                  <div>
                    <div className="testi-name">{testi.name}</div>
                    <div className="testi-role">{testi.role}</div>
                  </div>
                </div>
              </div>
            ))}
            <div className="testi-dots">
              {testimonials.map((_, idx) => (
                <span
                  key={idx}
                  onClick={() => setTestiIndex(idx)}
                  className={`testi-dot ${testiIndex === idx ? 'active' : ''}`}
                ></span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* NEWS */}
      <section id="news" className="section-pad">
        <div className="container">
          <div className="center" data-reveal>
            <div className="eyebrow">News &amp; Events</div>
            <h2 className="section-title">Latest From Our Campus</h2>
            <div className="divider-orn"><span></span></div>
          </div>

          <div className="news-grid">
            <div className="news-card" data-reveal>
              <div className="news-body">
                <span className="news-tag">Admissions</span>
                <div className="news-date">Session 2026–27</div>
                <h3>Admissions Now Open for Playgroup to 12th Grade</h3>
                <p>Applications are being accepted for the new academic session. Limited seats available across all grades.</p>
                <a href="#contact" onClick={(e) => handleAnchorClick(e, 'contact')} className="news-link">Enquire Now →</a>
              </div>
            </div>
            <div className="news-card" data-reveal>
              <div className="news-body">
                <span className="news-tag">Announcement</span>
                <div className="news-date">Upcoming</div>
                <h3>Annual Day Celebrations Coming Soon</h3>
                <p>Our students are preparing a vibrant showcase of cultural performances, awards and family activities.</p>
                <a href="#contact" onClick={(e) => handleAnchorClick(e, 'contact')} className="news-link">Learn More →</a>
              </div>
            </div>
            <div className="news-card" data-reveal>
              <div className="news-body">
                <span className="news-tag">Circular</span>
                <div className="news-date">Ongoing</div>
                <h3>Orientation Program for New Parents</h3>
                <p>Join us for a campus tour and orientation session to learn about our curriculum and school life.</p>
                <a href="#contact" onClick={(e) => handleAnchorClick(e, 'contact')} className="news-link">Read Circular →</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section-pad">
        <div className="container">
          <div className="center" data-reveal>
            <div className="eyebrow">Frequently Asked</div>
            <h2 className="section-title">Common Questions</h2>
            <div className="divider-orn"><span></span></div>
          </div>

          <div className="faq-list" data-reveal>
            {[
              { q: 'What grades does Minha International School offer?', a: 'We currently offer education from Playgroup through 12th Grade, with complete facilities for high school students.' },
              { q: 'Is the medium of instruction English?', a: 'Yes. Our core curriculum is delivered in English medium, alongside dedicated Urdu language and Islamic Studies classes.' },
              { q: 'How do I apply for admission?', a: 'Simply fill out the admission enquiry form on our website or visit our campus office in Shalimar Colony, Mandsaur. Our team will guide you through the remaining steps.' },
              { q: 'Does the school provide transport facilities?', a: 'Yes, we offer safe and monitored transportation covering key areas of Mandsaur. Contact our office for route details.' },
              { q: 'What safety measures are in place on campus?', a: 'Our campus is fully CCTV monitored with controlled entry points and trained staff, ensuring a safe and caring environment throughout the school day.' },
            ].map((faq, idx) => (
              <div key={idx} className={`faq-item ${faqOpenIdx === idx ? 'open' : ''}`}>
                <div className="faq-q" onClick={() => setFaqOpenIdx(faqOpenIdx === idx ? null : idx)}>
                  <h4>{faq.q}</h4>
                  <span className="faq-icon"></span>
                </div>
                <div className="faq-a" style={{ maxHeight: faqOpenIdx === idx ? '150px' : '0' }}>
                  <p>{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="section-pad">
        <div className="islamic-pattern-overlay"></div>
        <div className="container">
          <div className="center" data-reveal>
            <div className="eyebrow">Get in Touch</div>
            <h2 className="section-title">We'd Love to Welcome<br />Your Family</h2>
            <div className="divider-orn"><span></span></div>
          </div>

          <div className="contact-grid">
            <div data-reveal="fade-left">
              <div className="contact-info-list">
                <div className="ci-item"><div className="ci-icon">📞</div><div><h5>Call Us</h5><p>7470724809</p></div></div>
                <div className="ci-item"><div className="ci-icon">✉️</div><div><h5>Email Us</h5><p>info@minhainternationalschool.edu.in</p></div></div>
                <div className="ci-item"><div className="ci-icon">📍</div><div><h5>Visit Us</h5><p>Shalimar Colony, Mandsaur (M.P.)</p></div></div>
                <div className="ci-item"><div className="ci-icon">💬</div><div><h5>WhatsApp</h5><p>Chat with our admissions team</p></div></div>
              </div>
              <div className="map-embed">
                <iframe src="https://www.google.com/maps?q=Shalimar%20Colony%2C%20Mandsaur%2C%20Madhya%20Pradesh&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Minha International School Location"></iframe>
              </div>
            </div>

            <form className="contact-form" data-reveal="fade-right" id="enquiryForm" onSubmit={handleEnquirySubmit}>
              <div className="form-row">
                <div className="form-group"><label>Parent Name</label><input type="text" placeholder="Your full name" required /></div>
                <div className="form-group"><label>Child Name</label><input type="text" placeholder="Child's full name" /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Phone Number</label><input type="tel" placeholder="+91" required /></div>
                <div className="form-group"><label>Applying for Grade</label>
                  <select className="bg-[#071D3A]">
                    <option>Playgroup</option><option>Nursery</option><option>Kindergarten</option>
                    <option>Primary</option><option>Middle School</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Email Address</label><input type="email" placeholder="you@example.com" /></div>
              <div className="form-group"><label>Message</label><textarea placeholder="Tell us about your enquiry..."></textarea></div>
              <div style={{ display: 'block' }}>
                <button type="submit" className="btn btn-gold form-submit w-full py-3.5">
                  <span>{enquirySuccess ? 'Thank you! Enquiry Submitted.' : 'Submit Enquiry'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="container">
          <div className="footer-top">
            <div>
              <div className="footer-brand">
                <img src="/logo.png" alt="Minha International School" />
                <div className="footer-brand-text"><div className="l1">Minha</div><div className="l2">International School</div></div>
              </div>
              <p className="footer-desc">Nurturing young minds to become responsible, compassionate and confident global citizens — through knowledge, integrity and wisdom.</p>
            </div>

            <div className="footer-col">
              <h5>Quick Links</h5>
              <ul>
                <li><a href="#about" onClick={(e) => handleAnchorClick(e, 'about')}>→ About Us</a></li>
                <li><a href="#academics" onClick={(e) => handleAnchorClick(e, 'academics')}>→ Academics</a></li>
                <li><a href="#gallery" onClick={(e) => handleAnchorClick(e, 'gallery')}>→ Gallery</a></li>
                <li><a href="#news" onClick={(e) => handleAnchorClick(e, 'news')}>→ News &amp; Events</a></li>
                <li><a href="#faq" onClick={(e) => handleAnchorClick(e, 'faq')}>→ FAQ</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h5>Admissions</h5>
              <ul>
                <li><a href="#admissions" onClick={(e) => handleAnchorClick(e, 'admissions')}>→ How to Apply</a></li>
                <li><a href="#academics" onClick={(e) => handleAnchorClick(e, 'academics')}>→ Grade Levels</a></li>
                <li><a href="#facilities" onClick={(e) => handleAnchorClick(e, 'facilities')}>→ Facilities</a></li>
                <li><a href="#contact" onClick={(e) => handleAnchorClick(e, 'contact')}>→ Enquiry Form</a></li>
              </ul>
            </div>

            <div className="footer-col footer-newsletter">
              <h5>Stay Updated</h5>
              <p>Join our newsletter for admissions news &amp; campus updates.</p>
              <div className="newsletter-input">
                <input type="email" placeholder="Your email" required />
                <button type="button" onClick={() => alert('Successfully joined newsletter!')}>Join</button>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <div>© 2026 Minha International School, Mandsaur. All rights reserved.</div>
            <div className="footer-bottom-links">
              <a href="#hero" onClick={(e) => handleAnchorClick(e, 'hero')}>Privacy Policy</a>
              <a href="#hero" onClick={(e) => handleAnchorClick(e, 'hero')}>Terms</a>
            </div>
          </div>
        </div>
      </footer>

      {/* FLOAT BUTTONS */}
      <button
        id="back-to-top"
        className={window.scrollY > 600 ? 'show' : ''}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        ↑
      </button>
      <a id="whatsapp-float" href="https://wa.me/917470724809" target="_blank" aria-label="Chat on WhatsApp">☏</a>
    </div>
  )
}
