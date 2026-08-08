import React, { useEffect, useState } from 'react';
import { User as UserIcon, LogOut, Clock, Bookmark } from 'lucide-react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { getAuth, isFirebaseAvailable } from './firebaseConfig';
import { UniverseInput } from './components/UniverseInput';
import { LoadingScreen } from './components/LoadingScreen';
import { UniverseView } from './components/UniverseView';
import { ResearchResult } from './components/ResearchResult';
import { DynamicBackground } from './components/DynamicBackground';
import { AuthModal } from './components/AuthModal';
import { Dashboard } from './components/Dashboard';
import { OfflineIndicator } from './components/OfflineIndicator';
import { UniverseData, ResearchData, Language } from './types';
import { generateUniverseData, generateResearch, ApiProviderError } from './services/ai';
import { saveToHistory } from './services/firebaseService';
import { appSession, hasAppAccess } from './services/session';
import { useAppSession } from './hooks/useAppSession';

const App: React.FC = () => {
  const [stage, setStage] = useState<'input' | 'loading' | 'research_view' | 'view'>('input');
  const [universeData, setUniverseData] = useState<UniverseData | null>(null);
  const [researchData, setResearchData] = useState<ResearchData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('en');

  const { session, isFirebaseConfigured, enterDemoMode, signOut, hasAccess } = useAppSession();
  const [demoBusy, setDemoBusy] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [dashboardTab, setDashboardTab] = useState<'history' | 'saved'>('history');

  const LOGO_SRC = '/aetherworld.png';

  // Optional Firebase listener — never required for demo access.
  useEffect(() => {
    if (!isFirebaseConfigured || !isFirebaseAvailable()) return;
    const auth = getAuth();
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        appSession.setFirebaseSession({
          userId: firebaseUser.uid,
          displayName: firebaseUser.displayName,
          email: firebaseUser.email,
        });
        return;
      }
      // Do not clear a local demo session when Firebase reports signed-out.
      appSession.clearFirebaseSession();
    });
    return () => unsubscribe();
  }, [isFirebaseConfigured]);

  const handleDemoLogin = () => {
    if (demoBusy) return;
    setDemoBusy(true);
    try {
      enterDemoMode();
      setIsAuthModalOpen(false);
    } finally {
      setDemoBusy(false);
    }
  };

  const handleGenerate = async (prompt: string, mode: 'concept' | 'research') => {
    setStage('loading');
    setError(null);
    try {
      if (mode === 'concept') {
        const data = await generateUniverseData(prompt, language);
        setUniverseData(data);
        setStage('view');

        if (hasAppAccess(appSession.getSession())) {
          saveToHistory(data);
        }
      } else {
        const rData = await generateResearch(prompt, language);
        setResearchData(rData);
        setStage('research_view');
      }
    } catch (err) {
      console.error(err);
      const msg =
        err instanceof ApiProviderError && err.status === 503
          ? 'AI service unavailable. Start the API server and set OPENROUTER_API_KEY in .env.local.'
          : 'Failed to process request. The cosmos is silent. Please try again.';
      setError(msg);
      setStage('input');
    }
  };

  const handleCloneToWorkspace = async (customConstraints?: string) => {
    if (!researchData) return;

    setStage('loading');

    let compositePrompt = '';

    if (customConstraints) {
      compositePrompt = `Create a universe based on ${researchData.subject}.
      Integrate the real world context: ${researchData.realWorld.geography}, ${researchData.realWorld.history}.
      ${customConstraints}`;
    } else {
      compositePrompt = `Create a universe based on ${researchData.subject}.
      Blend real world elements like ${researchData.realWorld.geography} and ${researchData.realWorld.history}
      with mythological elements like ${researchData.mythos.folklore}.
      Vibe: ${researchData.synthesis.coreVibe}.
      Key tropes: ${researchData.mythos.keyTropes.join(', ')}.`;
    }

    try {
      const data = await generateUniverseData(compositePrompt, language);
      setUniverseData(data);
      setStage('view');

      if (hasAppAccess(appSession.getSession())) {
        saveToHistory(data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to synthesize universe from research data.');
      setStage('research_view');
    }
  };

  const handleReset = () => {
    setUniverseData(null);
    setResearchData(null);
    setStage('input');
  };

  const handleHistorySelect = (data: UniverseData) => {
    setUniverseData(data);
    setStage('view');
  };

  const handleSignOut = async () => {
    const current = appSession.getSession();
    if (current?.kind === 'firebase') {
      const auth = getAuth();
      if (auth) {
        try {
          await firebaseSignOut(auth);
        } catch (err) {
          console.warn('[Aether] Firebase sign-out failed', err);
        }
      }
    }
    signOut();
    setIsDashboardOpen(false);
    setIsAuthModalOpen(true);
  };

  const activeColors = universeData?.colors.map((c) => c.hex);
  const sessionLabel = session?.kind === 'demo' ? session.email : session?.email || session?.displayName;

  return (
    <div className="min-h-screen text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-100 relative overflow-hidden">
      <DynamicBackground colors={activeColors} />

      <div className="fixed top-6 left-6 z-[100] flex items-center gap-3">
        {hasAccess && session ? (
          <>
            <div className="relative group">
              <button
                type="button"
                className="w-10 h-10 rounded-full bg-slate-900/50 backdrop-blur border border-white/10 flex items-center justify-center text-cyan-400 hover:bg-white/10 transition-colors"
                aria-label="Account menu"
              >
                <UserIcon size={18} />
              </button>
              <div className="absolute top-12 left-0 w-48 bg-slate-900 border border-white/10 rounded-xl shadow-xl p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                <div className="px-3 py-2 text-xs text-slate-400 border-b border-white/5 mb-1 truncate">
                  {sessionLabel}
                  {session.kind === 'demo' && (
                    <span className="block text-[10px] text-cyan-500/80 uppercase tracking-wider mt-0.5">
                      Demo · local only
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDashboardTab('history');
                    setIsDashboardOpen(true);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-white hover:bg-white/5 rounded flex items-center gap-2"
                >
                  <Clock size={14} /> History
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDashboardTab('saved');
                    setIsDashboardOpen(true);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-white hover:bg-white/5 rounded flex items-center gap-2"
                >
                  <Bookmark size={14} /> Saved
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-red-900/20 rounded flex items-center gap-2 mt-1"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className="px-4 py-2 rounded-full bg-slate-900/50 backdrop-blur border border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors flex items-center gap-2"
          >
            <UserIcon size={14} /> Sign In
          </button>
        )}
      </div>

      <div className="relative z-10">
        {stage === 'input' && (
          <>
            <UniverseInput
              onGenerate={handleGenerate}
              isGenerating={false}
              logoSrc={LOGO_SRC}
              language={language}
              setLanguage={setLanguage}
            />
            {error && (
              <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-red-900/80 border border-red-500 text-white px-6 py-3 rounded-lg backdrop-blur-md animate-fade-in z-50">
                {error}
              </div>
            )}
          </>
        )}

        {stage === 'loading' && <LoadingScreen language={language} />}

        {stage === 'research_view' && researchData && (
          <ResearchResult
            data={researchData}
            onClone={handleCloneToWorkspace}
            onBack={handleReset}
            language={language}
          />
        )}

        {stage === 'view' && universeData && (
          <UniverseView
            data={universeData}
            onReset={handleReset}
            logoSrc={LOGO_SRC}
            language={language}
          />
        )}
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onDemoLogin={handleDemoLogin}
        isFirebaseConfigured={isFirebaseConfigured}
        demoBusy={demoBusy}
      />

      <Dashboard
        isOpen={isDashboardOpen}
        onClose={() => setIsDashboardOpen(false)}
        onSelectUniverse={handleHistorySelect}
        activeTab={dashboardTab}
      />

      <OfflineIndicator />
    </div>
  );
};

export default App;
