import { useEffect, useState, useCallback } from 'react';
import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import Titlebar from '@/components/shared/Titlebar';
import { useToast } from "@/hooks/use-toast";

const AuthLayout = () => {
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
  return (
    <>
      {isAuthenticated ? (
        <Navigate to="/dashboard" replace /> // Redirect if authenticated
      ) : (
        <div className="h-screen w-screen flex flex-col justify-center items-center text-white overflow-hidden">
          <Titlebar className="mt-0 mb-0" />
          {/* Blurred Background */}
          <div
            className="absolute top-0 left-0 w-full h-full bg-cover bg-center mt-10"
            style={{
              backgroundImage: 'url(/assets/images/gaming_arena.png)',
              filter: 'blur(8px) brightness(0.5)',
              zIndex: -1,
              border: 'none',
              clipPath: 'inset(0)',
            }}
          />
          <section className="flex flex-1 justify-center items-center flex-col py-10">
            <Outlet />
          </section>
        </div>
      )}
    </>
  );
};

export default AuthLayout;
