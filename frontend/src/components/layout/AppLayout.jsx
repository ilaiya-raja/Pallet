import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  PackagePlus,
  LayoutDashboard,
  PackageCheck,
  FileBarChart,
  Boxes,
  ScrollText,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { clsx } from '../../lib/utils';

const navItems = [
  { to: '/', label: 'Receipt Entry', icon: PackagePlus, description: 'Receive pallets' },
  { to: '/dashboard', label: 'FIFO Queue', icon: LayoutDashboard, description: 'Inventory queue' },
  { to: '/inventory', label: 'Inventory', icon: Boxes, description: 'Full stock view' },
  { to: '/issuance', label: 'Issuance', icon: PackageCheck, description: 'Issue pallets' },
  { to: '/reports', label: 'Reports', icon: FileBarChart, description: 'Analytics' },
  { to: '/logs', label: 'Activity Log', icon: ScrollText, description: 'Audit trail' },
];

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const currentPage = navItems.find(
    (item) => item.to === location.pathname || (item.to !== '/' && location.pathname.startsWith(item.to))
  ) || navItems[0];

  return (
    <div className="min-h-screen flex bg-surface-50">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-surface-200 shrink-0">
        <SidebarBrand />
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavItem key={item.to} item={item} onClick={() => setMobileOpen(false)} />
          ))}
        </nav>
        <SidebarFooter />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-surface-900/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 bg-white flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-surface-200">
              <SidebarBrand compact />
              <button onClick={() => setMobileOpen(false)} className="p-1 text-surface-400 hover:text-surface-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {navItems.map((item) => (
                <NavItem key={item.to} item={item} onClick={() => setMobileOpen(false)} />
              ))}
            </nav>
            <SidebarFooter />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-surface-200 px-4 h-14 flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-lg hover:bg-surface-100 text-surface-600"
          >
            <Menu className="w-5 h-5" />
          </button>
          <img src="/hero-logo.png" alt="Hero" className="h-6 object-contain" />
          <div className="border-l border-surface-200 pl-3">
            <p className="text-sm font-bold text-surface-900 leading-none">PalletIQ</p>
            <p className="text-xs text-surface-400">{currentPage.label}</p>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        <footer className="lg:hidden border-t border-surface-200 bg-white px-4 py-3 flex items-center justify-center gap-2">
          <span className="text-[10px] text-surface-400 uppercase tracking-wider">Powered by</span>
          <img src="/careyu-logo.png" alt="Care Yu Automation" className="h-5 object-contain" />
        </footer>
      </div>
    </div>
  );
}

function SidebarBrand({ compact }) {
  return (
    <div className={clsx(
      'flex flex-col',
      compact ? 'p-0 gap-2' : 'px-5 py-5 border-b border-surface-200 gap-4'
    )}>
      <img
        src="/hero-logo.png"
        alt="Hero"
        className={clsx('object-contain', compact ? 'h-7' : 'h-9')}
      />
      {!compact && (
        <div>
          <p className="font-bold text-lg tracking-tight text-surface-900">
            Pallet<span className="text-brand-600">IQ</span>
          </p>
          <p className="text-[11px] text-surface-500 mt-0.5">Battery FIFO Management</p>
        </div>
      )}
    </div>
  );
}

function SidebarFooter() {
  return (
    <div className="px-4 py-4 border-t border-surface-200">
      <p className="text-[10px] text-surface-400 uppercase tracking-wider mb-2">Powered by</p>
      <img
        src="/careyu-logo.png"
        alt="Care Yu Automation"
        className="h-8 object-contain object-left"
      />
    </div>
  );
}

function NavItem({ item, onClick }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onClick}
      className={({ isActive }) =>
        clsx(
          'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
          isActive
            ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
            : 'text-surface-600 hover:text-surface-900 hover:bg-surface-100'
        )
      }
    >
      <Icon className="w-[18px] h-[18px] shrink-0" />
      <span>{item.label}</span>
    </NavLink>
  );
}
