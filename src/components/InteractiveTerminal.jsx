import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Play, RotateCcw, Terminal, X } from 'lucide-react';
import profilesData from '../data/profiles.json';
import siteInfo from '../data/site-info.json';
import './InteractiveTerminal.css';

const CONFETTI_COLORS = ['#5b9bf8', '#5ed39f', '#f4c16a', '#9ec5fe', '#ff8c82', '#f8fafc'];

const CONFETTI_PIECES = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const dist = 56 + (i % 3) * 28;
  return {
    id: i,
    tx: Math.round(Math.cos(angle) * dist),
    ty: Math.round(Math.sin(angle) * dist - 24),
    rot: (i % 2 === 0 ? 1 : -1) * (120 + i * 18),
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    delay: (i % 4) * 35,
  };
});

const MENU_COLUMNS = [
  {
    key: 'install',
    color: 'green',
    title: { tr: 'KURULUM & SISTEM', en: 'SETUP & SYSTEM' },
    items: [
      { id: '1', label: { tr: 'Uygulama Kurulum', en: 'App Installer' }, interactive: true },
      { id: '2', label: { tr: 'Program Yonetimi', en: 'Program Manager' } },
      { id: '3', label: { tr: 'Windows Yonetimi', en: 'Windows Manager' } },
      { id: '4', label: { tr: 'Donanim & Sistem', en: 'Hardware & System' } },
      { id: '5', label: { tr: 'Sistem Temizligi', en: 'System Cleanup' }, interactive: true },
      { id: '6', label: { tr: 'Sistem Guncellemeleri', en: 'System Updates' } },
    ],
  },
  {
    key: 'tools',
    color: 'amber',
    title: { tr: 'ARACLAR & AG', en: 'TOOLS & NETWORK' },
    items: [
      { id: '7', label: { tr: 'Hizli Araclar', en: 'Quick Tools' } },
      { id: '8', label: { tr: 'Ag Araclari', en: 'Network Tools' } },
      { id: '9', label: { tr: 'Surucu Yonetimi', en: 'Driver Manager' } },
      { id: '10', label: { tr: 'Yedekleme & Kurtarma', en: 'Backup & Restore' } },
      { id: '11', label: { tr: 'Guvenlik Merkezi', en: 'Security Center' } },
      { id: '12', label: { tr: 'Performans Optimiz.', en: 'Performance Opt.' } },
    ],
  },
  {
    key: 'repair',
    color: 'purple',
    title: { tr: 'ONARIM & AYARLAR', en: 'REPAIR & SETTINGS' },
    items: [
      { id: '13', label: { tr: 'Kullanici Yonetimi', en: 'User Manager' } },
      { id: '14', label: { tr: 'Tani ve Onarim', en: 'Diagnostics' } },
      { id: '15', label: { tr: 'Depolama Yonetimi', en: 'Storage Manager' } },
      { id: '16', label: { tr: 'Kisisellestirme', en: 'Personalization' } },
      { id: '17', label: { tr: 'Islem Gecmisi', en: 'Activity History' } },
      { id: '18', label: { tr: 'Ayarlar', en: 'Settings' } },
    ],
  },
];

const DEBLOAT_OPTIONS = [
  { id: 'telemetry', tr: 'Windows Telemetri & Tanilama verilerini kapat', en: 'Disable Windows Telemetry & Diagnostics' },
  { id: 'ads', tr: 'Baslat menusu reklam ve onerilerini kaldir', en: 'Remove Start Menu ads & suggestions' },
  { id: 'copilot', tr: 'Copilot arka plan sureclerini devre disi birak', en: 'Disable Copilot background services' },
  { id: 'apps', tr: 'Gereksiz yerlesik uygulamalari temizle', en: 'Remove unused built-in apps' },
];

const WIZARD_STEPS = [
  { tr: 'Sistem geri yukleme noktasi olusturuluyor...', en: 'Creating system restore point...' },
  { tr: 'Gizlilik ve debloat ayarlari uygulaniyor...', en: 'Applying privacy & debloat settings...' },
  { tr: 'Arayuz konfor ayarlari duzenleniyor...', en: 'Configuring UI comfort tweaks...' },
  { tr: 'Nihai performans guc plani aktif ediliyor...', en: 'Activating ultimate power plan...' },
  { tr: 'Secili profil uygulamalari kuruluyor...', en: 'Installing selected profile apps...' },
];

