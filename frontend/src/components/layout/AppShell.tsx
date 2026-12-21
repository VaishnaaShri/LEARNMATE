import React, { useState } from 'react';
import {
  Accessibility,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FileText,
  Keyboard,
  LayoutDashboard,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import type { ScreenId } from '../../types/learnmate';
import { AccessibleDialog } from '../ui/AccessibleDialog';

export interface NavItem {
  id: ScreenId;
  labelEn: string;
  labelTa: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    labelEn: 'Dashboard',
    labelTa: 'முகப்பு',
    shortcut: 'Alt+1',
    icon: LayoutDashboard,
  },
  {
    id: 'materials',
    labelEn: 'Materials',
    labelTa: 'பாடப் பொருட்கள்',
    shortcut: 'Alt+2',
    icon: FileText,
  },
  {
    id: 'learn',
    labelEn: 'Learn',
    labelTa: 'கற்றல்',
    shortcut: 'Alt+3',
    icon: BookOpen,
  },
  {
    id: 'assess',
    labelEn: 'Assess',
    labelTa: 'மதிப்பீடு',
    shortcut: 'Alt+4',
    icon: ClipboardCheck,
  },
  {
    id: 'adapt',
    labelEn: 'Adapt',
    labelTa: 'தகவமைப்பு',
    shortcut: 'Alt+5',
    icon: RefreshCw,
  },
  {
    id: 'progress',
    labelEn: 'Progress',
    labelTa: 'முன்னேற்றம்',
    shortcut: 'Alt+6',
    icon: BarChart3,
  },
  {
    id: 'accessibility',
    labelEn: 'Accessibility',
    labelTa: 'அணுகல்தன்மை',
    shortcut: 'Alt+7',
    icon: Accessibility,
  },
];

