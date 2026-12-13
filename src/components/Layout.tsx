import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ClearChatLogo, CloseIcon, MenuIcon } from './Icons';
import { ModeBanner } from './ModeBanner';
import { ToastContainer } from './Toast';

const NAV_ITEMS = [
  { to: '/', label: 'Chat' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/controls', label: 'Controls' },
  { to: '/fairness', label: 'Fairness' },
  { to: '/about', label: 'About' },
  { to: '/researcher', label: 'Researcher' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-sand-bg text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-teal-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <ModeBanner />

      <header className="border-b border-sand-border bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <NavLink
            to="/"
            className="flex items-center gap-3 rounded-lg focus-visible:outline-teal-primary"
          >
            <ClearChatLogo className="h-9 w-9 shrink-0" />
            <div>
              <span className="block text-lg font-bold tracking-tight text-teal-primary">
                ClearChat
              </span>
              <span className="block text-[11px] font-medium text-slate-600">
                Privacy-Aware AI Interface Prototype
              </span>
            </div>
          </NavLink>

          <nav aria-label="Primary navigation" className="hidden md:flex md:items-center md:gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-semibold ${
                    isActive
                      ? 'bg-teal-primary text-white'
                      : 'text-slate-700 hover:bg-sand-bg hover:text-teal-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="rounded-lg border border-sand-border p-2 text-slate-700 hover:bg-sand-bg md:hidden"
          >
            {mobileMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-sand-border bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-semibold ${
                      isActive
                        ? 'bg-teal-primary text-white'
                        : 'text-slate-700 hover:bg-sand-bg hover:text-teal-primary'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {children}
      </main>

      <footer className="border-t border-sand-border bg-white py-4 text-xs text-slate-600">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <strong>ClearChat</strong> — University of West London (CP70070E Responsible AI).
            Simulated prototype; no AI model or external network calls.
          </p>
          <p>
            Browser <code className="font-mono">localStorage</code> is not encrypted. Use synthetic
            data only.
          </p>
        </div>
      </footer>

      <ToastContainer />
    </div>
  );
};
