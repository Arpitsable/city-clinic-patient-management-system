import {
  CalendarDays,
  Users,
  LayoutGrid,
  Building2,
  CreditCard,
  BarChart3,
  Bell,
  Settings,
  Plus,
  Clock,
  Languages,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';
import type { Branch } from '../types';
import { branches } from '../data/mockData';
import { useApp } from '../context/AppContext';

type Tab =
  | 'appointments'
  | 'registration'
  | 'pipeline'
  | 'departments'
  | 'billing'
  | 'stats'
  | 'notifications';

interface SidebarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { selectedBranch, setSelectedBranch, addToast } = useApp();
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  const [isRTL, setIsRTL] = useState(false);

  const menuItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'appointments', label: 'Appointment Desk', icon: <CalendarDays className="w-5 h-5" /> },
    { id: 'registration', label: 'Patient Registration', icon: <Users className="w-5 h-5" /> },
    { id: 'pipeline', label: 'Deal Pipeline', icon: <LayoutGrid className="w-5 h-5" /> },
    { id: 'departments', label: 'Departments', icon: <Building2 className="w-5 h-5" /> },
    { id: 'billing', label: 'Billing', icon: <CreditCard className="w-5 h-5" /> },
    { id: 'stats', label: 'Daily Stats', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" /> },
  ];

  const handleWalkIn = () => {
    onTabChange('registration');
    addToast('Ready to register walk-in patient', 'info');
  };

  return (
    <aside className="w-64 bg-primary-500 text-white flex flex-col h-screen">
      {/* Logo */}
      <div className="p-4 border-b border-primary-400">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent-500 rounded-lg flex items-center justify-center">
            <span className="text-lg font-bold">+</span>
          </div>
          <div>
            <h1 className="font-bold text-lg">City Clinic Group</h1>
            <p className="text-xs text-primary-200">Kuwait</p>
          </div>
        </div>
      </div>

      {/* Branch Selector */}
      <div className="p-3 border-b border-primary-400">
        <div className="relative">
          <button
            onClick={() => setShowBranchDropdown(!showBranchDropdown)}
            className="w-full flex items-center justify-between px-3 py-2 bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              {selectedBranch}
            </span>
            <ChevronDown className={`w-4 h-4 transition-transform ${showBranchDropdown ? 'rotate-180' : ''}`} />
          </button>
          {showBranchDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white text-gray-800 rounded-lg shadow-lg z-50 overflow-hidden">
              {branches.map((branch) => (
                <button
                  key={branch}
                  onClick={() => {
                    setSelectedBranch(branch);
                    setShowBranchDropdown(false);
                    addToast(`Switched to ${branch} branch`, 'success');
                  }}
                  className={`w-full px-3 py-2 text-left hover:bg-panel-100 transition-colors ${
                    selectedBranch === branch ? 'bg-accent-100 text-accent-700' : ''
                  }`}
                >
                  {branch}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
              activeTab === item.id
                ? 'bg-accent-500 text-white'
                : 'hover:bg-primary-600 text-primary-100'
            }`}
          >
            {item.icon}
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Live Clock */}
      <div className="p-3 border-t border-primary-400">
        <ClockComponent />
      </div>

      {/* Quick Actions */}
      <div className="p-3 space-y-2 border-t border-primary-400">
        <button
          onClick={handleWalkIn}
          className="btn w-full bg-accent-500 hover:bg-accent-600 text-white font-semibold py-3"
        >
          <Plus className="w-4 h-4" />
          Walk-in Patient
        </button>
        <button
          onClick={() => {
            setIsRTL(!isRTL);
            addToast(`${!isRTL ? 'Arabic (RTL)' : 'English (LTR)'} mode enabled`, 'info');
          }}
          className="btn w-full bg-primary-600 hover:bg-primary-700 text-primary-100"
        >
          <Languages className="w-4 h-4" />
          {isRTL ? 'English' : 'Arabic'}
        </button>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-primary-400 flex items-center justify-between">
        <span className="text-xs text-primary-300">City Clinic v1.0</span>
        <button className="p-1.5 hover:bg-primary-600 rounded-lg transition-colors">
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}

function ClockComponent() {
  const [time, setTime] = useState(new Date());

  useState(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  });

  return (
    <div className="flex items-center gap-3 px-3 py-2 bg-primary-600 rounded-lg">
      <Clock className="w-4 h-4 text-accent-400" />
      <div>
        <p className="text-lg font-semibold tabular-nums">
          {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </p>
        <p className="text-xs text-primary-200">
          {time.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </p>
      </div>
    </div>
  );
}
