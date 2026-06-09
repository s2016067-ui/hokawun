export interface Subject {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  color: string; // Tailwind color class or hex
}

export interface Session {
  id: string;
  subject: string;
  duration: number; // in minutes
  isBreak: boolean;
  status: 'completed' | 'interrupted';
  date: string; // YYYY/MM/DD
  notes?: string;
  timeRange: string; // "14:20 - 14:45"
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export interface SystemSettings {
  defaultWorkMinutes: number;
  defaultBreakMinutes: number;
  autoStartNext: boolean;
  countNotifications: boolean;
  aiReportEnabled: boolean;
  selectedTheme: 'dark' | 'light' | 'forest';
}
