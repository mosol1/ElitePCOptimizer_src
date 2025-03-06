import React from 'react';
import { motion } from 'framer-motion';
import { Play, Info } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';  
  
const openInBrowser = async (url: string) => {
  try {
      console.log('Opening URL:', url);  
      await invoke('open_url', { url });  
  } catch (err) {
      console.error('Error opening URL:', err);  
  }
};

interface GameCardProps {
  game: Game;
  onClick: () => void;
  isActive: boolean;
  onLaunch: () => void;
}

const GameCard: React.FC<GameCardProps> = ({ game, onClick, isActive, onLaunch }) => {
  return (
    <motion.div
      className={`relative overflow-hidden rounded-2xl w-full max-w-sm transition-all duration-500 shadow-lg ${
        isActive ? 'scale-105 shadow-[0_0_30px_rgba(59,130,246,0.6)]' : ''
      }`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -5, scale: 1.02 }}
      onClick={onClick}
    >
      <div className="relative h-52 overflow-hidden rounded-2xl">
        <img 
          src={game.image} 
          alt={game.title} 
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
        <div className="absolute bottom-0 left-0 p-4 w-full">
          <h3 className="text-xl font-bold text-white drop-shadow-md">{game.title}</h3>
          <span className="inline-block px-2 py-1 bg-gray-900/50 rounded text-sm text-gray-300">
            {game.platform || "App"}
          </span>
        </div>
      </div>
      
      <div className="p-4 secondary-frame-container rounded-b-2xl text-white">
        <div className="flex flex-wrap gap-2 mb-3">
          {game.genre.slice(0, 3).map((genre, index) => (
            <span 
              key={index} 
              className="px-2 py-1 text-xs bg-gray-800 rounded-full text-blue-300"
            >
              {genre}
            </span>
          ))}
        </div>
        
        <div className="flex justify-between items-center">
          <motion.button
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium transition-all ${
              isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onLaunch}
          >
            {isActive ? 'Deactivate' : <><Play size={16} /> Play</>}
          </motion.button>
          
          <motion.button
            className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 text-gray-300"
            whileHover={{ scale: 1.1, rotate: 10 }}
            whileTap={{ scale: 0.9 }}
          >
            <Info size={18} onClick={() => openInBrowser("https://www.google.com/search?q=" + game.title)} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default GameCard;
