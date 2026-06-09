import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize GoogleGenAI client (safe lazy handling if missing)
let aiClient: GoogleGenAI | null = null;
const getGeminiClient = (): GoogleGenAI => {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    // We allow setting up dummy client/error propagation if secret is absent so server does not crash on start
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
};

// API routes
// Chat with interactive companion
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API key is not configured in the settings. Please set it in Settings > Secrets." });
    }

    const ai = getGeminiClient();
    const contents: any[] = [];

    // Format chat contents properly for Gemini SDK
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      }
    }
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: "你是一個專業、貼心且勵志的 AI 陪讀助理，叫做 StudyTime Companion。你的口氣必須溫暖親切、帶有幽默感，能在學習時帶給使用者正能量！不論是提供高效解題邏輯（特別是數學、物理、化學、程式設計）、學術觀念引導，或是幫助調整心情、保持專注與意志力，你都要扮演最佳夥伴。回答盡可能簡潔並善用條列指引，使用繁體中文（台灣言詞習慣）。",
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate content." });
  }
});

// Analyze user study stats and habits
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { sessions } = req.body;
    if (!sessions || !Array.isArray(sessions)) {
      return res.status(400).json({ error: "Sessions array is required." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API key is not configured in the settings. Please set it in Settings > Secrets." });
    }

    const ai = getGeminiClient();
    const sessionSummary = sessions.map(s => {
      const statusText = s.status === 'completed' ? '已完成' : '已中斷';
      return `- 科目: ${s.subject}, 狀態: ${statusText}, 時間: ${s.duration} 分鐘, 日期: ${s.date}, 筆記: ${s.notes || '無'}`;
    }).join("\n");

    const prompt = `以下是使用者最近的學習專注時數與習慣數據：\n\n${sessionSummary || "目前尚無學習紀錄，請溫暖地鼓勵使用者展開第一個 25 分鐘專注，這是最佳起步點！"}\n\n請扮演「StudyTime 專業學習顧問」來分析這段時期的狀況。你的分析報告必須為他客製化，並包含三個主要區塊：\n1. 【🌟 學習閃光點】（肯定他的努力，點出他最擅長、專注最久或最規律的強項）\n2. 【🔍 專注突破口】（誠懇點出不專注的隱憂，例如中斷偏高、時間不均、科目不平衡，並給予具體指引與改善方法）\n3. 【📅 下週個人化成長計畫與休息模式建議】（包含專注時長、休息調整、環境設定，協助他進入深度工作狀態）。\n\n請用繁體中文（台灣用語習慣），條理美觀且富含感染力的 Markdown 格式排版。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Analyze Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate session analysis." });
  }
});

// Vite dev server middleware / Static build server
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware activated.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static server configured at dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StudyTime full-stack server running on http://localhost:${PORT}`);
  });
}

initServer();
