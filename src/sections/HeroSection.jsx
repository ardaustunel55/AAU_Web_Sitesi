import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Star,
  Terminal,
} from 'lucide-react';
import InteractiveTerminal from '../components/InteractiveTerminal';
import siteInfo from '../data/site-info.json';
import statsData from '../data/statistics.json';
import { sanitizeExternalUrl } from '../utils/urlSecurity';

export default function HeroSection({ lang = 'tr', t, totalApps, onNavigate }) {
  const isTr = lang === 'tr';
  const wrapRef = useRef(null);
  const rafRef = useRef(null);
  const menuRef = useRef(null);

  const rotatingSlides = isTr
    ? [
        { top: 'Kurulumla sen uğraşma,', bottom: 'AAU halletsin.' },
        { top: 'Format sonrası tek tek değil,', bottom: `${totalApps} uygulama tek tıkta.` },
        { top: 'Tek tek seçmeye son,', bottom: `${statsData.presetProfiles} hazır kurulum profili.` },
        { top: 'Hızlı, temiz ve güvenli,', bottom: 'tek komutla kur.' },
      ]
    : [
        { top: 'Skip the setup hassle.', bottom: 'Let AAU handle it.' },
        { top: 'No manual downloads.', bottom: `${totalApps} apps in one queue.` },
        { top: 'Pick once, deploy all.', bottom: `${statsData.presetProfiles} preset profiles.` },
        { top: 'Fast, clean, open source.', bottom: 'One-line install.' },
      ];

  const [phraseIdx, setPhraseIdx] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [starred, setStarred] = useState(false);

  // #3 Smooth rotating full two-line headline
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = window.setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % rotatingSlides.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [rotatingSlides.length]);

  // Close dropdown menu on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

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

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(siteInfo.installCommand);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = siteInfo.installCommand;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const scrollToInstall = () => {
    setMenuOpen(false);
    const el = document.getElementById('install');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="home" className="hero-section">
      <div className="hero-glow" aria-hidden="true" />
      <div className="container">
        <div className="hero-grid">
          <div className="hero-content">
            {/* #13 Text reveal + #14 Shimmer eyebrow */}
            <span className="eyebrow is-shimmer motion-rise">{t.hero.eyebrow}</span>

            {/* #3 Rotating full headline (clean white tone, no dots) */}
            <h1 className="hero-title motion-rise motion-delay-1">
              <span key={`${lang}-${phraseIdx}`} className="hero-rotate-slide">
                <span className="hero-rotate-top">{rotatingSlides[phraseIdx].top}</span>
                <span className="hero-rotate-bottom">{rotatingSlides[phraseIdx].bottom}</span>
              </span>
            </h1>

            <p className="hero-subtitle motion-rise motion-delay-2">{t.hero.subtitle}</p>

            {/* #15 Live sheen CTA + #16 Dropdown menu + #18 Animated Star button */}
            <div className="hero-actions motion-rise motion-delay-3">
              <div
                ref={menuRef}
                className={`install-menu-wrap ${menuOpen ? 'is-open' : ''}`}
              >
                <button
                  type="button"
                  className="btn btn-primary btn-sheen"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  onClick={() => setMenuOpen((prev) => !prev)}
                >
                  <Terminal size={17} aria-hidden="true" />
                  <span>{isTr ? 'Hızlı Kurulum' : 'Quick Install'}</span>
                  <ChevronDown size={16} className="install-menu-chevron" aria-hidden="true" />
                </button>

                {menuOpen && (
                  <div className="install-menu-popover" role="menu">
                    <button
                      type="button"
                      role="menuitem"
                      className={`install-menu-item ${copied ? 'is-success' : ''}`}
                      onClick={handleCopyCommand}
                    >
                      <span className="install-menu-icon" aria-hidden="true">
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                      </span>
                      <span>
                        {copied
                          ? isTr
                            ? 'Komut Kopyalandı!'
                            : 'Command Copied!'
                          : isTr
                            ? 'PowerShell Komutunu Kopyala'
                            : 'Copy PowerShell Command'}
                        <small>irm .../Start-AAU.ps1 | iex</small>
                      </span>
                    </button>

                    <a
                      role="menuitem"
                      className="install-menu-item"
                      href={sanitizeExternalUrl(
                        `${siteInfo.desktopRepoUrl}/releases/latest`,
                        '#'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span className="install-menu-icon" aria-hidden="true">
                        <Download size={14} />
                      </span>
                      <span>
                        {isTr
                          ? `Son Sürüm (v${siteInfo.version})`
                          : `Latest Release (v${siteInfo.version})`}
                        <small>GitHub Releases</small>
                      </span>
                    </a>

                    <button
                      type="button"
                      role="menuitem"
                      className="install-menu-item"
                      onClick={scrollToInstall}
                    >
                      <span className="install-menu-icon" aria-hidden="true">
                        <ArrowRight size={14} />
                      </span>
                      <span>
                        {isTr ? 'Kurulum Adımlarına İn' : 'Jump to Setup Guide'}
                        <small>{isTr ? '3 adımlı rehber' : '3-step guide'}</small>
                      </span>
                    </button>
                  </div>
                )}
              </div>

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
