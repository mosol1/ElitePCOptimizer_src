import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentWindow, LogicalSize } from '@tauri-apps/api/window'; // Import LogicalSize

const BACKEND_URL = "http://127.0.0.1:9383";

const Loader = () => {
  const [loadingText, setLoadingText] = useState('Checking for updates');
  const navigate = useNavigate();

  // Memoize the texts array to avoid recreating it on every render
  const texts = useMemo(() => [
    'Checking for updates',
    'Loading resources',
    'Almost ready',
    'Starting up'
  ], []);

  // Function to resize the Tauri window
  const resizeWindow = async (width: number, height: number) => {
    try {
      const appWindow = getCurrentWindow();
      // Use LogicalSize to set the window size
      await appWindow.setSize(new LogicalSize(width, height));
    } catch (error) {
      console.error("Failed to resize window:", error);
    }
  };

  // Function to center the Tauri window
  const centerWindow = async () => {
    try {
      const appWindow = getCurrentWindow();
      await appWindow.center(); // Center the window on the screen
    } catch (error) {
      console.error("Failed to center window:", error);
    }
  };

  const checkAuthenticationStatus = useCallback(async () => {
    try {
      const response = await fetch(
        BACKEND_URL + "/api/check_file_exists?file_path=C:/Program Files/EliteOptimizer/user_data.json"
      );
      const data = await response.json();

      if (response.ok && data.exists) {
        navigate("/dashboard");
      } else {
        navigate("/landing");
        console.log("Authentication failed");
      }
    } catch (error) {
      console.error("Failed to check authentication status:", error);
      navigate("/landing");
    }
  }, [navigate]);
  useEffect(() => {
    let currentIndex = 0;
    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % texts.length;
      setLoadingText(texts[currentIndex]);
    }, 2000);
  
    resizeWindow(400, 500);
  
    centerWindow();
  
    // Delay the authentication check by 5 seconds
    const authTimeout = setTimeout(() => {
      checkAuthenticationStatus();
    }, 10000);
  
    return () => {
      clearInterval(interval);
      clearTimeout(authTimeout); 
      resizeWindow(1550, 870); 
      centerWindow();
    };
  }, [checkAuthenticationStatus, texts]);
  

  return (
    <div className="fixed inset-0 bg-[#08070C] flex flex-col items-center justify-center overflow-hidden">
      {/* Animated background particles */}
      <div className="absolute inset-0">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-purple-500/30 rounded-full animate-particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.5}s`
            }}
          />
        ))}
      </div>

      {/* Background gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-transparent pointer-events-none animate-pulse-slow" />
      
      {/* Rotating circles background */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-48 h-48 border border-purple-500/20 rounded-full animate-spin-slow" />
        <div className="absolute w-64 h-64 border border-purple-500/10 rounded-full animate-spin-reverse" />
      </div>

      {/* Icon container with enhanced animations */}
      <div className="relative">
        {/* Glowing background effect */}
        <div className="absolute inset-0 bg-purple-500/20 blur-xl animate-pulse rounded-full" />
        
        {/* Rotating glow effect */}
        <div className="absolute -inset-4 bg-gradient-to-r from-purple-500/0 via-purple-500/30 to-purple-500/0 animate-rotate blur-lg" />
        
        {/* Main icon */}
        <img 
          src="/assets/icons/logos/logo.png" 
          alt="Lightning Bolt"
          className="w-20 h-20 relative animate-float filter brightness-110 hover:scale-110 transition-transform duration-300"
        />
      </div>

      {/* Loading text with enhanced typewriter effect */}
      <div className="mt-8 text-white/90 text-xl font-medium tracking-wide relative">
        <span className="animate-fade-in bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
          {loadingText}
        </span>
        <span className="animate-blink ml-1">...</span>
      </div>

      {/* Enhanced progress bar */}
      <div className="mt-8 w-64 relative">
        <div className="absolute inset-0 bg-purple-500/20 blur-md animate-pulse" />
        <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
          <div className="h-full w-full bg-gradient-to-r from-purple-500 via-purple-300 to-purple-500 animate-progress rounded-full" />
        </div>
      </div>

      {/* Corner decorations */}
      {[...Array(4)].map((_, i) => (
        <div
          key={i}
          className="absolute w-24 h-24 border-t border-l border-purple-500/20 animate-corner-rotate"
          style={{
            top: i < 2 ? '20px' : 'auto',
            bottom: i >= 2 ? '20px' : 'auto',
            left: i % 2 === 0 ? '20px' : 'auto',
            right: i % 2 === 1 ? '20px' : 'auto',
            transform: `rotate(${i * 90}deg)`,
            animationDelay: `${i * 0.2}s`
          }}
        />
      ))}
    </div>
  );
};

export default Loader;