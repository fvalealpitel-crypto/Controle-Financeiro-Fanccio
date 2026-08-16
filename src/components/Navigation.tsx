import React from 'react';
import { LayoutGrid, TrendingUp, ArrowLeftRight, BarChart3, Calculator, User } from 'lucide-react';
import { ScreenType } from '../types';

interface NavigationProps {
  currentScreen: ScreenType;
  onSelectScreen: (screen: ScreenType) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentScreen, onSelectScreen }) => {
  const navItems: Array<{
    id: ScreenType;
    label: string;
    icon: React.ReactNode;
    elementId: string;
  }> = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutGrid className="w-4.5 h-4.5" />,
      elementId: 'nav-dashboard-btn',
    },
    {
      id: 'portfolio',
      label: 'Investimentos',
      icon: <TrendingUp className="w-4.5 h-4.5" />,
      elementId: 'nav-portfolio-btn',
    },
    {
      id: 'cashflow',
      label: 'Fluxo',
      icon: <ArrowLeftRight className="w-4.5 h-4.5" />,
      elementId: 'nav-cashflow-btn',
    },
    {
      id: 'reports',
      label: 'Relatórios',
      icon: <BarChart3 className="w-4.5 h-4.5" />,
      elementId: 'nav-reports-btn',
    },
    {
      id: 'pricing',
      label: 'Preços',
      icon: <Calculator className="w-4.5 h-4.5" />,
      elementId: 'nav-pricing-btn',
    },
    {
      id: 'profile',
      label: 'Perfil',
      icon: <User className="w-4.5 h-4.5" />,
      elementId: 'nav-profile-btn',
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 py-1.5 px-1 max-w-lg mx-auto shadow-lg">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = currentScreen === item.id;
          return (
            <button
              key={item.id}
              id={item.elementId}
              onClick={() => onSelectScreen(item.id)}
              className="flex flex-col items-center justify-center min-w-[50px] py-0.5 transition-all group focus:outline-none"
            >
              {/* Active pill background or clean icon */}
              <div
                className={`flex items-center justify-center w-10 h-7 rounded-full transition-all duration-200 ${
                  isActive
                    ? 'bg-[#52e89d] text-slate-950 shadow-xs scale-105'
                    : 'text-slate-500 group-hover:text-slate-800'
                }`}
              >
                {item.icon}
              </div>
              <span
                className={`text-[9.5px] mt-0.5 font-medium transition-colors line-clamp-1 ${
                  isActive ? 'text-slate-900 font-bold' : 'text-slate-500'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
