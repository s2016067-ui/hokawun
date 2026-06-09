import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, User, HelpCircle, Bot, BookOpen, Clock, Activity, Loader2, RefreshCw } from "lucide-react";
import { ChatMessage, Session } from "../types";

interface AssistantSectionProps {
  sessions: Session[];
  theme: 'dark' | 'light' | 'forest';
}

// Simple beautiful custom markdown renderer to render rich bullet points, bolding and lists safely without peer dependencies!
function MarkdownSmall({ text, theme }: { text: string, theme: 'dark' | 'light' | 'forest' }) {
  if (!text) return null;
  const lines = text.split("\n");

  const getBulletTextColor = () => {
    return theme === 'light' ? 'text-slate-700' : 'text-slate-350';
  };

  return (
    <div className="space-y-2 font-sans leading-relaxed text-sm">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        
        // Headers
        if (trimmed.startsWith("###")) {
          return (
            <h4 key={idx} className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-3 mb-1">
              {trimmed.replace(/^###\s*/, "")}
            </h4>
          );
        }
        if (trimmed.startsWith("##") || trimmed.startsWith("#")) {
          return (
            <h3 key={idx} className="text-base font-bold text-indigo-600 dark:text-indigo-400 mt-4 mb-1.5 border-b border-slate-100 dark:border-slate-800/80 pb-1">
              {trimmed.replace(/^#+\s*/, "")}
            </h3>
          );
        }

        // Bold text substitution
        const replaceBold = (str: string) => {
          const parts = str.split(/\*\*(.*?)\*\*/g);
          return parts.map((part, pIdx) => {
            if (pIdx % 2 === 1) {
              return <strong key={pIdx} className="text-indigo-600 dark:text-indigo-400 font-extrabold">{part}</strong>;
            }
            return part;
          });
        };

        // Standard bullet items
        if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
          return (
            <div key={idx} className="flex gap-2.5 items-start pl-2">
              <span className="text-indigo-500 dark:text-indigo-400 mt-1.5 text-xs font-bold">•</span>
              <p className={`flex-1 ${getBulletTextColor()}`}>{replaceBold(trimmed.replace(/^[-*]\s*/, ""))}</p>
            </div>
          );
        }

        // Numbered lists items
        if (/^\d+\.\s/.test(trimmed)) {
          const match = trimmed.match(/^(\d+)\.\s(.*)/);
          if (match) {
            const num = match[1];
            const content = match[2];
            return (
              <div key={idx} className="flex gap-2.5 items-start pl-2">
                <span className="text-indigo-500 dark:text-indigo-400 font-bold font-mono text-xs mt-0.5">{num}.</span>
                <p className={`flex-1 ${getBulletTextColor()}`}>{replaceBold(content)}</p>
              </div>
            );
          }
        }

        // Standard empty line
        if (!trimmed) {
          return <div key={idx} className="h-2" />;
        }

        // Default paragraph line
        return <p key={idx} className={getBulletTextColor()}>{replaceBold(line)}</p>;
      })}
    </div>
  );
}

