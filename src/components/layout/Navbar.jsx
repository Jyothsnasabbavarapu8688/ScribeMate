import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck, LogOut, LayoutDashboard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import AccessibilityTrigger from '../accessibility/AccessibilityTrigger';
import Button from '../ui/Button';

export function ScribeMateLogo({ className = '', dark = false }) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2.5 font-extrabold text-xl tracking-tight focus-visible:rounded-lg ${
        dark ? 'text-white' : 'text-ink-main'
      } ${className}`}
    >
      <span className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center shadow-sm ring-2 ring-blue-100">
        <ShieldCheck className="w-5 h-5" aria-hidden="true" />
      </span>
      <span>
        Scribe<span className={dark ? 'text-blue-300' : 'text-primary'}>Mate</span>
      </span>
    </Link>
  );
}

export default function Navbar({ showSiteLinks = true }) {
  const { t } = useTranslation();
  const { user, logout, isDemoMode } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath = user ? `/dashboard/${user.role}` : '/login';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      {isDemoMode && (
        <div className="bg-amber-50/95 border-b border-amber-200/80 px-4 py-1 text-center text-xs font-medium text-amber-900">
          {t('demoNotice')}
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <ScribeMateLogo />

          {/* Desktop Navigation */}
          {showSiteLinks && (
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl text-sm font-semibold text-ink-secondary"
            >
              <a href="/#top" className="px-3.5 py-1.5 rounded-lg hover:bg-white hover:text-ink-main transition">
                {t('nav.home')}
              </a>
              <a href="/#services" className="px-3.5 py-1.5 rounded-lg hover:bg-white hover:text-ink-main transition">
                {t('nav.services')}
              </a>
              <a href="/#how-it-works" className="px-3.5 py-1.5 rounded-lg hover:bg-white hover:text-ink-main transition">
                {t('nav.howItWorks')}
              </a>
              <a href="/#about" className="px-3.5 py-1.5 rounded-lg hover:bg-white hover:text-ink-main transition">
                {t('nav.about')}
              </a>
              <Link
                to="/register?role=volunteer"
                className="px-3.5 py-1.5 rounded-lg hover:bg-white hover:text-primary transition"
              >
                {t('nav.becomeVolunteer')}
              </Link>
            </nav>
          )}

          {/* Right Controls */}
          <div className="hidden lg:flex items-center gap-2.5">
            <AccessibilityTrigger variant="navbar" />

            {user ? (
              <>
                <Button size="sm" variant="primary" icon={LayoutDashboard} onClick={() => navigate(dashboardPath)}>
                  {t('nav.dashboard')}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  icon={LogOut}
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                >
                  {t('nav.logout')}
                </Button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="touch-target inline-flex items-center px-4 py-2 rounded-xl text-sm font-semibold text-ink-main hover:bg-slate-100 transition"
                >
                  {t('nav.login')}
                </Link>
                <Button size="sm" onClick={() => navigate('/register')}>
                  {t('nav.getStarted')}
                </Button>
              </>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <AccessibilityTrigger variant="navbar" />
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="touch-target inline-flex items-center justify-center rounded-xl border border-surface-border text-ink-main"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-surface-border bg-white px-4 py-4 space-y-3 shadow-lg">
          {showSiteLinks && (
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1 text-sm font-semibold">
              <a href="/#top" onClick={() => setMobileOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50">
                {t('nav.home')}
              </a>
              <a href="/#services" onClick={() => setMobileOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50">
                {t('nav.services')}
              </a>
              <a href="/#how-it-works" onClick={() => setMobileOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50">
                {t('nav.howItWorks')}
              </a>
              <a href="/#about" onClick={() => setMobileOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50">
                {t('nav.about')}
              </a>
              <Link to="/register?role=volunteer" onClick={() => setMobileOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50">
                {t('nav.becomeVolunteer')}
              </Link>
            </nav>
          )}
          <div className="pt-3 border-t border-surface-border flex flex-col gap-2">
            {user ? (
              <Button onClick={() => { setMobileOpen(false); navigate(dashboardPath); }}>
                {t('nav.dashboard')}
              </Button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => { setMobileOpen(false); navigate('/login'); }}>
                  {t('nav.login')}
                </Button>
                <Button onClick={() => { setMobileOpen(false); navigate('/register'); }}>
                  {t('nav.getStarted')}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
