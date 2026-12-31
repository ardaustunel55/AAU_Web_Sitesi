import { useState } from 'react';
import {
  IconAdminDatabase,
  IconAppInstaller,
  IconAppearanceMonitor,
  IconBackupVault,
  IconCleanTrash,
  IconHardwareCpu,
  IconPostFormatWizard,
  IconPrivacyShield,
  IconProfileLayers,
  IconSystemTuning,
  IconWingetTerminal,
} from '../components/FeatureIcons';
import featuresData from '../data/features.json';

const ICON_MAP = {
  PackageCheck: IconAppInstaller,
  Wand2: IconPostFormatWizard,
  ShieldCheck: IconPrivacyShield,
  SlidersHorizontal: IconSystemTuning,
  Layers: IconProfileLayers,
  Terminal: IconWingetTerminal,
  Trash2: IconCleanTrash,
  ArchiveRestore: IconBackupVault,
  Cpu: IconHardwareCpu,
  Database: IconAdminDatabase,
  MonitorCog: IconAppearanceMonitor,
};

export default function FeaturesSection({ lang, t }) {
  const featured = Array.isArray(featuresData?.featured) ? featuresData.featured : [];
  const secondary = Array.isArray(featuresData?.secondary) ? featuresData.secondary : [];
  const [fanSpread, setFanSpread] = useState(false);

  const fanCards = [
    {
      src: `${import.meta.env.BASE_URL}images/screenshots/acilis.jpg`,
      label: lang === 'tr' ? 'Açılış & WinGet Kontrolü' : 'Startup & WinGet Check',
    },
    {
      src: `${import.meta.env.BASE_URL}images/screenshots/ana_menu.jpg`,
      label: lang === 'tr' ? 'Ana Menü (22 Araç)' : 'Main Menu (22 Tools)',
    },
    {
      src: `${import.meta.env.BASE_URL}images/screenshots/yonetici_menu.jpg`,
      label: lang === 'tr' ? 'Yönetici Paneli (13 Araç)' : 'Admin Panel (13 Tools)',
    },
  ];

  return (
    <section id="features" className="section section-alt">
      <div className="container">
        <div className="section-header reveal">
          <span className="eyebrow">{t.features.eyebrow}</span>
          <h2 className="section-title">{t.features.title}</h2>
          <p className="section-subtitle">{t.features.subtitle}</p>
        </div>

        <div className="featured-grid">
          {featured.map((item, idx) => {
            const Icon = ICON_MAP[item.icon] || IconAppInstaller;
            const accentClass = item.accent && item.accent !== 'blue' ? `accent-${item.accent}` : '';
            const highlights = item.highlights?.[lang] || item.highlights?.tr || [];

            return (
              <article
                key={item.id}
                className={`featured-card reveal ${idx < 2 ? 'is-wide' : ''}`}
              >
                <div>
                  <div className="featured-card-top">
                    <span className={`feature-icon-box ${accentClass}`} aria-hidden="true">
                      <Icon size={25} />
                    </span>
                    <span className="feature-tag">{item.tag?.[lang] || item.tag?.tr}</span>
                  </div>
                  <h3 style={{ marginTop: '16px' }}>
                    {item.title?.[lang] || item.title?.tr}
                  </h3>
                  <p>{item.description?.[lang] || item.description?.tr}</p>
                </div>

                {highlights.length > 0 && (
                  <div className="feature-pills">
                    {highlights.map((hl) => (
                      <span key={hl} className="feature-pill">
                        {hl}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="secondary-features-header reveal">
          <h3>{t.features.secondaryTitle}</h3>
          <p>{t.features.secondarySubtitle}</p>
        </div>

        <div className="secondary-grid">
          {secondary.map((item) => {
            const Icon = ICON_MAP[item.icon] || IconWingetTerminal;
            const accentClass = item.accent ? `accent-${item.accent}` : '';
            return (
              <article key={item.id} className="secondary-card reveal">
                <span className={`secondary-icon ${accentClass}`} aria-hidden="true">
                  <Icon size={22} />
                </span>
                <div>
                  <h4>{item.title?.[lang] || item.title?.tr}</h4>
                  <p>{item.description?.[lang] || item.description?.tr}</p>
                </div>
              </article>
            );
          })}
        </div>

        {/* #9 Interactive Screenshot Card Fan */}
        <div className="screenshot-fan-wrap">
          <div className="screenshot-fan-header">
            <h3>{lang === 'tr' ? 'Uygulamadan gerçek ekran görüntüleri' : 'Real app screenshots'}</h3>
            <p>
              {lang === 'tr'
                ? 'Kartları açmak için üzerine gelin veya dokunun.'
                : 'Hover or tap to fan out the screens.'}
            </p>
          </div>
          <div
            className={`screenshot-fan ${fanSpread ? 'is-spread' : ''}`}
            onClick={() => setFanSpread((prev) => !prev)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFanSpread((prev) => !prev);
              }
            }}
            aria-label={lang === 'tr' ? 'Ekran görüntüleri yelpazesini aç' : 'Toggle screenshot fan'}
          >
            {fanCards.map((card, idx) => (
              <figure key={card.src} className={`fan-card fan-card-${idx}`}>
                <img src={card.src} alt={card.label} loading="lazy" width="640" height="440" />
                <figcaption className="fan-card-label">{card.label}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
