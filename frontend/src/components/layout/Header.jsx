import { Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ProfileMenu from './ProfileMenu';
import NotificationDropdown from './NotificationDropdown';

export default function Header({ onMenuClick }) {
  const { user } = useAuth();

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/60 bg-white/80 backdrop-blur-md px-4 lg:px-6">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {greeting()}, {user?.firstName}
          </h2>
          <p className="text-xs text-slate-500 hidden sm:block">
            Manage fire safety equipment and compliance
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <NotificationDropdown />
        <ProfileMenu />
      </div>
    </header>
  );
}

export function Layout({ children, sidebarCollapsed }) {
  return (
    <div
      className={`min-h-screen transition-all duration-300 ${
        sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
      }`}
    >
      {children}
    </div>
  );
}
