import { useCallback, useEffect, useState } from 'react';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext';
import { AppShell, NAV_ITEMS } from './components/layout/AppShell';
import { DashboardScreen } from './screens/DashboardScreen';
import { MaterialLibraryScreen } from './screens/MaterialLibraryScreen';
import { LearningWorkspaceScreen } from './screens/LearningWorkspaceScreen';
import { AssessmentWorkspaceScreen } from './screens/AssessmentWorkspaceScreen';
import { AdaptiveWorkspaceScreen } from './screens/AdaptiveWorkspaceScreen';
import { ProgressDashboardScreen } from './screens/ProgressDashboardScreen';
import { AccessibilitySettingsScreen } from './screens/AccessibilitySettingsScreen';
import type { ScreenId, TopicId } from './types/learnmate';

function LearnMateApp() {
  const { language, setLanguage, announce } = useAccessibility();
  const [activeScreen, setActiveScreen] = useState<ScreenId>('dashboard');
  const [selectedTopic, setSelectedTopic] = useState<TopicId>('ohms-law');
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const navigate = useCallback(
    (screen: ScreenId, topicId?: TopicId) => {
      if (topicId) {
        setSelectedTopic(topicId);
      }
      setActiveScreen(screen);

      const nav = NAV_ITEMS.find((item) => item.id === screen);
      if (nav) {
        announce(
          language === 'ta'
            ? `${nav.labelTa} பக்கம் திறக்கப்பட்டது.`
            : `Navigated to ${nav.labelEn}.`
        );
      }

      // Move focus gently to the main landmark for screen-reader continuity.
      window.requestAnimationFrame(() => {
        const mainEl = document.getElementById('main-content');
        mainEl?.focus({ preventScroll: false });
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    },
    [announce, language]
  );

  // Global keyboard shortcuts (Alt+1..7, Alt+L, Alt+H)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey || event.ctrlKey || event.metaKey) return;

      const key = event.key.toLowerCase();
      if (key >= '1' && key <= '7') {
        const target = NAV_ITEMS[Number(key) - 1];
        if (target) {
          event.preventDefault();
          navigate(target.id);
        }
        return;
      }

      if (key === 'l') {
        event.preventDefault();
        setLanguage(language === 'en' ? 'ta' : 'en');
        return;
      }

      if (key === 'h') {
        event.preventDefault();
        setShortcutsOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [language, navigate, setLanguage]);

  return (
    <AppShell
      activeScreen={activeScreen}
      onNavigate={navigate}
      shortcutsOpen={shortcutsOpen}
      onToggleShortcuts={setShortcutsOpen}
    >
      {activeScreen === 'dashboard' && <DashboardScreen onNavigate={navigate} />}
      {activeScreen === 'materials' && <MaterialLibraryScreen onNavigate={navigate} />}
      {activeScreen === 'learn' && (
        <LearningWorkspaceScreen
          selectedTopic={selectedTopic}
          onSelectTopic={setSelectedTopic}
          onNavigate={navigate}
        />
      )}
      {activeScreen === 'assess' && (
        <AssessmentWorkspaceScreen
          selectedTopic={selectedTopic}
          onSelectTopic={setSelectedTopic}
          onNavigate={navigate}
        />
      )}
      {activeScreen === 'adapt' && (
        <AdaptiveWorkspaceScreen
          selectedTopic={selectedTopic}
          onNavigate={navigate}
        />
      )}
      {activeScreen === 'progress' && <ProgressDashboardScreen onNavigate={navigate} />}
      {activeScreen === 'accessibility' && <AccessibilitySettingsScreen />}
    </AppShell>
  );
}

export default function App() {
  return (
    <AccessibilityProvider>
      <LearnMateApp />
    </AccessibilityProvider>
  );
}
