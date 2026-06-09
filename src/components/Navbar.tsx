import { Timer, History, Sparkles, Settings as SettingsIcon } from "lucide-react";

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  theme: 'dark' | 'light' | 'forest';
}

export default function Navbar({ currentTab, setCurrentTab, theme }: NavbarProps) {
  const tabs = [
    { id: "focus", label: "專注時光", icon: Timer },
    { id: "history", label: "歷史數據", icon: History },
    { id: "assistant", label: "陪讀助理", icon: Sparkles },
    { id: "settings", label: "偏好設定", icon: SettingsIcon },
  ];

  const getActiveBg = () => {
    if (theme === 'light') return "bg-indigo-50 text-indigo-600";
    if (theme === 'forest') return "bg-indigo-950/40 text-indigo-400";
    return "bg-indigo-950/30 text-indigo-400";
  };

  const getInactiveText = () => {
    return theme === 'light' ? "text-slate-500 hover:text-indigo-600" : "text-slate-400 hover:text-indigo-400";
  };

  return (
    <>
      {/* Mobile Bottom Navigation */}
      <nav id="mobile-nav" className={`fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-3 pb-6 pt-3 backdrop-blur-xl border-t md:hidden transition-colors duration-300 ${
        theme === 'light' 
          ? 'bg-white/85 border-gray-200 shadow-md' 
          : theme === 'forest' 
            ? 'bg-slate-950/85 border-emerald-900/30 shadow-[0_-4px_20px_rgba(16,185,129,0.05)]' 
            : 'bg-slate-950/80 border-white/10 shadow-[0_-4px_20px_rgba(16,185,129,0.05)]'
      }`}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-btn-${tab.id}`}
              onClick={() => setCurrentTab(tab.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 active:scale-90 relative ${
                isActive ? getActiveBg() : getInactiveText()
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-[10px] font-medium mt-1 font-sans">{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-[2px] w-1 h-1 rounded-full bg-indigo-600" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Desktop Top Navigation (integrated in App layout) */}
      <div id="desktop-nav" className="hidden md:flex items-center gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-desktop-btn-${tab.id}`}
              onClick={() => setCurrentTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                isActive ? getActiveBg() : getInactiveText()
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
