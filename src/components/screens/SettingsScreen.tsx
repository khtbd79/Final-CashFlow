import React, { useState } from 'react';
import { ArrowLeft, Download, Globe, Smartphone, Volume2, VolumeX } from 'lucide-react';
import { getT } from '../../data/i18n';
import { CrimsonAmbientBg } from '../common/CrimsonAmbientBg';
import {
  exportOfflineBatLauncher,
  exportWebIntoAppZip,
} from '../../storage/db';
import { GameSettings, LanguageCode } from '../../types/game';

interface SettingsScreenProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
  onBack,
}) => {
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);
  const [batDownloading, setBatDownloading] = useState(false);
  const [zipDownloading, setZipDownloading] = useState(false);
  const t = getT(settings.language);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden flex flex-col bg-[#182522] text-white">
      <CrimsonAmbientBg />
      <header className="relative z-30 shrink-0 w-full border-b border-white/12 bg-[#182522] text-[#F5F1E8] shadow-[0_6px_20px_rgba(8,14,12,0.45)] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-sm font-semibold text-[#F5F1E8] hover:bg-[#2F6F5E] hover:border-[#2F6F5E] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {t.common.back}
          </button>
          <h1 className="font-display text-base sm:text-xl font-bold text-white text-center min-w-0">
            {t.settingsPage.headerTitle}
          </h1>
          <div className="hidden sm:block w-16 shrink-0" />
        </div>
      </header>

      <div data-scroll-container className="relative z-10 flex-1 min-h-0 overflow-y-auto cf-scroll-area">
      <main className="mx-auto max-w-3xl px-4 py-7 sm:px-6 space-y-6">
        {statusMsg && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm font-semibold ${
              statusMsg.type === 'ok'
                ? 'bg-[#DCEBE3] text-[#1E5C42]'
                : 'bg-[#F3E2DF] text-[#9E3A32]'
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {/* Preferences Card */}
        <section className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] shadow-[0_8px_24px_rgba(18,28,26,0.2)] divide-y divide-[#CEC6B7] shadow-[0_8px_22px_rgba(18,28,26,0.2)] overflow-hidden">
          <div className="p-5 sm:px-6">
            <h2 className="font-display text-lg font-bold text-[#1F2A28]">
              {t.settingsPage.prefsTitle}
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4 p-5 sm:px-6">
            <div className="flex items-center gap-3">
              {settings.soundEnabled ? (
                <Volume2 className="h-5 w-5 text-[#16A34A]" />
              ) : (
                <VolumeX className="h-5 w-5 text-[#8A7E74]" />
              )}
              <div className="text-sm font-semibold text-[#1F2A28]">
                {t.settingsPage.soundTitle}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
              }
              className={`min-h-[40px] min-w-[76px] rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                settings.soundEnabled
                  ? 'bg-[#2F6F5E] text-white'
                  : 'bg-[#CEC6B7] text-[#535F5B]'
              }`}
            >
              {settings.soundEnabled ? t.common.on : t.common.off}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 p-5 sm:px-6">
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-[#686CA8]" />
              <div className="text-sm font-semibold text-[#1F2A28]">
                {t.settingsPage.langTitle}
              </div>
            </div>
            <select
              value={settings.language === 'bn' ? 'bn' : 'en'}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  language: e.target.value as LanguageCode,
                })
              }
              className="min-h-[42px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] px-3 py-2 text-sm font-semibold text-[#1F2A28] focus:outline-none"
            >
              <option value="bn">{t.common.langBanglaLabel}</option>
              <option value="en">{t.common.langEnglishLabel}</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 p-5 sm:px-6">
            <div>
              <div className="text-sm font-semibold text-[#1F2A28]">
                {t.settingsPage.ignoreEventsTitle}
              </div>
              <div className="text-xs text-[#535F5B] mt-0.5">
                {t.settingsPage.ignoreEventsDesc}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  ignoreEvents: !settings.ignoreEvents,
                })
              }
              className={`min-h-[40px] min-w-[76px] shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                settings.ignoreEvents
                  ? 'bg-[#2F6F5E] text-white'
                  : 'bg-[#CEC6B7] text-[#535F5B]'
              }`}
            >
              {settings.ignoreEvents ? t.common.on : t.common.off}
            </button>
          </div>
        </section>

        {/* Save Data Management */}
        <section className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] shadow-[0_8px_24px_rgba(18,28,26,0.2)] p-5 sm:p-6 space-y-4 shadow-[0_8px_22px_rgba(18,28,26,0.2)]">
          <h2 className="font-display text-lg font-bold text-[#1F2A28]">
            {t.settingsPage.saveTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={batDownloading}
              onClick={async () => {
                if (batDownloading) return;
                setBatDownloading(true);
                try {
                  await exportOfflineBatLauncher();
                  setStatusMsg({ text: t.settingsPage.offlineBatOk, type: 'ok' });
                } catch {
                  setStatusMsg({ text: t.settingsPage.importErrRead, type: 'err' });
                } finally {
                  setBatDownloading(false);
                }
              }}
              className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-colors ${
                batDownloading
                  ? 'cursor-wait bg-[#E3DBD0] text-[#535F5B]'
                  : 'border border-[#BDB3A1] bg-[#E3DBD0] hover:border-[#2F6F5E]/60 hover:bg-[#E1D9CC] text-[#1F2A28]'
              }`}
            >
              <Download className="h-4 w-4 shrink-0 text-[#16A34A]" />
              {t.settingsPage.offlineBatBtn}
            </button>

            <button
              type="button"
              disabled={zipDownloading}
              onClick={async () => {
                if (zipDownloading) return;
                setZipDownloading(true);
                try {
                  await exportWebIntoAppZip();
                  setStatusMsg({ text: t.settingsPage.webIntoAppZipOk, type: 'ok' });
                } catch {
                  setStatusMsg({ text: t.settingsPage.importErrRead, type: 'err' });
                } finally {
                  setZipDownloading(false);
                }
              }}
              className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-colors ${
                zipDownloading
                  ? 'cursor-wait bg-[#E3DBD0] text-[#535F5B]'
                  : 'border border-[#BDB3A1] bg-[#E3DBD0] hover:border-[#2F6F5E]/60 hover:bg-[#E1D9CC] text-[#1F2A28]'
              }`}
            >
              <Smartphone className="h-4 w-4 shrink-0 text-[#686CA8]" />
              {t.settingsPage.webIntoAppZipBtn}
            </button>
          </div>
        </section>
      </main>
      </div>
    </div>
  );
};
