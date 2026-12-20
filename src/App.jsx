import React, { useState } from 'react';
import { AppStateProvider } from './context/AppStateContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { NotificationToast } from './components/NotificationToast';
import { DemoGuidePanel } from './components/DemoGuidePanel';
import { VoiceBookingModal } from './components/VoiceBookingModal';
import { ChatWidget } from './components/ChatWidget';
import { CommandPalette } from './components/CommandPalette';

import { LandingPage } from './pages/LandingPage';
import { BookServicePage } from './pages/BookServicePage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { WorkerDashboard } from './pages/WorkerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { LoginPage } from './pages/LoginPage';

function MainLayout() {
  const { t } = useLanguage();
  const [currentView, setCurrentView] = useState('landing');
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [selectedServiceForBook, setSelectedServiceForBook] = useState(null);
  const [voiceIntentForBook, setVoiceIntentForBook] = useState(null);

  const handleSelectServiceFromLanding = (service) => {
    setSelectedServiceForBook(service);
    setCurrentView('book');
  };

  const handleNavigate = (destination) => {
    if (destination === 'emergency') {
      setSelectedServiceForBook(null);
      setCurrentView('book');
    } else {
      setCurrentView(destination);
    }
  };

  const handleApplyVoiceIntent = (intent, options = {}) => {
    setVoiceIntentForBook({
      ...intent,
      autoMatch: Boolean(options.autoMatch),
      appliedAt: Date.now(),
    });
    setCurrentView('book');
  };

  const handleBookingConfirmed = () => {
    setCurrentView('customer');
  };

  const handleLoginSuccess = (role) => {
    if (role === 'WORKER') setCurrentView('worker');
    else if (role === 'ADMIN') setCurrentView('admin');
    else setCurrentView('customer');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Global Navbar with Sahayog Branding, Sign In, Command Palette & Chat Triggers */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
        onOpenChat={() => setIsChatOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Main View Router */}
      <main className="flex-1 animate-fadeIn">
        {currentView === 'landing' && (
          <LandingPage
            onSelectService={handleSelectServiceFromLanding}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
            onNavigate={handleNavigate}
            onOpenChat={() => setIsChatOpen(true)}
          />
        )}

        {currentView === 'login' && (
          <LoginPage
            onLoginSuccess={handleLoginSuccess}
          />
        )}

        {currentView === 'book' && (
          <BookServicePage
            key={`${voiceIntentForBook?.appliedAt || 'manual'}-${selectedServiceForBook?.id || 'default'}`}
            initialService={selectedServiceForBook}
            initialIntent={voiceIntentForBook}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
            onBookingConfirmed={handleBookingConfirmed}
          />
        )}

        {currentView === 'customer' && (
          <CustomerDashboard
            onNavigateToBook={() => {
              setSelectedServiceForBook(null);
              setCurrentView('book');
            }}
            onSelectService={(serv) => {
              setSelectedServiceForBook(serv);
              setCurrentView('book');
            }}
            onOpenChat={() => setIsChatOpen(true)}
          />
        )}

        {currentView === 'worker' && <WorkerDashboard />}

        {currentView === 'admin' && <AdminDashboard />}
      </main>

      {/* Professional Municipal Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200/90 dark:border-slate-800 py-6 text-xs text-slate-500 dark:text-slate-400 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 dark:text-slate-100">{t('appName')} ({t('appNativeTag')})</span>
            <span>{t('footer.tagline')}</span>
          </div>
          <p className="text-slate-400 dark:text-slate-500">
            {t('footer.zone')}
          </p>
        </div>
      </footer>

      {/* Quick Command Palette (Cmd+K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectService={(serv) => {
          setSelectedServiceForBook(serv);
          setCurrentView('book');
        }}
        onNavigate={handleNavigate}
        onOpenVoice={() => setIsVoiceModalOpen(true)}
        onOpenChat={() => setIsChatOpen(true)}
      />

      {/* Multilingual Voice Booking Modal */}
      <VoiceBookingModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onApplyIntent={handleApplyVoiceIntent}
      />

      {/* Live Support & Direct Technician Chat Widget */}
      <ChatWidget
        isOpenExternal={isChatOpen}
        onCloseExternal={() => setIsChatOpen(false)}
      />

      {/* Real-time Notification Feed */}
      <NotificationToast />

      {/* Persistent Walkthrough Assistant Panel */}
      <DemoGuidePanel />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppStateProvider>
        <LanguageProvider>
          <MainLayout />
        </LanguageProvider>
      </AppStateProvider>
    </ThemeProvider>
  );
}