interface AppShellProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  shortcutsOpen: boolean;
  onToggleShortcuts: (open: boolean) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeScreen,
  onNavigate,
  shortcutsOpen,
  onToggleShortcuts,
  children,
}) => {
  const { language, setLanguage, preferences } = useAccessibility();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((item) => item.id === activeScreen) ?? NAV_ITEMS[0];

  const handleSelectScreen = (screen: ScreenId) => {
    onNavigate(screen);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Skip link must always be first focusable element */}
      <a href="#main-content" className="sr-only-focusable">
        {language === 'ta' ? 'முக்கிய உள்ளடக்கத்திற்குச் செல்லவும்' : 'Skip to main content'}
      </a>

      {/* Desktop persistent sidebar */}
      <aside
        aria-label={language === 'ta' ? 'முதன்மை வழிசெலுத்தல்' : 'Primary sidebar navigation'}
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen"
        style={{
          backgroundColor: 'var(--lm-surface)',
          borderRight: 'var(--lm-border-width) solid var(--lm-border)',
        }}
      >
        <div
          className="h-16 px-6 flex items-center"
          style={{ borderBottom: 'var(--lm-border-width) solid var(--lm-border)' }}
        >
          <a
            href="#dashboard"
            onClick={(e) => {
              e.preventDefault();
              handleSelectScreen('dashboard');
            }}
            className="text-xl font-bold tracking-tight whitespace-nowrap shrink-0 no-underline"
            style={{ color: 'var(--lm-ink)' }}
          >
            LearnMate
          </a>
        </div>

        <nav
          aria-label={language === 'ta' ? 'பக்கங்கள்' : 'Workspace screens'}
          className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeScreen;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelectScreen(item.id)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-left text-sm font-medium min-h-[42px] whitespace-nowrap transition-colors"
                style={{
                  backgroundColor: isActive ? 'var(--lm-accent-soft)' : 'transparent',
                  color: isActive ? 'var(--lm-accent)' : 'var(--lm-ink-secondary)',
                  fontWeight: isActive ? 700 : 500,
                }}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                  <span className="truncate">
                    {language === 'ta' ? item.labelTa : item.labelEn}
                  </span>
                </span>
                {preferences.keyboardHintsVisible && (
                  <kbd
                    className="lm-mono text-[11px] px-1.5 py-0.5 rounded shrink-0"
                    style={{
                      color: isActive ? 'var(--lm-accent)' : 'var(--lm-ink-muted)',
                      border: '1px solid var(--lm-border)',
                    }}
                  >
                    {item.shortcut}
                  </kbd>
                )}
              </button>
            );
          })}
        </nav>

        <div
          className="p-4 text-xs space-y-1.5"
          style={{
            borderTop: 'var(--lm-border-width) solid var(--lm-border)',
            color: 'var(--lm-ink-muted)',
          }}
        >
          <p className="m-0 font-semibold" style={{ color: 'var(--lm-ink)' }}>
            {language === 'ta' ? 'முதலாம் ஆண்டு பொறியியல்' : 'First-Year Engineering'}
          </p>
          <p className="m-0">
            {language === 'ta'
              ? 'FastAPI · Supabase (திட்டமிடப்பட்டது)'
              : 'FastAPI · Supabase planned'}
          </p>
        </div>
      </aside>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={language === 'ta' ? 'மொபைல் வழிசெலுத்தல்' : 'Mobile navigation menu'}
            className="w-72 max-w-[85vw] h-full flex flex-col p-4 space-y-4 overflow-y-auto"
            style={{
              backgroundColor: 'var(--lm-surface)',
              borderRight: 'var(--lm-border-width) solid var(--lm-border)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold" style={{ color: 'var(--lm-ink)' }}>
                LearnMate
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="lm-btn-secondary p-2 min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Mobile workspace links" className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeScreen;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelectScreen(item.id)}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-md text-left text-sm font-medium min-h-[44px]"
                    style={{
                      backgroundColor: isActive ? 'var(--lm-accent-soft)' : 'transparent',
                      color: isActive ? 'var(--lm-accent)' : 'var(--lm-ink)',
                      fontWeight: isActive ? 700 : 500,
                    }}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                    <span>{language === 'ta' ? item.labelTa : item.labelEn}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main viewport column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean single-row top bar */}
        <header
          className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30"
          style={{
            backgroundColor: 'var(--lm-surface)',
            borderBottom: 'var(--lm-border-width) solid var(--lm-border)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden lm-btn-secondary p-2 min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <span
              className="lg:hidden text-base font-bold whitespace-nowrap shrink-0"
              style={{ color: 'var(--lm-ink)' }}
            >
              LearnMate
            </span>
            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-2 text-sm min-w-0">
              <span className="hidden lg:inline whitespace-nowrap" style={{ color: 'var(--lm-ink-muted)' }}>
                LearnMate
              </span>
              <span className="hidden lg:inline" aria-hidden="true" style={{ color: 'var(--lm-ink-muted)' }}>
                /
              </span>
              <span className="font-semibold truncate" style={{ color: 'var(--lm-ink)' }}>
                {language === 'ta' ? activeNav.labelTa : activeNav.labelEn}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Quick language switcher */}
            <div
              role="group"
              aria-label={language === 'ta' ? 'மொழி தேர்வு' : 'Display language'}
              className="inline-flex rounded-md overflow-hidden"
              style={{ border: 'var(--lm-border-width) solid var(--lm-border-strong)' }}
            >
              <button
                type="button"
                aria-pressed={language === 'en'}
                onClick={() => setLanguage('en')}
                className="px-3 py-1.5 text-xs font-semibold min-h-[38px] whitespace-nowrap"
                style={{
                  backgroundColor: language === 'en' ? 'var(--lm-accent)' : 'var(--lm-surface)',
                  color: language === 'en' ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                }}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed={language === 'ta'}
                onClick={() => setLanguage('ta')}
                className="px-3 py-1.5 text-xs font-semibold min-h-[38px] whitespace-nowrap"
                style={{
                  backgroundColor: language === 'ta' ? 'var(--lm-accent)' : 'var(--lm-surface)',
                  color: language === 'ta' ? 'var(--lm-accent-ink)' : 'var(--lm-ink)',
                }}
              >
                தமிழ்
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleShortcuts(true)}
              aria-label={language === 'ta' ? 'விசைப்பலகை குறுக்குவழிகள்' : 'Keyboard shortcuts'}
              className="lm-btn-secondary hidden sm:inline-flex items-center gap-2 px-3 py-1.5 text-xs min-h-[38px] whitespace-nowrap shrink-0"
            >
              <Keyboard className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ta' ? 'குறுக்குவழிகள்' : 'Shortcuts'}</span>
            </button>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 focus:outline-none"
        >
          {children}
        </main>

        <footer
          className="px-4 sm:px-6 lg:px-8 py-4 text-xs"
          style={{
            borderTop: 'var(--lm-border-width) solid var(--lm-border)',
            color: 'var(--lm-ink-muted)',
          }}
        >
          <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <span>
              {language === 'ta'
                ? 'LearnMate · முதலாம் ஆண்டு பொறியியல் மாணவர்களுக்கான அணுகக்கூடிய கற்றல் துணை'
                : 'LearnMate · Accessible engineering learning companion'}
            </span>
            <span>
              {language === 'ta'
                ? 'மாதிரி முகப்பு கட்டமைப்பு · FastAPI மற்றும் Supabase ஒருங்கிணைப்பு திட்டமிடப்பட்டுள்ளது'
                : 'Frontend architecture · Demonstration content (FastAPI & Supabase integration pending)'}
            </span>
          </div>
        </footer>
      </div>

      {/* Keyboard shortcuts modal */}
      <AccessibleDialog
        open={shortcutsOpen}
        title={language === 'ta' ? 'விசைப்பலகை குறுக்குவழிகள்' : 'Keyboard Navigation Shortcuts'}
        description={
          language === 'ta'
            ? 'சுட்டெலி இல்லாமல் எல்லா பக்கங்களுக்கும் எளிதாகச் செல்லவும்.'
            : 'Move directly between LearnMate workspaces without using a mouse.'
        }
        onClose={() => onToggleShortcuts(false)}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <caption className="sr-only">
              Keyboard shortcuts for navigating LearnMate screens and controls
            </caption>
            <thead>
              <tr style={{ borderBottom: 'var(--lm-border-width) solid var(--lm-border-strong)' }}>
                <th scope="col" className="text-left py-2 pr-4 font-semibold">
                  {language === 'ta' ? 'விசை' : 'Shortcut'}
                </th>
                <th scope="col" className="text-left py-2 font-semibold">
                  {language === 'ta' ? 'செயல்' : 'Action'}
                </th>
              </tr>
            </thead>
            <tbody>
              {NAV_ITEMS.map((item) => (
                <tr
                  key={item.id}
                  style={{ borderBottom: '1px solid var(--lm-border)' }}
                >
                  <td className="py-2 pr-4">
                    <kbd
                      className="lm-mono text-xs px-2 py-1 rounded"
                      style={{ border: '1px solid var(--lm-border-strong)' }}
                    >
                      {item.shortcut}
                    </kbd>
                  </td>
                  <td className="py-2">
                    {language === 'ta'
                      ? `${item.labelTa} பக்கத்திற்குச் செல்ல`
                      : `Go to ${item.labelEn}`}
                  </td>
                </tr>
              ))}
              <tr style={{ borderBottom: '1px solid var(--lm-border)' }}>
                <td className="py-2 pr-4">
                  <kbd className="lm-mono text-xs px-2 py-1 rounded" style={{ border: '1px solid var(--lm-border-strong)' }}>
                    Alt+L
                  </kbd>
                </td>
                <td className="py-2">
                  {language === 'ta' ? 'தமிழ் / ஆங்கிலம் மாற்ற' : 'Toggle English / Tamil language'}
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-4">
                  <kbd className="lm-mono text-xs px-2 py-1 rounded" style={{ border: '1px solid var(--lm-border-strong)' }}>
                    Alt+H
                  </kbd>
                </td>
                <td className="py-2">
                  {language === 'ta' ? 'இந்த உதவிப் பட்டியலை திறக்க' : 'Open or close this shortcuts dialog'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </AccessibleDialog>
    </div>
  );
};
