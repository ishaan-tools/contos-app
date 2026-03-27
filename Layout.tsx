import React from 'react';
import { NavLink, Outlet } from 'react-router';
import { Briefcase, PenTool, Lightbulb, ListVideo, BarChart3 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Layout() {
  const tabs = [
    { name: 'Brands', path: '/brands', icon: Briefcase },
    { name: 'Create', path: '/create', icon: PenTool },
    { name: 'Inspo', path: '/inspo', icon: Lightbulb },
    { name: 'Campaigns', path: '/campaigns', icon: ListVideo },
    { name: 'Performance', path: '/performance', icon: BarChart3 },
  ];

  return (
    <div className="flex flex-col h-screen bg-charcoal text-offwhite overflow-hidden">
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 w-full bg-charcoal/95 backdrop-blur-md border-t border-white/10 px-2 py-3 z-50">
        <div className="flex justify-around items-center max-w-md mx-auto">
          {tabs.map((tab) => (
            <NavLink
              key={tab.name}
              to={tab.path}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-all duration-200",
                  isActive
                    ? "text-gold"
                    : "text-offwhite/50 hover:text-offwhite/80"
                )
              }
            >
              <tab.icon className="w-6 h-6 mb-1" strokeWidth={2} />
              <span className="text-[10px] font-medium tracking-wide">{tab.name}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
