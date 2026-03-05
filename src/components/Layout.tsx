import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, Wallet, LayoutDashboard, FileText, Search, PlusCircle, Bell, Menu, X, ShieldCheck, Trophy, HelpCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../constants';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
  onBack?: () => void;
  onForward?: () => void;
}

export default function Layout({ 
  children, 
  activeTab, 
  setActiveTab,
  canGoBack,
  canGoForward,
  onBack,
  onForward
}: LayoutProps) {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navItems = [
    { id: 'home', label: 'Home', icon: LayoutDashboard },
    { id: 'browse', label: 'Browse Papers', icon: Search },
    { id: 'upload', label: 'Upload', icon: PlusCircle },
    { id: 'requests', label: 'Requests', icon: HelpCircle },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  if (user?.role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: ShieldCheck });
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 mr-2">
            <button 
              onClick={onBack}
              disabled={!canGoBack}
              className={cn(
                "p-1.5 rounded-lg transition-all",
                canGoBack ? "text-slate-600" : "text-slate-300"
              )}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
            <FileText className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">CampusVault</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex w-64 bg-white border-r flex-col sticky top-0 h-screen">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-600/20">
            <FileText className="text-white w-6 h-6" />
          </div>
          <span className="font-bold text-2xl tracking-tight">CampusVault</span>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                activeTab === item.id 
                  ? "bg-brand-50 text-brand-700 font-semibold" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-brand-600" : "text-slate-400 group-hover:text-slate-600")} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t">
          <div className="bg-slate-50 rounded-2xl p-4 mb-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center">
                <UserIcon className="w-4 h-4 text-brand-700" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{user?.username}</p>
                <p className="text-xs text-slate-500 truncate capitalize">{user?.role}</p>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Wallet</span>
              <span className="text-brand-600">Ksh {user?.wallet?.balance.toFixed(2)}</span>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="fixed inset-0 z-40 bg-white md:hidden pt-16"
          >
            <nav className="p-4 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-lg",
                    activeTab === item.id ? "bg-brand-50 text-brand-700 font-bold" : "text-slate-600"
                  )}
                >
                  <item.icon className="w-6 h-6" />
                  {item.label}
                </button>
              ))}
              <button 
                onClick={logout}
                className="w-full flex items-center gap-4 px-4 py-4 text-red-600 font-bold"
              >
                <LogOut className="w-6 h-6" />
                Sign Out
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50/50">
        {/* Top Navigation Bar */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 bg-white border-b sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button 
                onClick={onBack}
                disabled={!canGoBack}
                className={cn(
                  "p-2 rounded-xl transition-all",
                  canGoBack ? "text-slate-600 hover:bg-slate-100" : "text-slate-300 cursor-not-allowed"
                )}
                title="Go Back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={onForward}
                disabled={!canGoForward}
                className={cn(
                  "p-2 rounded-xl transition-all",
                  canGoForward ? "text-slate-600 hover:bg-slate-100" : "text-slate-300 cursor-not-allowed"
                )}
                title="Go Forward"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div className="h-4 w-[1px] bg-slate-200 mx-2" />
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
              {activeTab.replace('-', ' ')}
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-brand-600 rounded-full border-2 border-white" />
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-slate-100">
              <div className="text-right hidden lg:block">
                <p className="text-sm font-bold text-slate-900">{user?.username}</p>
                <p className="text-[10px] font-bold text-brand-600 uppercase tracking-wider">Ksh {user?.wallet?.balance.toFixed(2)}</p>
              </div>
              <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-brand-600/20">
                {user?.username[0].toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
