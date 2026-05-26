import { useInstallPromptCtx } from '../context/InstallContext.jsx';

export default function InstallPrompt() {
  const {
    isStandalone,
    isIOS,
    isAndroid,
    isInAppBrowser,
    isSafari,
    visible,
    promptInstall,
    dismiss,
    canPromptAndroid,
    installed,
  } = useInstallPromptCtx();

  if (isStandalone || installed || !visible) return null;

  // iOS in-app browser → must open in Safari
  if (isIOS && isInAppBrowser) {
    return (
      <Overlay onDismiss={dismiss}>
        <h2 className="text-2xl font-bold text-primary mb-3">افتح في Safari</h2>
        <p className="text-ink/80 leading-relaxed">
          لتثبيت التطبيق، افتح هذا الرابط في متصفح Safari ثم أعد المحاولة.
        </p>
        <CopyLinkButton />
      </Overlay>
    );
  }

  // Android in-app browser → must open in Chrome
  if (isAndroid && isInAppBrowser) {
    return (
      <Overlay onDismiss={dismiss}>
        <h2 className="text-2xl font-bold text-primary mb-3">افتح في Chrome</h2>
        <p className="text-ink/80 leading-relaxed">
          للحصول على أفضل تجربة وتثبيت التطبيق، افتح الرابط في متصفح Chrome.
        </p>
        <CopyLinkButton />
      </Overlay>
    );
  }

  // iOS Safari → manual Share → Add to Home Screen
  if (isIOS && isSafari) {
    return (
      <Overlay onDismiss={dismiss}>
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary flex items-center justify-center shadow-card">
            <CrescentSvg className="w-10 h-10 text-gold" />
          </div>
          <h2 className="text-2xl font-bold text-primary mb-2">ثبِّت "زاد عرفة"</h2>
          <p className="text-ink/80 mb-6 leading-relaxed">
            لتثبيت التطبيق على شاشتك:
            <br />
            اضغط زر المشاركة <ShareIosSvg className="inline-block w-5 h-5 align-middle mx-1" /> ثم اختر
            <strong className="text-primary"> "إضافة إلى الشاشة الرئيسية"</strong>
          </p>
          <div className="relative h-20 mb-4">
            <ArrowDown className="absolute right-1/2 translate-x-1/2 bottom-0 w-10 h-16 text-gold animate-bounce" />
          </div>
        </div>
        <button
          onClick={dismiss}
          className="w-full bg-primary text-cream py-3 rounded-2xl font-bold text-lg shadow-soft active:scale-95 transition"
        >
          فهمت
        </button>
      </Overlay>
    );
  }

  // Android Chrome → native prompt via beforeinstallprompt
  if (isAndroid || canPromptAndroid) {
    return (
      <BottomSheet onDismiss={dismiss}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-card shrink-0">
            <CrescentSvg className="w-8 h-8 text-gold" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-primary">ثبِّت "زاد عرفة" على هاتفك</h2>
            <p className="text-ink/70 text-sm mt-1">ليكون رفيقك في يوم عرفة — بنقرة واحدة، وبدون متجر تطبيقات</p>
          </div>
        </div>
        <div className="flex gap-2 mt-5">
          <button
            onClick={dismiss}
            className="flex-1 py-3 rounded-2xl border-2 border-primary/15 text-ink/80 font-bold active:scale-95 transition"
          >
            لاحقًا
          </button>
          <button
            onClick={promptInstall}
            disabled={!canPromptAndroid}
            className="flex-[2] py-3 rounded-2xl bg-primary text-cream font-bold shadow-soft disabled:opacity-60 active:scale-95 transition"
          >
            تثبيت الآن
          </button>
        </div>
        {!canPromptAndroid && (
          <p className="text-xs text-ink/50 mt-3 text-center">
            من قائمة المتصفح (⋮) اختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية"
          </p>
        )}
      </BottomSheet>
    );
  }

  // Desktop / fallback
  return (
    <BottomSheet onDismiss={dismiss}>
      <h2 className="text-xl font-bold text-primary">ثبِّت "زاد عرفة"</h2>
      <p className="text-ink/70 text-sm mt-2 mb-4">من قائمة المتصفح اختر "تثبيت" لإضافة التطبيق إلى جهازك.</p>
      <button
        onClick={canPromptAndroid ? promptInstall : dismiss}
        className="w-full py-3 rounded-2xl bg-primary text-cream font-bold shadow-soft active:scale-95 transition"
      >
        {canPromptAndroid ? 'تثبيت الآن' : 'حسنًا'}
      </button>
    </BottomSheet>
  );
}

function Overlay({ children, onDismiss }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onDismiss}
    >
      <div
        className="bg-surface rounded-3xl shadow-card w-full max-w-md p-6 animate-fade-up"
        style={{ paddingBottom: `calc(1.5rem + var(--safe-bottom))` }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function BottomSheet({ children, onDismiss }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 flex items-end justify-center"
      onClick={onDismiss}
    >
      <div
        className="bg-surface rounded-t-3xl shadow-card w-full max-w-md p-5 animate-fade-up"
        style={{ paddingBottom: `calc(1.25rem + var(--safe-bottom))` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-ink/15 rounded-full mx-auto mb-4" />
        {children}
      </div>
    </div>
  );
}

function CopyLinkButton() {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert('تم نسخ الرابط');
    } catch {
      /* ignore */
    }
  };
  return (
    <button
      onClick={copy}
      className="w-full mt-5 py-3 rounded-2xl bg-primary text-cream font-bold shadow-soft active:scale-95 transition"
    >
      نسخ الرابط
    </button>
  );
}

function CrescentSvg({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M14 2a10 10 0 1 0 8 16 8 8 0 0 1-8-16z" />
    </svg>
  );
}

function ShareIosSvg({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 16V4" />
      <path d="M8 8l4-4 4 4" />
      <rect x="4" y="12" width="16" height="9" rx="2" />
    </svg>
  );
}

function ArrowDown({ className = '' }) {
  return (
    <svg viewBox="0 0 24 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 4v52" />
      <path d="M6 50l6 8 6-8" />
    </svg>
  );
}
