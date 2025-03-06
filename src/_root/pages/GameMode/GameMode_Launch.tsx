import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, LayoutGrid, GamepadIcon } from 'lucide-react';
import GameCard from './components/GameCard';
import GameModePanel from './components/GameModePanel';
import SystemMonitor from './components/SystemMonitor';
import { Game, SystemUsage } from './types';
import { useLocation } from 'react-router-dom';

function GameMode_Launch() {
  const location = useLocation();
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [isGameRunning, setIsGameRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [systemUsage, setSystemUsage] = useState<SystemUsage>({
    cpu: 0,
    gpu: 0,
    memory: 0,
    fps: 0
  });
  const [presets, setPresets] = useState<{ performance: string[]; quality: string[] } | null>(null);
  const BACKEND_URL = "http://127.0.0.1:9383";
  // Set the selected game from location state
  useEffect(() => {
    if (location.state) {
      const game = {
        title: location.state.gameName,
        path: location.state.gamePath,
        platform: location.state.gamePlatform,
        image: location.state.gameImage,
        genre: ['Action', 'Adventure'], // Placeholder genres
      };
      setSelectedGame(game);

      // Fetch presets for the selected game
      fetchPresets(game.title);
    }
  }, [location.state]);

  // Fetch presets from the backend
  const fetchPresets = async (gameName: string) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/gamemode/fetch_preset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ game_name: gameName }),
      });
      const data = await response.json();
      console.log(data);
      setPresets({
        performance: data.performance_preset || [],
        quality: data.quality_preset || [],
      });
    } catch (error) {
      console.error('Failed to fetch presets:', error);
      setPresets(null);
    }
  };

  // Simulate changing system usage when game is running
  useEffect(() => {
    if (!isGameRunning) {
      setSystemUsage({
        cpu: Math.floor(Math.random() * 20) + 10,
        gpu: Math.floor(Math.random() * 15) + 5,
        memory: Math.floor(Math.random() * 30) + 20,
        fps: 0
      });
      return;
    }

    const interval = setInterval(() => {
      setSystemUsage({
        cpu: Math.floor(Math.random() * 30) + 50,
        gpu: Math.floor(Math.random() * 25) + 65,
        memory: Math.floor(Math.random() * 20) + 60,
        fps: Math.floor(Math.random() * 30) + 90
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isGameRunning]);

  // Track elapsed time when game is running
  useEffect(() => {
    let timer: number;
    
    if (isGameRunning) {
      timer = window.setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    } else {
      setElapsedTime(0);
    }
    
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isGameRunning]);

  const handleLaunchGame = () => {
    if (!selectedGame) return;
    
    setIsGameRunning(true);
    
    // Simulate game launch with initial system usage spike
    setSystemUsage({
      cpu: 90,
      gpu: 85,
      memory: 70,
      fps: 120
    });
  };

  const handleStopGame = () => {
    setIsGameRunning(false);
  };

  // Format elapsed time as mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen text-white">
      <header className="border-b border-gray-800 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <GamepadIcon className="w-8 h-8 text-purple-500" />
            <h1 className="text-2xl font-bold text-white">GameMode</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <motion.button
              className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-300"
              whileHover={{ scale: 1.1, rotate: 10 }}
              whileTap={{ scale: 0.9 }}
            >
              <LayoutGrid size={20} />
            </motion.button>
            <motion.button
              className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-300"
              whileHover={{ scale: 1.1, rotate: 10 }}
              whileTap={{ scale: 0.9 }}
            >
              <Settings size={20} />
            </motion.button>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Left side - Game Card and Game Session */}
          <div className="w-full md:w-1/3 space-y-6">
            {selectedGame && (
              <GameCard 
                game={selectedGame}
                onClick={() => {}}
                isActive={isGameRunning}
                onLaunch={handleLaunchGame}
              />
            )}
            
            {isGameRunning && (
              <motion.div
                className="bg-gray-900 rounded-xl overflow-hidden shadow-xl border border-gray-800 p-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">Game Session</h3>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        <span className="text-green-400">Active</span>
                      </div>
                      <div className="text-blue-400 font-mono">
                        Time: {formatTime(elapsedTime)}
                      </div>
                    </div>
                  </div>
                  
                  <motion.button
                    onClick={handleStopGame}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-lg flex items-center gap-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span className="inline-block w-3 h-3 bg-white rounded-full animate-pulse"></span>
                    Deactivate
                  </motion.button>
                </div>
              </motion.div>
            )}
          </div>
          
          {/* Right side - Game Settings and Monitoring */}
          <div className="w-full md:w-2/3 space-y-6">
            <GameModePanel presets={presets} />
            
            <SystemMonitor 
              usage={systemUsage}
              isActive={isGameRunning}
              elapsedTime={elapsedTime}
            />
          </div>
        </div>
      </main>
      
      {isGameRunning && (
        <div className="fixed bottom-0 left-0 w-full bg-gray-900/80 backdrop-blur-sm p-4"></div>
      )}
    </div>
  );
}

export default GameMode_Launch;