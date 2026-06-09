<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/cd0082b0-519b-42e2-a426-b38bbd1353fe

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Supabase (可選) — 連接線上資料庫

如果要將本地的 `subjects`、`sessions`、`settings` 同步到雲端，請使用 Supabase 並依照下列步驟：

1. 在 https://app.supabase.com 建立專案，取得 `Project URL` 與 `anon` 公鑰。
2. 在專案設定 → SQL Editor 中執行下列 schema（建立三個 table）：

```sql
create table subjects (
   id text primary key,
   name text,
   icon text,
   color text
);

create table sessions (
   id text primary key,
   subject text,
   duration integer,
   isBreak boolean,
   status text,
   date text,
   notes text,
   timeRange text
);

create table settings (
   id text primary key,
   defaultWorkMinutes integer,
   defaultBreakMinutes integer,
   autoStartNext boolean,
   countNotifications boolean,
   aiReportEnabled boolean,
   selectedTheme text
);
```

3. 在本機專案根目錄建立 `.env` 檔案，加入：

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. 安裝依賴並啟動開發伺服器：

```bash
npm install
npm run dev
```

5. 啟動後，若有設定 Supabase，本專案會在啟動時嘗試抓取 `subjects/sessions/settings`，在變更時也會嘗試將資料 upsert 到 Supabase（請確認表結構及 primary key 設定正確）。

注意：我無法替您代為建立 Supabase 專案或憑證，請在 Supabase UI 上建立並填入上述 `.env` 值。
