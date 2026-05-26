import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/', label: 'الرئيسية', icon: HomeIcon, end: true },
  { to: '/counter', label: 'السبحة', icon: BeadsIcon },
  { to: '/duas', label: 'الأدعية', icon: BookIcon },
];

export default function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur border-t border-primary/10 shadow-[0_-2px_12px_rgba(14,61,46,0.06)]"
      style={{ paddingBottom: 'var(--safe-bottom)' }}
    >
      <ul className="flex max-w-md mx-auto" dir="rtl">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-xs font-bold transition ${
                  isActive ? 'text-primary' : 'text-ink/50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex items-center justify-center w-12 h-7 rounded-full transition ${
                      isActive ? 'bg-primary/10' : ''
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function HomeIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M3 11l9-8 9 8" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

function BeadsIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="5" r="2" />
      <circle cx="6" cy="9" r="2" />
      <circle cx="18" cy="9" r="2" />
      <circle cx="4" cy="15" r="2" />
      <circle cx="20" cy="15" r="2" />
      <circle cx="9" cy="19" r="2" />
      <circle cx="15" cy="19" r="2" />
    </svg>
  );
}

function BookIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2V5z" />
      <path d="M8 7h6" />
      <path d="M8 11h6" />
    </svg>
  );
}
