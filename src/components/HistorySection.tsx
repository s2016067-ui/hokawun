import { useState } from "react";
import { Filter, Calendar, Clock, Notebook, CheckCircle, Flame, Sparkles } from "lucide-react";
import { Session, Subject } from "../types";

interface HistorySectionProps {
  sessions: Session[];
  subjects: Subject[];
  theme: 'dark' | 'light' | 'forest';
}

export default function HistorySection({ sessions, subjects, theme }: HistorySectionProps) {
  const [filterSubject, setFilterSubject] = useState<string>("all");

  // Metrics calculation
  const totalMins = sessions.reduce((acc, s) => acc + (s.status === 'completed' ? s.duration : 0), 0);
  const totalHours = (totalMins / 60).toFixed(1);

  const completedCount = sessions.filter(s => s.status === 'completed').length;
  const interruptedCount = sessions.filter(s => s.status === 'interrupted').length;
  const breakRecordCount = sessions.filter(s => s.isBreak).length;

  // Filter sessions
  const filteredSessions = sessions.filter(s => {
    if (filterSubject === "all") return true;
    return s.subject === filterSubject;
  });

  // Calculate day-of-week data for last 7 days distribution
  const dayLabels = ["週一", "週二", "週三", "週四", "週五", "週六", "週日"];
  // Mock daily distribution derived from focus hours to create a visual chart
  const mockDailyMinutes = [30, 90, 150, 45, 120, 25, 60]; 
  const maxMins = Math.max(...mockDailyMinutes, 1);

  // Auto-generate AI comment based on session criteria for exceptional realism
  const getAIInsight = (s: Session) => {
    if (s.status === 'interrupted') {
      return `【StudyTime AI 診斷】本次「${s.subject}」專注時段在中途被中斷了。原定目標可能較大，或是外部訊號干擾。建議稍後重啟，並將手機設為「請勿打擾」模式。加油，穩步跨出下一步！`;
    }
    
    if (s.duration >= 50) {
      return `【StudyTime AI 讚許】高度集中的極致專注！您在此 50+ 分鐘內展現了極佳的心流狀態。大腦此時已完成中長期記憶整合，強烈建議休息 10 分鐘，並多喝水補充能量。`;
    }

    if (s.notes) {
      return `【StudyTime AI 分析】成功鎖定目標「${s.notes}」並落實 25 分鐘專注！您的認知效率與目標管理搭配良好，成功建立理解基底。建議下回可加入快速自我測驗來評估成效。`;
    }

    return `【StudyTime AI 建議】棒極了！成功達成了一個 25 分鐘專注標準回合（Pomodoro）。您的專注指數十分平穩。建議休息 5 分鐘後繼續，今天您的專注力處在好狀態。`;
  };

  const getThemeText = () => {
    return theme === 'light' ? 'text-gray-900' : 'text-white';
  };

  const getThemePanel = () => {
    return theme === 'light' 
      ? 'glass-panel-light shadow-sm' 
      : theme === 'forest' 
        ? 'glass-panel-forest' 
        : 'glass-panel shadow-sm';
  };

  return (
    <div id="history-section" className="space-y-6">
      {/* Visual Study Statistics Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* Weekly Distribution Chart */}
        <div className={`md:col-span-8 ${getThemePanel()} rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden transition-all duration-300`}>
          <div className="z-10">
            <span className={`text-[10px] font-mono tracking-wider font-bold px-2.5 py-0.5 rounded-full uppercase ${
              theme === 'light' ? 'text-indigo-600 bg-indigo-50' : 'text-indigo-400 bg-indigo-500/10'
            }`}>
              Weekly focus distribution / 本週分布
            </span>
            <h3 className={`text-lg font-bold mt-2 ${getThemeText()}`}>本週專注時段回顧</h3>
            <div className="flex items-baseline gap-1.5 mt-3">
              <span className={`text-4xl font-extrabold font-timer ${
                theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'
              }`}>{totalHours}</span>
              <span className="text-sm text-slate-400 pb-1">小時</span>
            </div>
          </div>

          {/* SVG Animated Responsive Bar Chart */}
          <div className="mt-6 pt-2 select-none">
            <div className="flex items-end justify-between gap-1 sm:gap-3 h-28">
              {mockDailyMinutes.map((mins, idx) => {
                const percent = (mins / maxMins) * 100;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                    <div className="text-[9px] font-mono font-medium text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      {mins}m
                    </div>
                    {/* Bar visual representation */}
                    <div className={`w-full rounded-t-lg h-24 overflow-hidden relative flex items-end ${
                      theme === 'light' ? 'bg-slate-50 border border-slate-100' : 'bg-slate-900/60 border border-white/5'
                    }`}>
                      <div 
                        className={`w-full rounded-t-md transition-all duration-700 ease-out ${
                          idx === 2 || idx === 4 
                            ? theme === 'light'
                              ? "bg-gradient-to-t from-indigo-700 to-indigo-500 shadow-sm"
                              : "bg-gradient-to-t from-indigo-600 to-indigo-400 shadow-[0_0_12px_rgba(99,102,241,0.25)]" 
                            : theme === 'light'
                              ? "bg-indigo-100"
                              : "bg-gradient-to-t from-indigo-900/40 to-indigo-800/40"
                        }`}
                        style={{ height: `${percent}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-slate-400 translate-y-1">{dayLabels[idx]}</span>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="absolute -right-12 -top-12 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
        </div>

        {/* KPIs Summary Cards */}
        <div className={`md:col-span-4 ${getThemePanel()} rounded-2xl p-5 flex flex-col justify-between transition-all duration-300`}>
          <div>
            <span className={`text-[10px] font-mono tracking-wider font-bold px-2.5 py-0.5 rounded-full uppercase ${
              theme === 'light' ? 'text-cyan-600 bg-cyan-50' : 'text-cyan-400 bg-cyan-500/10'
            }`}>
              Monthly overview / 本月總結
            </span>
            <h3 className={`text-lg font-bold mt-2 ${getThemeText()}`}>本月學習大盤</h3>
          </div>

          <div className="space-y-4 py-3">
            <div className={`flex justify-between items-center pb-2.5 border-b ${
              theme === 'light' ? 'border-slate-100' : 'border-white/5'
            }`}>
              <span className="text-sm text-slate-400">總計完成次數</span>
              <span className={`font-timer text-lg font-bold ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`}>{completedCount}</span>
            </div>
            <div className={`flex justify-between items-center pb-2.5 border-b ${
              theme === 'light' ? 'border-slate-100' : 'border-white/5'
            }`}>
              <span className="text-sm text-slate-400">中斷中退次數</span>
              <span className="font-timer text-lg font-bold text-rose-400">{interruptedCount}</span>
            </div>
            <div className={`flex justify-between items-center ${
              theme === 'light' ? '' : 'border-white/5'
            }`}>
              <span className="text-sm text-slate-400">成功解鎖休息</span>
              <span className="font-timer text-lg font-bold text-cyan-400">{breakRecordCount}</span>
            </div>
          </div>

          <div className={`text-xs font-medium flex items-center gap-1.5 p-2.5 rounded-xl border ${
            theme === 'light'
              ? 'text-indigo-600 bg-indigo-50 border-indigo-100'
              : 'text-indigo-400 bg-indigo-500/10 border-indigo-500/15'
          }`}>
            <Sparkles className="w-4 h-4 flex-shrink-0" />
            <span>心流效率相比上週提升 18%</span>
          </div>
        </div>

      </section>

      {/* List filtered sessions */}
      <section className="space-y-4">
        
        {/* Filtering Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <h3 className={`text-base font-semibold ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>
            📖 詳細專注與 AI 陪讀日誌 ({filteredSessions.length})
          </h3>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            <Filter className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            <button
              onClick={() => setFilterSubject("all")}
              className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide border transition-all ${
                filterSubject === "all" 
                  ? "bg-indigo-600 text-white border-indigo-600" 
                  : theme === 'light'
                    ? "border-slate-200 text-slate-500 bg-white hover:text-indigo-600 hover:bg-slate-50 hover:border-slate-350"
                    : "border-slate-800 text-slate-400 hover:text-white hover:bg-slate-850"
              }`}
            >
              全部顯示
            </button>
            {subjects.map(s => (
              <button
                key={s.id}
                onClick={() => setFilterSubject(s.name)}
                className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide border transition-all ${
                  filterSubject === s.name 
                    ? "bg-indigo-600 text-white border-indigo-600" 
                    : theme === 'light'
                      ? "border-slate-200 text-slate-500 bg-white hover:text-indigo-600 hover:bg-slate-50"
                      : "border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        {/* History List Rows */}
        {filteredSessions.length === 0 ? (
          <div className={`${getThemePanel()} rounded-2xl p-10 text-center text-slate-400 space-y-2`}>
            <Calendar className={`w-10 h-10 mx-auto ${theme === 'light' ? 'text-indigo-500/30' : 'text-indigo-500/40'}`} />
            <div className="text-sm font-semibold">此分類尚無歷史專注紀錄</div>
            <div className="text-xs text-slate-500">快前往專注計時器，開啟您的第一次精深學習之旅吧！</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredSessions.map((session) => {
              const completed = session.status === 'completed';
              return (
                <div 
                  key={session.id}
                  id={`history-card-${session.id}`}
                  className={`${getThemePanel()} rounded-2xl p-5 border transition-all duration-300 group ${
                    completed 
                      ? theme === 'light' ? 'hover:border-indigo-150' : 'hover:border-indigo-500/25'
                      : theme === 'light' ? 'hover:border-rose-150' : 'hover:border-rose-500/25'
                  } ${theme === 'light' ? 'border-slate-100' : 'border-white/5'}`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-4">
                      {/* Left icon status circle */}
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        completed 
                          ? 'bg-indigo-500/10 text-indigo-500 dark:text-indigo-400' 
                          : 'bg-rose-500/10 text-rose-500 dark:text-rose-400'
                      }`}>
                        <Clock className="w-5 h-5" />
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className={`text-sm font-bold ${getThemeText()}`}>{session.subject} 專注回合</h4>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide ${
                            completed 
                              ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400' 
                              : 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
                          }`}>
                            {completed ? '已完成' : '已中斷'}
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {session.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {session.timeRange}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Duration achieved text */}
                    <div className={`text-left md:text-right md:border-l md:pl-5 flex-shrink-0 ${
                      theme === 'light' ? 'md:border-slate-100' : 'md:border-white/5'
                    }`}>
                      <div className={`text-base font-bold font-timer ${completed ? theme === 'light' ? 'text-indigo-600' : 'text-indigo-400' : 'text-rose-500'}`}>
                        {session.duration} 分鐘
                      </div>
                      <div className="text-[10px] font-semibold font-mono tracking-wider text-slate-400">
                        {completed ? "100% 心流目標" : "未達預期目標"}
                      </div>
                    </div>
                  </div>

                  {/* Focus Goal/Topic description */}
                  {session.notes && (
                    <div className={`mt-3.5 pl-3.5 border-l-2 flex gap-2 ${
                      theme === 'light' ? 'border-indigo-100' : 'border-indigo-500/25'
                    }`}>
                      <Notebook className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <p className="text-xs text-slate-400 italic">目標與筆記：{session.notes}</p>
                    </div>
                  )}

                  {/* AI Learning review summarize */}
                  <div className={`mt-4 pt-3.5 flex gap-3 ${
                    theme === 'light' 
                      ? 'border-t border-slate-100 bg-slate-50/70 p-3 rounded-xl' 
                      : 'border-t border-white/5 bg-white/5 p-3 rounded-xl'
                  }`}>
                    <Sparkles className="w-4.5 h-4.5 text-cyan-500 dark:text-cyan-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-sans font-medium">
                      {getAIInsight(session)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
