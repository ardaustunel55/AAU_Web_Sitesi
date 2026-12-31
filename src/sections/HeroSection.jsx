import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Star } from 'lucide-react';
import InteractiveTerminal from '../components/InteractiveTerminal';
import siteInfo from '../data/site-info.json';
import statsData from '../data/statistics.json';
import { sanitizeExternalUrl } from '../utils/urlSecurity';

export default function HeroSection({ lang = 'tr', t, totalApps, onNavigate }) {
  const isTr = lang === 'tr';
  const wrapRef = useRef(null);
  const rafRef = useRef(null);

  const rotatingPhrases = isTr
    ? [
        'AAU halletsin.',
        `${totalApps} uygulama tek tıkta.`,
        `${statsData.presetProfiles} hazır kurulum profili.`,
        'tek komutla kur.',
      ]
    : [
        'Let AAU handle it.',
        `${totalApps} apps in one queue.`,
        `${statsData.presetProfiles} preset profiles.`,
        'One-line install.',
      ];

  const [phraseIdx, setPhraseIdx] = useState(0);
  const [phase, setPhase] = useState('in'); // in | out
  const [starred, setStarred] = useState(false);

  // Smooth fade-out -> swap -> fade-in on the second line only (clean white tone, no dots)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let swapTimer;
    const interval = window.setInterval(() => {
      setPhase('out');
      swapTimer = window.setTimeout(() => {
        setPhraseIdx((prev) => (prev + 1) % rotatingPhrases.length);
        setPhase('in');
      }, 360);
    }, 3400);
    return () => {
      window.clearInterval(interval);
      if (swapTimer) window.clearTimeout(swapTimer);
    };
  }, [rotatingPhrases.length]);

  useEffect(() => () => {
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
  }, []);

  const handleMouseMove = (e) => {
    if (window.innerWidth < 980) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      el.style.transform = `perspective(1100px) rotateY(${(relX * 5).toFixed(2)}deg) rotateX(${(relY * -4).toFixed(2)}deg)`;
      rafRef.current = null;
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (wrapRef.current) {
      wrapRef.current.style.transform = 'perspective(1100px) rotateY(0deg) rotateX(0deg)';
    }
  };

  const scrollToInstall = () => {
    const el = document.getElementById('install');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="home" className="hero-section">
      <div className="hero-glow" aria-hidden="true" />
      <div className="container">
        <div className="hero-grid">
          <div className="hero-content">
            <span className="eyebrow is-shimmer motion-rise">{t.hero.eyebrow}</span>

            <h1 className="hero-title motion-rise motion-delay-1">
              <span className="hero-title-static">
                {isTr ? 'Kurulumla sen uğraşma,' : 'Skip the setup hassle.'}
              </span>
              <span className="hero-rotate-slot">
                <span className={`hero-rotate-text ${phase === 'out' ? 'is-out' : 'is-in'}`}>
                  {rotatingPhrases[phraseIdx]}
                </span>
              </span>
            </h1>

            <p className="hero-subtitle motion-rise motion-delay-2">{t.hero.subtitle}</p>

            <div className="hero-actions motion-rise motion-delay-3">
              <button
                type="button"
                className="btn btn-primary btn-sheen"
                onClick={scrollToInstall}
              >
                <ArrowDown size={17} aria-hidden="true" />
                <span>{isTr ? 'Hızlı Kurulum' : 'Quick Install'}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate('features')}
              >
                <span>{t.hero.ctaExplore}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>

              <a
                className={`btn btn-secondary btn-star ${starred ? 'is-starred' : ''}`}
                href={sanitizeExternalUrl(siteInfo.desktopRepoUrl, '#')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setStarred(true)}
                aria-label={isTr ? "GitHub'da yıldızla" : 'Star on GitHub'}
              >
                <Star size={16} className="star-icon" aria-hidden="true" />
                <span>{isTr ? 'Yıldızla' : 'Star'}</span>
              </a>
            </div>

            <div className="hero-meta-row motion-rise motion-delay-4">
              <span className="hero-meta-item">
                <span className="hero-meta-dot" aria-hidden="true" />
                {totalApps} {t.install.stats.apps}
              </span>
              <span className="hero-meta-item">
                {statsData.presetProfiles} {t.install.stats.profiles}
              </span>
              <span className="hero-meta-item">PowerShell 5.1+</span>
            </div>
          </div>

          <div
            ref={wrapRef}
            className="hero-preview-wrap motion-rise motion-delay-2"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <InteractiveTerminal lang={lang} />
            <p className="hero-preview-caption">
              {isTr
                ? 'Gerçek arayüzün etkileşimli simülasyonu — menüye tıklayın veya 1–22 yazıp deneyin.'
                : 'Interactive simulation of the real UI — click a menu item or type 1–22 to try it.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
