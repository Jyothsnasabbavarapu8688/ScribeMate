import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Bell,
  LogOut,
  Accessibility,
  Home,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { ScribeMateLogo } from './Navbar';

export default function DashboardLayout({
  roleLabel,
  navItems,
  activeTab,
  onSelectTab,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout, isDemoMode } = useAuth();
  const { store } = useAppData();
  const { setPanelOpen } = useAccessibility();
  const navigate = useNavigate();

  const unreadCount = store.notifications.filter((n) => !n.read).length;
  const activeItem = navItems.find((n) => n.id === activeTab);
  const initials = (user?.name || 'SM')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSelect = (id) => {
    onSelectTab(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col">
      {isDemoMode && (
        <div className="bg-amber-50 border-b border-amber-200/80 px-4 py-1 text-center text-xs font-medium text-amber-900">
          Demo Mode Active — Local synthetic data is used. Verification, approvals, and notifications are simulated.
        </div>
      )}

      {/* Top Workspace Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open dashboard menu"
            className="lg:hidden touch-target inline-flex items-center justify-center rounded-xl border border-surface-border text-ink-main"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <ScribeMateLogo />
          <span className="hidden md:inline-block h-5 w-px bg-slate-200" aria-hidden="true" />
          <span className="hidden md:inline-block text-sm font-bold text-ink-secondary truncate">
            {activeItem?.label || roleLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            aria-label="Open accessibility settings"
            className="touch-target px-3 py-2 rounded-xl border border-surface-border bg-white text-ink-main hover:bg-slate-50 inline-flex items-center gap-1.5 text-xs font-semibold transition"
          >
            <Accessibility className="w-4 h-4 text-primary" aria-hidden="true" />
            <span className="hidden sm:inline">Accessibility</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('notifications')}
            aria-label={`Notifications (${unreadCount} unread)`}
            className="relative touch-target px-2.5 py-2 rounded-xl border border-surface-border bg-white text-ink-main hover:bg-slate-50 inline-flex items-center justify-center transition"
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-semantic-error text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            aria-label="Sign out"
            className="touch-target px-3 py-2 rounded-xl border border-surface-border text-ink-secondary hover:text-semantic-error hover:bg-red-50 inline-flex items-center gap-1.5 text-xs font-semibold transition"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Dashboard navigation"
          className="hidden lg:flex flex-col w-72 shrink-0 bg-white border-r border-slate-200/80 p-4 justify-between"
        >
          <div className="space-y-4">
            {/* User Identity Card */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
              <div
                aria-hidden="true"
                className="w-10 h-10 rounded-xl bg-primary text-white font-bold text-sm flex items-center justify-center shrink-0"
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-ink-main truncate">{user?.name}</p>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-primary-50 text-primary mt-0.5">
                  {roleLabel}
                </span>
              </div>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full touch-target flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition text-left ${
                      isActive
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-ink-secondary hover:bg-slate-100/80 hover:text-ink-main'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          isActive ? 'bg-white text-primary' : 'bg-primary-50 text-primary'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-surface-border space-y-1">
            <Link
              to="/"
              className="touch-target flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-ink-secondary hover:bg-slate-100 hover:text-ink-main transition"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Public Home</span>
            </Link>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex bg-slate-900/50 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile dashboard menu"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSidebarOpen(false);
            }}
          >
            <div className="w-72 bg-white h-full p-4 flex flex-col justify-between overflow-y-auto shadow-2xl">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                  <ScribeMateLogo />
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close menu"
                    className="touch-target inline-flex items-center justify-center rounded-xl border border-surface-border"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary text-white font-bold text-xs flex items-center justify-center">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink-main truncate">{user?.name}</p>
                    <p className="text-[11px] font-semibold text-primary">{roleLabel}</p>
                  </div>
                </div>
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`w-full touch-target flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left ${
                          isActive
                            ? 'bg-primary text-white'
                            : 'text-ink-secondary hover:bg-slate-100'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                          <span>{item.label}</span>
                        </span>
                        {item.badge > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-primary-50 text-primary">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
              <Link
                to="/"
                className="touch-target flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-ink-secondary border-t border-surface-border pt-4"
              >
                <Home className="w-4 h-4" />
                <span>Public Home</span>
              </Link>
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
