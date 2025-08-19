// React import removed - not needed for this component

interface TimerProps {
  duration: number;
  setDuration: (duration: number) => void;
  task: string;
  setTask: (task: string) => void;
  timeLeft: number;
  setTimeLeft: (timeLeft: number) => void;
  isRunning: boolean;
  setIsRunning: (isRunning: boolean) => void;
  isSessionActive: boolean;
  setIsSessionActive: (isSessionActive: boolean) => void;
}

export default function Timer({
  duration,
  setDuration,
  task,
  setTask,
  timeLeft,
  setTimeLeft,
  isRunning,
  setIsRunning,
  isSessionActive,
  setIsSessionActive,
}: TimerProps) {

  const startTimer = () => {
    if (!task.trim()) {
      alert('Please enter a task to focus on');
      return;
    }
    setTimeLeft(duration * 60);
    setIsRunning(true);
    setIsSessionActive(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resumeTimer = () => {
    setIsRunning(true);
  };

  const stopTimer = () => {
    setIsRunning(false);
    setIsSessionActive(false);
    setTimeLeft(0);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = isSessionActive ? ((duration * 60 - timeLeft) / (duration * 60)) * 100 : 0;

  return (
    <div className="bg-gray-800 p-8 rounded-lg shadow-lg max-w-md mx-auto">
      <h1 className="text-3xl font-bold text-white text-center mb-8">Focus Timer</h1>
      
      {!isSessionActive && (
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Duration (minutes)
            </label>
            <input
              type="number"
              min="1"
              max="120"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full px-3 py-2 bg-gray-700 text-white rounded-md border border-gray-600 focus:border-blue-500 focus:outline-none"
            />
          </div>
          
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Task to focus on
            </label>
            <input
              type="text"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="What are you working on?"
              className="w-full px-3 py-2 bg-gray-700 text-white rounded-md border border-gray-600 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      <div className="text-center mb-6">
        <div className="text-6xl font-mono text-white mb-4">
          {isSessionActive ? formatTime(timeLeft) : formatTime(duration * 60)}
        </div>
        
        {isSessionActive && (
          <div className="w-full bg-gray-700 rounded-full h-2 mb-4">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-1000"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        )}

        {isSessionActive && (
          <div className="text-gray-300 mb-4">
            Working on: <span className="text-white font-medium">{task}</span>
          </div>
        )}
      </div>

      <div className="flex gap-3 justify-center">
        {!isSessionActive ? (
          <button
            onClick={startTimer}
            className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
          >
            Start Focus Session
          </button>
        ) : (
          <>
            {isRunning ? (
              <button
                onClick={pauseTimer}
                className="px-6 py-3 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 font-medium"
              >
                Pause
              </button>
            ) : (
              <button
                onClick={resumeTimer}
                className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
              >
                Resume
              </button>
            )}
            
            <button
              onClick={stopTimer}
              className="px-6 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 font-medium"
            >
              Stop
            </button>
          </>
        )}
      </div>
    </div>
  );
}