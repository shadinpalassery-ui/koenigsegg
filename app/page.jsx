'use client';

import { useEffect, useRef, useState } from 'react';

const logo = '/assets/koenigsegg-logo.png';
const cars = [
  {
    name: 'CCGT1', type: 'A TRIBUTE MADE REAL',
    description: 'A road-legal, track-ready endurance machine. The racing life it was always meant to live.',
    image: 'https://koenigsegg-cdn-g7eehhd6f0ewcaff.z02.azurefd.net/drupal/styles/1920x1400/azure/2026-08/000023.jpeg',
    alt: 'Koenigsegg CCGT1', url: 'https://www.koenigsegg.com/model/CCGT1',
  },
  {
    name: 'CC850', type: 'THE DRIVER’S DREAM',
    description: 'A timeless silhouette meets a transmission that gives the driver every choice.',
    image: 'https://koenigsegg-cdn-g7eehhd6f0ewcaff.z02.azurefd.net/drupal/styles/autox720/azure/2022-08/ac80a1f0b4c3bbf2_org.jpg',
    alt: 'Koenigsegg CC850', url: 'https://www.koenigsegg.com/model/cc850',
  },
  {
    name: 'GEMERA', type: 'THE MEGA GT',
    description: 'Four seats. A world-first powertrain. A new way to share the megacar experience.',
    image: 'https://koenigsegg-cdn-g7eehhd6f0ewcaff.z02.azurefd.net/drupal/styles/1920x1400/azure/2025-10/KenoZache_IMG_9853.jpg',
    alt: 'Koenigsegg Gemera', url: 'https://www.koenigsegg.com/model/gemera',
  },
  {
    name: 'JESKO ABSOLUT', type: 'THE FASTEST KOENIGSEGG EVER',
    description: 'A pursuit of ultimate speed, shaped by an obsession with aerodynamic efficiency.',
    image: 'https://koenigsegg-cdn-g7eehhd6f0ewcaff.z02.azurefd.net/drupal/styles/1000x1600/azure/2024-03/Pre-series%20Jesko%202.jpg',
    alt: 'Koenigsegg Jesko Absolut', url: 'https://www.koenigsegg.com/model/jesko-absolut',
  },
];

function splitWords(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) if (walker.currentNode.textContent.trim()) textNodes.push(walker.currentNode);
  textNodes.forEach((node) => {
    const fragment = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) fragment.append(document.createTextNode(part));
      else {
        const word = document.createElement('span');
        word.className = 'stagger-word';
        word.textContent = part;
        word.setAttribute('aria-hidden', 'true');
        fragment.append(word);
      }
    });
    node.parentNode.replaceChild(fragment, node);
  });
  element.setAttribute('aria-label', element.textContent.replace(/\s+/g, ' ').trim());
}

