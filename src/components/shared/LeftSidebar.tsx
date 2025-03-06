import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Home, Settings, Gamepad2, LogOut, DatabaseBackup } from "lucide-react"; // Import Lucide icons
import UpgradeAd from "./UpgradeAd"

const Leftsidebar = () => {
  const BACKEND_URL = "http://127.0.0.1:9383";
  const navigate = useNavigate();
  const { toast } = useToast();
  const location = useLocation(); // Get the current route
  const [isDialogOpen, setDialogOpen] = useState(false);

  // Track which menu is active
  const [activeRoute, setActiveRoute] = useState(location.pathname);

  // Update active route when location changes
  useEffect(() => {
    setActiveRoute(location.pathname);
  }, [location.pathname]);

  const handleNavigate = (route: string) => {
    setActiveRoute(route);
    navigate(route);
  };

  const logout = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/delete_file`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file_path: "C:/Program Files/EliteOptimizer/user_data.json",
        }),
      });

      if (response.ok) {
        toast({ title: "Successfully Logged out" });
      } else {
        const errorMessage = await response.text();
        toast({ title: `Operation Failed: ${errorMessage}`, className: "bg-red" });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({ title: `An error occurred: ${errorMessage}`, className: "bg-red" });
    } finally {
      navigate("/sign-in");
    }
  };

  return (
    <nav className="leftsidebar bg-secondary h-full flex flex-col justify-between py-4">
      {/* Logo */}
      <div className="motion-preset-bounce flex items-center flex-col">
        <Link to="/" className="flex gap-4 items-center">
          <img className="w-16 h-16" src="/assets/icons/logos/logoo.png" alt="logo" />
        </Link>
      </div>

      {/* Menu */}
      <div className="flex flex-col gap-3">
        {/* Dashboard */}
        <div
          className={`menu-item flex items-center gap-3 w-40 h-10 cursor-pointer rounded-lg transition text-sm px-4 ${
            location.pathname === "/dashboard"
              ? "bg-gradient-to-r from-[#24232e] via-[#8884d8]/30 to-transparent text-white"
              : "bg-none text-gray-400 hover:text-[#c5c5c5]"
          }`}
          onClick={() => navigate("/dashboard")}
        >
          <Home size={20} color={location.pathname === "/dashboard" ? "white" : "gray"} />
          Dashboard
        </div>

        {/* Backup */}
        <div className="relative flex flex-col items-start">
          <div
          className={`menu-item flex items-center gap-3 w-40 h-10 cursor-pointer rounded-lg transition text-sm px-4 ${
            location.pathname === "/backup"
              ? "bg-gradient-to-r from-[#24232e] via-[#8884d8]/30 to-transparent text-white"
              : "bg-none text-gray-400 hover:text-[#c5c5c5]"
          }`}
            onClick={() => handleNavigate("/backup")}
          >
            <DatabaseBackup size={20} color={activeRoute.startsWith("/backup") ? "white" : "gray"} />
            Backup
          </div>
        </div>

        {/* Tweaks */}
        <div className="relative flex flex-col items-start">
          <div
          className={`menu-item flex items-center gap-3 w-40 h-10 cursor-pointer rounded-lg transition text-sm px-4 ${
            location.pathname.startsWith("/tweaks")
              ? "bg-gradient-to-r from-[#24232e] via-[#8884d8]/30 to-transparent text-white"
              : "bg-none text-gray-400 hover:text-[#c5c5c5]"
          }`}
            onClick={() => handleNavigate("/tweaks")}
          >
            <Settings size={20} color={activeRoute.startsWith("/tweaks") ? "white" : "gray"} />
            Tweaks
          </div>
        </div>

        {/* Gamemode */}
        <div className="relative flex flex-col items-start">
          <div
          className={`menu-item flex items-center gap-3 w-40 h-10 cursor-pointer rounded-lg transition text-sm px-4 ${
            location.pathname.startsWith("/gamemode")
              ? "bg-gradient-to-r from-[#24232e] via-[#8884d8]/30 to-transparent text-white"
              : "bg-none text-gray-400 hover:text-[#c5c5c5]"
          }`}
            onClick={() => handleNavigate("/gamemode")}
          >
            <Gamepad2 size={20} color={activeRoute.startsWith("/gamemode") ? "white" : "gray"} />
            Gamemode
          </div>
        </div>
      </div>

      {/* Ad Banner */}
      <div className="ad-banner flex flex-col items-start justify-center w-44 h-50 bg-[#121116] border-[0.01px] border-secondary-border rounded-lg shadow-xl text-white p-4">
        <p className="font-bold text-lg mb-1">Become Pro Member</p>
        <p className="text-xs text-gray-400 mb-3">Unlock more features by upgrading</p>
        <div>
          <button
            onClick={() => setDialogOpen(true)}
            className="bg-white text-black font-extrabold text-xs px-4 py-2 rounded-xl h-10 mt-6 hover:bg-secondary-hover transition w-full flex items-center hover:scale-105  
              border border-[#121116] shadow-[0_0_0_2px_#FFFFFF] text-md"
          >
            <img className="w-4 h-4 mr-2 animate-bounce" src="/assets/icons/crown.png" alt="crown" />
            Upgrade Pro
          </button>

          <UpgradeAd isOpen={isDialogOpen} onClose={() => setDialogOpen(false)} />
        </div>
      </div>

      {/* Logout (Centered) */}
      <div className="flex justify-center">
        <div className="logout-btn w-12 h-12 bg-secondary-frame-container rounded-lg flex justify-center items-center transition">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button type="button" className="flex justify-center items-center">
                <LogOut size={20} color="white" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="shad-dialog">
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure you want to logout?</AlertDialogTitle>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="shad-dialog">Cancel</AlertDialogCancel>
                <AlertDialogAction className="shad-button_primary "onClick={logout}>Continue</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </nav>
  );
};

export default Leftsidebar;
