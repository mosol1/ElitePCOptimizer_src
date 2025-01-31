import React, { useEffect, useState } from 'react';
import Titlebar from '@/components/shared/Titlebar';
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

const CreateRestoreBackup = () => {
  const [progressWidth, setProgressWidth] = useState(0);
  const [isAnimationActive, setIsAnimationActive] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setProgressWidth((prevWidth) => {
        if (prevWidth >= 100) {
          clearInterval(interval); // Stop the interval when progress reaches 100%
          setIsAnimationActive(false); // Stop animations
          toast({ title: `Backup Created Successfully!` });
  
          // Wait for 2 seconds before navigating
          setTimeout(() => {
            navigate('/warning');
          }, 2000); // 2000ms = 2 seconds
  
          return 100;
        } else if (prevWidth >= 75) {
          return prevWidth + 0.2; // Slower increments as it approaches 100%
        } else if (prevWidth <= 15) {
          return prevWidth + 0.1; // Moderate increments
        }
        return prevWidth + 0.3; // Smooth increments
      });
    }, 25); // More frequent updates for higher smoothness
  
    // Cleanup on component unmount
    return () => clearInterval(interval);
  }, []);
  
  

  return (
    <div className="h-screen w-screen flex flex-col">
      <Titlebar />
      <div className="flex flex-col h-full mb-20 mt-10 mx-[400px] items-center">
        <h2 className="text-2xl font-bold mt-4">Creating a System Backup, Please Wait...</h2>
        <p className="text-sm text-secondary-text font-bold mt-4 text-center">
          This creates a backup in case anything goes wrong. You can restore your files and default settings before any changes made by this app.
        </p>
        <div className="flex items-center justify-center mt-40">
          <img src="/assets/images/Backup.png" alt="Backup" className="w-100 h-100" />
        </div>
        <div className="progress-bar-container mt-40">
          <div
            className="progress-bar"
            style={{
              width: `${progressWidth}%`,
              animation: isAnimationActive ? 'gradient-slide 8s linear infinite' : 'none',
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default CreateRestoreBackup;
