import { useState, useEffect, useRef } from 'react';
import Timer from './components/Timer';
import Analytics from './components/Analytics';
import { useSessionStorage } from './hooks/useSessionStorage';
import type { Session } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<'timer' | 'analytics'>('timer');
  const { sessions, saveSession, exportSessions, exportSessionsCSV, clearAllSessions } = useSessionStorage();

  // Timer state moved to App level to persist across tab changes
  const [duration, setDuration] = useState(25); // minutes
  const [task, setTask] = useState('');
  const [timeLeft, setTimeLeft] = useState(0); // seconds
  const [isRunning, setIsRunning] = useState(false);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const handleSessionComplete = (duration: number, task: string) => {
    const newSession: Session = {
      id: Date.now().toString(),
      task,
      duration,
      completedAt: new Date(),
      completed: true
    };
    saveSession(newSession);
  };

  const playNotificationSound = () => {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const audioContext = new AudioContextClass();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  };

  // Timer effect moved to App level
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsSessionActive(false);
            handleSessionComplete(duration, task);
            playNotificationSound();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft, duration, task, handleSessionComplete]);

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all session data? This cannot be undone.')) {
      clearAllSessions();
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Pomodoro Focus</h1>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setActiveTab('timer')}
              className={`px-6 py-2 rounded-md font-medium transition-colors ${
                activeTab === 'timer'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Timer
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-6 py-2 rounded-md font-medium transition-colors ${
                activeTab === 'analytics'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Analytics
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto">
          {activeTab === 'timer' ? (
            <Timer
              duration={duration}
              setDuration={setDuration}
              task={task}
              setTask={setTask}
              timeLeft={timeLeft}
              setTimeLeft={setTimeLeft}
              isRunning={isRunning}
              setIsRunning={setIsRunning}
              isSessionActive={isSessionActive}
              setIsSessionActive={setIsSessionActive}
            />
          ) : (
            <Analytics
              sessions={sessions}
              onExportJSON={exportSessions}
              onExportCSV={exportSessionsCSV}
              onClearData={handleClearData}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
