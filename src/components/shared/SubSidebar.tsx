import { ChartNetwork, Gauge, Globe, Settings, Trash} from "lucide-react";
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

const SubSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation(); 

  const buttonData = [
    { 
      key: "Tweaks", 
      label: "Tweaks",
      iconComponent: <Gauge size={24} />,
      path: "/tweaks"
    },
    { 
      key: "Debloat",
       label: "Win Debloater",
       iconComponent: <Trash size={24} />,
       path: "/tweaks/debloat" 
    },
    { 
      key: "Network",
       label: "Network Tweaks",
       iconComponent: <Globe size={24} />,
         path: "/tweaks/network"
         },
    { 
      key: "GameSettings",
       label: "Game Settings",
        iconComponent: <Settings size={24} />,
         path: "/tweaks/game-settings",
          pro: "/assets/icons/pro.png"
    },
    {
       key: "Fixes",
      label: "Fixes",
       icon: "/assets/icons/fixes.svg",
        path: "/tweaks/fixes"
    },
  ];

  return (
    <div>
      <div className="h-80 w-60 ml-4 mt-[40px] rounded-lg flex flex-col py-4">
        <h1 className="mb-1 font-semibold">Optimizations</h1>
        <div className="h-80 w-60 rounded-lg flex flex-col items-center justify-start py-4 px-0 p-2 space-y-3">
          {buttonData.map(({ key, label, icon, iconComponent, pro, path }) => (
            <button
              key={key}
              className={`flex flex-row gap-4 p-2 items-center justify-start rounded-lg w-full h-20 text-sm focus:outline-none ${
                location.pathname === path
                  ? "bg-gradient-to-r from-[#343244] to-transparent text-white relative after:absolute after:right-0 after:top-2 after:h-[30px] after:w-[4px] after:bg-[#8884d8] after:rounded-full box-shadow-thin"
                  : "bg-none text-gray-400"
              }`}
              onClick={() => navigate(path)}
            >
              {icon ? (
                <img
                  src={icon}
                  alt={key}
                  className="w-6 h-6"
                  style={{
                    filter:
                      location.pathname === path
                        ? "sepia(50%) saturate(4367%) hue-rotate(257deg) brightness(100%) contrast(95%)"
                        : "none",
                  }}
                />
              ) : (
                iconComponent
              )}
              {label}
              {pro && <img src={pro} alt="Pro" className="w-10 h-6 ml-auto mr-4" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SubSidebar;
