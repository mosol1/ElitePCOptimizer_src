import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Zap, Cpu, Monitor, Layers, Gauge, ChevronUp, ChevronDown } from 'lucide-react';

interface GameModePanelProps {
  presets: { performance: string[]; quality: string[] } | null;
}

const GameModePanel: React.FC<GameModePanelProps> = ({ presets }) => {
  const [selectedMode, setSelectedMode] = useState<'performance' | 'quality'>('performance');
  const [isExpanded, setIsExpanded] = useState(true);

  const getSettingIcon = (name: string) => {
    if (['quality', 'blur', 'fog'].some(str => name.toLowerCase().includes(str))) {return <Palette size={16} className="text-purple-400" />};
    if (name.toLowerCase().includes('raytracing')) return <Zap size={16} className="text-yellow-400" />;
    if (name.toLowerCase().includes('dlss')) return <Cpu size={16} className="text-green-400" />;
    if (name.toLowerCase().includes('sync')) return <Monitor size={16} className="text-blue-400" />;
    if (name.toLowerCase().includes('shadow')) return <Layers size={16} className="text-purple-300" />;
    return <Gauge size={16} className="text-gray-400" />;
  };

  const renderSetting = (setting: string) => {
    const [name, value] = setting.split(': ');
    const isSelect = value.startsWith('[') && value.endsWith(']');
    const isToggle = value === '0' || value === '1';
    const isSlider = value.endsWith('%');

    return (
      <div key={name} className="flex items-center justify-between bg-[#18171d] p-3 rounded-lg hover:bg-gray-800 transition-colors">
        <div className="flex items-center gap-2">
          {getSettingIcon(name)}
          <span className="text-gray-300">{name}</span>
        </div>
        <div className="text-gray-400">
          {isSelect && (
            <select
              value={value.slice(1, -1)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-1"
              disabled
            >
              <option>{value.slice(1, -1)}</option>
            </select>
          )}
          {isToggle && (
            <div className={`w-10 h-6 rounded-full flex items-center p-1 ${value === '1' ? 'bg-purple-600' : 'bg-gray-700'}`}>
              <div className={`w-4 h-4 bg-white rounded-full transform ${value === '1' ? 'translate-x-4' : 'translate-x-0'} transition-transform`} />
            </div>
          )}
          {isSlider && (
            <div className="w-24 h-2 bg-gray-700 rounded-lg relative">
              <div
                className="h-2 bg-purple-600 rounded-lg"
                style={{ width: `${value.replace('%', '')}%` }}
              />
            </div>
          )}
          {!isSelect && !isToggle && !isSlider && <span>{value}</span>}
        </div>
      </div>
    );
  };

  return (
    <motion.div
      className="secondary-frame-container rounded-xl overflow-hidden shadow-xl border"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="bg-gradient-to-r from-purple-900 to-indigo-900 p-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-bold text-white">Game Mode Settings</h3>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-full bg-gray-800/50 hover:bg-gray-700 text-gray-300"
          >
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>

        
        <div className="flex gap-2 mt-2">
            <button
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedMode === 'performance' ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
              onClick={() => setSelectedMode('performance')}
            >
              Performance Mode
            </button>
            <button
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedMode === 'quality' ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
              onClick={() => setSelectedMode('quality')}
            >
              Quality Mode
            </button>
        </div>
      </div>
      
      {presets && (selectedMode === 'performance' ? presets.performance.length : presets.quality.length) ? (
        <div className="p-2">
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="mt-4">
                  <p className="text-gray-400 mb-4">
                    {selectedMode === 'performance'
                      ? 'Optimizes for higher framerates at the cost of visual quality'
                      : 'Maximizes visual fidelity at the cost of performance'}
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {(selectedMode === 'performance' ? presets.performance : presets.quality).map(renderSetting)}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <div className="p-4 text-gray-400">
          No settings available.
        </div>
      )}

      <div className="p-4 border-t border-gray-800 flex justify-between items-center">
        <div className="text-sm text-gray-400">
          <span className="font-medium text-blue-400">{selectedMode.charAt(0).toUpperCase() + selectedMode.slice(1)} Mode</span> selected
        </div>
      </div>

    </motion.div>
    
  );
};

export default GameModePanel;