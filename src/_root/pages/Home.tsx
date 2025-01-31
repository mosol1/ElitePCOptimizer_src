import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator";
import { ChevronRight, Gamepad, HardDrive, Wifi } from "lucide-react";

const Home = () => {
  const BACKEND_URL = "http://127.0.0.1:9383";
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [displayedProgress, setDisplayedProgress] = useState(0);
  const [optimizations, setOptimizations] = useState({ dwordCount: 0, totalOptimizations: 0 });
  const [username, setUsername] = useState("");
  const [cpu_info, setCpu_info] = useState("");
  const [gpuUsage, setGpuUsage] = useState(""); // Default GPU usage for testing
  const [gpu_info, setGpu_info] = useState("");
  const [disk_usage, setDiskUsage] = useState("");
  const [disk_read, setDiskRead] = useState("");
  const [disk_write, setDiskWrite] = useState("");
  const [cores_info, setCores_info] = useState("");
  const [threads_info, setThreads_info] = useState("");
  const [vram_info, setVram_info] = useState("");
  const [hyperThreadingStatus, setHyperThreadingStatus] = useState("Loading...");
  const [disk_info, setDisk_info] = useState(""); // New state for disk info
  const [drive_path, setDrive_path] = useState(""); // New state for disk info
  const [adapter_type, setAdapter_type] = useState(""); // New state for adapter type
  const [adapter_name, setAdapter_name] = useState(""); // New state for adapter name
  const [upload_speed, setUpload_speed] = useState(""); // New state for upload speed
  const [download_speed, setDownload_speed] = useState(""); // New state for download speed
  const [NetworkUsage, setNetworkUsage] = useState(""); // New state for download speed
  
  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/api/progress`);
        if (response.status === 200) {
          const { dwordCount, totalOptimizations, percentage } = response.data;
          setProgress(Math.min(100, Math.max(0, percentage || 0)));
          setOptimizations({ dwordCount, totalOptimizations });
        }
      } catch (error) {
        console.error("Error fetching progress:", error);
      }
    };

    const fetchUserInfo = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/api/user_info`);
        if (response.status === 200) {
          setUsername(response.data.display_name || "User");
        }
      } catch (error) {
        console.error("Error fetching user info:", error);
      }
    };

    const fetchPcInfo = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/api/pc_info`);
        if (response.status === 200) {
          setCpu_info(response.data.cpu || "Cpu");
          setCores_info(response.data.cores || "cores");
          setThreads_info(response.data.threads || "threads");
          setGpu_info(response.data.gpu || "Gpu");
          setVram_info(response.data.vram || "0 MB");
          setDisk_info(response.data.disk_info || "Disk info");
          setDrive_path(response.data.drive_path || "Drive Path");   
        }
      } catch (error) {
        console.error("Error fetching user info:", error);
      }
    };


    fetchProgress();
    fetchUserInfo();
    fetchPcInfo();
  }, []);
  useEffect(() => {
    const fetchUsage = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/api/usage_data`);
        if (response.status === 200) {
          setGpuUsage(response.data.gpu_usage || 0);
          setDiskUsage(response.data.disk_usage.percent || 0);
          setDiskRead(response.data.disk_usage.read_speed || 0);
          setDiskWrite(response.data.disk_usage.write_speed || 0);
          setAdapter_type(response.data.network_usage.type || "Adapter Type");
          setAdapter_name(response.data.network_usage.active_adapter || "Adapter Name");
          setUpload_speed(response.data.network_usage.upload_speed || "0.00 bps");
          setDownload_speed(response.data.network_usage.download_speed || "0.00 bps");
          setNetworkUsage(response.data.network_usage.percent_usage || 0);
        }
      } catch (error) {
        console.error("Error fetching usage data:", error);
      }
    };

    const UsageInterval = setInterval(() => {
      fetchUsage();
    }, 1000);
  
    return () => clearInterval(UsageInterval);
  }, []);

  // Smooth animation for progress circle and optimizations
  useEffect(() => {
    const animationSpeed = 1;
    const animationInterval = 20;

    const animate = setInterval(() => {
      setDisplayedProgress((prev) => {
        if (prev < progress) {
          return Math.min(prev + animationSpeed, progress);
        } else if (prev > progress) {
          return Math.max(prev - animationSpeed, progress);
        } else {
          clearInterval(animate);
          return prev;
        }
      });
    }, animationInterval);

    return () => clearInterval(animate);
  }, [progress]);



  const formatSpeed = (speed) => {
    if (speed < 1) {
      speed = (speed * 1024).toFixed(1);  
      return `${speed} KB/s`;
    } else {
      // Otherwise, show in MB/s
      return `${speed.toFixed(1)} MB/s`;
    }
  };
  useEffect(() => {
    if (cores_info && threads_info) {
      setHyperThreadingStatus(
        cores_info === threads_info
          ? "Hyper-Threading is Disabled"
          : "Hyper-Threading is Enabled"
      );
    }
  }, [cores_info, threads_info]);

  useEffect(() => {
    const animationSpeed = 1;
    const animationInterval = 20;

    const animate = setInterval(() => {
      setDisplayedProgress((prev) => {
        if (prev < progress) {
          return Math.min(prev + animationSpeed, progress);
        } else if (prev > progress) {
          return Math.max(prev - animationSpeed, progress);
        } else {
          clearInterval(animate);
          return prev;
        }
      });
    }, animationInterval);

    return () => clearInterval(animate);
  }, [progress]);

  const radius = 50;
  const strokeWidth = 10;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const offset = circumference * (1 - displayedProgress / 100);

  return (
    <div className="flex flex-col h-full py-5">
      <div className="relative flex flex-col w-500 h-40 mt-16 ml-6 mr-6 secondary-frame-container rounded-lg shadow-lg p-6">
        {/* Content Container */}
        <div className="flex flex-col space-y-2">
          {/* User Welcome Message */}
          <h2 className="text-lg font-bold">Welcome Back, {username || "loading..."}</h2>
          {/* Applied Optimizations Text */}
          <p className="text-xs font-semibold text-[#959595]">
            You have applied{" "}
            <span className="text-[#C6A3FF]">
              {optimizations.dwordCount}/{optimizations.totalOptimizations}
            </span>{" "}
            optimizations. Make sure to check out the remaining.
          </p>
        </div>
  
        {/* Progress Circle */}
        <div className="absolute top-1/2 right-6 transform -translate-y-1/2 w-25 h-28">
          <svg
            className="w-full h-full rotate-[-90deg]"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="-10 -10 120 120"
          >
            <defs>
              <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow
                  dx="0"
                  dy="4"
                  stdDeviation="6"
                  floodColor="rgba(126, 106, 163, 1)"
                  floodOpacity="1"
                />
              </filter>
            </defs>
            {/* Background Circle */}
            <circle
              cx="50"
              cy="50"
              r={normalizedRadius}
              fill="none"
              stroke="#0B0A10"
              strokeWidth={strokeWidth}
            />
            {/* Progress Circle with Shadow */}
            <circle
              cx="50"
              cy="50"
              r={normalizedRadius}
              fill="none"
              stroke="#AF89EC"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ filter: "url(#shadow)" }}
            />
          </svg>
          {/* Text Centered Inside Circle */}
          <div className="absolute inset-0 flex items-center justify-center text-white font-bold text-lg">
            {Math.round(displayedProgress)}%
          </div>
        </div>
  
        {/* Button */}
        <button
          className="shad-button_primary mt-7 px-5 py-3 text-xs h-[40px] w-[100px] font-extrabold text-accent-text whitespace-nowrap motion-preset-bounce hover:scale-105"
          onClick={() => navigate("/tweaks")}
        >
          <span className="animate-ping absolute top-0 right-0 inline-flex h-3 w-3 rounded-full bg-[#AF89EC] opacity-75"></span>
          Goto Tweaks
        </button>
      </div>
  
      {/* Flex Container for Two Frames */}
      <div className="flex flex-col mt-16 ml-6 mr-6">
        <div className="flex space-x-6 bg-none p-4 rounded-lg shadow-lg">
        
          {/* First Box */}
          <div className="flex-grow flex flex-col h-40 secondary-frame-container rounded-lg shadow-lg p-4 items-start">
            <p className="font-bold mb-3 flex text-xs items-center text-[#959595]">
              <img src="/assets/icons/gpu.png" alt="gpu" className="w-5 h-5 mr-2" />
              GPU Usage
            </p>
            <h2 className="text-md font-bold mb-2 flex">{gpuUsage}%</h2>
            <p className="text-xs font-semibold text-secondary-text flex justify-center">
              {gpu_info || "loading..."}
            </p>
            <p className="text-xs font-semibold text-secondary-text flex justify-center">(10°C)</p>
            <div className="w-full bg-[#0B0A10]/80 rounded-full h-1.5 mt-auto">
              <div className="bg-[#7e1780] h-1.5 rounded-full" style={{ width: `${gpuUsage}%` }}></div> {/* Dynamically updated */}
            </div>
          </div>
          {/* Second Box */}
          <div className="flex-grow flex flex-col h-40 secondary-frame-container rounded-lg shadow-lg p-4">
            <p className="font-bold mb-2 flex text-xs items-center text-[#959595]">
              <HardDrive color="#00E1FF" className="mr-2 w-5 h-5" />
              Disk Monitor
            </p>
            <h2 className="text-md font-bold mb-2 flex">{disk_usage}%</h2>
            <p className="text-xs font-semibold text-secondary-text flex justify-start">
              {drive_path || "Loading..."}
            </p>
            <p className="text-xs font-semibold text-secondary-text flex justify-start">
              R: {formatSpeed(disk_read)} W: {formatSpeed(disk_write)}
            </p>
            <p className="text-xs font-semibold text-secondary-text flex justify-start">
              {disk_info || "Loading..."}
            </p>
            {/* Progress Bar */}
            <div className="w-full bg-[#0B0A10]/80 rounded-full h-1.5 mt-auto">
              <div className="bg-[#00E1FF] h-1.5 rounded-full" style={{ width: `${disk_usage}%` }}></div>
            </div>
          </div>


          {/* Third Box */}
          <div className="flex-grow flex flex-col h-40 secondary-frame-container rounded-lg shadow-lg p-4">
            <p className="font-bold mb-2 flex text-xs items-center text-[#959595] ">
            <Wifi color="#C1712E" className="mr-2 w-5 h-5" />
              Network Activity
            </p>
            <h2 className="text-md font-bold mb-2 flex">{NetworkUsage}%</h2>
            <p className="text-xs font-semibold text-secondary-text flex justify-center">
              {adapter_type || "loading..."} 
            </p>
            <p className="text-xs font-semibold text-secondary-text flex justify-center">
              {adapter_name}
            </p>
            <p className="text-xs font-semibold text-secondary-text flex justify-center">
            ↓ {upload_speed} | ↑ {download_speed} 
            </p>
            {/* Progress Bar */}
            <div className="w-full bg-[#0B0A10]/80 rounded-full h-1.5 mt-auto">
              <div className="bg-[#C1712E] h-1.5 rounded-full" style={{ width: `${disk_usage}%` }}></div>
            </div>
          </div>

        </div>
      </div>


  
{/* Game Mode Display*/}
<div className="mt-grow flex flex-col mt-[75px] ml-6 mr-6">
  <div className="flex-grow relative flex h-60 bg-secondary rounded-lg shadow-lg p-4 border-secondary-border border-[1px] py-2 flex-col">
    {/* Game Mode Header */}
    <div className="flex flex-row items-center justify-between">
      {/* Icon + Text (Aligned to Left) */}
      <div className="flex items-center">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg shadow-2xl bg-dark-1 border-[#1f1f1f] border-[1px]">
          <Gamepad color="#00E1FF" className="w-6 h-6" />
        </div>
        <span className="text-md font-bold ml-2">Game Mode</span>
      </div>

      <div className="flex items-center gap-1">
        <span className="text-[10px] text-blue-400 font-semibold">View All</span>
        <ChevronRight className="h-4 w-4 text-blue-400" />
      </div>
    </div>
 

    {/* Game Cards Section - Aligned to Bottom */}
    <div className="flex flex-row gap-4 mt-auto">
      {/* Fortnite Card */}
      <div className="relative w-64 h-40 rounded-lg shadow-lg overflow-hidden border border-secondary-border">
        {/* Background Image with Opacity */}
        <div className="absolute inset-0 bg-cover bg-center opacity-40"
            style={{ backgroundImage: "url('/assets/images/Games/fortnite.jpg')" }}>
        </div>
        
        {/* Content */}
        <div className="absolute inset-0 p-4 flex flex-col justify-between">
          {/* Game Name and Status */}
          <div className="flex justify-between items-start">
            <div className="text-white font-bold text-sm">Fortnite</div>
            <div className="relative w-3 h-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="animate-ping absolute top-0 left-0 inline-flex h-3 w-3 rounded-full bg-green-500 opacity-75"></span>
            </div>
          </div>
          
          {/* Last Played and Play Button */}
          <div className="flex justify-between items-center">
            <div className="text-white text-xs">
              Running<br />
              <span className="text-secondary-text">Optimized</span>
            </div>
            <button className="bg-[#121116]/95 w-8 text-[#858BAC] p-1 rounded-full">
              ▶
            </button>
          </div>
        </div>
      </div>

      {/* Valorant Card */}
      <div className="relative w-64 h-40 rounded-lg shadow-lg overflow-hidden border border-secondary-border">
        {/* Background Image with Opacity */}
        <div className="absolute inset-0 bg-cover bg-center opacity-20"
            style={{ backgroundImage: "url('/assets/images/Games/valorant.jpg')" }}>
        </div>

        {/* Content */}
        <div className="absolute inset-0 p-4 flex flex-col justify-between z-10">
          {/* Game Name and Status */}
          <div className="flex justify-between items-start">
            <div className="text-white font-bold text-sm">Valorant</div>
            <div className="relative w-3 h-3">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span className="animate-ping absolute top-0 left-0 inline-flex h-3 w-3 rounded-full bg-orange-500 opacity-75"></span>
            </div>
          </div>

          {/* Last Played and Play Button */}
          <div className="flex justify-between items-center">
            <div className="text-white text-xs">
              Last Played<br />
              <span className="text-secondary-text">06/06/2024</span>
            </div>
            <button className="bg-[#121116]/95 w-8 text-[#a8a9aa] p-1 rounded-full">
              ▶
            </button>
          </div>
        </div>
      </div>

      {/* Upload Game Card */}
      <div className="flex items-center justify-center w-64 h-40 border-2 border-dashed border-gray-600 rounded-lg bg-black bg-opacity-20 p-4">
        <div className="text-gray-400 text-center">
          <span className="text-2xl">+</span>
          <p className="text-sm">Click to upload Game<br />Upload file or shortcut</p>
        </div>
      </div>
    </div>
  </div>
</div>
      

  </div>
);
};

export default Home;
