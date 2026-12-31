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
    title: { tr: 'KURULUM & SİSTEM', en: 'SETUP & SYSTEM' },
    items: [
      { id: '1', label: { tr: 'Uygulama Kurulumu', en: 'App Installer' }, interactive: true },
      { id: '2', label: { tr: 'Program Yönetimi', en: 'Program Manager' } },
      { id: '3', label: { tr: 'Windows Yönetimi', en: 'Windows Manager' } },
      { id: '4', label: { tr: 'Donanım & Sistem', en: 'Hardware & System' } },
      { id: '5', label: { tr: 'Sistem Temizliği', en: 'System Cleanup' }, interactive: true },
      { id: '6', label: { tr: 'Sistem Güncellemeleri', en: 'System Updates' } },
    ],
  },
  {
    key: 'tools',
    color: 'amber',
    title: { tr: 'ARAÇLAR & AĞ', en: 'TOOLS & NETWORK' },
    items: [
      { id: '7', label: { tr: 'Hızlı Araçlar', en: 'Quick Tools' } },
      { id: '8', label: { tr: 'Ağ Araçları', en: 'Network Tools' } },
      { id: '9', label: { tr: 'Sürücü Yönetimi', en: 'Driver Manager' } },
      { id: '10', label: { tr: 'Yedekleme & Kurtarma', en: 'Backup & Restore' } },
      { id: '11', label: { tr: 'Güvenlik Merkezi', en: 'Security Center' } },
      { id: '12', label: { tr: 'Performans Optimiz.', en: 'Performance Opt.' } },
    ],
  },
  {
    key: 'repair',
    color: 'purple',
    title: { tr: 'ONARIM & AYARLAR', en: 'REPAIR & SETTINGS' },
    items: [
      { id: '13', label: { tr: 'Kullanıcı Yönetimi', en: 'User Manager' } },
      { id: '14', label: { tr: 'Tanı ve Onarım', en: 'Diagnostics' } },
      { id: '15', label: { tr: 'Depolama Yönetimi', en: 'Storage Manager' } },
      { id: '16', label: { tr: 'Kişiselleştirme', en: 'Personalization' } },
      { id: '17', label: { tr: 'İşlem Geçmişi', en: 'Activity History' } },
      { id: '18', label: { tr: 'Ayarlar', en: 'Settings' } },
    ],
  },
];

const DEBLOAT_OPTIONS = [
  { id: 'telemetry', tr: 'Windows telemetri ve tanılama verilerini kapat', en: 'Disable Windows Telemetry & Diagnostics' },
  { id: 'ads', tr: 'Başlat menüsü reklam ve önerilerini kaldır', en: 'Remove Start Menu ads & suggestions' },
  { id: 'copilot', tr: 'Copilot arka plan süreçlerini devre dışı bırak', en: 'Disable Copilot background services' },
  { id: 'apps', tr: 'Gereksiz yerleşik uygulamaları temizle', en: 'Remove unused built-in apps' },
];

const WIZARD_STEPS = [
  { tr: 'Sistem geri yükleme noktası oluşturuluyor...', en: 'Creating system restore point...' },
  { tr: 'Gizlilik ve debloat ayarları uygulanıyor...', en: 'Applying privacy & debloat settings...' },
  { tr: 'Arayüz konfor ayarları düzenleniyor...', en: 'Configuring UI comfort tweaks...' },
  { tr: 'Nihai performans güç planı etkinleştiriliyor...', en: 'Activating ultimate power plan...' },
  { tr: 'Seçili profil uygulamaları kuruluyor...', en: 'Installing selected profile apps...' },
];

const CLEANUP_ITEMS = [
  { path: '%TEMP%\\*', size: '412 MB' },
  { path: 'C:\\Windows\\Temp\\*', size: '186 MB' },
  { path: 'SoftwareDistribution\\Download', size: '1.24 GB' },
  { path: 'WinGet & Tarayıcı Önbelleği', size: '318 MB' },
];

