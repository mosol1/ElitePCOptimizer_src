//import Bottombar from "@/components/shared/Bottombar"
//import Leftsidebar from "@/components/shared/LeftSidebar"
import Leftsidebar from "@/components/shared/LeftSidebar";
import RightSidebar from "@/components/shared/RightSidebar";
import Titlebar from "@/components/shared/Titlebar";

import { Outlet } from "react-router-dom"


const RootLayout = () => {

  return (
    <div className="w-full h-screen flex flex-col bg-background">
      {/* Titlebar */}
      <Titlebar />

      {/* Main Content Area */}
      <div className="flex flex-1 h-full">
        {/* Left Sidebar */}
        <Leftsidebar />

        {/* Main Content */}
        <section className="flex-1 h-full overflow-auto">
          <Outlet />
        </section>

        {/* Right Sidebar */}
        <RightSidebar/> 
      </div>
    </div>
  );
};

export default RootLayout;