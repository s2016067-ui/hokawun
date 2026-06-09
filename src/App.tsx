import { useState, useEffect } from "react";
import { BookOpen, Sparkles, MessageSquare, Menu, Activity, Bot, AlertTriangle } from "lucide-react";
import Navbar from "./components/Navbar";
import TimerSection from "./components/TimerSection";
import HistorySection from "./components/HistorySection";
import AssistantSection from "./components/AssistantSection";
import SettingsSection from "./components/SettingsSection";
import { Subject, Session, SystemSettings } from "./types";
import { supabase, isSupabaseEnabled } from "./lib/supabase";

const INITIAL_SUBJECTS: Subject[] = [
  { id: "1", name: "數學", icon: "BookOpen", color: "emerald" },
  { id: "2", name: "物理", icon: "Atom", color: "cyan" },
  { id: "3", name: "化學", icon: "Beaker", color: "amber" },
  { id: "4", name: "程式設計", icon: "Code", color: "purple" }
];

const INITIAL_SESSIONS: Session[] = [
  {
    id: "p1",
    subject: "數學",
    duration: 25,
    isBreak: false,
    status: "completed",
    date: "2026/05/20",
    notes: "掌量導數基本極限與微積分定理概念",
    timeRange: "14:20 - 14:45"
  },
  {
    id: "p2",
    subject: "物理",
    duration: 50,
    isBreak: false,
    status: "completed",
    date: "2026/05/19",
    notes: "牛頓慣性三大定律概念整合與應用題複習",
    timeRange: "10:00 - 10:50"
  },
  {
    id: "p3",
    subject: "程式設計",
    duration: 25,
    isBreak: false,
    status: "interrupted",
    date: "2026/05/18",
    notes: "動態規劃實踐背包學科與最長子序列",
    timeRange: "16:00 - 16:15"
  }
];

