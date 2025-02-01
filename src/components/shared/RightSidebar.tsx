import React, { useState, useEffect } from "react";
//import { Skeleton } from "@/components/ui/skeleton"
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer } from "recharts";
import axios from "axios";
import { invoke } from '@tauri-apps/api/core';  
import { ChartColumn, Star, Pen, CalendarIcon, Send, Key, Zap, ChevronRight, ArrowLeft, X, Trash2, Lock, Check, HelpCircle, LoaderCircleIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Loader from "@/components/shared/Loader";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"


const StatusBarSkeleton = () => {
  return (
    <div className="w-full h-40 bg-secondary p-4 rounded-lg shadow-lg border-secondary-border border-[1px] flex flex-col justify-between">
      {/* Top Section: Key Icon, Status Heading, and Active Status */}
      <div className="flex justify-between items-center">
        {/* Key Icon and Status Heading */}
        <div className="flex items-center gap-4">
          {/* Key Icon Skeleton */}
          <div className="w-10 h-10 rounded-lg bg-[#1b191d] animate-pulse"></div>

          {/* Status Heading Skeleton */}
          <div className="w-20 h-6 bg-[#1b191d] animate-pulse rounded-lg"></div>
        </div>

        {/* Active Status Skeleton */}
        <div className="w-24 h-8 bg-[#1b191d] animate-pulse rounded-lg"></div>
      </div>

      {/* Bottom Section: Skeleton for Activate Button or License Key Info */}
      <div className="flex items-end">
        <div className="w-full h-12 bg-[#1b191d] animate-pulse rounded-lg"></div>
      </div>
    </div>
  );
};

const RightSidebar = () => {
  const BACKEND_URL = "http://127.0.0.1:9383";
  const [profileImg, setProfileImg] = useState("");
  const [username, setUsername] = useState("Loading...");
  const [join_date, setJoinDate] = useState("Loading...");
  const [email, setEmail] = useState("Loading...");
  const [discord, setDiscordUsername] = useState("Loading...");
  const [locale, setLocale] = useState("Loading...");
  const [reviews, setReviews] = useState([]);

  const [isPremium, setIsPremium] = useState(null); 
  const [cpuData, setCpuData] = useState<{ time: string; usage: any }[]>([]);
  const [cpu_usage, setCpuUsage] = useState(0);
  const [cpu_freq, setCpu_freq] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [iskeyLoading, setIskeyLoading] = useState(false); // State for loading
  const [licenseKey, setLicenseKey] = useState(""); // State for license key input
  const [isActivated, setIsActivated] = useState(false); // State for activation status

  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [open, setOpen] = useState(false); 
  const [isOpen, setIsOpen] = useState(false); //drawer

  const openInBrowser = async (url: string) => {
    try {
        console.log('Opening URL:', url);  
        await invoke('open_url', { url });  
    } catch (err) {
        console.error('Error opening URL:', err);  
    }
};

  const handleActivate = () => {
    if (!licenseKey.trim()) {
      toast.error("Please enter a valid license key.");
      return;
    }

    // Simulate activation process
    setIsLoading(true);
    setTimeout(() => {
      setIskeyLoading(false);
      setIsActivated(true);
      toast.success("License activated successfully!");
    }, 2000); // Simulate 2-second activation process
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000); // Simulate 2 seconds loading time
    return () => clearTimeout(timer);
  }, []);
  
  const fetchUserInfo = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/user_info`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        const data = await response.json();
        setUsername(data.display_name || "Guest");
        setJoinDate(data.join_date || "n/a");
        setEmail(data.email || "guest@elitetweaks.com");
        setDiscordUsername(data.discord || "Elite_101");
        setLocale(data.locale || "en-US");

        setProfileImg(data.image || "");
      } else {
        console.error("Failed to fetch user info.");
        setUsername("Guest");
        setProfileImg("");
      }
    } catch (error) {
      console.error("Error fetching user info:", error);
      setUsername("Guest");
      setProfileImg("");
    }
  };
  const fetchReviewsInfo = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/reviews_info`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews || []); // Ensure it's an array
      } else {
        console.error("Failed to fetch reviews.");
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const fetchPremiumStatus = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/ispremium`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();
  
      if (data.melancholy === "2222222") {
        if (data.type === "Serverbooster") {
          setIsPremium("Serverbooster");
        } else if (data.type === "Premium") {
          setIsPremium("Premium");
        } else {
          setIsPremium("Free");
        }
      } else {
        setIsPremium("Free");
      }
    } catch (error) {
      console.error("Error fetching premium status:", error);
      setIsPremium("Free");
    }
  };


  const fetchPcInfo = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/pc_info`);
      if (response.status === 200) {
        setCpu_freq(response.data.cpu_freq || "0 MHz");         
      }
    } catch (error) {
      console.error("Error fetching user info:", error);
    }
  };  

  const fetchCpuUsage = async () => {
    try {
      const cpuPercent = await invoke("get_cpu_usage");
  
      const roundedCpuPercent = parseFloat(cpuPercent.toFixed(1));
  
      // Update the CPU data with the rounded usage
      setCpuData((prevData) => [
        ...prevData.slice(-19), // Keep only the last 20 data points
        { time: new Date().toISOString(), usage: roundedCpuPercent },
      ]);
      setCpuUsage(roundedCpuPercent);
    } catch (error) {
      console.error("Error fetching CPU usage:", error);
    }
  };
  

  useEffect(() => {
    fetchReviewsInfo();
    fetchPcInfo();
    fetchUserInfo();
    fetchPremiumStatus();
    const interval = setInterval(fetchCpuUsage, 1000);
    return () => clearInterval(interval);
  }, []);

  const [activeIndex, setActiveIndex] = useState(0);

  const itemsPerScroll = 3;
  const totalItems = reviews.length;
  
  const getNextIndex = (currentIndex) => {
    const nextIndex = currentIndex + 1;
    if (totalItems - nextIndex * itemsPerScroll < itemsPerScroll) {
      return 0; 
    }
    return nextIndex;
  };

  useEffect(() => {
    if (reviews.length > 0) {
      const interval = setInterval(() => {
        setActiveIndex((prevIndex) => getNextIndex(prevIndex));
      }, 6000);
      return () => clearInterval(interval);
    }
  }, [reviews.length]);



  const handleRatingClick = (star: number) => {
    setRating(star);  
  };

 
  const handleSubmit = async (): Promise<void> => {
    console.log("Submitting review with:", { rating, message }); // Debugging
  
    if (rating < 1 || rating > 5 || message.trim() === "") {
      toast.error("Please provide a valid rating (1-5) and a message before submitting.");
      return;
    }
  
    try {
      const response = await fetch(`${BACKEND_URL}/api/Review_rating`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message, rating }), // Ensure keys match backend expectations
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        toast.error(data.error || "Failed to submit review.");
        console.error(`Failed to submit rating: ${response.status}`, data);
        return;
      }
  
      setOpen(false);
      setMessage(""); // Reset message input after successful submission
      setRating(0); // Reset rating after successful submission
  
      toast.success("Review successfully sent", {
        description: `You rated ${rating} star(s). Thank you for your feedback!`,
      });
  
    } catch (error) {
      toast.error("Network error: Unable to submit review. Please try again.");
      console.error("Error submitting rating:", error);
    }
  };
  
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (!(event.target as HTMLElement).closest("#drawer-content")) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);


  return (
    <nav className="rightsidebar bg-secondary h-full flex flex-col items-center justify-between py-1 space-y-4">
      {/* Profile Section */}
      <div className="logout-btn w-full h-2 bg-none rounded-lg flex items-center hover:bg-light transition mb-4"> {/* Added margin-bottom to reduce space */}
        <div className="flex items-center flex-grow">
          {profileImg ? (
            <img
              src={`data:image/png;base64,${profileImg}`}
              className="h-14 w-14 shadow-lg border-[#2A2033] rounded-full object-cover"
              alt="profile_img"
              style={{ border: "2px solid rgba(42, 32, 51)" }}
            />
          ) : (
            <img
              src="../assets/icons/null_avatar.png"
              className="h-14 w-14 shadow-lg rounded-full object-cover"
              alt="profile_img"
              style={{ border: "2px solid rgba(42, 32, 51)" }}
            />
          )}
          <div className="ml-3">
            <p className="font-bold text-base">{username}</p>
            <div className="flex items-center mt-1">
              <img
                src={
                  isPremium === "Premium"
                    ? "../assets/icons/premium.png"
                    : isPremium === "Serverbooster"
                    ? "../assets/icons/Serverbooster.png" 
                    : "../assets/icons/free.png"
                }
                className="h-4 w-4"
                alt="subscription_status"
              />
              <span className="text-xs font-bold ml-1">
                {isPremium ? (
                  isPremium === "Serverbooster" ? "Serverbooster" : 
                  isPremium === "Premium" ? "Premium user" : 
                  isPremium === "Free" ? "Free user" : null
                ) : (
                  <img src="../assets/icons/load.svg" alt="Loading" className="inline ml-1 w-8 h-6" />
                )}
              </span>
            </div>
          </div>
          <HoverCard>
          <HoverCardTrigger asChild>
            <button className="inline-flex items-center justify-center shadow-lg border-secondary-border p-2 h-10 w-10 rounded-md bg-secondary ml-auto">
              <img
                src="../assets/icons/preferences.png"
                className="h-8 w-8"
                alt="settings_icon"
              />
            </button>
            </HoverCardTrigger>
            <HoverCardContent className="w-80 bg-[#09090B] opacity-95 shad-dialog">
                <div className="flex space-x-4">
                  {/* Avatar Section */}
                  <Avatar>
                    <AvatarImage src={`data:image/png;base64,${profileImg}`} />
                    <AvatarFallback>ELT</AvatarFallback>
                  </Avatar>

                  {/* User Info Section */}
                  <div className="space-y-1 w-full">
                    <div className="flex justify-between items-center">
                      <h4 className="text-sm font-semibold">@{username}</h4>
                      <p className="text-xs text-muted-foreground">{locale}</p>
                    </div>

                    <p className="text-sm">{email}</p>
                    <p className="text-sm">🔗 Discord: {discord}</p>

                    {/* Join Date Section */}
                    <div className="flex items-center pt-2">
                      <CalendarIcon className="mr-2 h-4 w-4 opacity-70" />
                      <span className="text-xs text-muted-foreground">Joined {join_date}</span>
                    </div>
                  </div>
                </div>
              </HoverCardContent>

            </HoverCard>
        </div>
      </div>
  
        <div className="w-full max-w-md h-[320px] bg-[#121116] backdrop-blur-3xl border border-[#252525] rounded-2xl shadow-[0_4px_30px_rgba(255,255,255,0.01)] overflow-hidden flex flex-col relative">
      {/* Sticky Header Bar */}
      <div className="sticky top-0 bg-transparent backdrop-blur-md flex justify-between items-center px-4 py-2 border-b border-[#252525] z-10">
        <h2 className="text-white text-sm font-semibold">Ratings & Reviews</h2>
        <div className="flex items-center gap-4">
        <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <button className="flex h-6 items-center gap-2 px-2 py-2 bg-dark-1 border-[1px] border-white/20 text-xs text-white rounded-lg shadow-md hover:bg-accent transition">
            <Pen size={16} />
            Compose
          </button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px] shad-dialog">
          <DialogHeader>
            <div className="flex items-center space-x-2">
              <Send className="text-purple-500"/>
              <DialogTitle>Send a Review</DialogTitle>
            </div>
            <DialogDescription className="text-secondary-text">
              Write a review of your rating, Select how many stars
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
          <div className="">
              <div className="flex col-span-3 space-x-1 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={20}
                    className={`cursor-pointer ${
                      hover >= star || rating >= star
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-400"
                    }`}
                    onMouseEnter={() => setHover(star)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => handleRatingClick(star)}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="Message" className="text-right">
                Message
              </Label>
              <Input
                id="Message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="col-span-3 shad-dialog"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              className="shad-button_accent"
              onClick={handleSubmit}
            >
              Send
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
        </div>
      </div>

    {/* Content Area */}
    <div className="flex-1 overflow-hidden ">
      {isLoading ? (
        // Skeleton Loader for Loading State
        <div className="space-y-4 px-4 pt-4">
          {[1, 2, 3].map((_, index) => (
            <div
              key={index}
              className="w-full h-[80px] bg-[#1b191d] rounded-lg flex items-center gap-4 px-4 animate-pulse"
            >
              <div className="h-12 w-12 rounded-full bg-secondary-accent"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 bg-secondary-accent rounded"></div>
                <div className="h-4 w-1/2 bg-secondary-accent rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="transition-transform duration-500 ease-in-out space-y-1 "
          style={{
            transform: `translateY(-${activeIndex * 100}%)`, // Scroll based on activeIndex
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <HoverCard key={review.id}>
              <HoverCardTrigger asChild>
                <div
                  className="w-full h-auto bg-[#121116] border  border-[#252525] rounded-lg shadow-lg p-4 flex flex-col items-start justify-start hover:bg-secondary-accent/40"
                  style={{ height: "100%"}}
                  
                >
                  <div className="flex gap-3 items-start">
                    <img
                      className="w-12 h-12 rounded-full"
                      src={review.avatar}
                      alt={`Avatar ${review.id}`}
                    />
                    <div>
                      <div className="flex items-center space-x-1">
                        {[...Array(review.rating)].map((_, star) => (
                          <span key={star} className="text-yellow-400">
                            <Star size={12} className="fill-yellow-400" />
                          </span>
                        ))}
                      </div>
                      <p className="text-gray-400 text-sm mt-2 max-w-[200px] truncate">
                        {review.text}
                      </p>
                    </div>
                  </div>
                </div>
              </HoverCardTrigger>
              <HoverCardContent className="w-80 bg-[#09090B] opacity-95 shad-dialog -translate-y-12">
                <div className="flex space-x-4">
                  {/* Avatar Section */}
                  <Avatar>
                    <AvatarImage src={review.avatar} />
                    <AvatarFallback>ELT</AvatarFallback>
                  </Avatar>

                  {/* User Info Section */}
                  <div className="space-y-1 w-full">
                    <div className="flex justify-between items-center">
                      <h4 className="text-sm font-semibold">@{review.username}</h4>
                      <p className="text-xs text-muted-foreground">{review.locale}</p>
                    </div>
                      {/* Rating Section */}
                      <p className="text-sm text-muted-foreground">"{review.text}"</p>

                    {/* Join Date Section */}
                    <div className="flex items-center pt-2">
                      <CalendarIcon className="mr-2 h-4 w-4 opacity-70" />
                      <span className="text-xs text-muted-foreground">
                        Joined {review.join_date}
                      </span>
                    </div>
                  </div>
                </div>
              </HoverCardContent>
            </HoverCard>
          ))
        ) : (
          <p className="text-center text-gray-400 mt-4">No reviews available.</p>
        )}
        </div>
      )}
    </div>
  </div>
    
      {/* CPU Graph */}
      <div className="w-full h-64 bg-secondary p-4 rounded-lg shadow-lg border-secondary-border border-[1px] mb-18">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-white text-lg font-bold flex items-center">
            <ChartColumn className="h-6 w-6 mr-2" />
            CPU Usage
          </h3>
          <div className="flex flex-col items-end">
            <p className="text-xs font-bold text-gray-500">@ ~{cpu_freq}</p>
            <h3 className="text-purple-500 text-lg font-bold">
              {cpu_usage}%
            </h3>
          </div>
        </div>
        <ResponsiveContainer width="100%" height="100%" >
          <AreaChart data={cpuData} margin={{ top: 5, right: 0, left: -55, bottom: -10 }}>
            <defs>
              <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" tick={false} axisLine={false} />
            <YAxis tick={false} axisLine={false} />
            <Area type="monotone" dataKey="usage" stroke="#8884d8" fillOpacity={1} fill="url(#colorUsage)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    {/* Status Bar */}
    {isPremium === null ? (
      // Show skeleton loader while loading
      <StatusBarSkeleton />
    ) : (
      // Show actual content once loaded
      <div className="w-full h-40 bg-secondary p-4 rounded-lg shadow-lg border-secondary-border border-[1px] flex flex-col justify-between">
        {/* Top Section: Key Icon, Status Heading, and Active Status */}
        <div className="flex justify-between items-center">
          {/* Key Icon and Status Heading */}
          <div className="flex items-center gap-4">
            {/* Key Icon Container */}
            <div className="flex items-center justify-center w-10 h-10 rounded-lg shadow-2xl bg-dark-1 border-[#1f1f1f] border-[1px]">
              <Key
                className="text-white" // Ensure the icon is visible
                fill="transparent" // Ensure fill is transparent
                strokeWidth="1.8" // Adjust stroke width as needed
              />
            </div>

            {/* Status Heading */}
            <h2 className="text-white text-lg font-semibold">Status</h2>
          </div>

          {/* Active Status Container */}
          <div className="flex items-center bg-dark-1 justify-center px-2 border-[#1f1f1f] border-[1px] text-xs rounded-lg h-8 w-24">
            {isPremium === "Premium" ? (
              <>
                <svg
                  className="h-5 w-5 text-orange-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="ml-1 text-orange-500 font-semibold text-[10px]">Not Active</span>
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 text-[#29D56F]" strokeWidth="2.5" />
                <span className="ml-1 text-secondary-text font-semibold">Active</span>
              </>
            )}
          </div>
        </div>

        {/* Bottom Section: Activate Button or License Key Info */}
        <div className="flex items-end">
          {isPremium === "Premium" ? (
            // Activate Button for Free Users
            <Dialog>
              <DialogTrigger asChild>
                <button
                  className="relative text-white font-semibold text-xs px-4 py-2 rounded-xl h-10 mt-6 transition w-full flex items-center justify-center hover:scale-105  
                  border-[#08070C] border-[4px] shadow-[0_0_0_2px_#3E4949] text-md
                  bg-[linear-gradient(to_right,_#000000_0%,_#1A1A1F_150%)] hover:bg-[linear-gradient(to_right,_#000000_0%,_#1F1F25_150%)]"
                >
                  <Lock className="h-4 w-4 mr-2" strokeWidth={2.5} />
                  Activate license
                </button>
              </DialogTrigger>

              <DialogContent className="sm:max-w-[425px] shad-dialog">
                <DialogHeader>
                  <DialogTitle className="text-white flex items-center gap-2">
                    <Key className="h-5 w-5 text-purple-500" strokeWidth={2} />
                    Activate License
                  </DialogTitle>
                  <DialogDescription className="text-gray-400">
                    Enter your license key to unlock premium features.
                  </DialogDescription>
                </DialogHeader>

                {/* License Key Input */}
                <div className="mt-4">
                  <label htmlFor="licenseKey" className="text-sm text-gray-400">
                    License Key
                  </label>
                  <input
                    id="licenseKey"
                    type="text"
                    value={licenseKey}
                    onChange={(e) => setLicenseKey(e.target.value)}
                    className="w-full mt-2 px-4 py-2 bg-[#1A1A1F] border border-[#252525] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Paste your license key here"
                    disabled={iskeyLoading || isActivated}
                  />
                </div>

                {/* Help Text */}
                <div
                  className="flex items-center gap-1 cursor-pointer"
                  onClick={() => openInBrowser("https://discord.gg/elitetweaks")}
                >
                  <div className="mt-2 flex items-center gap-2  text-blue-400 text-[11px]">
                    <HelpCircle className="h-4 w-4" strokeWidth={2} />
                    <span>Need help?</span>
                  </div>
                </div>

                {/* Activation Button */}
                <DialogFooter className="mt-4">
                  <button
                    onClick={handleActivate}
                    disabled={iskeyLoading || isActivated}
                    className="shad-button_accent w-full flex items-center justify-center px-4 py-2 text-white font-semibold rounded-lg"
                  >
                    {isLoading ? (
                      <>
                        <Loader />
                        Checking...
                      </>
                    ) : isActivated ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Activated
                      </>
                    ) : (
                      "Activate"
                    )}
                  </button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          ) : (
            // License Key Info for Premium Users
            <div className="flex items-center bg-dark-1 justify-between px-4 border-[#1f1f1f] border-[1px] rounded-lg h-12 w-full shadow-lg cursor-pointer hover:bg-dark-2 transition-colors">
              {/* Blurred License Key */}
              <span className="font-semibold text-lg text-white blur-[3px]">ELITE-C94I2YH*****</span>

              {/* Link to License Key Info Page */}
              <div
                className="flex items-center gap-1 cursor-pointer"
                onClick={() => setIsOpen(true)}
              >
                <span className="text-[10px] text-blue-400 font-semibold">View Details</span>
                <ChevronRight className="h-4 w-4 text-blue-400" />
              </div>

              {/* Drawer */}
              <AnimatePresence>
                {isOpen && (
                  <>
                    {/* Background Overlay */}
                    <motion.div
                      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    />

                    {/* Drawer Panel */}
                    <motion.div
                      id="drawer-content"
                      className="fixed top-0 right-0 w-96 h-full bg-primary text-white rounded-md shadow-lg z-50 p-6"
                      initial={{ x: "100%" }}
                      animate={{ x: 0 }}
                      exit={{ x: "100%" }}
                      transition={{ type: "spring", stiffness: 200, damping: 25 }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.3}
                      onDragEnd={(_, info) => {
                        if (info.offset.x > 100) setIsOpen(false);
                      }}
                    >
                      {/* Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <ArrowLeft
                            className="h-5 w-5 text-white/60 cursor-pointer"
                            onClick={() => setIsOpen(false)}
                          />
                          <h2 className="text-lg font-semibold">License Details</h2>
                        </div>
                        <X
                          className="h-5 w-5 text-gray-400 hover:text-white cursor-pointer"
                          onClick={() => setIsOpen(false)}
                        />
                      </div>

                      {/* Status */}
                      <div className="flex items-center justify-between mt-4 text-sm space-x-2">
                        <div className="flex items-center space-x-1">
                          <span className="text-gray-400">Status:</span>
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-sm font-semibold text-gray-300">Active</span>
                        </div>
                        <span className="text-gray-400">Expiry: nan</span>
                        <span className="text-gray-400">Limit: ထ</span>
                      </div>

                      {/* License Key */}
                      <div className="mt-6 bg-secondary p-3 rounded-lg">
                        <p className="text-sm text-gray-400">License Key</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-sm font-mono text-gray-200">
                            ELITE-EXCLUSIVE-BADA81E-D3E64CE2
                          </span>
                          <button className="px-3 py-1 text-sm bg-accent hover:bg-gray-600 rounded-md">
                            Regenerate
                          </button>
                        </div>
                      </div>

                      {/* Activations */}
                      <div className="mt-6 bg-secondary p-3 rounded-lg">
                        <p className="text-sm text-gray-400">Activations (2)</p>
                        <div className="mt-2 space-y-2">
                          {/* Activation Item */}
                          <div className="flex justify-between items-center bg-[#19181d] p-2 rounded-lg">
                            <div>
                              <span className="text-sm font-semibold">Max's PC</span>
                              <p className="text-xs text-gray-400">Activated on 27 Sep, 22:51</p>
                            </div>
                            <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500 cursor-pointer" />
                          </div>

                          <div className="flex justify-between items-center bg-[#19181d] p-2 rounded-lg">
                            <div>
                              <span className="text-sm font-semibold">Peterbot's PC</span>
                              <p className="text-xs text-gray-400">Activated on 29 Sep, 09:52</p>
                            </div>
                            <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500 cursor-pointer" />
                          </div>
                        </div>
                      </div>

                      {/* Customer */}
                      <div className="mt-6 bg-secondary p-3 rounded-lg">
                        <p className="text-sm text-gray-400">Customer</p>
                        <div className="flex items-center mt-2 space-x-3">
                          <img
                            src="https://cdn.discordapp.com/avatars/1227997492629737577/74dde5ccdfd60af1a8f7698d74f35234.png?size=1024"
                            alt="Avatar"
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <span className="text-sm font-semibold">PRDGY_Aceツグ</span>
                            <p className="text-xs text-gray-400">Atlanta, United States</p>
                          </div>
                        </div>
                      </div>

                      {/* Product */}
                      <div className="mt-6 bg-secondary p-3 rounded-lg">
                        <p className="text-sm text-gray-400">Product</p>
                        <div className="flex items-center mt-2 space-x-3">
                          <img
                            src="../assets/icons/exclusive.png"
                            alt="Product Logo"
                            className="w-14 h-14 rounded-xs"
                          />
                          <div>
                            <span className="text-sm font-semibold">Elite PC Optimizer - Exclusive Plan</span>
                            <p className="text-xs text-gray-400">Unlimited License</p>
                          </div>
                        </div>
                      </div>

                      {/* Log */}
                      <div className="mt-6 bg-secondary p-3 rounded-lg">
                        <p className="text-sm text-gray-400">Log</p>
                        <div className="mt-2 space-y-2">
                          <p className="text-xs text-gray-400">
                            ✅ Max's PC activated on 29 Sep, 09:52
                          </p>
                          <p className="text-xs text-gray-400">
                            ❌ Peterbot's PC deactivated on 19 Sep, 09:58
                          </p>
                          <p className="text-xs text-gray-400">
                            ✅ Max's PC activated on 27 Sep, 22:51
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    )}
    </nav>
  );
  
};

export default RightSidebar;