const CLEANUP_ITEMS = [
  { path: '%TEMP%\\*', size: '412 MB' },
  { path: 'C:\\Windows\\Temp\\*', size: '186 MB' },
  { path: 'SoftwareDistribution\\Download', size: '1.24 GB' },
  { path: 'WinGet & Tarayici Onbellegi', size: '318 MB' },
];

const FEATURE_PREVIEW_PROFILES = profilesData.profiles.slice(0, 4);

export default function InteractiveTerminal({ lang = 'tr' }) {
  const isTr = lang === 'tr';
  const [view, setView] = useState('menu'); // menu | apps | installing | wizard | debloat | cleanup | preview
  const [selectedProfile, setSelectedProfile] = useState(FEATURE_PREVIEW_PROFILES[0]);
  const [inputVal, setInputVal] = useState('');
  const [shake, setShake] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [logs, setLogs] = useState([]);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');
  const [debloatChecks, setDebloatChecks] = useState({
    telemetry: true,
    ads: true,
    copilot: true,
    apps: false,
  });
  const [previewItem, setPreviewItem] = useState(null);

  const timersRef = useRef([]);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, view, done]);

  const showToast = (msg) => {
    setToast(msg);
    const id = setTimeout(() => setToast(''), 2400);
    timersRef.current.push(id);
  };

  const triggerConfetti = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setConfettiKey((k) => k + 1);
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
    showToast(isTr ? 'PowerShell komutu kopyalandi!' : 'PowerShell command copied!');
    const id = setTimeout(() => setCopied(false), 2200);
    timersRef.current.push(id);
  };

  const goMenu = () => {
    clearTimers();
    setView('menu');
    setLogs([]);
    setProgress(0);
    setDone(false);
    setErrorMsg('');
    setInputVal('');
    setPreviewItem(null);
  };

  const runProfileInstall = (profile) => {
    clearTimers();
    setSelectedProfile(profile);
    setView('installing');
    setLogs([
      {
        type: 'info',
        text: isTr
          ? `[INFO] "${profile.name}" profili baslatiliyor (${profile.applications.length} uygulama)...`
          : `[INFO] Starting "${profile.name}" profile (${profile.applications.length} apps)...`,
      },
    ]);
    setProgress(0);
    setDone(false);

    const sampleApps = profile.applications.slice(0, 5);
    sampleApps.forEach((appId, idx) => {
      const id = setTimeout(() => {
        setLogs((prev) => [
          ...prev,
          { type: 'cmd', text: `> winget install --id ${appId} --silent` },
          { type: 'ok', text: `  [OK] ${appId} ${isTr ? 'basariyla kuruldu' : 'installed successfully'}` },
        ]);
        setProgress(Math.round(((idx + 1) / sampleApps.length) * 100));
      }, 420 * (idx + 1));
      timersRef.current.push(id);
    });

    const endId = setTimeout(() => {
      setDone(true);
      setLogs((prev) => [
        ...prev,
        {
          type: 'done',
          text: isTr
            ? `[TAMAMLANDI] Simulasyon bitti! Gercek kurulum icin asagidaki komutu calistirin.`
            : `[DONE] Simulation complete! Run the command below for the real setup.`,
        },
      ]);
      triggerConfetti();
    }, 420 * (sampleApps.length + 1) + 120);
    timersRef.current.push(endId);
  };

  const runWizard = () => {
    clearTimers();
    setView('wizard');
    setLogs([
      {
        type: 'info',
        text: isTr
          ? '[SIHIRBAZ] 5 adimli Format Sonrasi Sihirbazi baslatildi...'
          : '[WIZARD] 5-step Post-Format Wizard started...',
      },
    ]);
    setProgress(0);
    setDone(false);

    WIZARD_STEPS.forEach((step, idx) => {
      const id = setTimeout(() => {
        setLogs((prev) => [
          ...prev,
          { type: 'ok', text: `[${idx + 1}/5] ${isTr ? step.tr : step.en}` },
        ]);
        setProgress(Math.round(((idx + 1) / WIZARD_STEPS.length) * 100));
      }, 500 * (idx + 1));
      timersRef.current.push(id);
    });

    const endId = setTimeout(() => {
      setDone(true);
      setLogs((prev) => [
        ...prev,
        {
          type: 'done',
          text: isTr
            ? '[TAMAMLANDI] Bilgisayariniz kullanima hazir! (Demo)'
            : '[DONE] Your PC is ready to use! (Demo)',
        },
      ]);
      triggerConfetti();
    }, 500 * (WIZARD_STEPS.length + 1) + 120);
    timersRef.current.push(endId);
  };

  const runDebloatApply = () => {
    clearTimers();
    const chosen = DEBLOAT_OPTIONS.filter((o) => debloatChecks[o.id]);
    if (chosen.length === 0) {
      setShake(true);
      setErrorMsg(isTr ? 'En az 1 secenek isaretleyin.' : 'Select at least 1 option.');
      const id = setTimeout(() => {
        setShake(false);
        setErrorMsg('');
      }, 900);
      timersRef.current.push(id);
      return;
    }
    setView('installing');
    setLogs([
      {
        type: 'info',
        text: isTr
          ? `[DEBLOAT] ${chosen.length} gizlilik ayari uygulaniyor...`
          : `[DEBLOAT] Applying ${chosen.length} privacy tweaks...`,
      },
    ]);
    setProgress(0);
    setDone(false);

    chosen.forEach((item, idx) => {
      const id = setTimeout(() => {
        setLogs((prev) => [
          ...prev,
          { type: 'ok', text: `[OK] ${isTr ? item.tr : item.en}` },
        ]);
        setProgress(Math.round(((idx + 1) / chosen.length) * 100));
      }, 420 * (idx + 1));
      timersRef.current.push(id);
    });

    const endId = setTimeout(() => {
      setDone(true);
      setLogs((prev) => [
        ...prev,
        {
          type: 'done',
          text: isTr
            ? '[TAMAMLANDI] Gizlilik optimizasyonu simule edildi!'
            : '[DONE] Privacy optimization simulated!',
        },
      ]);
      triggerConfetti();
    }, 420 * (chosen.length + 1) + 100);
    timersRef.current.push(endId);
  };

  const runCleanup = () => {
    clearTimers();
    setView('cleanup');
    setLogs([
      {
        type: 'info',
        text: isTr
          ? '[TEMIZLIK] Gecici dosyalar ve onbellekler taraniyor...'
          : '[CLEANUP] Scanning temp files & caches...',
      },
    ]);
    setProgress(0);
    setDone(false);

    CLEANUP_ITEMS.forEach((item, idx) => {
      const id = setTimeout(() => {
        setLogs((prev) => [
          ...prev,
          {
            type: 'ok',
            text: `[TEMIZLENDI] ${item.path}  →  ${item.size}`,
          },
        ]);
        setProgress(Math.round(((idx + 1) / CLEANUP_ITEMS.length) * 100));
      }, 420 * (idx + 1));
      timersRef.current.push(id);
    });

    const endId = setTimeout(() => {
      setDone(true);
      setLogs((prev) => [
        ...prev,
        {
          type: 'done',
          text: isTr
            ? '[TAMAMLANDI] Toplam 2.15 GB alan acildi! (Simulasyon)'
            : '[DONE] Freed 2.15 GB of disk space! (Simulation)',
        },
      ]);
      triggerConfetti();
    }, 420 * (CLEANUP_ITEMS.length + 1) + 120);
    timersRef.current.push(endId);
  };

  const allItems = useMemo(() => {
    const flat = MENU_COLUMNS.flatMap((col) => col.items);
    return [
      ...flat,
      { id: '19', label: { tr: 'Windows & Office Lisanslama', en: 'Windows & Office Licensing' } },
      { id: '20', label: { tr: 'Hakkinda', en: 'About' } },
      { id: '21', label: { tr: 'Format Sonrasi Sihirbazi', en: 'Post-Format Wizard' }, interactive: true },
      { id: '22', label: { tr: 'Debloat & Gizlilik', en: 'Debloat & Privacy' }, interactive: true },
    ];
  }, []);

  const openMenuOption = (rawId) => {
    const id = String(rawId).trim();
    setErrorMsg('');
    if (id === '0' || id.toLowerCase() === 'exit' || id.toLowerCase() === 'cls') {
      goMenu();
      return;
    }
    if (id === '1') {
      clearTimers();
      setView('apps');
      setDone(false);
      setInputVal('');
      return;
    }
    if (id === '5') {
      runCleanup();
      setInputVal('');
      return;
    }
    if (id === '21') {
      runWizard();
      setInputVal('');
      return;
    }
    if (id === '22') {
      clearTimers();
      setView('debloat');
      setDone(false);
      setInputVal('');
      return;
    }

    const found = allItems.find((x) => x.id === id);
    if (found) {
      clearTimers();
      setPreviewItem(found);
      setView('preview');
      setInputVal('');
      return;
    }

    // Invalid command -> error shake
    setShake(true);
    setErrorMsg(
      isTr
        ? `Gecersiz secim: "${id}". 1-22 arasi girin veya menuye tiklayin.`
        : `Invalid choice: "${id}". Enter 1-22 or click a menu item.`
    );
    const tid = setTimeout(() => setShake(false), 450);
    timersRef.current.push(tid);
  };

  const handlePromptSubmit = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    openMenuOption(inputVal);
  };

  return (
    <div className={`app-window term-sim ${shake ? 'is-shaking' : ''}`}>
      {/* Window chrome */}
      <div className="app-window-bar">
        <div className="window-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="window-title term-window-title">
          <span className="term-live-dot" aria-hidden="true" />
          AAU Kurulum Asistani — v{siteInfo.version}
          <span className="term-demo-badge">{isTr ? 'CANLI DEMO' : 'LIVE DEMO'}</span>
        </span>
        {view !== 'menu' ? (
          <button
            type="button"
            className="term-bar-btn"
            onClick={goMenu}
            title={isTr ? 'Ana Menuye Don' : 'Back to Menu'}
            aria-label={isTr ? 'Ana Menuye Don' : 'Back to Menu'}
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        ) : (
          <span style={{ width: '24px' }} aria-hidden="true" />
        )}
      </div>

      {/* Confetti overlay */}
      {confettiKey > 0 && (
        <div key={confettiKey} className="term-confetti" aria-hidden="true">
          {CONFETTI_PIECES.map((p) => (
            <span
              key={p.id}
              className="term-confetti-piece"
              style={{
                backgroundColor: p.color,
                '--tx': `${p.tx}px`,
                '--ty': `${p.ty}px`,
                '--rot': `${p.rot}deg`,
                animationDelay: `${p.delay}ms`,
              }}
            />
          ))}
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div className="term-toast" role="status" aria-live="polite">
          <Check size={14} aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      {/* Terminal body */}
      <div
        className="term-body"
        ref={scrollRef}
        onClick={() => {
          if (view === 'menu' && inputRef.current) {
            inputRef.current.focus();
          }
        }}
      >
        {/* ASCII Header */}
        <div className="term-ascii-box">
          <pre className="term-ascii-art" aria-hidden="true">
{`   █████╗  █████╗ ██╗   ██╗
  ██╔══██╗██╔══██╗██║   ██║
  ███████║███████║██║   ██║
  ██╔══██║██╔══██║██║   ██║
  ██║  ██║██║  ██║╚██████╔╝
  ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝`}
          </pre>
          <div className="term-ascii-sub">KURULUM ASISTANI - DEFENDER PROTOKOLU</div>
        </div>

        {/* System Status Line */}
        <div className="term-sys-bar">
          <span>
            <b>USER:</b> AAU <i className="term-sep">|</i> <b>PC:</b> AAU-HP{' '}
            <i className="term-sep">|</i> <b>PS:</b> 5.1 <i className="term-sep">|</i>{' '}
            <b>ARCH:</b> 64 bit <i className="term-sep">|</i>{' '}
            <span className="term-elevated">[YONETICI]</span>
          </span>
          <span>
            <b>OS:</b> Windows 11 Pro <i className="term-sep">|</i> <b>SURUM:</b>{' '}
            <span className="term-cyan">v{siteInfo.version}</span>
          </span>
        </div>

        {/* MAIN MENU VIEW */}
        {view === 'menu' && (
          <div className="term-menu-view">
            <div className="term-section-label">
              {isTr
                ? 'KULLANICI PANELI — TIKLAYIN VEYA RAKAM YAZIN'
                : 'USER PANEL — CLICK OR TYPE A NUMBER'}
            </div>

            <div className="term-grid">
              {MENU_COLUMNS.map((col) => (
                <div key={col.key} className={`term-col term-col-${col.color}`}>
                  <div className="term-col-title">{isTr ? col.title.tr : col.title.en}</div>
                  {col.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`term-item ${item.interactive ? 'is-featured' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        openMenuOption(item.id);
                      }}
                    >
                      <span className="term-item-id">[{item.id.padStart(2, ' ')}]</span>
                      <span className="term-item-label">{isTr ? item.label.tr : item.label.en}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>

            <div className="term-special-row">
              <button
                type="button"
                className="term-item term-special-amber is-featured"
                onClick={(e) => {
                  e.stopPropagation();
                  openMenuOption('21');
                }}
              >
                <span className="term-item-id">[21]</span>
                <span className="term-item-label">
                  {isTr ? 'Format Sonrasi Sihirbazi' : 'Post-Format Wizard'}
                </span>
              </button>
              <button
                type="button"
                className="term-item term-special-cyan is-featured"
                onClick={(e) => {
                  e.stopPropagation();
                  openMenuOption('22');
                }}
              >
                <span className="term-item-id">[22]</span>
                <span className="term-item-label">
                  {isTr ? 'Debloat & Gizlilik' : 'Debloat & Privacy'}
                </span>
              </button>
              <button
                type="button"
                className="term-item term-special-green"
                onClick={(e) => {
                  e.stopPropagation();
                  openMenuOption('1');
                }}
              >
                <span className="term-item-id">[ 1]</span>
                <span className="term-item-label">
                  {isTr ? 'Hizli Demo Baslat' : 'Start Quick Demo'}
                </span>
              </button>
            </div>

            <div className="term-quick-hint">
              {isTr
                ? 'Ipucu: [1], [5], [21] veya [22] interaktif calisir!'
                : 'Tip: [1], [5], [21] or [22] run interactively!'}
            </div>

            <form className="term-prompt-form" onSubmit={handlePromptSubmit}>
              <label htmlFor="term-prompt-input" className="term-prompt-label">
                {isTr ? 'Seciminiz [1-22 | 0=Sifirla]:' : 'Choice [1-22 | 0=Reset]:'}
              </label>
              <input
                ref={inputRef}
                id="term-prompt-input"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={inputVal}
                onChange={(e) => {
                  setInputVal(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="_"
                autoComplete="off"
                spellCheck="false"
                className="term-prompt-input"
              />
            </form>
            {errorMsg && <div className="term-error-line">{errorMsg}</div>}
          </div>
        )}

        {/* PROFILE PICKER VIEW ([1]) */}
        {view === 'apps' && (
          <div className="term-sub-view">
            <div className="term-sub-header">
              <span>[ 1 ] {isTr ? 'UYGULAMA KURULUM PROFILLERI' : 'APP INSTALL PROFILES'}</span>
              <button type="button" className="term-back-link" onClick={goMenu}>
                <X size={13} /> {isTr ? 'Geri [0]' : 'Back [0]'}
              </button>
            </div>
            <p className="term-sub-desc">
              {isTr
                ? 'Simulasyonu baslatmak icin bir profil secin:'
                : 'Pick a profile to simulate silent WinGet installation:'}
            </p>
            <div className="term-profile-list">
              {FEATURE_PREVIEW_PROFILES.map((profile, idx) => (
                <button
                  key={profile.id}
                  type="button"
                  className="term-profile-btn"
                  onClick={() => runProfileInstall(profile)}
                >
                  <div className="term-profile-top">
                    <span className="term-item-id">[ {idx + 1} ]</span>
                    <strong>{profile.name}</strong>
                    <span className="term-profile-count">
                      {profile.applications.length} {isTr ? 'uygulama' : 'apps'}
                    </span>
                  </div>
                  <span className="term-profile-desc">{profile.description}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* DEBLOAT TOGGLES VIEW ([22]) */}
        {view === 'debloat' && (
          <div className="term-sub-view">
            <div className="term-sub-header">
              <span>[22] {isTr ? 'DEBLOAT & GIZLILIK MERKEZI' : 'DEBLOAT & PRIVACY CENTER'}</span>
              <button type="button" className="term-back-link" onClick={goMenu}>
                <X size={13} /> {isTr ? 'Geri [0]' : 'Back [0]'}
              </button>
            </div>
            <div className="term-check-list">
              {DEBLOAT_OPTIONS.map((opt) => (
                <label key={opt.id} className="term-check-row">
                  <input
                    type="checkbox"
                    checked={Boolean(debloatChecks[opt.id])}
                    onChange={() =>
                      setDebloatChecks((prev) => ({ ...prev, [opt.id]: !prev[opt.id] }))
                    }
                  />
                  <span className="term-checkbox-ui" aria-hidden="true">
                    {debloatChecks[opt.id] && <Check size={11} />}
                  </span>
                  <span>{isTr ? opt.tr : opt.en}</span>
                </label>
              ))}
            </div>
            {errorMsg && <div className="term-error-line">{errorMsg}</div>}
            <div className="term-sub-actions">
              <button type="button" className="term-run-btn" onClick={runDebloatApply}>
                <Play size={13} />
                <span>{isTr ? 'Secilenleri Uygula (Demo)' : 'Apply Selected (Demo)'}</span>
              </button>
            </div>
          </div>
        )}

        {/* LIVE LOG / INSTALLING / WIZARD / CLEANUP VIEW */}
        {(view === 'installing' || view === 'wizard' || view === 'cleanup') && (
          <div className="term-sub-view">
            <div className="term-sub-header">
              <span>
                {view === 'wizard'
                  ? `[21] ${isTr ? 'FORMAT SONRASI SIHIRBAZI' : 'POST-FORMAT WIZARD'}`
                  : view === 'cleanup'
                    ? `[ 5 ] ${isTr ? 'SISTEM TEMIZLIGI' : 'SYSTEM CLEANUP'}`
                    : selectedProfile?.name || 'AAU'}
              </span>
              <button type="button" className="term-back-link" onClick={goMenu}>
                <RotateCcw size={12} /> {isTr ? 'Menu' : 'Menu'}
              </button>
            </div>

            <div className="term-progress-wrap">
              <div className="term-progress-track">
                <div className="term-progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <span className="term-progress-pct">{progress}%</span>
            </div>

            <div className="term-log-box">
              {logs.map((line, i) => (
                <div key={i} className={`term-log-line is-${line.type}`}>
                  {line.text}
                </div>
              ))}
              {!done && <span className="term-cursor" aria-hidden="true">▌</span>}
            </div>

            {done && (
              <div className="term-done-cta">
                <button type="button" className="term-run-btn is-copy" onClick={handleCopyCommand}>
                  {copied ? <Check size={14} /> : <Download size={14} />}
                  <span>
                    {copied
                      ? isTr
                        ? 'Komut Kopyalandi!'
                        : 'Command Copied!'
                      : isTr
                        ? "Gercegini PowerShell'de Kur"
                        : 'Install Real App via PowerShell'}
                  </span>
                </button>
                <button type="button" className="term-secondary-btn" onClick={goMenu}>
                  {isTr ? 'Baska Demo Dene' : 'Try Another'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* GENERIC PREVIEW FOR OTHER MODULES */}
        {view === 'preview' && previewItem && (
          <div className="term-sub-view">
            <div className="term-sub-header">
              <span>
                [{previewItem.id.padStart(2, ' ')}]{' '}
                {isTr ? previewItem.label.tr : previewItem.label.en}
              </span>
              <button type="button" className="term-back-link" onClick={goMenu}>
                <X size={13} /> {isTr ? 'Geri' : 'Back'}
              </button>
            </div>
            <p className="term-sub-desc">
              {isTr
                ? `"${previewItem.label.tr}" modulu gercek masaustu uygulamasinda aktif olarak calisir. Tum 22 araca ulasmak icin asagidaki tek satirik PowerShell komutunu kopyalayip calistirabilirsiniz.`
                : `The "${previewItem.label.en}" module is included in the real desktop app. Copy and run the one-line PowerShell command below to access all 22 tools.`}
            </p>
            <div className="term-done-cta">
              <button type="button" className="term-run-btn is-copy" onClick={handleCopyCommand}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>
                  {copied
                    ? isTr
                      ? 'Komut Kopyalandi!'
                      : 'Copied!'
                    : isTr
                      ? 'Kurulum Komutunu Kopyala'
                      : 'Copy Install Command'}
                </span>
              </button>
              <button type="button" className="term-secondary-btn" onClick={goMenu}>
                {isTr ? 'Menuye Don' : 'Back to Menu'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom one-click real install bar */}
      <div className="term-footer-bar">
        <div className="term-footer-cmd" title={siteInfo.installCommand}>
          <Terminal size={13} aria-hidden="true" />
          <code>irm .../Start-AAU.ps1 | iex</code>
        </div>
        <button
          type="button"
          className={`term-footer-copy ${copied ? 'is-copied' : ''}`}
          onClick={handleCopyCommand}
        >
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          <span>{copied ? (isTr ? 'Kopyalandi' : 'Copied') : isTr ? 'Kopyala' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
}
