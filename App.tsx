import React, { useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, MailCheck } from 'lucide-react';
import { InputMode } from './types';
import { UI_STRINGS_MY } from './constants';
import { useAuthProfile } from './hooks/useAuthProfile';
import { useNewsGeneration } from './hooks/useNewsGeneration';
import { useEditorGlossary } from './hooks/useEditorGlossary';
import TopNavBar from './components/TopNavBar';
import AuthView from './components/AuthView';
import DisclaimerMessage from './components/DisclaimerMessage';
import WorkspaceDeck from './components/WorkspaceDeck';
import OutputSection from './components/OutputSection';
import EditorGlossarySheet from './components/EditorGlossarySheet';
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
  const [activeView, setActiveView] = useState<'newsroom' | 'glossary'>('newsroom');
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

  const authProfile = useAuthProfile(notify, () => setActiveView('newsroom'));

  const glossary = useEditorGlossary({
    currentUser: authProfile.currentUser,
    isSelectedEditor: authProfile.isSelectedEditor,
    isManagingEditor: authProfile.isManagingEditor,
    hasGoogleSheetsToken: authProfile.hasGoogleSheetsToken,
    onRefreshTokenStatus: authProfile.refreshTokenStatus,
    notify,
  });

  const newsGen = useNewsGeneration({
    executeWithCreditCheck: authProfile.executeWithCreditCheck,
    userProfile: authProfile.userProfile,
    notify,
    customGlossary: authProfile.isSelectedEditor ? glossary.sheet.entries : undefined,
  });

  const effectiveView: 'newsroom' | 'glossary' = authProfile.isSelectedEditor
    ? activeView
    : 'newsroom';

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
        isSelectedEditor={authProfile.isSelectedEditor}
        activeView={effectiveView}
        onChangeView={setActiveView}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenPolicy={() => authProfile.setIsPolicyOpen(true)}
        onSignOut={authProfile.handleSignOut}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <header className="space-y-1 border-b border-stone-200 pb-4">
          <p className="text-xs font-sans font-semibold uppercase tracking-wider text-blue-700">
            Mizzima Editorial Newsroom Suite
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-950 font-serif tracking-tight">
            {UI_STRINGS_MY.APP_TITLE}
          </h1>
        </header>

        {authProfile.needsEditorEmailVerification && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs sm:text-sm font-sans text-amber-950">
                <p className="font-semibold">
                  Managing Editor ဝေါဟာရ Google Sheets စာရင်း ဖွင့်လှစ်ရန် အီးမေးလ်အတည်ပြုမှု (Email Verification) လိုအပ်ပါသည်။
                </p>
                <p className="text-amber-800">
                  Google Login ဖြင့် ဝင်ရောက်ပါက တိုက်ရိုက်အသုံးပြုနိုင်ပြီး အီးမေးလ်/စကားဝှက်ဖြင့် ဝင်ရောက်ထားပါက အတည်ပြုလင့်ခ် ပေးပို့၍ အတည်ပြုပါ။
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={authProfile.handleSendVerificationEmail}
              className="min-h-[40px] px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-sans font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0 self-start sm:self-auto transition-colors"
            >
              <MailCheck className="w-4 h-4 shrink-0" />
              <span>အတည်ပြုလင့်ခ် ပေးပို့မည်</span>
            </button>
          </div>
        )}

        {effectiveView === 'glossary' ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <EditorGlossarySheet
              sheet={glossary.sheet}
              glossaryLoading={glossary.glossaryLoading}
              isSavingSheet={glossary.isSavingSheet}
              isManagingEditor={authProfile.isManagingEditor}
              authorizedEditors={glossary.authorizedEditors}
              hasGoogleSheetsToken={authProfile.hasGoogleSheetsToken}
              isConnectingGoogleSheets={authProfile.isConnectingGoogleSheets}
              driveSheets={glossary.driveSheets}
              isLoadingDriveSheets={glossary.isLoadingDriveSheets}
              isSyncingGoogleSheet={glossary.isSyncingGoogleSheet}
              activeSpreadsheetId={glossary.activeSpreadsheetId}
              activeSpreadsheetTitle={glossary.activeSpreadsheetTitle}
              availableSheetTabs={glossary.availableSheetTabs}
              selectedSheetTab={glossary.selectedSheetTab}
              onSelectSheetTab={glossary.setSelectedSheetTab}
              onConnectGoogleSheets={authProfile.connectGoogleSheets}
              onRefreshDriveSheets={glossary.refreshDriveSheets}
              onSelectGoogleSheet={glossary.selectGoogleSheet}
              onCreateNewGoogleSheet={glossary.createNewGoogleSheet}
              onPullFromGoogleSheet={glossary.pullFromGoogleSheet}
              onPushToGoogleSheet={glossary.pushToGoogleSheet}
              onAddEntry={glossary.addEntry}
              onUpdateEntry={glossary.updateEntry}
              onDeleteEntry={glossary.deleteEntry}
              onSaveExcelLink={glossary.saveLinkedExcelMetadata}
              onExportExcel={glossary.exportToExcel}
              onImportExcel={glossary.importFromExcel}
              onGrantEditorAccess={glossary.handleGrantEditorAccess}
              onRevokeEditorAccess={glossary.handleRevokeEditorAccess}
            />
          </motion.div>
        ) : (
          <>
            <DisclaimerMessage />

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <WorkspaceDeck
                selectedInputMode={newsGen.selectedInputMode}
                onInputModeChange={newsGen.handleInputModeChange}
                selectedContentType={newsGen.selectedContentType}
                onContentTypeChange={newsGen.handleContentTypeChange}
                selectedContentStyle={newsGen.selectedContentStyle}
                onContentStyleChange={newsGen.handleContentStyleChange}
                selectedOutputLength={newsGen.selectedOutputLength}
                onOutputLengthChange={newsGen.handleOutputLengthChange}
                preferredModel={newsGen.preferredModel}
                onPreferredModelChange={newsGen.handlePreferredModelChange}
                modelPoolHealth={newsGen.modelPoolHealth}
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

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05, ease: 'easeOut' }}
            >
              <OutputSection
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
                proofreadScriptContent={newsGen.proofreadScriptContent}
                extractedKeywords={newsGen.extractedKeywords}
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
          </>
        )}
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
