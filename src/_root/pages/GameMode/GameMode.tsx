import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GamepadIcon, Heart, Search, ChevronRight, ChevronLeft, TimerReset, Library, Clock, Plus, Folder } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Mock platform mappings
const PLATFORM_MAPPINGS: Record<string, string> = {
  "Fortnite": "Epic Games",
  "Valorant": "Riot Games",
  "Counter Strike 2": "Steam",
  "Black Ops": "Activision",
  "Call of Duty": "Activision",
  "Apex Legends": "Electronic Arts",
  "League of Legends": "Riot Games",
  "Destiny 2": "Bungie",
  "Dead By Daylight": "Steam",
  "Rocket League": "Epic Games",
  "Overwatch": "Blizzard Entertainment",
  "Genshin Impact": "miHoYo",
  "Minecraft": "Mojang Studios",
  "Gta5": "Rockstar Games",
  "FiveM": "CitizenFX",
  "Roblox": "Roblox Corporation",
  "TheFinals": "Epic Games",
  "FallGuys": "Epic Games",
  "Halo Infinite": "Xbox/Steam",
  "Osu!": "Ppy",
  "Pubg": "Epic/Steam",
  "Dota 2": "Steam - valve",
};

// Mock image mappings
const IMAGE_MAPPINGS: Record<string, string> = {
  "Fortnite": "/assets/images/Games/fortnite.jpg",
  "Valorant": "/assets/images/Games/valorant.jpg",
  "Counter Strike 2": "/assets/images/Games/cs2.jpg",
  "Black Ops": "/assets/images/Games/blackops.jpg",
  "Call of Duty": "/assets/images/Games/cod.jpg",
  "Apex Legends": "/assets/images/Games/apexlegends.jpg",
  "League of Legends": "/assets/images/Games/league_of_legends.jpg",
  "Destiny 2": "/assets/images/Games/destiny2.jpg",
  "Dead By Daylight": "/assets/images/Games/dbd.jpg",
  "Rocket League": "/assets/images/Games/rocket_league.jpg",
  "Overwatch": "/assets/images/Games/overwatch.jpg",
  "Genshin Impact": "/assets/images/Games/genshin_impact.jpg",
  "Minecraft": "/assets/images/Games/minecraft.jpg",
  "Gta5": "/assets/images/Games/gta5.jpg",
  "FiveM": "/assets/images/Games/FiveM.jpg",
  "Roblox": "/assets/images/Games/roblox.jpg",
  "TheFinals": "/assets/images/Games/thefinals.jpg",
  "FallGuys": "/assets/images/Games/fallguys.jpg",
  "Halo Infinite": "/assets/images/Games/halo_infinite.jpg",
  "Osu": "/assets/images/Games/osu.jpg",
  "Pubg": "/assets/images/Games/pubg.jpg",
  "Dota 2": "/assets/images/Games/dota2.jpg",

};

interface Game {
  title: string;
  path: string;
  platform: string;
  image: string | null;
  icon: string | null;
  lastPlayed: string;
  favorite: boolean;
}

interface GameCardProps {
  game: Game;
  onToggleFavorite: (gameName: string, isFavorite: boolean) => void;
}