const DEFAULT_SETTINGS: SystemSettings = {
  defaultWorkMinutes: 25,
  defaultBreakMinutes: 5,
  autoStartNext: false,
  countNotifications: true,
  aiReportEnabled: true,
  selectedTheme: "light",
};

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>("focus");
  
  // Storage loaded states
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);

  // Load from LocalStorage once on init
  useEffect(() => {
    try {
      const storedSubjects = localStorage.getItem("lumina_subjects");
      if (storedSubjects) {
        setSubjects(JSON.parse(storedSubjects));
      } else {
        setSubjects(INITIAL_SUBJECTS);
        localStorage.setItem("lumina_subjects", JSON.stringify(INITIAL_SUBJECTS));
      }

      const storedSessions = localStorage.getItem("lumina_sessions");
      if (storedSessions) {
        setSessions(JSON.parse(storedSessions));
      } else {
        setSessions(INITIAL_SESSIONS);
        localStorage.setItem("lumina_sessions", JSON.stringify(INITIAL_SESSIONS));
      }

      const storedSettings = localStorage.getItem("lumina_settings");
      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      } else {
        setSettings(DEFAULT_SETTINGS);
        localStorage.setItem("lumina_settings", JSON.stringify(DEFAULT_SETTINGS));
      }
    } catch (e) {
      console.error("Local storage load collapsed, loading defaults:", e);
      setSubjects(INITIAL_SUBJECTS);
      setSessions(INITIAL_SESSIONS);
      setSettings(DEFAULT_SETTINGS);
    }

    // If Supabase is configured, try to fetch remote data and merge
    if (isSupabaseEnabled) {
      (async () => {
        try {
          const { data: remoteSessions } = await supabase
            .from('sessions')
            .select('*')
            .order('date', { ascending: false });
          if (remoteSessions && Array.isArray(remoteSessions) && remoteSessions.length > 0) {
            setSessions(remoteSessions as Session[]);
            localStorage.setItem('lumina_sessions', JSON.stringify(remoteSessions));
          }

          const { data: remoteSubjects } = await supabase.from('subjects').select('*');
          if (remoteSubjects && Array.isArray(remoteSubjects) && remoteSubjects.length > 0) {
            setSubjects(remoteSubjects as Subject[]);
            localStorage.setItem('lumina_subjects', JSON.stringify(remoteSubjects));
          }

          const { data: remoteSettings } = await supabase.from('settings').select('*').limit(1);
          if (remoteSettings && Array.isArray(remoteSettings) && remoteSettings.length > 0) {
            setSettings(remoteSettings[0] as SystemSettings);
            localStorage.setItem('lumina_settings', JSON.stringify(remoteSettings[0]));
          }
        } catch (err) {
          console.warn('Supabase sync failed on load:', err);
        }
      })();
    }
  }, []);

  // Save state modifiers to storage
  const saveSubjects = (subs: Subject[]) => {
    setSubjects(subs);
    localStorage.setItem("lumina_subjects", JSON.stringify(subs));
    if (isSupabaseEnabled) {
      try {
        // Upsert subjects array to Supabase (requires `id` primary key on table)
        supabase.from('subjects').upsert(subs).then(() => {});
      } catch (e) {
        console.warn('Failed to sync subjects to Supabase', e);
      }
    }
  };

  const saveSessions = (sess: Session[]) => {
    setSessions(sess);
    localStorage.setItem("lumina_sessions", JSON.stringify(sess));
    if (isSupabaseEnabled) {
      try {
        // Upsert sessions; assumes `id` is primary key in Supabase table
        supabase.from('sessions').upsert(sess).then(() => {});
      } catch (e) {
        console.warn('Failed to sync sessions to Supabase', e);
      }
    }
  };

  const saveSettings = (sets: SystemSettings) => {
    setSettings(sets);
    localStorage.setItem("lumina_settings", JSON.stringify(sets));
    if (isSupabaseEnabled) {
      try {
        // Settings table is expected to store a single row; use id 'singleton' for upsert
        const payload = { id: 'singleton', ...sets };
        supabase.from('settings').upsert(payload).then(() => {});
      } catch (e) {
        console.warn('Failed to sync settings to Supabase', e);
      }
    }
  };

  // Helper additions
  const addSubject = (name: string, color: string, icon: string) => {
    const newSub: Subject = {
      id: Date.now().toString(),
      name,
      color,
      icon,
    };
    saveSubjects([...subjects, newSub]);
  };

  const deleteSubject = (id: string) => {
    const updated = subjects.filter(s => s.id !== id);
    saveSubjects(updated);
  };

  const addSessionRecord = (session: Session) => {
    saveSessions([session, ...sessions]);
  };

  const updateSettings = (newSettings: Partial<SystemSettings>) => {
    const updated = { ...settings, ...newSettings };
    saveSettings(updated);
  };

  const resetAllHistoryData = () => {
    saveSessions([]);
  };

  // Calculate stats
  const getTodayStats = () => {
    const todayStr = new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' });
    const todaySessions = sessions.filter(s => s.date === todayStr && s.status === 'completed' && !s.isBreak);
    
    const minutesAcc = todaySessions.reduce((acc, s) => acc + s.duration, 0);
    return {
      duration: minutesAcc,
      count: todaySessions.length,
    };
  };

  // Dynamic Theme mappings
  const getThemeBackground = () => {
    if (settings.selectedTheme === "light") {
      return "bg-slate-50 text-slate-800";
    }
    if (settings.selectedTheme === "forest") {
      return "bg-[#040d09] text-emerald-100";
    }
    return "bg-[#0f172a] text-slate-100";
  };

  const getThemeBannerColors = () => {
    if (settings.selectedTheme === "light") {
      return "bg-white border-slate-100 shadow-[0_1px_2px_rgba(0,0,0,0.01)] text-slate-800";
    }
    if (settings.selectedTheme === "forest") {
      return "bg-[#040a08]/80 border-emerald-950/40 text-emerald-100";
    }
    return "bg-slate-900/80 border-slate-800/80 text-slate-100";
  };

  return (
    <div id="lumina-root" className={`min-h-screen ${getThemeBackground()} transition-colors duration-300 font-sans pb-28 md:pb-12`}>
      
      {/* Top Application Header Bar */}
      <header className={`fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 backdrop-blur-xl border-b transition-colors duration-300 ${getThemeBannerColors()}`}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <div className="w-1.5 h-4 bg-white rounded-full"></div>
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-800 dark:text-white">
            StudyTime
          </h1>
        </div>
        
        {/* Actions header elements */}
        <div className="flex items-center gap-3">
          <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold ${
            settings.selectedTheme === 'light'
              ? 'bg-indigo-50 border border-indigo-100 text-indigo-600'
              : 'bg-indigo-950/40 border border-indigo-900/40 text-indigo-400'
          }`}>
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            <span>AI 陪讀運作中</span>
          </div>

          {/* Desktop Navigation Link Menu (integrated directly in banner) */}
          <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} theme={settings.selectedTheme} />
        </div>
      </header>

      {/* Main Container Content */}
      <main id="main-content-layout" className="max-w-4xl mx-auto px-4 pt-24 pb-8 space-y-6">
        
        {/* Section title based on current screen active tab */}
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold tracking-tight font-timer">
            {currentTab === "focus" && "專注計時器"}
            {currentTab === "history" && "歷史專注紀錄"}
            {currentTab === "assistant" && "StudyTime 陪讀助理"}
            {currentTab === "settings" && "系統偏好設定"}
          </h2>
          <p className="text-xs text-slate-400 font-sans">
            {currentTab === "focus" && "客製化專注學習與休息調節，精進您的認知耐力心流紀錄。"}
            {currentTab === "history" && "回顧您的歷史努力曲線，解鎖 AI 深度認知的學習回顧。"}
            {currentTab === "assistant" && "與 Gemini 引領的心智導師對話，解讀定理或產生趣味觀念隨堂測驗。"}
            {currentTab === "settings" && "調整您的學習循環、自動回合開關、通知模式與介面主題氛圍。"}
          </p>
        </div>

        {/* Tab content conditional screens */}
        {currentTab === "focus" && (
          <TimerSection
            settings={settings}
            updateSettings={updateSettings}
            subjects={subjects}
            addSubject={addSubject}
            deleteSubject={deleteSubject}
            addSessionRecord={addSessionRecord}
            todayStats={getTodayStats()}
            theme={settings.selectedTheme}
          />
        )}

        {currentTab === "history" && (
          <HistorySection
            sessions={sessions}
            subjects={subjects}
            theme={settings.selectedTheme}
          />
        )}

        {currentTab === "assistant" && (
          <AssistantSection
            sessions={sessions}
            theme={settings.selectedTheme}
          />
        )}

        {currentTab === "settings" && (
          <SettingsSection
            settings={settings}
            updateSettings={updateSettings}
            resetAllHistoryData={resetAllHistoryData}
            theme={settings.selectedTheme}
          />
        )}

      </main>

    </div>
  );
}
