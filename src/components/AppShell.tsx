import React from 'react';
import {
  BarChart3,
  BookOpen,
  FileText,
  Home,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { AppView } from '../types/models';
import { PWAInstallButton } from './PWAControls';

interface AppShellProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  hideBottomNav?: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'search', label: 'البحث', icon: Search },
  { id: 'stats', label: 'الإحصائيات', icon: BarChart3 },
  { id: 'notes', label: 'ملاحظاتي', icon: FileText },
];

export const AppShell: React.FC<AppShellProps> = ({
  currentView,
  onNavigate,
  darkMode,
  onToggleDarkMode,
  hideBottomNav = false,
  children,
}) => {
  const isNavActive = (id: AppView) => {
    if (id === 'home') {
      return currentView === 'home' || currentView === 'appendix' || currentView === 'epi_guide' || currentView === 'audit';
    }
    return currentView === id;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] dark:bg-[#0D161A] text-[#0F1F26] dark:text-[#E8F1F4]">
      {/* Clean 3-zone top bar */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 dark:bg-[#132026]/95 backdrop-blur-md border-b border-[#DCE4E8] dark:border-[#253942]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-[#0F1F26] dark:text-[#E8F1F4] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6270] rounded-md"
          >
            <span className="w-8 h-8 rounded-lg bg-[#0F6270] dark:bg-[#3EA6B5] text-white dark:text-[#0D161A] inline-flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </span>
            <span>أسئلة عملي الإحصاء</span>
          </button>

          {/* Zone 2: 4 clean single-line text nav links (desktop) */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#0F6270] text-[#0F6270] dark:border-[#3EA6B5] dark:text-[#3EA6B5] font-semibold'
                      : 'border-transparent text-[#485E68] dark:text-[#A8BCC4] hover:text-[#0F1F26] dark:hover:text-[#E8F1F4]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single utility/primary cluster */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
              className="w-10 h-10 rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-[#485E68] dark:text-[#E8F1F4] inline-flex items-center justify-center hover:bg-[#EEF3F5] dark:hover:bg-[#223640] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 ${
          hideBottomNav ? 'pb-8' : 'pb-24 md:pb-10'
        }`}
      >
        {children}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-[#DCE4E8] dark:border-[#253942] bg-white dark:bg-[#132026]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4 text-xs text-[#667B85] dark:text-[#7F97A1]">
          <span>أسئلة عملي الإحصاء الطبي · الملحق الأول (87) والملحق الثاني (100) · حفظ محلي دون اتصال</span>
          <button
            type="button"
            onClick={() => onNavigate('audit')}
            className="text-[#485E68] dark:text-[#A8BCC4] hover:text-[#0F6270] dark:hover:text-[#3EA6B5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            تقرير التحقق من المحتوى
          </button>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (56px height + safe area, well under 15% viewport cap) */}
      {!hideBottomNav && (
        <nav
          aria-label="التنقل السفلي"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#132026]/95 backdrop-blur-md border-t border-[#DCE4E8] dark:border-[#253942] pb-safe"
        >
          <div className="grid grid-cols-4 h-14">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0F6270] dark:text-[#3EA6B5] font-semibold'
                      : 'text-[#667B85] dark:text-[#7F97A1]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[11px] leading-tight whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
