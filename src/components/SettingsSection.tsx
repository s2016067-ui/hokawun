import { useState } from "react";
import { Timer, Bell, Layers, Trash2, ShieldAlert, Check, RefreshCw } from "lucide-react";
import { SystemSettings } from "../types";

interface SettingsSectionProps {
  settings: SystemSettings;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  resetAllHistoryData: () => void;
  theme: 'dark' | 'light' | 'forest';
}

export default function SettingsSection({
  settings,
  updateSettings,
  resetAllHistoryData,
  theme,
}: SettingsSectionProps) {
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleWorkMinutesChange = (delta: number) => {
    const val = Math.max(5, Math.min(120, settings.defaultWorkMinutes + delta));
    updateSettings({ defaultWorkMinutes: val });
  };

  const handleBreakMinutesChange = (delta: number) => {
    const val = Math.max(1, Math.min(60, settings.defaultBreakMinutes + delta));
    updateSettings({ defaultBreakMinutes: val });
  };

  const getThemeText = () => {
    return theme === 'light' ? 'text-gray-900 font-bold' : 'text-slate-100 font-bold';
  };

  const getThemePanel = () => {
    return theme === 'light' 
      ? 'glass-panel-light shadow-sm' 
      : theme === 'forest' 
        ? 'glass-panel-forest' 
        : 'glass-panel shadow-sm';
  };

  return (
    <div id="settings-section" className="space-y-6">
      
      {/* Bento Layout Configuration Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Profile Card Mock */}
        <div className={`${getThemePanel()} rounded-2xl p-5 space-y-4 md:col-span-2 transition-all duration-300`}>
          <div className="flex items-center gap-4">
            <div className="relative">
              <img 
                alt="Avatar" 
                className={`w-16 h-16 rounded-full border-2 shadow-sm ${
                  theme === 'light' ? 'border-indigo-600' : 'border-indigo-400/60'
                }`}
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC-SHc28xq3PdHkoifZSHdB4I86xSAHys7ILnivNsXPfZ3iu9PqAI_TngY4WCVK-pdu-WP7RxvwULDJeAgCQo2O1A1wRH3SVYfn0XHgOneB0ryg9ksIW2hfQrCUCpiEk4kmmCyA8tJeFbri_LxCbjKt1XYTGSuN6OwVCBpADkQgDHMUNwOtScT2f8EBN88xSFSdlovipByFGnaulVC1AEhPTZSiNHzD9PbXPopdbXTmfvvsHMQEn2GUm2PPyvDDnMrLzXABM_Syztc"
              />
            </div>
            <div>
              <h3 className={`text-base font-bold ${getThemeText()}`}>Alex Chen</h3>
              <p className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full inline-block mt-1 ${
                theme === 'light' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'bg-indigo-500/10 text-indigo-405 text-indigo-400'
              }`}>
                STUDYTIME PREMIUM MEMBER / 專業學習尊榮版
              </p>
            </div>
          </div>
          <div className="border-t border-slate-100 dark:border-white/5 pt-3 flex flex-wrap justify-between items-center text-xs text-slate-400 gap-2">
            <span>帳號：alex.chen@lumina.ai</span>
            <span>註冊日期：2023.10.15</span>
          </div>
        </div>

        {/* Timer custom settings */}
        <div className={`${getThemePanel()} rounded-2xl p-5 space-y-4 transition-all duration-300`}>
          <div className="flex items-center gap-2 mb-1">
            <Timer className={`w-4.5 h-4.5 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
            <h3 className={`text-sm font-bold ${getThemeText()}`}>學習與休息時長設定</h3>
          </div>

          <div className="space-y-4 pt-1">
            {/* Work Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500 dark:text-slate-300 font-sans">專注學習時長</span>
                <span className={`text-sm font-mono font-bold ${
                  theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'
                }`}>
                  {settings.defaultWorkMinutes} 分鐘
                </span>
              </div>
              <div className="flex items-center gap-3 select-none">
                <button 
                  type="button"
                  onClick={() => handleWorkMinutesChange(-5)}
                  className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center active:scale-95 transition-all text-sm font-bold ${
                    theme === 'light' 
                      ? 'bg-slate-50 border border-slate-150 text-slate-600 hover:bg-slate-100 hover:text-indigo-600' 
                      : 'bg-slate-900 border border-white/5 text-slate-300 hover:bg-slate-800 hover:text-indigo-400'
                  }`}
                >
                  -
                </button>
                <input
                  type="range"
                  min="5"
                  max="120"
                  step="1"
                  value={settings.defaultWorkMinutes}
                  onChange={(e) => updateSettings({ defaultWorkMinutes: parseInt(e.target.value, 10) })}
                  style={{
                    accentColor: theme === 'light' ? '#4f46e5' : '#818cf8',
                  }}
                  className="flex-grow h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer transition-all"
                />
                <button 
                  type="button"
                  onClick={() => handleWorkMinutesChange(5)}
                  className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center active:scale-95 transition-all text-sm font-bold ${
                    theme === 'light' 
                      ? 'bg-slate-50 border border-slate-150 text-slate-600 hover:bg-slate-100 hover:text-indigo-600' 
                      : 'bg-slate-900 border border-white/5 text-slate-300 hover:bg-slate-800 hover:text-indigo-400'
                  }`}
                >
                  +
                </button>
              </div>
            </div>

            {/* Break Slider */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500 dark:text-slate-300 font-sans">休閒放鬆時長</span>
                <span className={`text-sm font-mono font-bold text-cyan-600 dark:text-cyan-400`}>
                  {settings.defaultBreakMinutes} 分鐘
                </span>
              </div>
              <div className="flex items-center gap-3 select-none">
                <button 
                  type="button"
                  onClick={() => handleBreakMinutesChange(-1)}
                  className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center active:scale-95 transition-all text-sm font-bold ${
                    theme === 'light' 
                      ? 'bg-slate-50 border border-slate-150 text-slate-600 hover:bg-slate-100 hover:text-cyan-600' 
                      : 'bg-slate-900 border border-white/5 text-slate-300 hover:bg-slate-800 hover:text-cyan-400'
                  }`}
                >
                  -
                </button>
                <input
                  type="range"
                  min="1"
                  max="60"
                  step="1"
                  value={settings.defaultBreakMinutes}
                  onChange={(e) => updateSettings({ defaultBreakMinutes: parseInt(e.target.value, 10) })}
                  style={{
                    accentColor: theme === 'light' ? '#0891b2' : '#22d3ee',
                  }}
                  className="flex-grow h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer transition-all"
                />
                <button 
                  type="button"
                  onClick={() => handleBreakMinutesChange(1)}
                  className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center active:scale-95 transition-all text-sm font-bold ${
                    theme === 'light' 
                      ? 'bg-slate-50 border border-slate-150 text-slate-600 hover:bg-slate-100 hover:text-cyan-600' 
                      : 'bg-slate-900 border border-white/5 text-slate-300 hover:bg-slate-800 hover:text-cyan-400'
                  }`}
                >
                  +
                </button>
              </div>
            </div>

            {/* Auto Start Toggle Switch */}
            <div className="flex justify-between items-center pt-2">
              <span className="text-sm text-slate-500 dark:text-slate-300">自動開始下一回合</span>
              <button
                onClick={() => updateSettings({ autoStartNext: !settings.autoStartNext })}
                className={`w-10 h-5.5 rounded-full flex items-center p-0.5 transition-colors cursor-pointer ${
                  settings.autoStartNext ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800 border border-transparent dark:border-white/10'
                }`}
              >
                <div className={`w-4.5 h-4.5 rounded-full bg-white transition-all shadow-sm ${
                  settings.autoStartNext ? 'translate-x-4.5' : 'translate-x-0'
                }`} />
              </button>
            </div>
          </div>
        </div>

        {/* Notifications & System toggles */}
        <div className={`${getThemePanel()} rounded-2xl p-5 space-y-4 transition-all duration-300`}>
          <div className="flex items-center gap-2 mb-1">
            <Bell className="w-4.5 h-4.5 text-cyan-500 dark:text-cyan-400" />
            <h3 className={`text-sm font-bold ${getThemeText()}`}>通知與助理設定</h3>
          </div>

          <div className="space-y-4 pt-1">
            {/* Notify sound toggle */}
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-500 dark:text-slate-300">計時結束聲音提醒</span>
              <button
                onClick={() => updateSettings({ countNotifications: !settings.countNotifications })}
                className={`w-10 h-5.5 rounded-full flex items-center p-0.5 transition-colors cursor-pointer ${
                  settings.countNotifications ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800 border border-transparent dark:border-white/10'
                }`}
              >
                <div className={`w-4.5 h-4.5 rounded-full bg-white transition-all shadow-sm ${
                  settings.countNotifications ? 'translate-x-4.5' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* AI insights feedback toggle */}
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-500 dark:text-slate-300">AI 即時課後回顧分析</span>
              <button
                onClick={() => updateSettings({ aiReportEnabled: !settings.aiReportEnabled })}
                className={`w-10 h-5.5 rounded-full flex items-center p-0.5 transition-colors cursor-pointer ${
                  settings.aiReportEnabled ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800 border border-transparent dark:border-white/10'
                }`}
              >
                <div className={`w-4.5 h-4.5 rounded-full bg-white transition-all shadow-sm ${
                  settings.aiReportEnabled ? 'translate-x-4.5' : 'translate-x-0'
                }`} />
              </button>
            </div>
          </div>
        </div>

        {/* Color Theme Selector Panel */}
        <div className={`${getThemePanel()} rounded-2xl p-5 space-y-4 md:col-span-2 transition-all duration-300`}>
          <div className="flex items-center gap-2 mb-1">
            <Layers className="w-4.5 h-4.5 text-purple-500 dark:text-purple-400" />
            <h3 className={`text-sm font-bold ${getThemeText()}`}>專屬學習氛圍主題</h3>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            {/* Deep Dark Theme */}
            <button
              onClick={() => updateSettings({ selectedTheme: 'dark' })}
              className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all active:scale-95 ${
                settings.selectedTheme === 'dark' 
                  ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400' 
                  : theme === 'light'
                    ? 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100'
                    : 'border-white/5 bg-slate-900/60 text-slate-400'
              }`}
            >
              <div className="w-full h-8 rounded bg-[#0f172a] border border-white/10" />
              <span className="text-xs font-semibold">深邃夜空</span>
            </button>

            {/* Clean Light Theme */}
            <button
              onClick={() => updateSettings({ selectedTheme: 'light' })}
              className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all active:scale-95 ${
                settings.selectedTheme === 'light' 
                  ? 'border-indigo-600 bg-indigo-50/70 text-indigo-600' 
                  : theme === 'light'
                    ? 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100'
                    : 'border-white/5 bg-slate-900/60 text-slate-400'
              }`}
            >
              <div className="w-full h-8 rounded bg-white border border-slate-200" />
              <span className="text-xs font-semibold">簡潔白晝</span>
            </button>

            {/* Forest Aurora Theme */}
            <button
              onClick={() => updateSettings({ selectedTheme: 'forest' })}
              className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all active:scale-95 ${
                settings.selectedTheme === 'forest' 
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' 
                  : theme === 'light'
                    ? 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100'
                    : 'border-white/5 bg-slate-900/60 text-slate-400'
              }`}
            >
              <div className="w-full h-8 rounded bg-[#081c15] border border-emerald-900/20" />
              <span className="text-xs font-semibold">森林極光</span>
            </button>
          </div>
        </div>

      </div>

      {/* Database control actions */}
      <div className="pt-6 border-t border-white/5 space-y-4">
        {showResetConfirm ? (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-3 animate-fade-in text-center">
            <ShieldAlert className="w-8 h-8 text-rose-400 mx-auto" />
            <div className="text-xs font-bold text-rose-400">🚨 警告：確定要清除所有專注時光歷史數據嗎？</div>
            <p className="text-[10px] text-slate-400">此動作是不可逆的，您將會清除大腦辛苦累積的學習與陪讀統計曲線紀錄。</p>
            <div className="flex justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-3.5 py-1.5 rounded-lg bg-white/5 text-[11px] font-semibold text-slate-300 hover:bg-white/10"
              >
                保留資料
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllHistoryData();
                  setShowResetConfirm(false);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-[11px] font-semibold text-white"
              >
                確定抹去紀錄
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="w-full py-3.5 bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/25 rounded-full text-xs font-bold text-rose-400 flex items-center justify-center gap-2 active:scale-98 transition-transform"
          >
            <Trash2 className="w-4 h-4" />
            <span>抹除所有專注歷史紀錄</span>
          </button>
        )}

        <div className="text-center py-4 text-slate-500 text-xs tracking-wide">
          <p>StudyTime AI Study Companion Version 2.4.1 (Build 890)</p>
          <p className="text-[10px] mt-1 font-mono">© 2026 StudyTime Tech. All rights reserved.</p>
        </div>
      </div>

    </div>
  );
}
