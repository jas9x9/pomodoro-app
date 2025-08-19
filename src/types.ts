export interface Session {
  id: string;
  task: string;
  duration: number; // minutes
  completedAt: Date;
  completed: boolean;
}

export interface SessionStats {
  totalFocusTime: number; // minutes
  sessionsCompleted: number;
  averageDuration: number; // minutes
}