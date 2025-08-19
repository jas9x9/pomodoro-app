import type { Session } from '../types';
import { calculateSessionStats, getDailyStats, getWeeklyStats } from '../utils/analytics';

interface AnalyticsProps {
  sessions: Session[];
  onExportJSON: () => void;
  onExportCSV: () => void;
  onClearData: () => void;
}

export default function Analytics({ sessions, onExportJSON, onExportCSV, onClearData }: AnalyticsProps) {
  const stats = calculateSessionStats(sessions);
  const dailyStats = getDailyStats(sessions).slice(-7); // Last 7 days
  const weeklyStats = getWeeklyStats(sessions).slice(-4); // Last 4 weeks

  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    return `${hours}h ${mins}m`;
  };

  const formatDate = (dateStr: string): string => {
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatWeek = (weekStr: string): string => {
    const startDate = new Date(weekStr);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    
    return `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  };

  const maxDailyTime = Math.max(...dailyStats.map(d => d.totalTime), 1);
  const maxWeeklyTime = Math.max(...weeklyStats.map(w => w.totalTime), 1);

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Analytics</h2>
        
        <div className="flex gap-2">
          <button
            onClick={onExportJSON}
            className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
          >
            Export JSON
          </button>
          <button
            onClick={onExportCSV}
            className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
          >
            Export CSV
          </button>
          <button
            onClick={onClearData}
            className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
          >
            Clear Data
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-700 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-blue-400">{stats.sessionsCompleted}</div>
          <div className="text-gray-300 text-sm">Sessions Completed</div>
        </div>
        <div className="bg-gray-700 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-400">{formatTime(stats.totalFocusTime)}</div>
          <div className="text-gray-300 text-sm">Total Focus Time</div>
        </div>
        <div className="bg-gray-700 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-yellow-400">{formatTime(stats.averageDuration)}</div>
          <div className="text-gray-300 text-sm">Average Duration</div>
        </div>
      </div>

      {/* Daily Trends */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-white mb-4">Daily Focus Time (Last 7 Days)</h3>
        <div className="space-y-2">
          {dailyStats.length === 0 ? (
            <p className="text-gray-400">No data available</p>
          ) : (
            dailyStats.map((day) => (
              <div key={day.date} className="flex items-center gap-4">
                <div className="w-16 text-sm text-gray-300">{formatDate(day.date)}</div>
                <div className="flex-1 bg-gray-700 rounded-full h-4 relative">
                  <div
                    className="bg-blue-500 h-4 rounded-full"
                    style={{ width: `${(day.totalTime / maxDailyTime) * 100}%` }}
                  ></div>
                </div>
                <div className="w-16 text-sm text-white text-right">
                  {formatTime(day.totalTime)}
                </div>
                <div className="w-12 text-sm text-gray-300 text-right">
                  {day.sessionCount} sessions
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Weekly Trends */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-4">Weekly Focus Time (Last 4 Weeks)</h3>
        <div className="space-y-2">
          {weeklyStats.length === 0 ? (
            <p className="text-gray-400">No data available</p>
          ) : (
            weeklyStats.map((week) => (
              <div key={week.week} className="flex items-center gap-4">
                <div className="w-24 text-sm text-gray-300">{formatWeek(week.week)}</div>
                <div className="flex-1 bg-gray-700 rounded-full h-4 relative">
                  <div
                    className="bg-green-500 h-4 rounded-full"
                    style={{ width: `${(week.totalTime / maxWeeklyTime) * 100}%` }}
                  ></div>
                </div>
                <div className="w-16 text-sm text-white text-right">
                  {formatTime(week.totalTime)}
                </div>
                <div className="w-12 text-sm text-gray-300 text-right">
                  {week.sessionCount} sessions
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Sessions */}
      {sessions.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Sessions</h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {sessions
              .filter(s => s.completed)
              .slice(-10)
              .reverse()
              .map((session) => (
                <div key={session.id} className="bg-gray-700 p-3 rounded-md flex justify-between items-center">
                  <div>
                    <div className="text-white font-medium">{session.task}</div>
                    <div className="text-gray-400 text-sm">
                      {session.completedAt.toLocaleDateString()} at {session.completedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <div className="text-blue-400 font-medium">{formatTime(session.duration)}</div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}