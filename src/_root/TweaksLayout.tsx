import Leftsidebar from "@/components/shared/LeftSidebar";
import Titlebar from "@/components/shared/Titlebar";
import SubSidebar from "@/components/shared/SubSidebar";
import { Outlet } from "react-router-dom";

const TweaksLayout = () => {
  return (
    <div className="w-full h-screen flex flex-col bg-background">
      {/* Titlebar */}
      <Titlebar />

      {/* Main Content Area */}
      <div className="flex flex-1">
        {/* Left Sidebar */}
        <Leftsidebar />

        {/* SubSidebar and Outlet */}
        <div className="flex flex-1">
          {/* Sub-Sidebar with Space and Separator */}
          <div className="w-64 pr-4"> 
            <SubSidebar />
          </div>

          {/* Vertical Separator */}
          <div className="w-[1px] bg-secondary-border shadow-lg"></div>

          {/* Main Content (Outlet) */}
          <section className="flex-1 overflow-auto p-4">
            <Outlet />
          </section>
        </div>
      </div>
    </div>
  );
};

export default TweaksLayout;
