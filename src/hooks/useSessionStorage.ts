import { useState, useEffect } from 'react';
import type { Session } from '../types';

const SESSIONS_KEY = 'pomodoro_sessions';

export function useSessionStorage() {
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    const savedSessions = localStorage.getItem(SESSIONS_KEY);
    if (savedSessions) {
      try {
        const parsed = JSON.parse(savedSessions);
        // Convert date strings back to Date objects
        const sessionsWithDates = parsed.map((session: { completedAt: string; [key: string]: unknown }) => ({
          ...session,
          completedAt: new Date(session.completedAt)
        }));
        setSessions(sessionsWithDates);
      } catch (error) {
        console.error('Error parsing saved sessions:', error);
        setSessions([]);
      }
    }
  }, []);

  const saveSession = (session: Session) => {
    const updatedSessions = [...sessions, session];
    setSessions(updatedSessions);
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(updatedSessions));
  };

  const clearAllSessions = () => {
    setSessions([]);
    localStorage.removeItem(SESSIONS_KEY);
  };

  const exportSessions = () => {
    const dataStr = JSON.stringify(sessions, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pomodoro_sessions_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportSessionsCSV = () => {
    const headers = ['Date', 'Task', 'Duration (minutes)', 'Completed'];
    const csvData = [
      headers.join(','),
      ...sessions.map(session => [
        session.completedAt.toISOString().split('T')[0],
        `"${session.task.replace(/"/g, '""')}"`,
        session.duration.toString(),
        session.completed.toString()
      ].join(','))
    ].join('\n');

    const dataBlob = new Blob([csvData], { type: 'text/csv' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pomodoro_sessions_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return {
    sessions,
    saveSession,
    clearAllSessions,
    exportSessions,
    exportSessionsCSV
  };
}