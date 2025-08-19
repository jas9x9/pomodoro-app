import type { Session, SessionStats } from '../types';

export function calculateSessionStats(sessions: Session[]): SessionStats {
  const completedSessions = sessions.filter(session => session.completed);
  
  const totalFocusTime = completedSessions.reduce((total, session) => total + session.duration, 0);
  const sessionsCompleted = completedSessions.length;
  const averageDuration = sessionsCompleted > 0 ? totalFocusTime / sessionsCompleted : 0;

  return {
    totalFocusTime,
    sessionsCompleted,
    averageDuration: Math.round(averageDuration * 100) / 100 // Round to 2 decimal places
  };
}

export function getSessionsByDate(sessions: Session[]): { [date: string]: Session[] } {
  return sessions.reduce((acc, session) => {
    const date = session.completedAt.toISOString().split('T')[0];
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(session);
    return acc;
  }, {} as { [date: string]: Session[] });
}

export function getDailyStats(sessions: Session[]): { date: string; totalTime: number; sessionCount: number }[] {
  const sessionsByDate = getSessionsByDate(sessions.filter(s => s.completed));
  
  return Object.entries(sessionsByDate)
    .map(([date, dateSessions]) => ({
      date,
      totalTime: dateSessions.reduce((total, session) => total + session.duration, 0),
      sessionCount: dateSessions.length
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getWeeklyStats(sessions: Session[]): { week: string; totalTime: number; sessionCount: number }[] {
  const completedSessions = sessions.filter(s => s.completed);
  const weeklyData: { [week: string]: { totalTime: number; sessionCount: number } } = {};

  completedSessions.forEach(session => {
    const date = new Date(session.completedAt);
    const week = getWeekStart(date).toISOString().split('T')[0];
    
    if (!weeklyData[week]) {
      weeklyData[week] = { totalTime: 0, sessionCount: 0 };
    }
    
    weeklyData[week].totalTime += session.duration;
    weeklyData[week].sessionCount += 1;
  });

  return Object.entries(weeklyData)
    .map(([week, data]) => ({
      week,
      totalTime: data.totalTime,
      sessionCount: data.sessionCount
    }))
    .sort((a, b) => a.week.localeCompare(b.week));
}

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day;
  return new Date(d.setDate(diff));
}