import React, { useState, useCallback, useMemo, useTransition } from 'react';
import { motion } from 'motion/react';
import { InputMode, GeneratedHistoryItem } from './types';
import { UI_STRINGS_MY, MIZZIMA_MASTER_GLOSSARY_ENTRIES } from './constants';
import { useAuthProfile } from './hooks/useAuthProfile';
import { useNewsGeneration } from './hooks/useNewsGeneration';
import TopNavBar from './components/TopNavBar';
import MobileBottomNav from './components/MobileBottomNav';
import AuthView from './components/AuthView';
import DisclaimerMessage from './components/DisclaimerMessage';
import WorkspaceDeck from './components/WorkspaceDeck';
import OutputSection from './components/OutputSection';
import MizzimaGlossaryViewer from './components/MizzimaGlossaryViewer';
import GenerationHistoryViewer from './components/GenerationHistoryViewer';
import SettingsModal from './components/SettingsModal';
import HelpModal from './components/HelpModal';
import PolicyModal from './components/PolicyModal';
import ModuleTipsModal, { ModuleTipType } from './components/ModuleTipsModal';
import LoadingSpinner from './components/LoadingSpinner';
import ToastBanner, { ToastState } from './components/ToastBanner';

const MODE_TO_TIP_TAB: Record<InputMode, ModuleTipType> = {
  [InputMode.URL]: 'url',
  [InputMode.COPIED_TEXT]: 'text',
};

