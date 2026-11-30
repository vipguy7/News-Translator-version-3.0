import React, { useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { InputMode } from './types';
import { UI_STRINGS_MY } from './constants';
import { useAuthProfile } from './hooks/useAuthProfile';
import { useNewsGeneration } from './hooks/useNewsGeneration';
import TopNavBar from './components/TopNavBar';
import AuthView from './components/AuthView';
import DisclaimerMessage from './components/DisclaimerMessage';
import WorkspaceDeck from './components/WorkspaceDeck';
import OutputSection from './components/OutputSection';
import SettingsModal from './components/SettingsModal';
import HelpModal from './components/HelpModal';
import PolicyModal from './components/PolicyModal';
import ModuleTipsModal, { ModuleTipType } from './components/ModuleTipsModal';
import LoadingSpinner from './components/LoadingSpinner';
import ToastBanner, { ToastState } from './components/ToastBanner';

const MODE_TO_TIP_TAB: Record<InputMode, ModuleTipType> = {
  [InputMode.FILE]: 'file',
  [InputMode.URL]: 'url',
  [InputMode.REPORT]: 'report',
  [InputMode.TRANSLATE_EN_TO_MY]: 'en2my',
  [InputMode.TRANSLATE_MY_TO_EN]: 'my2en',
  [InputMode.TRANSLATE_TEXT]: 'text',
};

const App: React.FC = () => {
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isTipsOpen, setIsTipsOpen] = useState<boolean>(false);
  const [tipsActiveTab, setTipsActiveTab] = useState<ModuleTipType>('file');

  const notify = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const authProfile = useAuthProfile(notify);
  const newsGen = useNewsGeneration({
    executeWithCreditCheck: authProfile.executeWithCreditCheck,
    userProfile: authProfile.userProfile,
    notify,
  });

  const handleOpenTips = useCallback((tab: ModuleTipType) => {
    setTipsActiveTab(tab);
    setIsTipsOpen(true);
  }, []);

  const handleOpenActiveModuleTips = useCallback(() => {
    handleOpenTips(MODE_TO_TIP_TAB[newsGen.selectedInputMode] || 'file');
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
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col justify-center items-center px-4">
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
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 flex flex-col">
      <TopNavBar
        userEmail={authProfile.currentUser.email || ''}
        userProfile={authProfile.userProfile}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenPolicy={() => authProfile.setIsPolicyOpen(true)}
        onSignOut={authProfile.handleSignOut}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <header className="space-y-2 border-b border-stone-200 pb-5">
          <p className="text-xs font-sans font-semibold uppercase tracking-wider text-blue-700">
            Mizzima Editorial Newsroom Suite
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-950 font-serif tracking-tight">
            {UI_STRINGS_MY.APP_TITLE}
          </h1>
          <p className="text-sm text-stone-600 font-sans leading-relaxed max-w-3xl">
            မဇ္ဈိမသတင်းခန်း စံနှုန်းများနှင့်အညီ သတင်းရေးသားခြင်း၊ ဘာသာပြန်ခြင်းနှင့် စာလုံးပေါင်းသတ်ပုံ စစ်ဆေးခြင်း လုပ်ငန်းခွင်
          </p>
        </header>

        <DisclaimerMessage />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <WorkspaceDeck
            selectedInputMode={newsGen.selectedInputMode}
            onInputModeChange={newsGen.handleInputModeChange}
            selectedScriptLength={newsGen.selectedScriptLength}
            onScriptLengthChange={newsGen.handleScriptLengthChange}
            selectedScriptTone={newsGen.selectedScriptTone}
            onScriptToneChange={newsGen.handleScriptToneChange}
            selectedScriptType={newsGen.selectedScriptType}
            onScriptTypeChange={newsGen.handleScriptTypeChange}
            urlInput={newsGen.urlInput}
            onUrlChange={newsGen.handleUrlChange}
            englishUrlInput={newsGen.englishUrlInput}
            onEnglishUrlChange={newsGen.handleEnglishUrlChange}
            reportInput={newsGen.reportInput}
            onReportChange={newsGen.handleReportChange}
            reportTargetLanguage={newsGen.reportTargetLanguage}
            onReportLanguageChange={newsGen.setReportTargetLanguage}
            pastedTextInput={newsGen.pastedTextInput}
            onPastedTextChange={newsGen.handlePastedTextChange}
            onFileProcessed={newsGen.handleFileProcessed}
            onFileError={newsGen.handleFileError}
            useSEO={newsGen.useSEO}
            onToggleSEO={() => newsGen.setUseSEO((prev) => !prev)}
            onOpenActiveModuleTips={handleOpenActiveModuleTips}
            onOpenSeoTips={() => handleOpenTips('seo')}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onGenerateScript={newsGen.handleGenerateScript}
            isGenerateDisabled={newsGen.isGenerateDisabled()}
            buttonText={newsGen.getButtonText()}
            error={newsGen.error}
            diagnosticStatus={newsGen.diagnosticStatus}
            isDiagnosing={newsGen.isDiagnosing}
            onDiagnoseApi={newsGen.handleAutoDiagnoseApi}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: 'easeOut' }}
        >
          <OutputSection
            isLoading={newsGen.isLoading}
            isProofreading={newsGen.isProofreading}
            isExtractingKeywords={newsGen.isExtractingKeywords}
            generatedScript={newsGen.generatedScript}
            intermediateTranslation={newsGen.intermediateTranslation}
            groundingSources={newsGen.groundingSources}
            seoData={newsGen.seoData}
            category={newsGen.category}
            wasServedFromCache={newsGen.wasServedFromCache}
            reportStatistics={newsGen.reportStatistics}
            reportChartData={newsGen.reportChartData}
            reportChartTitle={newsGen.reportChartTitle}
            reportChartType={newsGen.reportChartType}
            proofreadScriptContent={newsGen.proofreadScriptContent}
            extractedKeywords={newsGen.extractedKeywords}
            onDownloadFile={newsGen.downloadFile}
            onProofreadScript={newsGen.handleProofreadScript}
            onExtractKeywords={newsGen.handleExtractKeywords}
            onOpenProofreadTips={() => handleOpenTips('proofreader')}
            onOpenSeoTips={() => handleOpenTips('seo')}
          />
        </motion.div>
      </main>

      <footer className="border-t border-stone-200 bg-white mt-12 py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-600 font-sans">
          <p>&copy; {new Date().getFullYear()} MZM News Writer · Mizzima Newsroom Editorial Tool</p>
          <button
            type="button"
            onClick={newsGen.handleClearCache}
            className="min-h-[36px] px-3 py-1.5 text-stone-600 hover:text-blue-700 hover:underline cursor-pointer"
          >
            {UI_STRINGS_MY.CLEAR_CACHE_BUTTON}
          </button>
        </div>
      </footer>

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
