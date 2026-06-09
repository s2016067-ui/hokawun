import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Plus, Check, AlertTriangle, MessageSquareCode, Sparkles, Trash2 } from "lucide-react";
import { Subject, Session, SystemSettings } from "../types";

// Standard Subject Icons mapping for safe rendering
import { BookOpen, Atom, Beaker, Code, Compass, GraduationCap, Laptop, Lightbulb } from "lucide-react";

interface TimerSectionProps {
  settings: SystemSettings;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  subjects: Subject[];
  addSubject: (name: string, color: string, icon: string) => void;
  deleteSubject: (id: string) => void;
  addSessionRecord: (session: Session) => void;
  todayStats: { duration: number; count: number };
  theme: 'dark' | 'light' | 'forest';
}

const ICON_MAP: Record<string, any> = {
  BookOpen,
  Atom,
  Beaker,
  Code,
  Compass,
  GraduationCap,
  Laptop,
  Lightbulb
};

export default function TimerSection({
  settings,
  updateSettings,
  subjects,
  addSubject,
  deleteSubject,
  addSessionRecord,
  todayStats,
  theme,
}: TimerSectionProps) {
  // Timer States
  const [isBreak, setIsBreak] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(settings.defaultWorkMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject>(subjects[0] || { id: "1", name: "數學", icon: "BookOpen", color: "emerald" });
  const [notes, setNotes] = useState("");
  
  // Track start time for registration ranges
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [initialDurationSeconds, setInitialDurationSeconds] = useState(settings.defaultWorkMinutes * 60);

  // Custom Adding Subject Dialog inside Focus tab
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubName, setNewSubName] = useState("");
  const [newSubColor, setNewSubColor] = useState("emerald");
  const [newSubIcon, setNewSubIcon] = useState("Laptop");

  // Timer Ref
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Sync settings duration shifts
  useEffect(() => {
    if (!isActive) {
      const targetMins = isBreak ? settings.defaultBreakMinutes : settings.defaultWorkMinutes;
      setSecondsLeft(targetMins * 60);
      setInitialDurationSeconds(targetMins * 60);
    }
  }, [settings.defaultWorkMinutes, settings.defaultBreakMinutes, isBreak]);

  // Clean timer on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Synchronize selected subject if it's deleted
  useEffect(() => {
    if (subjects.length > 0 && !subjects.some((sub) => sub.id === selectedSubject.id)) {
      setSelectedSubject(subjects[0]);
    }
  }, [subjects, selectedSubject]);

  // Format digital layout
  const formatTimeDisplay = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Sound generator (Web Audio API) to notify completion safely
  const triggerBeep = (freq: number, duration: number) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = "sine";
      oscillator.frequency.value = freq;
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context beep failed", e);
    }
  };

  // Timer run loop
  const toggleTimer = () => {
    if (isActive) {
      // Pause
      setIsActive(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    } else {
      // Start/Resume
      if (!sessionStartTime) {
        setSessionStartTime(new Date());
      }
      setIsActive(true);
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  // Handle auto-completion
  const handleSessionComplete = () => {
    setIsActive(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    triggerBeep(isBreak ? 523.25 : 659.25, 0.8); // Rest is C5, work completion is E5

    const endTime = new Date();
    const startTimeString = sessionStartTime 
      ? sessionStartTime.toLocaleTimeString("zh-TW", { hour: '2-digit', minute: '2-digit', hour12: false }) 
      : new Date(Date.now() - initialDurationSeconds * 1000).toLocaleTimeString("zh-TW", { hour: '2-digit', minute: '2-digit', hour12: false });
    const endTimeString = endTime.toLocaleTimeString("zh-TW", { hour: '2-digit', minute: '2-digit', hour12: false });

    // Save completed session if it was a deep work focus
    if (!isBreak) {
      const record: Session = {
        id: Date.now().toString(),
        subject: selectedSubject.name,
        duration: Math.ceil(initialDurationSeconds / 60),
        isBreak: false,
        status: 'completed',
        date: new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' }),
        notes: notes.trim() || undefined,
        timeRange: `${startTimeString} - ${endTimeString}`,
      };
      addSessionRecord(record);
      setNotes(""); // Clear notes for next
    }

    // Modal switch / toggle rest state
    const nextIsBreak = !isBreak;
    setIsBreak(nextIsBreak);
    setSessionStartTime(null);

    const nextMins = nextIsBreak ? settings.defaultBreakMinutes : settings.defaultWorkMinutes;
    setSecondsLeft(nextMins * 60);
    setInitialDurationSeconds(nextMins * 60);

    // Auto commencement
    if (settings.autoStartNext) {
      setTimeout(() => {
        toggleTimer();
      }, 500);
    }
  };

  // Handle mid-round interrupts / resets
  const resetTimer = () => {
    setIsActive(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // If focus task was active and user studied for at least 15 seconds, save as Interrupted!
    const elapsedSeconds = initialDurationSeconds - secondsLeft;
    if (!isBreak && elapsedSeconds >= 15) {
      const endTime = new Date();
      const startTimeString = sessionStartTime 
        ? sessionStartTime.toLocaleTimeString("zh-TW", { hour: '2-digit', minute: '2-digit', hour12: false }) 
        : new Date(Date.now() - elapsedSeconds * 1000).toLocaleTimeString("zh-TW", { hour: '2-digit', minute: '2-digit', hour12: false });
      const endTimeString = endTime.toLocaleTimeString("zh-TW", { hour: '2-digit', minute: '2-digit', hour12: false });

      const record: Session = {
        id: Date.now().toString(),
        subject: selectedSubject.name,
        duration: Math.max(1, Math.round(elapsedSeconds / 60)),
        isBreak: false,
        status: 'interrupted',
        date: new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' }),
        notes: notes.trim() ? `${notes.trim()} (中斷，原定專注 ${Math.round(initialDurationSeconds/60)}分鐘)` : "專注過程被中斷",
        timeRange: `${startTimeString} - ${endTimeString}`,
      };
      addSessionRecord(record);
      setNotes("");
    }

    const defaultMins = isBreak ? settings.defaultBreakMinutes : settings.defaultWorkMinutes;
    setSecondsLeft(defaultMins * 60);
    setInitialDurationSeconds(defaultMins * 60);
    setSessionStartTime(null);
  };

  // Fast forward trigger button
  const fastForward = () => {
    handleSessionComplete();
  };

  // Subject Addition
  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubName.trim()) {
      addSubject(newSubName.trim(), newSubColor, newSubIcon);
      setNewSubName("");
      setShowAddSubject(false);
    }
  };

  // Dynamic Theme Colors
  const getSubjectColorStyles = (color: string) => {
    switch (color) {
      case "emerald": return "bg-emerald-500/15 text-emerald-400 border-emerald-500/35";
      case "cyan": return "bg-cyan-500/15 text-cyan-400 border-cyan-500/35";
      case "amber": return "bg-amber-500/15 text-amber-400 border-amber-500/35";
      case "purple": return "bg-purple-500/15 text-purple-400 border-purple-500/35";
      case "pink": return "bg-pink-500/15 text-pink-400 border-pink-500/35";
      case "rose": return "bg-rose-500/15 text-rose-400 border-rose-500/35";
      default: return "bg-gray-500/15 text-gray-400 border-gray-500/35";
    }
  };

  const getSubjectColorActive = (color: string) => {
    switch (color) {
      case "emerald": return "bg-emerald-500 text-white shadow-emerald-500/30 shadow-lg border-emerald-500";
      case "cyan": return "bg-cyan-500 text-white shadow-cyan-500/30 shadow-lg border-cyan-500";
      case "amber": return "bg-amber-500 text-white shadow-amber-500/30 shadow-lg border-amber-500";
      case "purple": return "bg-purple-500 text-white shadow-purple-500/30 shadow-lg border-purple-500";
      case "pink": return "bg-pink-500 text-white shadow-pink-500/30 shadow-lg border-pink-500";
      case "rose": return "bg-rose-500 text-white shadow-rose-500/30 shadow-lg border-rose-500";
      default: return "bg-gray-500 text-white border-gray-500";
    }
  };

  const getThemeText = () => {
    return theme === 'light' ? 'text-gray-900 font-semibold' : 'text-slate-100 font-semibold';
  };

  const getThemePanel = () => {
    return theme === 'light' 
      ? 'glass-panel-light shadow-sm' 
      : theme === 'forest' 
        ? 'glass-panel-forest' 
        : 'glass-panel shadow-emerald-500/[0.01]';
  };

  // Calculation for progress circle
  const totalMins = isBreak ? settings.defaultBreakMinutes : settings.defaultWorkMinutes;
  const totalSecs = totalMins * 60;
  const progressRatio = secondsLeft / totalSecs;

  const getPillBg = () => {
    if (theme === 'light') return isBreak ? "bg-cyan-50 text-cyan-600" : "bg-indigo-50 text-indigo-600 shadow-sm shadow-indigo-100/50";
    if (theme === 'forest') return isBreak ? "bg-cyan-950/40 text-cyan-400" : "bg-indigo-950/40 text-indigo-400";
    return isBreak ? "bg-cyan-950/30 text-cyan-400" : "bg-indigo-950/30 text-indigo-400";
  };

  const getTimerIndicatorColor = () => {
    if (theme === 'light') return isBreak ? "text-cyan-500" : "text-indigo-600";
    if (theme === 'forest') return isBreak ? "text-cyan-400" : "text-emerald-400";
    return isBreak ? "text-cyan-400" : "text-indigo-500";
  };

  return (
    <div id="focus-section" className="space-y-6">
      {/* Active Timer Display */}
      <section className={`${getThemePanel()} rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden transition-all duration-300`}>
        {/* Glow ambient gradients */}
        <div className="absolute -top-32 -left-32 w-64 h-64 bg-indigo-500/5 rounded-full blur-[90px] pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-cyan-500/5 rounded-full blur-[90px] pointer-events-none" />

        <div className="flex flex-col items-center z-10 text-center w-full">
          <span className={`text-[11px] font-mono tracking-[0.25em] font-extrabold px-4 py-1.5 rounded-full mb-4 uppercase ${getPillBg()}`}>
            {isBreak ? "🧘 BREAK SESSION / 休息片刻" : "🔥 DEEP WORK FOCUS / 專注學習中"}
          </span>

          {/* Current tag pill */}
          <div className="flex items-center gap-1.5 h-6 text-xs text-slate-500 dark:text-slate-400 font-medium font-sans border border-slate-100 dark:border-slate-800/80 px-3 py-0.5 rounded-full mb-8 bg-slate-50/50 dark:bg-slate-900/40">
            <span className={`w-2 h-2 rounded-full animate-pulse ${isBreak ? 'bg-cyan-400' : 'bg-indigo-500'}`} />
            <span>主修科目：{selectedSubject.name}</span>
          </div>

          {/* Circular progress SVG */}
          <div className="relative flex items-center justify-center w-72 h-72">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 288 288">
              {/* Background circle */}
              <circle 
                cx="144" 
                cy="144" 
                r="135" 
                stroke={theme === 'light' ? "#f1f5f9" : "#334155"} 
                strokeWidth="6" 
                fill="transparent" 
              />
              {/* Foreground circle with dynamic progress indicator */}
              <circle 
                cx="144" 
                cy="144" 
                r="135" 
                stroke="currentColor" 
                strokeWidth="6" 
                fill="transparent" 
                strokeDasharray="848" 
                strokeDashoffset={Math.round(848 - (progressRatio * 848))} 
                className={`transition-all duration-300 ${getTimerIndicatorColor()}`} 
              />
            </svg>
            
            {/* Digital clock placement in circle center */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`font-timer text-6xl tracking-tight ${
                isActive 
                  ? theme === 'light' ? 'text-indigo-600 font-light' : 'text-indigo-400 font-light'
                  : 'text-slate-400/85 font-light'
              }`}>
                {formatTimeDisplay(secondsLeft)}
              </span>
              <p className="text-[10px] text-slate-400 mt-2 font-semibold uppercase tracking-widest font-mono">
                {isBreak ? "Rest Mode" : "Focus Timer"}
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic sliding bar to change the focus time directly on the main timer screen */}
        {!isBreak && (
          <div className="w-full max-w-sm mt-8 px-4 z-10 text-center select-none">
            <div className="flex justify-between items-center text-xs text-slate-400 font-sans mb-2 font-medium">
              <span>5 分鐘</span>
              <span className={`font-bold px-3 py-1 bg-indigo-50/80 dark:bg-indigo-950/40 rounded-full border border-indigo-100/30 ${
                theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'
              }`}>
                設定時間：{settings.defaultWorkMinutes} 分鐘
              </span>
              <span>120 分鐘</span>
            </div>
            <input
              type="range"
              min="5"
              max="120"
              step="1"
              value={settings.defaultWorkMinutes}
              disabled={isActive}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                updateSettings({ defaultWorkMinutes: val });
              }}
              style={{
                accentColor: theme === 'light' ? '#4f46e5' : '#818cf8',
              }}
              className={`w-full h-2 rounded-lg appearance-none cursor-pointer transition-all duration-200 outline-none ${
                isActive 
                  ? "bg-slate-200/50 dark:bg-slate-800/50 opacity-40 cursor-not-allowed" 
                  : "bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-705"
              }`}
              title={isActive ? "專注中無法調整時間" : "拖曳以調整專注時間"}
            />
          </div>
        )}

        {/* Start / Pause / Reset controls */}
        <div className="flex items-center gap-5 mt-10 z-10 w-full justify-center max-w-sm">
          <button
            id="btn-reset"
            onClick={resetTimer}
            className={`w-14 h-14 rounded-2xl border flex items-center justify-center transition-all duration-200 active:scale-95 ${
              theme === 'light' 
                ? 'border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-600' 
                : 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300'
            }`}
            title="Reset timer (interrupt workout)"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            id="btn-play-pause"
            onClick={toggleTimer}
            className={`flex-grow h-14 rounded-2xl font-bold text-base shadow-lg transition-all duration-200 active:scale-95 text-white flex items-center justify-center gap-2 ${
              isActive 
                ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/10' 
                : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/10'
            }`}
          >
            {isActive ? (
              <>
                <Pause className="w-5 h-5 fill-white" />
                <span>暫停專注</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-white translate-x-[1px]" />
                <span>開始專注</span>
              </>
            )}
          </button>

          {/* Hidden/Fast Completion trigger for testing/developer demo convenience */}
          {isActive ? (
            <button
              onClick={fastForward}
              className={`w-14 h-14 rounded-2xl border flex text-[10px] font-semibold items-center justify-center transition-all duration-200 active:scale-95 ${
                theme === 'light' 
                  ? 'border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-500' 
                  : 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-400'
              }`}
              title="Demo Cheat Fast Complete Timer"
            >
              跳過
            </button>
          ) : (
            <div className="w-14 h-14" />
          )}
        </div>
      </section>

      {/* Focus notes text inputs */}
      {!isBreak && (
        <section className={`${getThemePanel()} rounded-2xl p-4 transition-all duration-300`}>
          <div className="flex items-center gap-2 mb-2 text-sm">
            <MessageSquareCode className="w-4 h-4 text-indigo-500" />
            <label className={`${theme === 'light' ? 'text-slate-700' : 'text-slate-300'} font-semibold`} htmlFor="focus-notes">本次專注學習目標與筆記</label>
          </div>
          <input
            id="focus-notes"
            type="text"
            className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none transition-all duration-200 ${
              theme === 'light'
                ? 'bg-slate-50 border-slate-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-800 placeholder:text-slate-400'
                : 'bg-black/25 border-slate-800 text-white focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 placeholder:text-slate-500'
            }`}
            placeholder="例如：複習微積分、寫程式作業、背英文單字..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </section>
      )}

      {/* Subject Selection Bento */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className={`text-base font-semibold ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>
            🎯 點選欲專注的科目
          </h3>
          <button
            id="btn-add-subject-toggle"
            onClick={() => setShowAddSubject(!showAddSubject)}
            className="text-xs text-indigo-600 hover:text-indigo-500 font-semibold flex items-center gap-1 active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新增科目</span>
          </button>
        </div>

        {/* Create Subject Modal block */}
        {showAddSubject && (
          <form onSubmit={handleCreateSubject} className={`${getThemePanel()} rounded-2xl p-4 space-y-4 animate-fade-in`}>
            <div className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">建立新專注科目</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">科目名稱：</label>
                <input
                  type="text"
                  maxLength={10}
                  className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all ${
                    theme === 'light' 
                      ? "bg-slate-50 border border-slate-200 text-slate-800 focus:border-indigo-500" 
                      : "bg-slate-900 border border-slate-800 text-white focus:border-indigo-400"
                  }`}
                  placeholder="如：生物、國文、英文..."
                  value={newSubName}
                  required
                  onChange={(e) => setNewSubName(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">代表顏色：</label>
                <select
                  className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all ${
                    theme === 'light' 
                      ? "bg-slate-50 border border-slate-200 text-slate-700" 
                      : "bg-slate-900 border border-slate-800 text-slate-300"
                  }`}
                  value={newSubColor}
                  onChange={(e) => setNewSubColor(e.target.value)}
                >
                  <option value="emerald">綠意 (Emerald)</option>
                  <option value="cyan">晴空 (Cyan)</option>
                  <option value="amber">秋金 (Amber)</option>
                  <option value="purple">秘紫 (Purple)</option>
                  <option value="pink">粉櫻 (Pink)</option>
                  <option value="rose">緋紅 (Rose)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400">功能圖示：</label>
              <div className="grid grid-cols-4 gap-2">
                {Object.keys(ICON_MAP).map((iconKey) => {
                  const Icon = ICON_MAP[iconKey];
                  return (
                    <button
                      key={iconKey}
                      type="button"
                      onClick={() => setNewSubIcon(iconKey)}
                      className={`p-2 rounded-lg flex justify-center items-center border transition-all ${
                        newSubIcon === iconKey 
                          ? theme === 'light'
                            ? "border-indigo-500 bg-indigo-50 text-indigo-600"
                            : "border-indigo-400 bg-indigo-950/40 text-indigo-400"
                          : theme === 'light'
                            ? "border-slate-100 bg-slate-50 text-slate-400 hover:text-slate-600"
                            : "border-slate-800 bg-slate-900/50 text-slate-400 hover:text-slate-300"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddSubject(false)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  theme === 'light'
                    ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                }`}
              >
                取消
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-semibold transition-transform active:scale-95 duration-100"
              >
                確定新增
              </button>
            </div>
          </form>
        )}

        {/* Subjects Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {subjects.map((sub) => {
            const Icon = ICON_MAP[sub.icon] || GraduationCap;
            const isSelected = selectedSubject.id === sub.id;
            return (
              <div key={sub.id} className="relative group">
                <button
                  id={`btn-subject-${sub.id}`}
                  onClick={() => setSelectedSubject(sub)}
                  className={`w-full p-4 rounded-2xl border flex flex-col items-center justify-center gap-2.5 transition-all duration-200 active:scale-95 ${
                    isSelected 
                      ? getSubjectColorActive(sub.color) 
                      : `${getSubjectColorStyles(sub.color)} border-dashed hover:opacity-90`
                  }`}
                >
                  <Icon className="w-6 h-6 flex-shrink-0" />
                  <span className="text-xs font-semibold tracking-wide truncate max-w-full font-sans">{sub.name}</span>
                </button>
                {subjects.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`確定要刪除「${sub.name}」科目嗎？`)) {
                        deleteSubject(sub.id);
                      }
                    }}
                    title="刪除科目"
                    className={`absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200 shadow-sm cursor-pointer z-10 ${
                      isSelected
                        ? "bg-white/95 text-rose-600 hover:bg-white"
                        : theme === 'light'
                          ? "bg-rose-50 border border-rose-100 text-rose-500 hover:bg-rose-100"
                          : "bg-[#450a0a]/80 border border-rose-950 text-rose-400 hover:bg-[#7f1d1d]"
                    }`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Daily Stats Overview Widget */}
      <section className={`${getThemePanel()} rounded-2xl p-5 transition-all duration-300`}>
        <div className="flex items-center gap-2 font-semibold text-sm mb-4 tracking-wide relative">
          <Sparkles className={`w-4 h-4 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
          <span className={theme === 'light' ? 'text-slate-800' : 'text-white'}>今日累積專注成就</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block">累積專注時長</span>
            <div className={`flex items-baseline gap-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
              <span className={`text-3xl font-extrabold font-timer ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`}>{todayStats.duration}</span>
              <span className="text-xs text-slate-400">分鐘</span>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block">成功解鎖次數</span>
            <div className={`flex items-baseline gap-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
              <span className="text-3xl font-extrabold text-cyan-500 font-timer">{todayStats.count}</span>
              <span className="text-xs text-slate-400">次</span>
            </div>
          </div>
        </div>

        {/* Achievements progress bar */}
        <div className={`w-full h-2.5 rounded-full overflow-hidden mt-5 relative border ${
          theme === 'light' ? 'bg-slate-100 border-slate-200/50' : 'bg-slate-950/60 border-white/5'
        }`}>
          <div 
            className="bg-gradient-to-r from-indigo-600 to-indigo-400 h-full rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${Math.min(100, (todayStats.duration / 75) * 100)}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 font-mono">
          <span>成就起點</span>
          <span className={`font-semibold ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`}>今日目標：75 分鐘 ({Math.round(Math.min(100, (todayStats.duration / 75) * 100)) || 0}%)</span>
        </div>
      </section>
    </div>
  );
}