const GameCard: React.FC<GameCardProps> = ({ game, onToggleFavorite }) => {
  const [isFavorite, setIsFavorite] = useState(game.favorite);
  const navigate = useNavigate();

  useEffect(() => {
    setIsFavorite(game.favorite);
  }, [game.favorite]);

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newFavoriteStatus = !isFavorite;
    setIsFavorite(newFavoriteStatus);
    onToggleFavorite(game.title, newFavoriteStatus);
  };

  const handleCardClick = () => {
    navigate('/gamemode/launch', {
      state: {
        gameName: game.title,
        gamePath: game.path,
        gamePlatform: game.platform,
        gameImage: game.image,
      },
    });
  };

  return (
    <div
      className="relative group rounded-lg overflow-hidden bg-gray-800 w-72 h-40 mt-3 aspect-[2/1] transition-all duration-300 hover:scale-105 cursor-pointer shadow-lg hover:shadow-xl hover:shadow-purple-500/20"
      onClick={handleCardClick}
    >
      {game.image ? (
        <img
          src={game.image}
          alt={game.title}
          className="w-full brightness-[65%] h-full object-cover transition-all duration-300 group-hover:brightness-50"
        />
      ) : (
        <div className={`flex items-center justify-center w-full h-full bg-gradient-to-br from-[#09080D] to-[#0A3D4F] bg-opacity-5 p-6 relative overflow-hidden`}>
          <div className="absolute inset-0 bg-black bg-opacity-85"></div>
          <div className={`absolute inset-0 bg-gradient-to-br from-[#09080D] to-purple-500 opacity-10 animate-glow`}></div>
          <div className={`absolute w-24 h-24 rounded-full bg-gradient-to-br from-[#09080D] to-purple-500 opacity-20 blur-xl animate-pulse-slow`}></div>
          <div className="flex flex-col items-center justify-center z-10">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center bg-gray-950 p-4 mb-3 shadow-lg ring-2 ring-gray-800 border border-blue-500/30 animate-float`}>
              {game.icon ? (
                <img
                  src={game.icon}
                  alt={`${game.title} icon`}
                  className={`w-14 h-14 text-blue-300 drop-shadow-glow`}
                />
              ) : (
                <Folder className={`w-14 h-14 text-blue-300 drop-shadow-glow`} />
              )}
            </div>
          </div>
        </div>
      )}

      <button
        onClick={handleToggleFavorite}
        className="absolute top-2 right-2 p-1.5 bg-gray-900/50 rounded-full hover:bg-gray-900/80 transition-colors z-10"
      >
        <Heart
          className={`w-5 h-5 ${isFavorite ? 'text-red-500 fill-red-500' : 'text-white'}`}
        />
      </button>

      <div className="absolute inset-0 p-3 flex flex-col">
        <div className="flex-1">
          {game.image ? (
            <h3 className="text-lg font-bold text-white mb-1">{game.title}</h3>
          ) : (
            <span className="block w-max text-white text-sm font-medium px-3 py-1 mb-1 rounded-full bg-black/60 backdrop-blur-sm border border-gray-800/50">
              {game.title || "No image available"}
            </span>
          )}
          <span className="inline-block px-2 py-1 bg-gray-900/50 rounded text-xs text-white">
            {game.platform || "App"}
          </span>
        </div>

        <div className="flex items-end justify-between">
          <div className="flex items-center gap-1 text-sm text-gray-300">
            <Clock className="w-4 h-4" />
            <span>{game.lastPlayed || "Yesterday"}</span>
          </div>
          <div className="flex justify-between items-center">
            <div className="text-white text-xs">
              Running<br />
              <span className="text-secondary-text">Optimized</span>
            </div>
            <button className="bg-[#121116]/95 opacity-80 w-8 text-[#858BAC] p-1 rounded-full">
              ▶
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface TabButtonProps {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ active, children, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-lg transition-colors ${
      active
        ? 'shad-button_accent text-white'
        : 'text-gray-400 bg-[rgba(255,255,255,0.03)] text-[rgba(255,255,255,0.5)] hover:bg-gray-800'
    }`}
  >
    {children}
  </button>
);

interface ProcessItemProps {
  process: { name: string; path: string; icon?: string };
  isSelected: boolean;
  onClick: () => void;
}

const ProcessItem: React.FC<ProcessItemProps> = ({ process, isSelected, onClick }) => (
  <div
    className={`p-3 rounded-lg cursor-pointer ${
      isSelected
        ? 'bg-purple-500 text-white'
        : 'secondary-frame-container hover:bg-gray-900 text-gray-300'
    }`}
    onClick={onClick}
  >
    <div className="flex items-center">
      {process.icon ? (
        <img
          src={process.icon}
          alt={`${process.name} icon`}
          className="w-6 h-6 mr-3"
          onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/assets/images/default-app-icon.png";
          }}
        />
      ) : (
        <Folder className="w-6 h-6 mr-3 text-gray-400" />
      )}
      <div>
        <h4 className="font-medium">{process.name}</h4>
        <p className="text-xs text-gray-400 truncate max-w-xs">{process.path || "Unknown path"}</p>
      </div>
    </div>
  </div>
);

interface UploadDialogProps {
  onClose: () => void;
  fetchGames: () => void;
}

