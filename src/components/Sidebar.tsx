import {
  ArrowLeftRight,
  BatteryCharging,
  History,
  LayoutDashboard,
  Settings,
  X,
  Zap,
} from 'lucide-react';
import type { NavSection } from '../types/swapsure';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'new-swap', label: 'New Swap', icon: ArrowLeftRight },
  { id: 'inventory', label: 'Battery Inventory', icon: BatteryCharging },
  { id: 'history', label: 'Swap History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-slate-900 to-slate-700 dark:from-teal-400 dark:to-teal-600 text-teal-400 dark:text-slate-950 shadow-sm shrink-0">
        <Zap className="h-4.5 w-4.5" aria-hidden="true" />
      </div>
      <span className="text-lg font-bold tracking-[-0.025em] text-slate-900 dark:text-white whitespace-nowrap">
        SwapSure
      </span>
    </div>
  );
}

export function Sidebar({
  activeSection,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (section: NavSection) => {
    onNavigate(section);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white/95 dark:bg-[#0D1320]/95 backdrop-blur-md border-r border-slate-200/90 dark:border-slate-800/90 transition-colors duration-150">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200/80 dark:border-slate-800/80">
        <BrandMark />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 px-3 py-5 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-teal-50 dark:bg-teal-500/15 text-teal-900 dark:text-teal-300 ring-1 ring-inset ring-teal-200/70 dark:ring-teal-500/25'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon
                className={`h-4.5 w-4.5 shrink-0 ${
                  isActive
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-200/80 dark:border-slate-800/80 px-5 py-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        Independent hackathon prototype using fictional demo data only. Not affiliated with or connected to live station systems.
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-60">
        {navContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[82vw]">{navContent}</div>
        </div>
      )}
    </>
  );
}
