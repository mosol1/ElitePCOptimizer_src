//import Bottombar from "@/components/shared/Bottombar"
//import Leftsidebar from "@/components/shared/LeftSidebar"
import Titlebar from "@/components/shared/Titlebar"
import { Navigate, useNavigate } from "react-router-dom"
import { useEffect, useState, useCallback} from "react";


const LandingPageLayout = () => {
  const BACKEND_URL = "http://127.0.0.1:9383";
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate(); 


    const checkAuthenticationStatus = useCallback(async () => {
      try {
        const response = await fetch(
          BACKEND_URL+"/api/check_file_exists?file_path=C:/Program Files/EliteOptimizer/user_data.json"
        );
        const data = await response.json(); 
    
        if (response.ok && data.exists) {
          setIsAuthenticated(true);
          navigate("/dashboard");
        } else {
          console.warn("File does not exist or authentication failed");
        }
      } catch (error) {
        console.error("Failed to check authentication status:", error);
      }
    }, [navigate]);
    
    useEffect(() => {
      checkAuthenticationStatus();
    }, [checkAuthenticationStatus]);

// Prevent right-click context menu globally
      /*
  useEffect(() => {
    const handleContextMenu = (event) => {
      event.preventDefault();
    };

    window.addEventListener("contextmenu", handleContextMenu);
    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
    };
  }, []);
*/
return (
  <>
    {isAuthenticated ? (
      <Navigate to="/dashboard" replace /> // Redirect if authenticated
    ) : (
      <div className="w-full h-screen bg-background">
        {/* Titlebar - Fixed to span full width */}
        <div className="w-full fixed top-0 left-0 z-50">
          <Titlebar />
        </div>

        {/* Main Content Area */}
        <div className="flex flex-1 pt-[4rem] bg-[#08070C] h-full">
          {/* Left Content */}
          <section className="flex-1 flex flex-col justify-center items-start px-6">
            <div className="flex flex-col items-center w-full max-w-lg">
              {/* Header */}
              <h1 className="text-3xl md:text-4xl font-bold text-white leading-snug text-center">
                Optimize Your PC For Gaming
              </h1>

              {/* Description */}
              <p className="text-sm text-secondary-text mt-4 text-center">
                Unlock your PC's True Potential with our special optimization.<br />
                Eliminate Lag, Get rid of Stutters & Latency, Boost FPS.
              </p>

              {/* Button */}
              <button
                className="shad-button_special w-[1-100px] h-[40px] mt-8 px-5 py-3 text-xs font-bold whitespace-nowrap motion-preset-bounce hover:scale-110"
                onClick={() => navigate("/CreateRestoreBackup")}
              >
                Get Started
              </button>
            </div>
          </section>

          {/* Right Background Content */}
          <div className="hidden md:block absolute bottom-0 right-0 w-[55%] h-[95.5%]">
            <div
              className="w-full rounded-l-[5%] h-full bg-cover bg-center"
              style={{
                backgroundImage: "url(/assets/images/gaming_arena.png)",
                filter: "brightness(0.4)",
                backgroundPosition: "right center",
                backgroundSize: "cover",
              }}
            />
          </div>
        </div>
      </div>
    )}
  </>
);

};

export default LandingPageLayout;