const MODULE_SIMULATIONS = {
  '2': {
    tr: [
      'Kurulu programlar ve kayıt defteri listeleniyor...',
      'Artık dosya ve kayıt defteri girdileri tarandı (14 bulundu)',
      'Toplu kaldırma kuyruğu hazır (Demo)',
    ],
    en: [
      'Listing installed programs & registry entries...',
      'Scanned leftover files & registry keys (14 found)',
      'Batch uninstall queue ready (Demo)',
    ],
  },
  '3': {
    tr: [
      'Windows servisleri ve başlangıç öğeleri okunuyor...',
      'Gereksiz başlangıç kaydı tespit edildi (4 adet)',
      'Görev yöneticisi ve servis optimizasyonu hazır',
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
      'RAM: 16 GB DDR4/DDR5 • Durum: Sağlıklı',
      'GPU ve anakart BIOS bilgisi okundu (Demo)',
    ],
    en: [
      'CPU: Intel Core i7 / AMD Ryzen • 64-bit',
      'RAM: 16 GB DDR4/DDR5 • Status: Healthy',
      'GPU & motherboard BIOS info collected (Demo)',
    ],
  },
  '6': {
    tr: [
      'WinGet kaynakları güncelleniyor...',
      '3 uygulama için yeni sürüm bulundu',
      'Windows Update kontrolü tamamlandı (Demo)',
    ],
    en: [
      'Refreshing WinGet package sources...',
      '3 application updates available',
      'Windows Update check completed (Demo)',
    ],
  },
  '7': {
    tr: [
      'Hızlı araç kutusu yükleniyor (CMD, Regedit, Disk)...',
      'Hosts dosyası ve DNS kısayolları hazırlandı',
      'Tek tıkla yönetici kısayolları hazır (Demo)',
    ],
    en: [
      'Loading quick toolbox (CMD, Regedit, Disk)...',
      'Hosts file & DNS shortcuts prepared',
      'One-click admin shortcuts ready (Demo)',
    ],
  },
  '8': {
    tr: [
      'ipconfig /flushdns ve Winsock kontrol ediliyor...',
      'DNS gecikmesi ölçüldü: 14 ms (Cloudflare 1.1.1.1)',
      'Ağ bağdaştırıcısı sıfırlama ve hız testi hazır (Demo)',
    ],
    en: [
      'Checking ipconfig /flushdns & Winsock...',
      'DNS latency measured: 14 ms (Cloudflare 1.1.1.1)',
      'Network reset & speed test ready (Demo)',
    ],
  },
  '9': {
    tr: [
      'Mevcut GPU ve yonga seti sürücüleri taranıyor...',
      'NVIDIA / AMD / Intel resmi kaynakları eşleştirildi',
      'Sürücü yedekleme ve güncelleme yardımcısı hazır',
    ],
    en: [
      'Scanning current GPU & chipset drivers...',
      'Matched official NVIDIA / AMD / Intel sources',
      'Driver backup & update helper ready',
    ],
  },
  '10': {
    tr: [
      'Sistem geri yükleme noktası kontrol ediliyor...',
      'Kritik klasör ve profil yedek listesi oluşturuldu',
      'Güvenli yedekleme ve kurtarma hazır (Demo)',
    ],
    en: [
      'Checking system restore points...',
      'Built critical folder & profile backup list',
      'Safe backup & recovery ready (Demo)',
    ],
  },
  '11': {
    tr: [
      'Windows Defender gerçek zamanlı koruma: AKTİF',
      'Güvenlik duvarı profilleri (Domain/Public): OK',
      'Dışlama yöneticisi ve hızlı tarama hazır (Demo)',
    ],
    en: [
      'Windows Defender real-time protection: ACTIVE',
      'Firewall profiles (Domain/Public): OK',
      'Exclusion manager & quick scan ready (Demo)',
    ],
  },
  '12': {
    tr: [
      'Güç planı: Dengeli → Nihai Performans hazır',
      'Oyun modu ve donanım hızlandırma kontrol edildi',
      'Arka plan bellek optimizasyonu hazır (Demo)',
    ],
    en: [
      'Power plan: Balanced → Ultimate Performance ready',
      'Game Mode & hardware scheduling checked',
      'Background memory optimization ready (Demo)',
    ],
  },
  '13': {
    tr: [
      'Yerel kullanıcı hesapları ve yetkiler okunuyor...',
      'Yönetici (Admin) grup üyelikleri listelendi',
      'Hesap yönetimi ve parola politikası hazır (Demo)',
    ],
    en: [
      'Reading local user accounts & permissions...',
      'Administrator group memberships listed',
      'Account management & policy tools ready (Demo)',
    ],
  },
  '14': {
    tr: [
      'SFC /scannow sistem dosyası kontrolü (Önizleme)...',
      'DISM bileşen deposu durumu: SAĞLIKLI',
      'Hata günlüğü ve onarım araçları hazır (Demo)',
    ],
    en: [
      'SFC /scannow system file check (Preview)...',
      'DISM component store status: HEALTHY',
      'Event logs & repair tools ready (Demo)',
    ],
  },
  '15': {
    tr: [
      'Disk C: SSD • Boş alan analiz ediliyor...',
      'Büyük klasörler ve geri dönüşüm kutusu tarandı',
      'TRIM ve disk sağlık raporu hazır (Demo)',
    ],
    en: [
      'Disk C: SSD • Analyzing free space...',
      'Scanned large folders & recycle bin',
      'TRIM & disk health report ready (Demo)',
    ],
  },
  '16': {
    tr: [
      'Karanlık tema, dosya uzantıları ve gizli dosyalar...',
      'Klasik sağ tık menüsü ve görev çubuğu ayarları',
      'Windows görünüm özelleştirme hazır (Demo)',
    ],
    en: [
      'Dark theme, file extensions & hidden files...',
      'Classic context menu & taskbar tweaks',
      'Windows appearance tweaks ready (Demo)',
    ],
  },
  '17': {
    tr: [
      'logs/ ve reports/ klasörleri okunuyor...',
      'Son kurulum oturumu: 18/18 uygulama başarılı',
      'Detaylı işlem raporu görüntüleme hazır (Demo)',
    ],
    en: [
      'Reading logs/ and reports/ directories...',
      'Last setup session: 18/18 apps succeeded',
      'Detailed activity report viewer ready (Demo)',
    ],
  },
  '18': {
    tr: [
      'Otomatik güncelleme ve katalog kaynağı kontrol ediliyor...',
      'Dil, tema ve yedekleme yolu ayarları yüklendi',
      'Yönetici paneli (13 araç) erişime hazır (Demo)',
    ],
    en: [
      'Checking auto-update & catalog source...',
      'Loaded language, theme & backup path settings',
      'Admin panel (13 tools) ready (Demo)',
    ],
  },
  '19': {
    tr: [
      'Windows lisans durumu sorgulanıyor...',
      'Office sürüm bilgisi kontrol edildi (Önizleme)',
      'Lisans yönetim rehberi ve durum kontrolü hazır',
    ],
    en: [
      'Querying Windows license status...',
      'Office version info checked (Preview)',
      'License status & guide ready (Demo)',
    ],
  },
  '20': {
    tr: [
      'AAU Kurulum Asistanı v2.0.0 • MIT Lisansı',
      'Geliştirici: Ali Arda Üstünel (Açık Kaynak)',
      'GitHub deposu ve dokümantasyon bağlı (Demo)',
    ],
    en: [
      'AAU Setup Assistant v2.0.0 • MIT License',
      'Developer: Ali Arda Üstünel (Open Source)',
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
    showToast(isTr ? 'PowerShell komutu kopyalandı!' : 'PowerShell command copied!');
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
            ? '[TAMAMLANDI] Demo bitti — gerçek kurulum için komutu çalıştırın.'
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
        text: isTr ? '[SİHİRBAZ] Format Sonrası Sihirbazı başlatıldı' : '[WIZARD] Post-Format Wizard started',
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
          text: isTr ? '[TAMAMLANDI] Bilgisayarınız hazır! (Demo)' : '[DONE] Your PC is ready! (Demo)',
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
      setErrorMsg(isTr ? 'En az 1 seçenek işaretleyin.' : 'Select at least 1 option.');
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
        text: isTr ? `[DEBLOAT] ${chosen.length} ayar uygulanıyor...` : `[DEBLOAT] Applying ${chosen.length} tweaks...`,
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
          text: isTr ? '[TAMAMLANDI] Gizlilik optimizasyonu simüle edildi!' : '[DONE] Privacy optimization simulated!',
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
        text: isTr ? '[TEMİZLİK] Geçici dosyalar taranıyor...' : '[CLEANUP] Scanning temp files...',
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
          text: isTr ? '[TAMAMLANDI] Toplam 2.15 GB alan açıldı! (Demo)' : '[DONE] Freed 2.15 GB! (Demo)',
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
      { id: '20', label: { tr: 'Hakkında', en: 'About' } },
      { id: '21', label: { tr: 'Format Sonrası Sihirbazı', en: 'Post-Format Wizard' }, interactive: true },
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
          ? `[MODÜL ${item.id}] "${item.label.tr}" simülasyonu başlatıldı...`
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
            ? '[DEMO] Önizleme tamamlandı — tam sürüm için aşağıdaki komutu indirin!'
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
      isTr ? `Geçersiz seçim: "${id}" (1-22 girin)` : `Invalid choice: "${id}" (enter 1-22)`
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
          AAU Kurulum Asistanı — v{siteInfo.version}
        </span>
        {view !== 'menu' ? (
          <button
            type="button"
            className="term-bar-btn"
            onClick={goMenu}
            title={isTr ? 'Ana Menüye Dön' : 'Back to Menu'}
            aria-label={isTr ? 'Ana Menüye Dön' : 'Back to Menu'}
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
          <div className="term-ascii-sub">KURULUM ASİSTANI - DEFENDER PROTOKOLÜ</div>
        </div>

        {/* System Status Line matching screenshot */}
        <div className="term-sys-bar">
          <div>
            <b>USER:</b> AAU <i className="term-sep">|</i> <b>PC:</b> AAU-HP{' '}
            <i className="term-sep">|</i> <b>PS:</b> 5.1 <i className="term-sep">|</i>{' '}
            <b>ARCH:</b> 64 bit <i className="term-sep">|</i>{' '}
            <b>YETKİ:</b> <span className="term-green">[YÖNETİCİ (ELEVATED)]</span>
          </div>
          <div>
            <b>CURRENT OS:</b> Microsoft Windows 11 Pro <i className="term-sep">|</i>{' '}
            <b>SÜRÜM:</b> <span className="term-cyan">v{siteInfo.version}</span>{' '}
            <i className="term-sep">|</i> <span className="term-amber">DEFENDER PROTOKOLÜ</span>
          </div>
        </div>

        {/* MAIN MENU VIEW */}
        {view === 'menu' && (
          <div className="term-menu-view">
            <div className="term-section-label">
              {isTr
                ? 'KULLANICI PANELİ - KATEGORİ VE ARAÇ SEÇİMİ'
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
                    {isTr ? 'Format Sonrası Sihirbazı' : 'Post-Format Wizard'}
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
                  <span className="term-item-label">{isTr ? 'Hakkında' : 'About'}</span>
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
                  <span className="term-item-label">{isTr ? 'Çıkış [ESC]' : 'Exit [ESC]'}</span>
                </button>
              </div>
            </div>

            <form className="term-prompt-form" onSubmit={handlePromptSubmit}>
              <label htmlFor="term-prompt-input" className="term-prompt-label">
                {isTr ? 'Seçiminiz [1-22 | 0=Çıkış]:' : 'Choice [1-22 | 0=Exit]:'}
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
              <span>[ 1 ] {isTr ? 'UYGULAMA KURULUM PROFİLLERİ' : 'APP INSTALL PROFILES'}</span>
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
              <span>[22] {isTr ? 'DEBLOAT & GİZLİLİK MERKEZİ' : 'DEBLOAT & PRIVACY'}</span>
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
                <span>{isTr ? 'Seçilenleri Uygula (Demo)' : 'Apply Selected (Demo)'}</span>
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
                  ? `[21] ${isTr ? 'FORMAT SONRASI SİHİRBAZI' : 'POST-FORMAT WIZARD'}`
                  : view === 'cleanup'
                    ? `[ 5] ${isTr ? 'SİSTEM TEMİZLİĞİ' : 'SYSTEM CLEANUP'}`
                    : selectedProfile?.name || 'AAU'}
              </span>
              <button type="button" className="term-back-link" onClick={goMenu}>
                <RotateCcw size={11} /> {isTr ? 'Menü' : 'Menu'}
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
                        ? 'Komut Kopyalandı!'
                        : 'Copied!'
                      : isTr
                        ? "Gerçeğini PowerShell'de Kur"
                        : 'Install via PowerShell'}
                  </span>
                </button>
                <button type="button" className="term-secondary-btn" onClick={goMenu}>
                  {isTr ? 'Menüye Dön' : 'Menu'}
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
                ? `"${previewItem.label.tr}" modülü masaüstü uygulamasında tam olarak çalışır. Tüm 22 araca erişmek için aşağıdaki komutu PowerShell'de çalıştırın.`
                : `The "${previewItem.label.en}" module runs natively in the desktop app. Run the command below in PowerShell to access all 22 tools.`}
            </p>
            <div className="term-done-cta">
              <button type="button" className="term-run-btn is-copy" onClick={handleCopyCommand}>
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>
                  {copied
                    ? isTr
                      ? 'Komut Kopyalandı!'
                      : 'Copied!'
                    : isTr
                      ? 'Kurulum Komutunu Kopyala'
                      : 'Copy Install Command'}
                </span>
              </button>
              <button type="button" className="term-secondary-btn" onClick={goMenu}>
                {isTr ? 'Menüye Dön' : 'Back to Menu'}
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
          <span>{copied ? (isTr ? 'Kopyalandı' : 'Copied') : isTr ? 'Kopyala' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
}

export default memo(InteractiveTerminal);
