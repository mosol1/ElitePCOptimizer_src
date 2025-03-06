import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Cpu as Gpu, HardDrive, Gauge } from 'lucide-react';
import { SystemUsage } from '../types';
import ProgressCircle from './ProgressCircle';

interface SystemMonitorProps {
  usage: SystemUsage;
  isActive: boolean;
  elapsedTime: number;
}

const SystemMonitor: React.FC<SystemMonitorProps> = ({ usage, isActive, elapsedTime }) => {
  // Format elapsed time as mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      className="secondary-frame-container rounded-xl overflow-hidden shadow-xl border border-gray-800"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <div className="p-4 bg-[#0a0a0a]">
        <h3 className="text-xl font-bold text-white">Game Monitor</h3>
        
        {isActive && (
          <motion.div 
            className="mt-2 flex items-center gap-2 text-green-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-sm font-medium">Game Running</span>
            <span className="ml-auto text-sm font-mono bg-gray-800 px-2 py-1 rounded">
              {formatTime(elapsedTime)}
            </span>
          </motion.div>
        )}
      </div>
      
      <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <ProgressCircle
          value={usage.cpu}
          max={100}
          size={80}
          strokeWidth={8}
          label="CPU Usage"
          icon={<Cpu size={16} className="text-gray-400" />}
        />
        
        <ProgressCircle
          value={usage.gpu}
          max={100}
          size={80}
          strokeWidth={8}
          color={usage.gpu > 80 ? "#ef4444" : usage.gpu > 60 ? "#f59e0b" : "#3b82f6"}
          label="GPU Usage"
          icon={<Gpu size={16} className="text-gray-400" />}
        />
        
        <ProgressCircle
          value={usage.memory}
          max={100}
          size={80}
          strokeWidth={8}
          color={usage.memory > 80 ? "#ef4444" : usage.memory > 60 ? "#f59e0b" : "#3b82f6"}
          label="Memory"
          icon={<HardDrive size={16} className="text-gray-400" />}
        />
        
        <ProgressCircle
          value={usage.fps}
          max={144}
          size={80}
          strokeWidth={8}
          color="#10b981"
          label="FPS"
          icon={<Gauge size={16} className="text-gray-400" />}
        />
      </div>
      
      {isActive && (
        <motion.div 
          className="px-4 pb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <button
            className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
          >
            Terminate Process
          </button>
        </motion.div>
      )}
    </motion.div>
  );
};

export default SystemMonitor;