export default function HomePage() {
  const [active, setActive] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const introFinished = useRef(false);
  const pageRef = useRef(null);
  const currentCar = cars[active];

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finishIntro = () => {
      if (introFinished.current) return;
      introFinished.current = true;
      setIntroDone(true);
    };
    const fallback = window.setTimeout(finishIntro, 4200);
    const logoImage = pageRef.current?.querySelector('.preloader-logo');
    const startIntro = () => {
      if (introFinished.current) return;
      if (reduceMotion) return finishIntro();
      logoImage?.classList.add('play');
    };
    const onIntroAnimationEnd = (event) => {
      if (event.animationName === 'logo-intro') finishIntro();
    };

    logoImage?.addEventListener('load', startIntro);
    logoImage?.addEventListener('error', finishIntro);
    logoImage?.addEventListener('animationend', onIntroAnimationEnd);
    if (logoImage?.complete) logoImage.naturalWidth ? startIntro() : finishIntro();
    if (reduceMotion) finishIntro();

    const reveals = pageRef.current?.querySelectorAll('.reveal') || [];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    reveals.forEach((element) => observer.observe(element));

    let cancelled = false;
    let gsapContext;
    let gsapCore;
    let lenis;
    let ticker;
    if (!reduceMotion) {
      Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]).then(([gsapModule, scrollTriggerModule, lenisModule]) => {
        if (cancelled || !pageRef.current) return;
        const gsap = gsapModule.gsap;
        gsapCore = gsap;
        const ScrollTrigger = scrollTriggerModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);
        const headings = pageRef.current.querySelectorAll('.hero h1,.intro h2,.section-heading h2,.engineering-copy h2,.manifesto-copy h2,.heritage-title,.footer-top h2');
        headings.forEach(splitWords);

        gsapContext = gsap.context(() => {
          headings.forEach((heading) => {
            const words = heading.querySelectorAll('.stagger-word');
            if (heading.matches('.hero h1')) {
              gsap.fromTo(words, { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.09, ease: 'power3.out', delay: 0.55 });
            } else {
              gsap.fromTo(words, { yPercent: 115, opacity: 0 }, {
                yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.065, ease: 'power3.out',
                scrollTrigger: { trigger: heading, start: 'top 86%', once: true },
              });
            }
          });
          pageRef.current.querySelectorAll('.parallax').forEach((image) => {
            gsap.fromTo(image, { yPercent: -8, scale: 1.12 }, {
              yPercent: 8, scale: 1.12, ease: 'none',
              scrollTrigger: { trigger: image.closest('section'), start: 'top bottom', end: 'bottom top', scrub: 1.2 },
            });
          });
        }, pageRef);

        lenis = new lenisModule.default({ duration: 1.15, smoothWheel: true });
        lenis.on('scroll', () => ScrollTrigger.update());
        ticker = (time) => lenis.raf(time * 1000);
        gsap.ticker.add(ticker);
        gsap.ticker.lagSmoothing(0);
      }).catch(() => {
        // Native scrolling and the IntersectionObserver reveals remain available if motion imports fail.
      });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
      observer.disconnect();
      logoImage?.removeEventListener('load', startIntro);
      logoImage?.removeEventListener('error', finishIntro);
      logoImage?.removeEventListener('animationend', onIntroAnimationEnd);
      if (ticker) gsapCore?.ticker?.remove(ticker);
      gsapContext?.revert();
      lenis?.destroy();
    };
  }, []);

  const selectCar = (index) => setActive((index + cars.length) % cars.length);

  return (
    <div ref={pageRef}>
      <div className={`preloader${introDone ? ' done' : ''}`} aria-hidden="true">
        <img className="preloader-logo" src={logo} alt="" fetchPriority="high" />
      </div>
      <header className={`nav${introDone ? ' visible' : ''}`}>
        <a className="wordmark" href="#home" aria-label="Koenigsegg home"><img className="brand-logo" src={logo} alt="Koenigsegg" /></a>
        <nav className={menuOpen ? 'open' : ''}>
          <a href="#cars" onClick={() => setMenuOpen(false)}>Megacars</a><a href="#engineering" onClick={() => setMenuOpen(false)}>Technology</a><a href="#heritage" onClick={() => setMenuOpen(false)}>Our story</a>
        </nav>
        <a className="menu-link" href="#contact">Inquiries <span>↗</span></a>
        <button className="mobile-menu" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><i /><i /></button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-image image-wrap"><img className="parallax" src={cars[0].image} alt="Koenigsegg CCGT1, a modern tribute to the GT1 endurance racer" fetchPriority="high" /></div>
          <div className="hero-shade" />
          <div className="hero-copy"><p className="eyebrow">Ängelholm, Sweden · Est. 1994</p><h1>PERFORMANCE<br /><em>WITHOUT</em><br />COMPROMISE</h1><a className="discover" href="#cars"><span>Discover the CCGT1</span><b>↓</b></a></div>
          <div className="hero-bottom"><span>THE ENDURANCE RACER, REIMAGINED</span><span>01 / 04</span></div><div className="scroll-cue"><i />SCROLL TO EXPLORE</div>
        </section>

        <section className="intro section-pad"><p className="eyebrow reveal">A DIFFERENT KIND OF THINKING</p><h2 className="reveal">We make the impossible<br /><span>feel inevitable.</span></h2><p className="intro-note reveal">Independent thinking. Relentless engineering. Since 1994, every Koenigsegg has been an invitation to question what a car can be.</p></section>

        <section className="cars" id="cars">
          <div className="section-heading"><div><p className="eyebrow">THE MEGACARS</p><h2>Made to move<br /><em>you.</em></h2></div><div className="car-counter"><span>{String(active + 1).padStart(2, '0')}</span><i />04</div></div>
          <div className="car-stage"><div className="car-image image-wrap"><img key={currentCar.image} className="car-slide" src={currentCar.image} alt={currentCar.alt} loading="lazy" /></div>
            <div className="car-info"><p className="eyebrow">{currentCar.type}</p><h3>{currentCar.name}</h3><p>{currentCar.description}</p><a className="text-link" href={currentCar.url} target="_blank" rel="noreferrer">Explore the {currentCar.name} <span>↗</span></a></div>
            <div className="car-controls"><button className="car-arrow" aria-label="Previous car" onClick={() => selectCar(active - 1)}>←</button><div className="car-dots" role="tablist" aria-label="Choose a car">{cars.map((car, index) => <button key={car.name} className={`car-dot${active === index ? ' active' : ''}`} role="tab" aria-label={`Show ${car.name}`} aria-selected={active === index} onClick={() => selectCar(index)} />)}</div><button className="car-arrow" aria-label="Next car" onClick={() => selectCar(active + 1)}>→</button></div>
          </div><div className="car-rail"><span>{String(active + 1).padStart(2, '0')} — 04</span><div><i style={{ width: `${((active + 1) / cars.length) * 100}%` }} /></div><span>THE COLLECTION</span></div>
        </section>

        <section className="engineering" id="engineering"><div className="engineering-image image-wrap"><img className="parallax" src="https://koenigsegg-cdn-g7eehhd6f0ewcaff.z02.azurefd.net/drupal/styles/autox720/azure/2022-08/ac80a1f0b4c3bbf2_org.jpg" alt="Precision details of Koenigsegg engineering" loading="lazy" /></div><div className="engineering-copy"><p className="eyebrow reveal">ENGINEERING IS OUR ART</p><h2 className="reveal">The future<br />is <em>built.</em></h2><p className="reveal">Every component is an opportunity. To rethink. To refine. To move the line between what is and what could be.</p><a className="text-link reveal" href="https://www.koenigsegg.com/technology" target="_blank" rel="noreferrer">Explore our technology <span>↗</span></a></div><div className="engineering-index">01 <i /> LIGHT SPEED TRANSMISSION</div></section>

        <section className="numbers section-pad"><p className="eyebrow reveal">A NEW MEASURE OF POSSIBILITY</p><div className="numbers-grid"><article className="reveal"><strong>1600<span>+</span></strong><p>HORSEPOWER · E85</p><i /><small>Power, on your terms.</small></article><article className="reveal"><strong>1:1</strong><p>POWER TO WEIGHT</p><i /><small>Every kilogram has purpose.</small></article><article className="reveal"><strong>∞</strong><p>WAYS TO REIMAGINE</p><i /><small>Always asking what comes next.</small></article></div></section>

        <section className="manifesto"><div className="manifesto-image image-wrap"><img className="parallax" src="https://koenigsegg-cdn-g7eehhd6f0ewcaff.z02.azurefd.net/drupal/styles/1000x1600/azure/2024-03/Koenigsegg-CC850%205%20%281%29.jpeg" alt="A Koenigsegg CC850 viewed in dramatic light" loading="lazy" /></div><div className="manifesto-shade" /><div className="manifesto-copy"><p className="eyebrow reveal">THE KOENIGSEGG WAY</p><h2 className="reveal">No inherited<br />answers.<br /><em>No ordinary<br />ambition.</em></h2><a href="https://www.koenigsegg.com/about" className="text-link reveal" target="_blank" rel="noreferrer">Meet the people behind it <span>↗</span></a></div><span className="manifesto-side">INDEPENDENT BY DESIGN · ÄNGELHOLM, SWEDEN</span></section>

        <section className="heritage section-pad" id="heritage"><div className="heritage-top"><p className="eyebrow reveal">A LEGACY IN MOTION</p><span className="eyebrow">1994 — PRESENT</span></div><h2 className="heritage-title reveal">Built on a<br />bold <em>idea.</em></h2><div className="timeline"><article className="reveal"><span>1994</span><i /><h3>A dream takes shape</h3><p>Christian von Koenigsegg sets out to build the sports car of his imagination.</p></article><article className="reveal"><span>2002</span><i /><h3>The first Koenigsegg</h3><p>The CC8S enters production. A new voice in performance is heard.</p></article><article className="reveal"><span>2014</span><i /><h3>One to one</h3><p>The ONE:1 explores the extraordinary balance of power and weight.</p></article><article className="reveal"><span>NOW</span><i /><h3>Always becoming</h3><p>A new generation of megacars. The same independent spirit.</p></article></div><a className="text-link" href="https://www.koenigsegg.com/history" target="_blank" rel="noreferrer">Explore our history <span>↗</span></a></section>

        <footer id="contact"><div className="footer-top"><div><p className="eyebrow">THE SHOW MUST GO ON</p><h2>Keep looking<br /><em>forward.</em></h2></div><a className="footer-cta" href="https://www.koenigsegg.com/contact" target="_blank" rel="noreferrer">Start a conversation <span>↗</span></a></div><div className="footer-bottom"><a className="wordmark" href="#home" aria-label="Koenigsegg home"><img className="brand-logo" src={logo} alt="Koenigsegg" /></a><span>ÄNGELHOLM, SWEDEN</span><span>© 2026 KOENIGSEGG AUTOMOTIVE AB</span><a href="#home">BACK TO TOP ↑</a></div></footer>
      </main>
    </div>
  );
}