const UploadDialog: React.FC<UploadDialogProps> = ({ onClose, fetchGames }) => {
  const [selectedProcess, setSelectedProcess] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<{ name: string; path: string } | null>(null);
  const [processList, setProcessList] = useState<{ name: string; path: string; icon?: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const BACKEND_URL = "http://127.0.0.1:9383";

  useEffect(() => {
    const fetchProcessList = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `${BACKEND_URL}/api/gamemode/process_list`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            }
          }
        );
        const data = await response.json();

        if (response.ok && data.Success) {
          const sanitizedProcessList = (data.process_list || []).map((process: { name: string; path: string; icon?: string }) => ({
            ...process,
            icon: process.icon && !process.icon.startsWith('file://') ? process.icon : null,
          }));
          setProcessList(sanitizedProcessList);
        } else {
          console.error("Failed to fetch process list:", data);
          setProcessList([]);
        }
      } catch (error) {
        console.error("Error fetching process list:", error);
        setProcessList([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProcessList();
  }, [BACKEND_URL]);

  const defaultProcesses = [
    {
      name: "chrome.exe",
      path: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      icon: "/assets/images/Games/chrome-icon.png"
    },
    {
      name: "firefox.exe",
      path: "C:\\Program Files\\Mozilla Firefox\\firefox.exe",
      icon: "/assets/images/Games/firefox-icon.png"
    },
    {
      name: "notepad.exe",
      path: "C:\\Windows\\System32\\notepad.exe"
    },
    {
      name: "explorer.exe",
      path: "C:\\Windows\\explorer.exe"
    }
  ];

  const runningProcesses = processList.length > 0 ? processList : defaultProcesses;

  const handleManualUpload = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/gamemode/manual_upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSelectedFile({ name: data.game_name, path: data.game_path });
        toast({
          title: "Success",
          description: `Selected: ${data.game_name}`,
          variant: "default",
        });
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to select a file.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Error",
        description: "An error occurred while selecting a file.",
        variant: "destructive",
      });
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const filePath = file.name;
      setSelectedFile({
        name: file.name,
        path: filePath,
      });
    }
  };

  const handleUpload = async () => {
    if (selectedProcess === null && !selectedFile) {
      toast({
        title: "Error",
        description: "Please select a process or a file to upload.",
        variant: "destructive",
      });
      return;
    }
  
    let gameName, gamePath;
  
    if (selectedProcess !== null) {
      const process = runningProcesses[selectedProcess];
      gameName = process.name;
      gamePath = process.path;
    } else if (selectedFile) {
      gameName = selectedFile.name;
      gamePath = selectedFile.path;
    }
  
    try {
      const response = await fetch(`${BACKEND_URL}/api/gamemode/upload_game`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          game_name: gameName,
          game_path: gamePath,
        }),
      });
  
      const data = await response.json();
  
      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: "Game uploaded successfully.",
          variant: "default",
        });
        onClose();
        fetchGames();
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to upload game.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Error",
        description: "An error occurred while uploading the game.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="border-gray-900 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-white">Upload Game</DialogTitle>
          <DialogDescription className="text-gray-400">
            Select a running process or upload a game manually.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-2">Select Running Process</h3>
            <div className="max-h-60 overflow-y-auto pr-1 space-y-2">
              {isLoading ? (
                <div className="text-center p-4 text-gray-400">Loading processes...</div>
              ) : runningProcesses.length > 0 ? (
                runningProcesses.map((process, index) => (
                  <ProcessItem
                    key={index}
                    process={process}
                    isSelected={selectedProcess === index}
                    onClick={() => setSelectedProcess(index)}
                  />
                ))
              ) : (
                <div className="text-center p-4 text-gray-400">No processes found</div>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-2">Or Add Manually</h3>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              onClick={handleManualUpload}
              className="w-full p-2 secondary-frame-container hover:bg-gray-600 text-gray-300 rounded-lg flex items-center justify-center gap-2"
            >
              <Folder className="w-5 h-5" />
              <span>Browse Files</span>
            </button>
          </div>
        </div>

        <DialogFooter>
          <button
            onClick={handleUpload}
            className="w-full p-2 shad-button_accent text-white rounded-lg"
            disabled={selectedProcess === null && !selectedFile}
          >
            Upload
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface UploadCardProps {
  onClick: () => void;
}

const UploadCard: React.FC<UploadCardProps> = ({ onClick }) => (
  <div
    className="flex items-center justify-center w-72 h-40 mt-4 border-2 border-dashed border-gray-600 rounded-lg bg-black bg-opacity-20 p-4 cursor-pointer hover:bg-opacity-30 transition-colors"
    onClick={onClick}
  >
    <div className="text-gray-400 text-center">
      <Plus className="w-8 h-8 mx-auto" />
      <p className="text-sm mt-2">Click to upload Game<br />Upload file or shortcut</p>
    </div>
  </div>
);

interface GameGridProps {
  games: Game[];
  showUploadCard?: boolean;
  onToggleFavorite: (gameName: string, isFavorite: boolean) => void;
  fetchGames: () => void;
  isRecentlyPlayed?: boolean;
}

const GameGrid: React.FC<GameGridProps> = ({ games, showUploadCard = false, onToggleFavorite, fetchGames, isRecentlyPlayed = false }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [showUploadDialog, setShowUploadDialog] = useState(false);

  const totalPages = Math.ceil((games.length + (showUploadCard ? 1 : 0)) / (isRecentlyPlayed ? 4 : 3));
  const startIndex = (currentPage - 1) * (isRecentlyPlayed ? 4 : 3);
  const endIndex = startIndex + (isRecentlyPlayed ? 4 : 3);
  const visibleGames = games.slice(startIndex, endIndex);

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {visibleGames.map((game, index) => (
          <GameCard key={index} game={game} onToggleFavorite={onToggleFavorite} />
        ))}

        {showUploadCard && !isRecentlyPlayed && (
          <UploadCard onClick={() => setShowUploadDialog(true)} />
        )}
      </div>

      {!isRecentlyPlayed && totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-6">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-lg bg-gray-800 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-gray-400">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg bg-gray-800 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {showUploadDialog && (
        <UploadDialog onClose={() => setShowUploadDialog(false)} fetchGames={fetchGames} />
      )}
    </div>
  );
};

const GameMode: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const BACKEND_URL = "http://127.0.0.1:9383";

  const fetchGames = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/gamemode/game_list`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();

      if (response.ok && data.games) {
        const formattedGames = Object.entries(data.games).map(([title, details]: [string, any]) => {
          const matchedPlatformKey = Object.keys(PLATFORM_MAPPINGS).find(key =>
            title.toLowerCase().includes(key.toLowerCase())
          );

          const matchedImageKey = Object.keys(IMAGE_MAPPINGS).find(key =>
            title.toLowerCase().includes(key.toLowerCase())
          );

          return {
            title,
            path: details.path,
            platform: matchedPlatformKey ? PLATFORM_MAPPINGS[matchedPlatformKey] : details.platform || "App",
            image: matchedImageKey ? IMAGE_MAPPINGS[matchedImageKey] : null,
            icon: details.icon,
            lastPlayed: "Yesterday",
            favorite: details.favourite || false,
          };
        });
        setGames(formattedGames);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch games.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching games:", error);
      toast({
        title: "Error",
        description: "An error occurred while fetching games.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [BACKEND_URL, toast]); // Add dependencies for fetchGames

  // Use fetchGames in useEffect
  useEffect(() => {
    fetchGames();
  }, [fetchGames]);

  const handleToggleFavorite = async (gameName: string, isFavorite: boolean) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/gamemode/toggle_favourite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game_name: gameName, favourite: isFavorite }),
      });

      if (!response.ok) {
        throw new Error("Failed to toggle favorite status.");
      }

      setGames(prevGames =>
        prevGames.map(game =>
          game.title === gameName ? { ...game, favorite: isFavorite } : game
        )
      );
    } catch {
      toast({
        title: "Error",
        description: "An error occurred while toggling favorite status.",
        variant: "destructive",
      });
    }
  };

  const filteredGames = games
  .filter(game =>
    game.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (activeTab === 'all' || (activeTab === 'favorites' && game.favorite))
  );

const recentGames = games
  .filter(game => game.title.toLowerCase().includes(searchQuery.toLowerCase()))
  .sort((a, b) => {
    const daysA = parseInt(a.lastPlayed.split(' ')[0]);
    const daysB = parseInt(b.lastPlayed.split(' ')[0]);
    return daysA - daysB;
  })
  .slice(0, 4);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-2">
          <GamepadIcon className="w-8 h-8 text-purple-500" />
          <h1 className="text-3xl font-bold text-white">GameMode</h1>
        </div>

        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search games..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full secondary-frame-container text-white pl-10 pr-4 py-2 rounded-lg border focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <TabButton
          active={activeTab === 'all'}
          onClick={() => setActiveTab('all')}
        >
          All Games
        </TabButton>
        <TabButton
          active={activeTab === 'favorites'}
          onClick={() => setActiveTab('favorites')}
        >
          Favorites
        </TabButton>
      </div>

      <section className="mb-12">
        <h2 className="text-lg font-semibold text-gray-400">
          <Library className="inline-block mr-2" /> My Games
        </h2>
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
            <span className="ml-2 text-gray-400">Fetching games...</span>
          </div>
        ) : (
          <GameGrid
            games={filteredGames}
            showUploadCard={true}
            onToggleFavorite={handleToggleFavorite}
            fetchGames={fetchGames}
          />
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-400">
          <TimerReset className="inline-block mr-2" /> Recently Played
        </h2>
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
            <span className="ml-2 text-gray-400">Fetching games...</span>
          </div>
        ) : (
          <GameGrid
            games={recentGames}
            showUploadCard={false}
            onToggleFavorite={handleToggleFavorite}
            fetchGames={fetchGames}
            isRecentlyPlayed={true}
          />
        )}
      </section>
    </div>
  );
};

export default GameMode;