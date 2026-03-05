import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Auth from './pages/Auth';
import Home from './pages/Home';
import Browse from './pages/Browse';
import Upload from './pages/Upload';
import Requests from './pages/Requests';
import Leaderboard from './pages/Leaderboard';
import Wallet from './pages/Wallet';
import Profile from './pages/Profile';
import Admin from './pages/Admin';

function AppContent() {
  const { user, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [history, setHistory] = useState<string[]>(['home']);
  const [historyIndex, setHistoryIndex] = useState(0);

  const navigateTo = (tab: string) => {
    if (tab === activeTab) return;
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(tab);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setActiveTab(tab);
  };

  const goBack = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setActiveTab(history[prevIndex]);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setActiveTab(history[nextIndex]);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
          <p className="text-slate-500 font-medium">Loading CampusVault...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <Home onBrowse={() => navigateTo('browse')} />;
      case 'browse': return <Browse />;
      case 'upload': return <Upload />;
      case 'requests': return <Requests />;
      case 'leaderboard': return <Leaderboard />;
      case 'wallet': return <Wallet />;
      case 'profile': return <Profile />;
      case 'admin': return user.role === 'admin' ? <Admin /> : <Home onBrowse={() => navigateTo('browse')} />;
      default: return <Home onBrowse={() => navigateTo('browse')} />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={navigateTo}
      canGoBack={historyIndex > 0}
      canGoForward={historyIndex < history.length - 1}
      onBack={goBack}
      onForward={goForward}
    >
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