export default function AssistantSection({ sessions, theme }: AssistantSectionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "哈囉！我是您的 StudyTime AI 陪讀夥伴。今天想複習或專注在哪個單元呢？我可以為您：\n- 出題考驗基本觀念 📝\n- 解釋困難學術術語與定理 🧠\n- 分析本週專注紀錄並提供下週個人化學習指引 🌟",
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chats to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // General Send handler
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text: textToSend.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      // Gather conversation history excluding ids for backend standard structure
      const historyPayload = messages.slice(-10).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.text,
          history: historyPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "服務器發生未知錯誤。");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + "-ai",
          role: "model",
          text: data.text,
        }
      ]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + "-error",
          role: "model",
          text: `⚠️ StudyTime 助理通訊中斷：${err.message || "請檢查您的 Gemini API Key 是否在 Settings 專區設置正確。"}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Preloaded interactive mini learning suggestions analyzer
  const handleAnalyzeStats = async () => {
    if (analysisLoading) return;
    setAnalysisLoading(true);

    // Append waiting mock message to conversation
    const dummyAiMessageId = Date.now() + "analyze-wait";
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now() + "-user-analyze",
        role: "user",
        text: "📊 幫我分析最近的專注學習紀錄並提供下週個人自訂策略建議！",
      },
      {
        id: dummyAiMessageId,
        role: "model",
        text: "正在調用歷史專注數據、合併科目中斷比率，並為您精確生成個人化下週成長指引... 請稍候一分鐘 ⏳",
      }
    ]);

    try {
      const res = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessions }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "學習分析模組出狀況。");
      }

      // Replace dummy waiting message with real response
      setMessages((prev) => 
        prev.map((msg) => 
          msg.id === dummyAiMessageId 
            ? { ...msg, text: data.text } 
            : msg
        )
      );
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => 
        prev.map((msg) => 
          msg.id === dummyAiMessageId 
            ? { ...msg, text: `⚠️ 無法生成 analysis 報告：${err.message || "請確認 Secrets 面板中設定好的 GEMINI_API_KEY 生效。"}` } 
            : msg
        )
      );
    } finally {
      setAnalysisLoading(false);
    }
  };

  const getThemeText = () => {
    return theme === 'light' ? 'text-slate-850 font-semibold' : 'text-slate-100 font-semibold';
  };

  const getThemePanel = () => {
    return theme === 'light' 
      ? 'glass-panel-light shadow-sm' 
      : theme === 'forest' 
        ? 'glass-panel-forest' 
        : 'glass-panel shadow-sm';
  };

  return (
    <div id="companion-section" className="flex flex-col h-[calc(100vh-14rem)] min-h-[480px]">
      
      {/* Top Interactive AI Actions Bar */}
      <section className="flex gap-2 overflow-x-auto pb-3.5 no-scrollbar scroll-smooth flex-shrink-0">
        <button
          onClick={() => handleSendMessage("🎯 考考我的觀念！請隨記幫我出三道極具啟發性的傳統選擇題，包含完整作答選項，科目涵蓋 數學、物理或程式科學，等我作答後再幫我訂正解析！")}
          className={`shrink-0 px-4 py-2 rounded-full border transition-all text-xs font-semibold flex items-center gap-2 active:scale-95 ${
            theme === 'light'
              ? 'bg-indigo-50 border-indigo-100/60 text-indigo-600 hover:bg-indigo-100/50'
              : 'bg-indigo-950/30 border-indigo-900/30 text-indigo-400 hover:bg-indigo-950/50'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>出了個考題</span>
        </button>

        <button
          onClick={() => handleSendMessage("💡 請以最生活化、最好懂、最有趣的方式，為我解釋物理學中的『熱力學第二定律』，並且舉兩個日常例子！")}
          className={`shrink-0 px-4 py-2 rounded-full border transition-all text-xs font-semibold flex items-center gap-2 active:scale-95 ${
            theme === 'light'
              ? 'bg-cyan-50 border-cyan-100/60 text-cyan-600 hover:bg-cyan-100/50'
              : 'bg-cyan-950/30 border-cyan-900/30 text-cyan-400 hover:bg-cyan-950/50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>解釋核心定理</span>
        </button>

        <button
          onClick={handleAnalyzeStats}
          disabled={analysisLoading}
          className={`shrink-0 px-4 py-2 rounded-full border transition-all text-xs font-semibold flex items-center gap-2 active:scale-95 disabled:opacity-50 ${
            theme === 'light'
              ? 'bg-amber-50 border-amber-100/60 text-amber-600 hover:bg-amber-100/50'
              : 'bg-amber-950/30 border-amber-900/30 text-amber-400 hover:bg-amber-950/50'
          }`}
        >
          {analysisLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Activity className="w-3.5 h-3.5" />}
          <span>分析學習週報</span>
        </button>
      </section>

      {/* Main Chat Messages Log Canvas */}
      <div className={`flex-1 overflow-y-auto p-4 rounded-2xl border flex flex-col gap-4 mb-4 ${
        theme === 'light' 
          ? 'bg-slate-50/50 border-slate-100' 
          : 'bg-black/15 border-slate-800'
      }`} style={{ maxHeight: "calc(100% - 4.5rem)" }}>
        {messages.map((msg) => {
          const isAI = msg.role === 'model';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[85%] ${
                isAI ? 'self-start' : 'self-end flex-row-reverse'
               }`}
            >
              {/* Profile icon avatars */}
              <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center flex-shrink-0 border ${
                isAI 
                  ? 'bg-indigo-100/60 text-indigo-600 border-indigo-150 shadow-sm dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/40' 
                  : 'bg-slate-100 text-slate-500 border-slate-200 shadow-sm dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800'
              }`}>
                {isAI ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
              </div>

              {/* Text cloud bubble */}
              <div className={`rounded-2xl px-4 py-3 border text-sm leading-relaxed ${
                isAI 
                  ? theme === 'light'
                    ? 'bg-white border-slate-100 text-slate-800 shadow-sm'
                    : 'bg-slate-900/80 border-slate-850 text-slate-100'
                  : 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
              }`}>
                {isAI ? (
                  <MarkdownSmall text={msg.text} theme={theme} />
                ) : (
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                )}
              </div>
            </div>
          );
        })}

        {/* Dynamic Loading State Indicator */}
        {loading && (
          <div className="flex gap-3 max-w-[80%] self-start animate-pulse">
            <div className="w-8.5 h-8.5 rounded-full bg-indigo-50/60 text-indigo-600 border border-indigo-100 flex items-center justify-center flex-shrink-0 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/40">
              <Bot className="w-4.5 h-4.5" />
            </div>
            <div className={`rounded-2xl px-4 py-3 border flex items-center gap-2 ${
              theme === 'light' ? 'bg-white border-slate-100 text-slate-400' : 'bg-slate-900/60 border-slate-800 text-slate-400'
            }`}>
              <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
              <span className="text-xs font-semibold">StudyTime 正在思考中...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input controls form field */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputText);
        }}
        className="flex gap-2 items-center flex-shrink-0 relative"
      >
        <input
          type="text"
          placeholder="問問 Gemini 關於學習或解題的任何事..."
          className={`flex-1 px-4 py-3.5 rounded-2xl text-sm border focus:outline-none focus:ring-1 transition-all ${
            theme === 'light'
              ? 'bg-white border-slate-200 text-slate-800 focus:border-indigo-500 focus:ring-indigo-500 placeholder:text-slate-400'
              : 'bg-slate-900 border-slate-800 text-slate-100 focus:border-indigo-400 focus:ring-indigo-400 placeholder:text-slate-500'
          }`}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={!inputText.trim() || loading}
          className="w-11 h-11 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center transition-all duration-200 active:scale-95 disabled:opacity-40 shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
}
