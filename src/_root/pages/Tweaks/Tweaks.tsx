import Navbar from '@/components/shared/Navbar';
import React, { useState, useEffect, useCallback } from "react";
import { Separator } from '@/components/ui/separator';
import { Star, BookmarkIcon } from 'lucide-react';
import { Buffer } from 'buffer';
import * as RadixSwitch from "@radix-ui/react-switch";

const BACKEND_URL = "http://127.0.0.1:9383";
window.Buffer = Buffer;

interface PerformanceSetting {
  status: "Free" | "Premium" | "Exclusive";
  warning: boolean;
  warning_dsc: string;
  Category: string[];
  title: string;
  description: string;
  Rating: number;
  RatnigCount: number;
  tags: string;
  value_name: string;
  Enabled: boolean;
  perfIconWidth?: number;
  perfIconHeight?: number;
  iconWidth?: number;
  iconHeight?: number;
}

interface StarRatingProps {
  initialRating: number;
  initialRatingCount?: number;
  valueId: string;
  onRatingSubmit: (valueId: string, rating: number) => void;
  userRating?: number;
  setting: PerformanceSetting;
}

interface MyComponentProps {
  setting: any;
  index: number;
}

const Tweaks: React.FC<MyComponentProps> = ({ index, setting }) => {
  const [selectedTab, setSelectedTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [performanceSettings, setPerformanceSettings] = useState<PerformanceSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTweak, setSelectedTweak] = useState<PerformanceSetting | null>(null);
  const [user_status, setuser_status] = useState<null | string>(null);
  const [bookmarks, setBookmarks] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    if (setting && setting.Category) {
      setBookmarks((prevState) => ({
        ...prevState,
        [index]: setting.Category.includes("Favourites"),
      }));
    }
  }, [index, setting]);

  const handleCloseModal = () => {
    setSelectedTweak(null);
  };

  const handleClick = (index: number, setting: any) => {
    setBookmarks((prevState) => {
      const isCurrentlyFavourite = !prevState[index];
      const isFavouriteValue = isCurrentlyFavourite ? 1 : 0;

      handleFavourite(setting, isFavouriteValue);

      return {
        ...prevState,
        [index]: isCurrentlyFavourite,
      };
    });
  };

  const fetchUserStatus = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/user_status`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();

      if (data.melancholy === "2222222") {
        if (data.type === "Serverbooster") {
          setuser_status("Serverbooster");
        } else if (data.type === "Exclusive") {
          setuser_status("Exclusive");
        } else if (data.type === "Premium") {
          setuser_status("Premium");
        } else {
          setuser_status("Free");
        }
      } else {
        setuser_status("Free");
      }
    } catch (error) {
      console.error("Error fetching user status:", error);
      setuser_status("Free");
    }
  };

  useEffect(() => {
    fetchUserStatus();
  }, []);

  const isValidJson = useCallback((str: string): boolean => {
    try {
      JSON.parse(str);
      return true;
    } catch {
      return false;
    }
  }, []);

  const fetchConfig = useCallback(async () => {
    const xxdkw = (hexText: string, filePath: string): string => {
      const encryptedBytes = Buffer.from(hexText, 'hex');
      let decryptedText = '';

      for (let i = 0; i < encryptedBytes.length; i++) {
        decryptedText += String.fromCharCode(encryptedBytes[i] ^ filePath.charCodeAt(i % filePath.length));
      }

      return decryptedText;
    };

    try {
      const response = await fetch(`${BACKEND_URL}/api/tweaks/tweak_config`);
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      const { encrypted_data } = await response.json();
      const decryptedData = xxdkw(encrypted_data, "C:/Program Files (x86)/EliteOptimizer");

      if (decryptedData && isValidJson(decryptedData)) {
        const parsedData = JSON.parse(decryptedData);
        setPerformanceSettings(parsedData);
      } else {
        console.error("Invalid or empty decrypted data.");
      }
    } catch (error) {
      console.error("Error fetching tweak config:", error);
    } finally {
      setLoading(false);
    }
  }, [setPerformanceSettings, setLoading, isValidJson]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleFavourite = async (setting: any, isFavourite: number) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/tweaks/favourite`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          value_name: setting.value_name,
          favourite_value: isFavourite,
        }),
      });

      if (!response.ok) {
        console.error(`Failed to update favourite: ${response.status}`);
      } else {
        await fetchConfig();
      }
    } catch (error) {
      console.error("Error updating favourite:", error);
    }
  };

  const handleSwitchToggle = async (index: number) => {
    const updatedSettings = [...performanceSettings];
    const toggledSetting = updatedSettings[index];
    toggledSetting.Enabled = !toggledSetting.Enabled;
    setPerformanceSettings(updatedSettings);

    try {
      const response = await fetch(`${BACKEND_URL}/api/tweaks/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          value_name: toggledSetting.value_name,
          toggle_value: toggledSetting.Enabled,
        }),
      });

      if (!response.ok) {
        console.error(`Failed to toggle setting: ${response.status}`);
        return;
      }

      const data = await response.json();
      console.log('Toggle response:', data);
    } catch (error) {
      console.error('Error toggling setting:', error);
    }
  };

  const handleRatingSubmit = async (valueId: string, rating: number): Promise<void> => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/tweaks/rating`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ value_name: valueId, rating }),
      });

      if (!response.ok) {
        console.error(`Failed to submit rating: ${response.status}`);
        return;
      }

      const data = await response.json();
      await fetchConfig();
    } catch (error) {
      console.error("Error submitting rating:", error);
    }
  };

  const StarRating: React.FC<StarRatingProps> = ({
    initialRating,
    valueId,
    onRatingSubmit,
    userRating = 0,
    setting,
  }) => {
    const [rating, setRating] = useState<number>(initialRating);
    const [hover, setHover] = useState<number>(0);
    const [showTooltip, setShowTooltip] = useState<boolean>(false);

    const canRate =
      (user_status === "Free" && setting.status === "Free") ||
      (user_status === "Premium" && (setting.status === "Free" || setting.status === "Premium")) ||
      (user_status === "Exclusive");

    const handleRatingClick = (selectedRating: number, event: React.MouseEvent): void => {
      event.stopPropagation();
      if (!canRate) return;

      onRatingSubmit(valueId, selectedRating);
      setShowTooltip(false);
    };

    return (
      <div
        className="relative inline-block"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <div className="flex items-center space-x-1 cursor-pointer">
          <Star
            size={16}
            className={`${
              rating >= 1 ? "fill-yellow-400 text-yellow-400" : "text-gray-400"
            }`}
          />
          <span className="text-xs text-gray-400">{rating.toFixed(1)}</span>
        </div>

        {showTooltip && canRate && (
          <div
            className="absolute bottom-full left-1/2 transform -translate-x-[1px] translate-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-black rounded-lg p-3 shadow-lg">
              <p className="text-white text-sm mb-2">How do you rate this?</p>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={20}
                    className={`cursor-pointer ${
                      hover >= star || userRating >= star
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-400"
                    }`}
                    onMouseEnter={() => setHover(star)}
                    onMouseLeave={() => setHover(0)}
                    onClick={(e) => handleRatingClick(star, e)}
                  />
                ))}
              </div>
              <p className="text-xs text-gray-300 mt-2"></p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const filteredSettings = performanceSettings.filter((setting) => {
    const matchesCategory =
      selectedTab === "All" || setting.Category.includes(selectedTab);
    const matchesSearch = setting.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      <Navbar
        selectedTab={selectedTab}
        setSelectedTab={setSelectedTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      <div
        className="text-md font-semibold px-4 py-2"
        style={{ color: "rgba(203, 184, 255, 0.15)" }}
      >
        {selectedTab} ({filteredSettings.length})
      </div>
      <div className="h-[720px] overflow-y-auto rounded-lg custom-scrollbar">
        <div className="grid grid-cols-3 gap-6 p-4">
          {loading
            ? Array.from({ length: 12 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse secondary-frame-container shadow-lg flex flex-col p-4 h-44 rounded-lg bg-gray-300"
                >
                  <div className="w-7 h-7 rounded-md bg-secondary-accent mb-2"></div>
                  <div className="flex flex-col space-y-2">
                    <div className="h-4 bg-secondary-accent rounded w-3/4"></div>
                    <div className="h-3 bg-secondary-accent rounded w-1/2"></div>
                  </div>
                  <div className="mt-4">
                    <Separator className="w-full bg-secondary-accent" />
                    <div className="flex items-center justify-between mt-4">
                      <div className="w-20 h-4 bg-secondary-accent rounded"></div>
                      <div className="w-8 h-4 bg-secondary-accent rounded"></div>
                    </div>
                  </div>
                </div>
              ))
            : filteredSettings.map((setting, index) => {
                const canToggle =
                  (user_status === "Free" && setting.status === "Free") ||
                  (user_status === "Premium" && (setting.status === "Free" || setting.status === "Premium")) ||
                  (user_status === "Exclusive");

                return (
                  <div
                    key={index}
                    className={`secondary-frame-container shadow-lg flex flex-col p-4 h-44 rounded-lg cursor-pointer hover:bg-[#141316]
                      ${
                        !canToggle
                          ? "opacity-50 border border-[#27282C] cursor-not-allowed" // Disabled
                          : "cursor-pointer"
                      }`}
                    onClick={() => {
                      if (canToggle) setSelectedTweak(setting); // Only allow click if not disabled
                    }}
                  >
                    <div className="flex items-center justify-start w-full">
                      {Array.isArray(setting.Category) &&
                        setting.Category.filter((category) =>
                          ["Performance", "Processor", "GPU", "Latency", "Network"].includes(category)
                        ).map((category, index) => (
                          <div
                            key={index}
                            className={`flex items-center justify-center w-7 h-7 rounded-md shadow-xl tooltip-container ${index > 0 ? "ml-1" : ""}`}
                            style={{ backgroundColor: "rgba(255, 255, 255, 0.06)" }}
                          >
                            <img
                              src={`/assets/icons/${
                                category === "Network"
                                  ? "network.png"
                                  : category === "Latency"
                                  ? "latency.png"
                                  : category === "Processor"
                                  ? "processor.png"
                                  : category === "GPU"
                                  ? "gpu.png"
                                  : "perf.png"
                              }`}
                              alt={`${category} icon`}
                              className={`${
                                category === "Performance"
                                  ? "w-3"
                                  : category === "Latency"
                                  ? "h-5"
                                  : "w-4 h-4"
                              }`}
                            />
                            <div className="tooltip">
                              <div className="flex items-center mb-2">
                                <img
                                  src={`/assets/icons/${
                                    category === "Network"
                                      ? "network.png"
                                      : category === "Latency"
                                      ? "latency.png"
                                      : category === "Processor"
                                      ? "processor.png"
                                      : category === "GPU"
                                      ? "gpu.png"
                                      : "perf.png"
                                  }`}
                                  alt={`${category} tooltip icon`}
                                  className="w-4 h-4 mr-2"
                                />
                                <span className="font-sm font-semibold">
                                  {category}
                                </span>
                              </div>
                              <p className="text-xs text-gray-300">
                                {category === "Network"
                                  ? "This optimization focuses on improving network stability."
                                  : category === "Latency"
                                  ? "This optimization reduces latency."
                                  : category === "Processor"
                                  ? "This optimization enhances processor performance."
                                  : category === "GPU"
                                  ? "This optimization enhances GPU performance and stability."
                                  : "This optimization aims at improving system performance / FPS."}
                              </p>
                            </div>
                          </div>
                        ))}

                      {setting.warning && (
                        <div
                          className="flex items-center justify-center w-7 h-7 rounded-md shadow-xl ml-1 tooltip-container"
                          style={{ backgroundColor: "rgba(255, 255, 255, 0.06)" }}
                        >
                          <img
                            src="/assets/icons/warn.svg"
                            alt="Warning icon"
                            className="w-4 h-4"
                          />
                          <div className="tooltip">
                            <div className="flex items-center mb-2">
                              <img
                                src="/assets/icons/warn.svg"
                                alt="Warning tooltip icon"
                                className="w-4 h-4 mr-2"
                              />
                              <span className="font-medium">Warning</span>
                            </div>
                            <p className="text-xs text-gray-300">{setting.warning_dsc}</p>
                          </div>
                        </div>
                      )}

                      {setting.status === "Premium" && (
                        <img
                          src="/assets/icons/pro.png"
                          alt="Premium Icon"
                          className="w-10 h-7 ml-auto"
                        />
                      )}
                      {setting.status === "Exclusive" && (
                        <img
                          src="/assets/icons/exclusive_badge.png"
                          alt="Exclusive Icon"
                          className="w-[46px] h-[25px] ml-auto"
                        />
                      )}
                    </div>
                    <div className="header-container mt-1 space-y-1 w-auto">
                      <div className="flex justify-between items-center">
                        <h3 className="text-md font-semibold">{setting.title}</h3>
                        <div
                          className="flex items-center px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: "rgba(102, 102, 102, 0.15)",
                            color: "#CCCCCC",
                            fontSize: "0.75rem",
                          }}
                        >
                          {setting.tags}
                        </div>
                      </div>
                      <p className="text-xs text-[#9A9A9A] line-clamp-2">
                        {setting.description}
                      </p>
                    </div>
                    <div className="mt-4">
                      <Separator className="w-full bg-secondary-border flex-col" />
                      <div className="flex items-center justify-between mt-4">
                        <div
                          className="flex items-center space-x-1 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTweak(setting);
                          }}
                        >
                          <div
                            className="flex items-center justify-center w-7 h-7 -mr-1 rounded-md shadow-xl tooltip-container"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleClick(index, setting);
                            }}
                            style={{
                              cursor: "pointer",
                            }}
                          >
                            <BookmarkIcon
                              className="w-5 h-6"
                              style={{
                                fill: bookmarks[index] !== undefined
                                  ? (bookmarks[index] ? "rgba(255, 255, 255, 0.15)" : "transparent")
                                  : (setting.Category.includes("Favourites") ? "rgba(255, 255, 255, 0.15)" : "transparent"),
                                stroke: bookmarks[index] !== undefined
                                  ? (bookmarks[index] ? "rgba(255, 255, 255, 0.5)" : "rgba(255, 255, 255, 0.3)")
                                  : (setting.Category.includes("Favourites") ? "rgba(255, 255, 255, 0.5)" : "rgba(255, 255, 255, 0.3)"),
                                strokeWidth: 0.2,
                              }}
                            />
                            <div className="tooltip">
                              <div className="flex items-center">
                                <BookmarkIcon
                                  className="w-5 h-5"
                                  style={{
                                    fill: "rgba(255, 255, 255, 0.06)",
                                    stroke: "rgba(255, 255, 255, 0.5)",
                                    strokeWidth: 0.2,
                                  }}
                                />
                                <p className="text-xs text-gray-300">Favourite</p>
                              </div>
                            </div>
                          </div>
                          <StarRating
                            initialRating={setting.Rating}
                            initialRatingCount={setting.RatingCount}
                            valueId={setting.value_name}
                            onRatingSubmit={handleRatingSubmit}
                            userRating={setting.UserRating}
                            setting={setting}
                          />
                          <p className="text-[10px] text-[#7A7A7A]">({setting.RatingCount} ratings)</p>
                        </div>
                        <RadixSwitch.Root
                          className={`relative h-[20px] w-[42px] rounded-full outline-none border-[1px]
                            ${
                              !canToggle
                                ? "bg-[#202125] border-[#27282C] cursor-not-allowed" // Disabled
                                : setting.Enabled
                                ? "bg-[#5B2AAB] border-[#5B2AAB] cursor-pointer" // On
                                : "bg-[#494949] border-[#494949] cursor-pointer" // Off
                            }`}
                          id={`switch-${index}`}
                          checked={setting.Enabled}
                          onCheckedChange={() => handleSwitchToggle(index)}
                          disabled={!canToggle}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <RadixSwitch.Thumb
                            className={`block size-[18px] translate-x-0.5 rounded-full transition-transform duration-100 will-change-transform
                              ${
                                !canToggle
                                  ? "bg-[#27282C] cursor-not-allowed" // Disabled
                                  : setting.Enabled
                                  ? "bg-[#F5F5F5] translate-x-[23px]" // On
                                  : "bg-[#c4c4c4]" // Off
                              }`}
                          />
                        </RadixSwitch.Root>
                      </div>
                    </div>
                  </div>
                );
              })}
        </div>
      </div>

      {selectedTweak && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-40"
            onClick={handleCloseModal}
          ></div>

          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-[#121116] p-6 rounded-xl max-w-md w-full text-white relative shadow-lg shad-dialog">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-white"
                onClick={() => setSelectedTweak(null)}
              >
                ✖
              </button>
              <h2 className="text-xl font-bold">{selectedTweak.title}</h2>
              <p className="mt-4 text-[#9A9A9A] font-sm">
                {selectedTweak.description}
              </p>
              <button className="mt-6 px-4 py-2 bg-[#8565C1] rounded-lg shadow hover:bg-[#6c4ca1]">
                Main
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Tweaks;