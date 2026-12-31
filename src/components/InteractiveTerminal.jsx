import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Play, RotateCcw, Terminal, X } from 'lucide-react';
import profilesData from '../data/profiles.json';
import siteInfo from '../data/site-info.json';
import './InteractiveTerminal.css';

const CONFETTI_COLORS = ['#5b9bf8', '#5ed39f', '#f4c16a', '#9ec5fe', '#f8fafc'];

const CONFETTI_PIECES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const dist = 48 + (i % 3) * 24;
  return {
    id: i,
    tx: Math.round(Math.cos(angle) * dist),
    ty: Math.round(Math.sin(angle) * dist - 20),
    rot: (i % 2 === 0 ? 1 : -1) * (90 + i * 16),
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    delay: (i % 3) * 30,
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

const MODULE_SIMULATIONS = {
  '2': {
    tr: [
      'Kurulu programlar ve kayit defteri listeleniyor...',
      'Artik dosya/regedit kayitlari tarandi (14 bulundu)',
      'Toplu kaldirma kuyrugu hazir (Demo)',
    ],
    en: [
      'Listing installed programs & registry entries...',
      'Scanned leftover files & registry keys (14 found)',
      'Batch uninstall queue ready (Demo)',
    ],
  },
  '3': {
    tr: [
      'Windows servisleri ve baslangic ogeleri okunuyor...',
      'Gereksiz baslangic kaydi tespit edildi (4 adet)',
      'Gorev yoneticisi & servis optimizasyonu hazir',
    ],
    en: [
      'Reading Windows services & startup items...',
      'Detected 4 unnecessary startup entries',
      'Service & startup optimization ready',
    ],
  },
  '4': {
    tr: [
      'CPU: Intel Core i7 / AMD Ryzen • 64-bit',
      'RAM: 16 GB DDR4/DDR5 • Durum: Saglikli',
      'GPU & Anakart BIOS bilgisi okundu (Demo)',
    ],
    en: [
      'CPU: Intel Core i7 / AMD Ryzen • 64-bit',
      'RAM: 16 GB DDR4/DDR5 • Status: Healthy',
      'GPU & motherboard BIOS info collected (Demo)',
    ],
  },
  '6': {
    tr: [
      'WinGet kaynaklari guncelleniyor...',
      '3 uygulama icin yeni surum bulundu',
      'Windows Update kontrolu tamamlandi (Demo)',
    ],
    en: [
      'Refreshing WinGet package sources...',
      '3 application updates available',
      'Windows Update check completed (Demo)',
    ],
  },
  '7': {
    tr: [
      'Hizli arac kutusu yukleniyor (CMD, Regedit, Disk)...',
      'Hosts dosyasi ve DNS kisayollari hazirlandi',
      'Tek tikla yonetici kisayollari aktif (Demo)',
    ],
    en: [
      'Loading quick toolbox (CMD, Regedit, Disk)...',
      'Hosts file & DNS shortcuts prepared',
      'One-click admin shortcuts ready (Demo)',
    ],
  },
  '8': {
    tr: [
      'ipconfig /flushdns & Winsock kontrol ediliyor...',
      'DNS gecikmesi olculdu: 14 ms (Cloudflare 1.1.1.1)',
      'Ag adaptoru sifirlama ve hiz testi hazir (Demo)',
    ],
    en: [
      'Checking ipconfig /flushdns & Winsock...',
      'DNS latency measured: 14 ms (Cloudflare 1.1.1.1)',
      'Network reset & speed test ready (Demo)',
    ],
  },
  '9': {
    tr: [
      'Mevcut GPU & chipset suruculeri taraniyor...',
      'NVIDIA / AMD / Intel resmi kaynaklari eslestirildi',
      'Surucu yedekleme & guncelleme yardimcisi hazir',
    ],
    en: [
      'Scanning current GPU & chipset drivers...',
      'Matched official NVIDIA / AMD / Intel sources',
      'Driver backup & update helper ready',
    ],
  },
  '10': {
    tr: [
      'Sistem geri yukleme noktasi kontrol ediliyor...',
      'Kritik klasor ve profil yedek listesi olusturuldu',
      'Guvenli yedekleme & kurtarma hazir (Demo)',
    ],
    en: [
      'Checking system restore points...',
      'Built critical folder & profile backup list',
      'Safe backup & recovery ready (Demo)',
    ],
  },
  '11': {
    tr: [
      'Windows Defender gercek zamanli koruma: AKTIF',
      'Guvenlik duvari profilleri (Domain/Public): OK',
      'Dislama yoneticisi ve hizli tarama hazir (Demo)',
    ],
    en: [
      'Windows Defender real-time protection: ACTIVE',
      'Firewall profiles (Domain/Public): OK',
      'Exclusion manager & quick scan ready (Demo)',
    ],
  },
  '12': {
    tr: [
      'Guc plani: Dengeli → Nihai Performans hazir',
      'Oyun modu & donanim hizlandirma kontrol edildi',
      'Arka plan bellek optimizasyonu hazir (Demo)',
    ],
    en: [
      'Power plan: Balanced → Ultimate Performance ready',
      'Game Mode & hardware scheduling checked',
      'Background memory optimization ready (Demo)',
    ],
  },
  '13': {
    tr: [
      'Yerel kullanici hesaplari ve yetkiler okunuyor...',
      'Yonetici (Admin) grup uyelikleri listelendi',
      'Hesap yonetimi ve sifre politikasi hazir (Demo)',
    ],
    en: [
      'Reading local user accounts & permissions...',
      'Administrator group memberships listed',
      'Account management & policy tools ready (Demo)',
    ],
  },
  '14': {
    tr: [
      'SFC /scannow sistem dosyasi kontrolu (Onizleme)...',
      'DISM bilesen deposu durumu: SAGLIKLI',
      'Hata gunlugu & onarim araclari hazir (Demo)',
    ],
    en: [
      'SFC /scannow system file check (Preview)...',
      'DISM component store status: HEALTHY',
      'Event logs & repair tools ready (Demo)',
    ],
  },
  '15': {
    tr: [
      'Disk C: SSD • Bos alan analiz ediliyor...',
      'Buyuk klasorler ve geri donusum kutusu tarandi',
      'TRIM ve disk saglik raporu hazir (Demo)',
    ],
    en: [
      'Disk C: SSD • Analyzing free space...',
      'Scanned large folders & recycle bin',
      'TRIM & disk health report ready (Demo)',
    ],
  },
  '16': {
    tr: [
      'Karanlik tema, dosya uzantilari & gizli dosyalar...',
      'Klasik sag tik menusu & gorev cubugu ayarlari',
      'Windows gorunum ozellestirme hazir (Demo)',
    ],
    en: [
      'Dark theme, file extensions & hidden files...',
      'Classic context menu & taskbar tweaks',
      'Windows appearance tweaks ready (Demo)',
    ],
  },
  '17': {
    tr: [
      'logs/ ve reports/ klasorleri okunuyor...',
      'Son kurulum oturumu: 18/18 uygulama basarili',
      'Detayli islem raporu goruntuleme hazir (Demo)',
    ],
    en: [
      'Reading logs/ and reports/ directories...',
      'Last setup session: 18/18 apps succeeded',
      'Detailed activity report viewer ready (Demo)',
    ],
  },
  '18': {
    tr: [
      'Otomatik guncelleme & katalog kaynagi kontrol...',
      'Dil, tema ve yedekleme yolu ayarlari yuklendi',
      'Yonetici paneli (13 arac) erisime hazir (Demo)',
    ],
    en: [
      'Checking auto-update & catalog source...',
      'Loaded language, theme & backup path settings',
      'Admin panel (13 tools) ready (Demo)',
    ],
  },
  '19': {
    tr: [
      'Windows lisans durumu sorgulaniyor...',
      'Office surum bilgisi kontrol edildi (Onizleme)',
      'Lisans yonetim rehberi ve durum kontrolu hazir',
    ],
    en: [
      'Querying Windows license status...',
      'Office version info checked (Preview)',
      'License status & guide ready (Demo)',
    ],
  },
  '20': {
    tr: [
      'AAU Kurulum Asistani v2.0.0 • MIT Lisansi',
      'Gelistirici: Ali Arda Ustunel (Acik Kaynak)',
      'GitHub deposu ve dokumantasyon bagli (Demo)',
    ],
    en: [
      'AAU Setup Assistant v2.0.0 • MIT License',
      'Developer: Ali Arda Ustunel (Open Source)',
      'GitHub repo & documentation linked (Demo)',
    ],
  },
};

const FEATURE_PREVIEW_PROFILES = profilesData.profiles.slice(0, 4);

function InteractiveTerminal({ lang = 'tr' }) {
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
  const inputRef = useRef(null);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const showToast = (msg) => {
    setToast(msg);
    const id = setTimeout(() => setToast(''), 2200);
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
    const id = setTimeout(() => setCopied(false), 2000);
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
          ? `[INFO] "${profile.name}" (${profile.applications.length} uygulama)`
          : `[INFO] "${profile.name}" (${profile.applications.length} apps)`,
      },
    ]);
    setProgress(0);
    setDone(false);

    const sampleApps = profile.applications.slice(0, 4);
    sampleApps.forEach((appId, idx) => {
      const id = setTimeout(() => {
        setLogs((prev) => [
          ...prev,
          { type: 'cmd', text: `> winget install --id ${appId} --silent` },
          { type: 'ok', text: `  [OK] ${appId}` },
        ]);
        setProgress(Math.round(((idx + 1) / sampleApps.length) * 100));
      }, 360 * (idx + 1));
      timersRef.current.push(id);
    });

    const endId = setTimeout(() => {
      setDone(true);
      setLogs((prev) => [
        ...prev,
        {
          type: 'done',
          text: isTr
            ? '[TAMAMLANDI] Demo bitti — gercek kurulum icin komutu calistirin.'
            : '[DONE] Demo finished — run the command below for real setup.',
        },
      ]);
      triggerConfetti();
    }, 360 * (sampleApps.length + 1) + 100);
    timersRef.current.push(endId);
  };

  const runWizard = () => {
    clearTimers();
    setView('wizard');
    setLogs([
      {
        type: 'info',
        text: isTr ? '[SIHIRBAZ] Format Sonrasi Sihirbazi baslatildi' : '[WIZARD] Post-Format Wizard started',
      },
    ]);
    setProgress(0);
    setDone(false);

    WIZARD_STEPS.forEach((step, idx) => {
      const id = setTimeout(() => {
        setLogs((prev) => [...prev, { type: 'ok', text: `[${idx + 1}/5] ${isTr ? step.tr : step.en}` }]);
        setProgress(Math.round(((idx + 1) / WIZARD_STEPS.length) * 100));
      }, 420 * (idx + 1));
      timersRef.current.push(id);
    });

    const endId = setTimeout(() => {
      setDone(true);
      setLogs((prev) => [
        ...prev,
        {
          type: 'done',
          text: isTr ? '[TAMAMLANDI] Bilgisayariniz hazir! (Demo)' : '[DONE] Your PC is ready! (Demo)',
        },
      ]);
      triggerConfetti();
    }, 420 * (WIZARD_STEPS.length + 1) + 100);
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
      }, 850);
      timersRef.current.push(id);
      return;
    }
    setView('installing');
    setLogs([
      {
        type: 'info',
        text: isTr ? `[DEBLOAT] ${chosen.length} ayar uygulaniyor...` : `[DEBLOAT] Applying ${chosen.length} tweaks...`,
      },
    ]);
    setProgress(0);
    setDone(false);

    chosen.forEach((item, idx) => {
      const id = setTimeout(() => {
        setLogs((prev) => [...prev, { type: 'ok', text: `[OK] ${isTr ? item.tr : item.en}` }]);
        setProgress(Math.round(((idx + 1) / chosen.length) * 100));
      }, 360 * (idx + 1));
      timersRef.current.push(id);
    });

    const endId = setTimeout(() => {
      setDone(true);
      setLogs((prev) => [
        ...prev,
        {
          type: 'done',
          text: isTr ? '[TAMAMLANDI] Gizlilik optimizasyonu simule edildi!' : '[DONE] Privacy optimization simulated!',
        },
      ]);
      triggerConfetti();
    }, 360 * (chosen.length + 1) + 100);
    timersRef.current.push(endId);
  };

  const runCleanup = () => {
    clearTimers();
    setView('cleanup');
    setLogs([
      {
        type: 'info',
        text: isTr ? '[TEMIZLIK] Gecici dosyalar taraniyor...' : '[CLEANUP] Scanning temp files...',
      },
    ]);
    setProgress(0);
    setDone(false);

    CLEANUP_ITEMS.forEach((item, idx) => {
      const id = setTimeout(() => {
        setLogs((prev) => [...prev, { type: 'ok', text: `[OK] ${item.path}  →  ${item.size}` }]);
        setProgress(Math.round(((idx + 1) / CLEANUP_ITEMS.length) * 100));
      }, 360 * (idx + 1));
      timersRef.current.push(id);
    });

    const endId = setTimeout(() => {
      setDone(true);
      setLogs((prev) => [
        ...prev,
        {
          type: 'done',
          text: isTr ? '[TAMAMLANDI] Toplam 2.15 GB alan acildi! (Demo)' : '[DONE] Freed 2.15 GB! (Demo)',
        },
      ]);
      triggerConfetti();
    }, 360 * (CLEANUP_ITEMS.length + 1) + 100);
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

  const runModuleSimulation = (item) => {
    clearTimers();
    const sim = MODULE_SIMULATIONS[item.id];
    const steps = sim ? (isTr ? sim.tr : sim.en) : [];
    setPreviewItem(item);
    setView('installing');
    setSelectedProfile({ name: `[${item.id.padStart(2, ' ')}] ${isTr ? item.label.tr : item.label.en}` });
    setLogs([
      {
        type: 'info',
        text: isTr
          ? `[MODUL ${item.id}] "${item.label.tr}" simulasyonu baslatildi...`
          : `[MODULE ${item.id}] Starting "${item.label.en}" simulation...`,
      },
    ]);
    setProgress(0);
    setDone(false);

    steps.forEach((stepText, idx) => {
      const id = setTimeout(() => {
        setLogs((prev) => [...prev, { type: 'ok', text: `  [${idx + 1}/${steps.length}] ${stepText}` }]);
        setProgress(Math.round(((idx + 1) / steps.length) * 100));
      }, 360 * (idx + 1));
      timersRef.current.push(id);
    });

    const endId = setTimeout(() => {
      setDone(true);
      setLogs((prev) => [
        ...prev,
        {
          type: 'done',
          text: isTr
            ? '[DEMO] Onizleme tamamlandi — tam surum icin asagidaki komutu indirin!'
            : '[DEMO] Preview complete — install the real app below for full access!',
        },
      ]);
      triggerConfetti();
    }, 360 * (steps.length + 1) + 100);
    timersRef.current.push(endId);
  };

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
      runModuleSimulation(found);
      setInputVal('');
      return;
    }

    setShake(true);
    setErrorMsg(
      isTr ? `Gecersiz secim: "${id}" (1-22 girin)` : `Invalid choice: "${id}" (enter 1-22)`
    );
    const tid = setTimeout(() => setShake(false), 400);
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
        </span>
        {view !== 'menu' ? (
          <button
            type="button"
            className="term-bar-btn"
            onClick={goMenu}
            title={isTr ? 'Ana Menuye Don' : 'Back to Menu'}
            aria-label={isTr ? 'Ana Menuye Don' : 'Back to Menu'}
          >
            <RotateCcw size={12} aria-hidden="true" />
          </button>
        ) : (
          <span className="term-demo-tag">{isTr ? 'DEMO' : 'DEMO'}</span>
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

      {/* Toast */}
      {toast && (
        <div className="term-toast" role="status" aria-live="polite">
          <Check size={13} aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      {/* Terminal body (no scrollbars, faithful to ana_menu.jpg) */}
      <div
        className="term-body"
        onClick={() => {
          if (view === 'menu' && inputRef.current) inputRef.current.focus();
        }}
      >
        {/* Double-border cyan ASCII banner */}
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

        {/* System Status Line matching screenshot */}
        <div className="term-sys-bar">
          <div>
            <b>USER:</b> AAU <i className="term-sep">|</i> <b>PC:</b> AAU-HP{' '}
            <i className="term-sep">|</i> <b>PS:</b> 5.1 <i className="term-sep">|</i>{' '}
            <b>ARCH:</b> 64 bit <i className="term-sep">|</i>{' '}
            <b>YETKI:</b> <span className="term-green">[YONETICI (ELEVATED)]</span>
          </div>
          <div>
            <b>CURRENT OS:</b> Microsoft Windows 11 Pro <i className="term-sep">|</i>{' '}
            <b>SURUM:</b> <span className="term-cyan">v{siteInfo.version}</span>{' '}
            <i className="term-sep">|</i> <span className="term-amber">DEFENDER PROTOKOLU</span>
          </div>
        </div>

        {/* MAIN MENU VIEW */}
        {view === 'menu' && (
          <div className="term-menu-view">
            <div className="term-section-label">
              {isTr
                ? 'KULLANICI PANELI - KATEGORI VE ARAC SECIMI'
                : 'USER PANEL - CATEGORY AND TOOL SELECTION'}
            </div>

            <div className="term-grid">
              {MENU_COLUMNS.map((col) => (
                <div key={col.key} className={`term-col term-col-${col.color}`}>
                  <div className="term-col-title">{isTr ? col.title.tr : col.title.en}</div>
                  {col.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="term-item"
                      onClick={(e) => {
                        e.stopPropagation();
                        openMenuOption(item.id);
                      }}
                    >
                      <span className="term-item-id">[{item.id.padStart(2, ' ')}]</span>
                      <span className="term-sep-bar">|</span>
                      <span className="term-item-label">{isTr ? item.label.tr : item.label.en}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>

            {/* Bottom special block matching ana_menu.jpg */}
            <div className="term-bottom-grid">
              <div className="term-bottom-col">
                <button
                  type="button"
                  className="term-item term-tone-green"
                  onClick={(e) => {
                    e.stopPropagation();
                    openMenuOption('19');
                  }}
                >
                  <span className="term-item-id">[19]</span>
                  <span className="term-sep-bar">|</span>
                  <span className="term-item-label">
                    {isTr ? 'Windows & Office Lisanslama' : 'Windows & Office Licensing'}
                  </span>
                </button>
                <button
                  type="button"
                  className="term-item term-tone-amber"
                  onClick={(e) => {
                    e.stopPropagation();
                    openMenuOption('21');
                  }}
                >
                  <span className="term-item-id">[21]</span>
                  <span className="term-sep-bar">|</span>
                  <span className="term-item-label">
                    {isTr ? 'Format Sonrasi Sihirbazi' : 'Post-Format Wizard'}
                  </span>
                </button>
              </div>
              <div className="term-bottom-col">
                <button
                  type="button"
                  className="term-item term-tone-cyan"
                  onClick={(e) => {
                    e.stopPropagation();
                    openMenuOption('20');
                  }}
                >
                  <span className="term-item-id">[20]</span>
                  <span className="term-sep-bar">|</span>
                  <span className="term-item-label">{isTr ? 'Hakkinda' : 'About'}</span>
                </button>
                <button
                  type="button"
                  className="term-item term-tone-cyan"
                  onClick={(e) => {
                    e.stopPropagation();
                    openMenuOption('22');
                  }}
                >
                  <span className="term-item-id">[22]</span>
                  <span className="term-sep-bar">|</span>
                  <span className="term-item-label">
                    {isTr ? 'Debloat & Gizlilik' : 'Debloat & Privacy'}
                  </span>
                </button>
                <button
                  type="button"
                  className="term-item term-tone-red"
                  onClick={(e) => {
                    e.stopPropagation();
                    openMenuOption('0');
                  }}
                >
                  <span className="term-item-id">[ 0]</span>
                  <span className="term-sep-bar">|</span>
                  <span className="term-item-label">{isTr ? 'Cikis [ESC]' : 'Exit [ESC]'}</span>
                </button>
              </div>
            </div>

            <form className="term-prompt-form" onSubmit={handlePromptSubmit}>
              <label htmlFor="term-prompt-input" className="term-prompt-label">
                {isTr ? 'Seciminiz [1-22 | 0=Cikis]:' : 'Choice [1-22 | 0=Exit]:'}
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
              {errorMsg && <span className="term-error-inline">{errorMsg}</span>}
            </form>
          </div>
        )}

        {/* PROFILE PICKER VIEW ([1]) */}
        {view === 'apps' && (
          <div className="term-sub-view">
            <div className="term-sub-header">
              <span>[ 1 ] {isTr ? 'UYGULAMA KURULUM PROFILLERI' : 'APP INSTALL PROFILES'}</span>
              <button type="button" className="term-back-link" onClick={goMenu}>
                <X size={12} /> {isTr ? 'Geri' : 'Back'}
              </button>
            </div>
            <div className="term-profile-list">
              {FEATURE_PREVIEW_PROFILES.map((profile, idx) => (
                <button
                  key={profile.id}
                  type="button"
                  className="term-profile-btn"
                  onClick={() => runProfileInstall(profile)}
                >
                  <div className="term-profile-top">
                    <span className="term-green">[{idx + 1}]</span>
                    <strong>{profile.name}</strong>
                    <span className="term-profile-count">
                      {profile.applications.length} {isTr ? 'uyg.' : 'apps'}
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
              <span>[22] {isTr ? 'DEBLOAT & GIZLILIK MERKEZI' : 'DEBLOAT & PRIVACY'}</span>
              <button type="button" className="term-back-link" onClick={goMenu}>
                <X size={12} /> {isTr ? 'Geri' : 'Back'}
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
            {errorMsg && <div className="term-error-inline">{errorMsg}</div>}
            <div className="term-sub-actions">
              <button type="button" className="term-run-btn" onClick={runDebloatApply}>
                <Play size={12} />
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
                    ? `[ 5] ${isTr ? 'SISTEM TEMIZLIGI' : 'SYSTEM CLEANUP'}`
                    : selectedProfile?.name || 'AAU'}
              </span>
              <button type="button" className="term-back-link" onClick={goMenu}>
                <RotateCcw size={11} /> {isTr ? 'Menu' : 'Menu'}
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
                  {copied ? <Check size={13} /> : <Download size={13} />}
                  <span>
                    {copied
                      ? isTr
                        ? 'Komut Kopyalandi!'
                        : 'Copied!'
                      : isTr
                        ? "Gercegini PowerShell'de Kur"
                        : 'Install via PowerShell'}
                  </span>
                </button>
                <button type="button" className="term-secondary-btn" onClick={goMenu}>
                  {isTr ? 'Menuye Don' : 'Menu'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* GENERIC PREVIEW */}
        {view === 'preview' && previewItem && (
          <div className="term-sub-view">
            <div className="term-sub-header">
              <span>
                [{previewItem.id.padStart(2, ' ')}]{' '}
                {isTr ? previewItem.label.tr : previewItem.label.en}
              </span>
              <button type="button" className="term-back-link" onClick={goMenu}>
                <X size={12} /> {isTr ? 'Geri' : 'Back'}
              </button>
            </div>
            <p className="term-sub-desc">
              {isTr
                ? `"${previewItem.label.tr}" modulu masaustu uygulamasinda tam olarak calisir. Tum 22 araca erismek icin asagidaki komutu PowerShell'de calistirin.`
                : `The "${previewItem.label.en}" module runs natively in the desktop app. Run the command below in PowerShell to access all 22 tools.`}
            </p>
            <div className="term-done-cta">
              <button type="button" className="term-run-btn is-copy" onClick={handleCopyCommand}>
                {copied ? <Check size={13} /> : <Copy size={13} />}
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

      {/* Bottom copy bar */}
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
          {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
          <span>{copied ? (isTr ? 'Kopyalandi' : 'Copied') : isTr ? 'Kopyala' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
}

export default memo(InteractiveTerminal);