const App: React.FC = () => {
  const [toast, setToast] = useState<ToastState | null>(null);
  const [activeView, setActiveView] = useState<'newsroom' | 'glossary' | 'history'>('newsroom');
  const [, startViewTransition] = useTransition();
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isTipsOpen, setIsTipsOpen] = useState<boolean>(false);
  const [tipsActiveTab, setTipsActiveTab] = useState<ModuleTipType>('url');

  const notify = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const handleChangeView = useCallback((view: 'newsroom' | 'glossary' | 'history') => {
    startViewTransition(() => {
      setActiveView(view);
    });
  }, []);

  const authProfile = useAuthProfile(notify, () => handleChangeView('newsroom'));

  const masterGlossaryMapped = useMemo(() => {
    return MIZZIMA_MASTER_GLOSSARY_ENTRIES.map((item) => ({
      id: item.id,
      burmeseTerm: item.burmeseTerm,
      preferredUsage: item.preferredUsage,
      avoidUsage: item.avoidUsage,
      category: item.category,
      notes: item.notes,
      updatedAtIso: new Date().toISOString(),
      updatedByEmail: 'house-style@mizzima.com',
    }));
  }, []);

  const resolvedUsername = authProfile.currentUser
    ? authProfile.currentUser.displayName?.trim()
      ? authProfile.currentUser.email
        ? `${authProfile.currentUser.displayName.trim()} (${authProfile.currentUser.email})`
        : authProfile.currentUser.displayName.trim()
      : authProfile.currentUser.email || authProfile.userProfile?.email || 'Unknown User'
    : undefined;

  const newsGen = useNewsGeneration({
    executeWithCreditCheck: authProfile.executeWithCreditCheck,
    userProfile: authProfile.userProfile,
    username: resolvedUsername,
    notify,
    customGlossary: masterGlossaryMapped,
  });

  const handleSelectHistoryItem = useCallback(
    (item: GeneratedHistoryItem) => {
      newsGen.handleLoadHistoryItem(item);
      handleChangeView('newsroom');
    },
    [newsGen, handleChangeView]
  );

  const handleOpenTips = useCallback((tab: ModuleTipType) => {
    setTipsActiveTab(tab);
    setIsTipsOpen(true);
  }, []);

  const handleOpenActiveModuleTips = useCallback(() => {
    handleOpenTips(MODE_TO_TIP_TAB[newsGen.selectedInputMode] || 'url');
  }, [handleOpenTips, newsGen.selectedInputMode]);

  const handleSaveApiKeyAndClose = useCallback(async () => {
    const saved = await authProfile.handleSaveApiKey();
    if (saved) {
      setIsSettingsOpen(false);
    }
  }, [authProfile]);

  const handleClearCacheAndClose = useCallback(async () => {
    await newsGen.handleClearCache();
    setIsSettingsOpen(false);
  }, [newsGen]);

  if (authProfile.authLoading) {
    return (
      <div className="min-h-dvh bg-[#fdfcfb] flex flex-col justify-center items-center px-4">
        <LoadingSpinner mode="auth" />
      </div>
    );
  }

  if (!authProfile.currentUser) {
    return (
      <>
        <AuthView
          authEmail={authProfile.authEmail}
          setAuthEmail={authProfile.setAuthEmail}
          authPassword={authProfile.authPassword}
          setAuthPassword={authProfile.setAuthPassword}
          isSignUpMode={authProfile.isSignUpMode}
          setIsSignUpMode={authProfile.setIsSignUpMode}
          isForgotPasswordMode={authProfile.isForgotPasswordMode}
          setIsForgotPasswordMode={authProfile.setIsForgotPasswordMode}
          resetEmailSent={authProfile.resetEmailSent}
          setResetEmailSent={authProfile.setResetEmailSent}
          authError={authProfile.authError}
          setAuthError={authProfile.setAuthError}
          isGoogleSigningIn={authProfile.isGoogleSigningIn}
          isSubmittingAuth={authProfile.isSubmittingAuth}
          onAuthEmailPassword={authProfile.handleAuthEmailPassword}
          onForgotPassword={authProfile.handleForgotPassword}
          onGoogleSignIn={authProfile.handleGoogleSignIn}
        />
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-dvh bg-[#fdfcfb] text-[#1a1a1a] flex flex-col">
      <TopNavBar
        userEmail={authProfile.currentUser.email || ''}
        userProfile={authProfile.userProfile}
        activeView={activeView}
        onChangeView={handleChangeView}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenPolicy={() => authProfile.setIsPolicyOpen(true)}
        onSignOut={authProfile.handleSignOut}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 md:pb-10 space-y-6">
        <header className="space-y-1 border-b border-[#1a1a1a]/12 pb-4">
          <p className="text-[11px] font-mono font-normal uppercase tracking-[0.16em] text-[#b41e1e]">
            Mizzima Editorial Newsroom Suite
          </p>
          <h1 className="m3-fluid-title font-bold text-[#1a1a1a] font-serif tracking-tight">
            {UI_STRINGS_MY.APP_TITLE}
          </h1>
        </header>

        {activeView === 'glossary' ? (
          <motion.div
            key="glossary-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
          >
            <MizzimaGlossaryViewer notify={notify} />
          </motion.div>
        ) : activeView === 'history' ? (
          <motion.div
            key="history-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
          >
            <GenerationHistoryViewer
              onSelectHistoryItem={handleSelectHistoryItem}
              notify={notify}
            />
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left Split Pane: Input & Editorial Controls */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="xl:col-span-5 xl:sticky xl:top-28 space-y-4 min-w-0"
            >
              <DisclaimerMessage />
              <WorkspaceDeck
                outputLanguage={newsGen.outputLanguage}
                onOutputLanguageChange={newsGen.handleOutputLanguageChange}
                selectedInputMode={newsGen.selectedInputMode}
                onInputModeChange={newsGen.handleInputModeChange}
                selectedContentType={newsGen.selectedContentType}
                onContentTypeChange={newsGen.handleContentTypeChange}
                selectedContentStyle={newsGen.selectedContentStyle}
                onContentStyleChange={newsGen.handleContentStyleChange}
                selectedEnglishStyle={newsGen.englishStyle}
                onEnglishStyleChange={newsGen.handleEnglishStyleChange}
                selectedOutputLength={newsGen.selectedOutputLength}
                onOutputLengthChange={newsGen.handleOutputLengthChange}
                preferredModel={newsGen.preferredModel}
                onPreferredModelChange={newsGen.handlePreferredModelChange}
                preferredTranslationEngine={newsGen.preferredTranslationEngine}
                onPreferredTranslationEngineChange={newsGen.handlePreferredTranslationEngineChange}
                modelPoolHealth={newsGen.modelPoolHealth}
                translationEngineHealth={newsGen.translationEngineHealth}
                onRefreshModelPool={newsGen.refreshModelPoolHealth}
                urlInput={newsGen.urlInput}
                onUrlChange={newsGen.handleUrlChange}
                copiedTextInput={newsGen.copiedTextInput}
                onCopiedTextChange={newsGen.handleCopiedTextChange}
                useSEO={newsGen.useSEO}
                onToggleSEO={() => newsGen.setUseSEO((prev) => !prev)}
                onOpenActiveModuleTips={handleOpenActiveModuleTips}
                onOpenSeoTips={() => handleOpenTips('seo')}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onGenerateScript={newsGen.handleGenerateScript}
                onGenerateTitles={() => newsGen.handleGenerateTitles(false)}
                onGenerateBulletins={() => newsGen.handleGenerateBulletins(false)}
                isGenerateDisabled={newsGen.isGenerateDisabled()}
                isSeoToolsDisabled={newsGen.isSeoToolsDisabled()}
                isGeneratingTitles={newsGen.isGeneratingTitles}
                isGeneratingBulletins={newsGen.isGeneratingBulletins}
                buttonText={newsGen.getButtonText()}
                error={newsGen.error}
                diagnosticStatus={newsGen.diagnosticStatus}
                isDiagnosing={newsGen.isDiagnosing}
                onDiagnoseApi={newsGen.handleAutoDiagnoseApi}
              />
            </motion.div>

            {/* Right Split Pane: Generated Output, Inline Editor & Post-Generation Tools */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.04, ease: 'easeOut' }}
              className="xl:col-span-7 min-w-0"
            >
              <OutputSection
                outputLanguage={newsGen.outputLanguage}
                isLoading={newsGen.isLoading}
                isGeneratingTitles={newsGen.isGeneratingTitles}
                isGeneratingBulletins={newsGen.isGeneratingBulletins}
                isProofreading={newsGen.isProofreading}
                isExtractingKeywords={newsGen.isExtractingKeywords}
                generatedScript={newsGen.generatedScript}
                intermediateTranslation={newsGen.intermediateTranslation}
                groundingSources={newsGen.groundingSources}
                seoData={newsGen.seoData}
                titlesResult={newsGen.titlesResult}
                bulletinsResult={newsGen.bulletinsResult}
                category={newsGen.category}
                wasServedFromCache={newsGen.wasServedFromCache}
                modelInfo={newsGen.lastModelInfo}
                translationEngineInfo={newsGen.lastTranslationEngineInfo}
                generationMetadata={newsGen.generationMetadata}
                proofreadScriptContent={newsGen.proofreadScriptContent}
                extractedKeywords={newsGen.extractedKeywords}
                isScriptEdited={newsGen.isScriptEdited}
                canUndoEdit={newsGen.canUndoEdit}
                canRedoEdit={newsGen.canRedoEdit}
                onUpdateScript={newsGen.handleUpdateGeneratedScript}
                onUndoEdit={newsGen.handleUndoScriptEdit}
                onRedoEdit={newsGen.handleRedoScriptEdit}
                onResetScript={newsGen.handleResetScriptToOriginal}
                onDownloadFile={newsGen.downloadFile}
                onProofreadScript={newsGen.handleProofreadScript}
                onExtractKeywords={newsGen.handleExtractKeywords}
                onGenerateTitlesFromScript={() => newsGen.handleGenerateTitles(true)}
                onGenerateBulletinsFromScript={() => newsGen.handleGenerateBulletins(true)}
                onOpenProofreadTips={() => handleOpenTips('proofreader')}
                onOpenSeoTips={() => handleOpenTips('seo')}
                onNotify={notify}
              />
            </motion.div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#1a1a1a]/12 bg-[#fdfcfb] py-6 px-4 mb-16 md:mb-0">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#1a1a1a]/65 font-sans">
          <p>&copy; {new Date().getFullYear()} MZM News Writer · Mizzima Newsroom Editorial Tool</p>
          <button
            type="button"
            onClick={newsGen.handleClearCache}
            className="min-h-[36px] px-3 py-1.5 text-[#1a1a1a]/70 hover:text-[#b41e1e] hover:underline cursor-pointer"
          >
            {UI_STRINGS_MY.CLEAR_CACHE_BUTTON}
          </button>
        </div>
      </footer>

      <MobileBottomNav
        activeView={activeView}
        onChangeView={handleChangeView}
        userEmail={authProfile.currentUser.email || ''}
        userProfile={authProfile.userProfile}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenPolicy={() => authProfile.setIsPolicyOpen(true)}
        onSignOut={authProfile.handleSignOut}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        tempApiKey={authProfile.tempApiKey}
        setTempApiKey={authProfile.setTempApiKey}
        onSaveApiKey={handleSaveApiKeyAndClose}
        onClearCache={handleClearCacheAndClose}
        isSavingKey={authProfile.isSavingKey}
      />

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      <PolicyModal
        isOpen={authProfile.isPolicyOpen}
        onAgree={authProfile.handleAgreePolicy}
        onClose={() => authProfile.setIsPolicyOpen(false)}
        showCloseButton={localStorage.getItem('mzm_ai_policy_agreed') === 'true'}
      />

      <ModuleTipsModal
        isOpen={isTipsOpen}
        onClose={() => setIsTipsOpen(false)}
        initialSelectedModule={tipsActiveTab}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
};

export default App;
