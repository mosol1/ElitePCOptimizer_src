import React from 'react';
import { Logs, TimerReset, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const games = [
  { id: 1, title: 'Cyberpunk 2077', image: 'https://placehold.co/300x400', publisher: 'CD Projekt', players: 1023 },
  { id: 2, title: 'Call of Duty: MW2', image: 'https://placehold.co/300x400', publisher: 'Activision', players: 865 },
  { id: 3, title: 'Red Dead Redemption 2', image: 'https://placehold.co/300x400', publisher: 'Rockstar Games', players: 740 },
];

const GameMode = () => {
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Elite GameMode</h1>
      </div>

      {/* Title */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-gray-400">
          <Logs className="inline-block mr-2" /> My Games
        </h2>

        {/* Game Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {games.map((game) => (
            <motion.div
              key={game.id}
              whileHover={{ scale: 1.05 }}
              className="relative bg-[#1a1a1a] rounded-2xl overflow-hidden shadow-lg cursor-pointer transition duration-300"
            >
              {/* Game Image */}
              <img
                src={game.image}
                alt={game.title}
                className="w-full h-56 object-cover opacity-80"
              />

              {/* Overlay Content */}
              <div className="absolute inset-0 flex flex-col justify-end p-4 bg-gradient-to-t from-black/70 via-black/30 to-transparent">
                <h3 className="text-white font-bold text-lg">{game.title}</h3>
                <p className="text-gray-400 text-sm">{game.publisher}</p>
                <div className="flex items-center text-gray-300 text-sm mt-1">
                  <Users className="w-4 h-4 mr-1" />
                  {game.players} players
                </div>
                <Button className="mt-2 w-full bg-green-600 hover:bg-green-500 text-white font-semibold rounded-lg">
                  Open
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recent */}
      <div className="flex flex-col gap-4 mt-12">
        <h2 className="text-lg font-semibold text-gray-400">
          <TimerReset className="inline-block mr-2" /> Recent
        </h2>
      </div>
    </div>
  );
};

export default GameMode;
