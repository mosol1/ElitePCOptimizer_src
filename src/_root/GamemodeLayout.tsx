import Leftsidebar from "@/components/shared/LeftSidebar";
import Titlebar from "@/components/shared/Titlebar";
import { Outlet } from "react-router-dom";

const GamemodeLayout = () => {
  return (
    <div className="w-full h-screen flex flex-col bg-background">
      {/* Titlebar */}
      <Titlebar />

      {/* Main Content Area */}
      <div className="flex flex-1">
        {/* Left Sidebar */}
        <Leftsidebar />

          {/* Vertical Separator */}
          <div className="w-[1px] bg-secondary-border shadow-lg"></div>

          {/* Main Content (Outlet) */}
          <section className="flex-1 overflow-auto p-4">
            <Outlet />
          </section>
        </div>
      </div>
  );
};

export default GamemodeLayout;
