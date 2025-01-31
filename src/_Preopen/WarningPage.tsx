import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Titlebar from '@/components/shared/Titlebar';
import { invoke } from '@tauri-apps/api/core';  // Importing invoke from Tauri API

const WarningPage = () => {
    const openInBrowser = async (url: string) => {
        try {
            console.log('Opening URL:', url);  // Debug log
            await invoke('open_url', { url });  // Using imported invoke instead of window.tauri.invoke
        } catch (err) {
            console.error('Error opening URL:', err);  // Handle potential errors
        }
    };
    
    const [isHolding, setIsHolding] = useState(false);
    const [progress, setProgress] = useState(0);
    const navigate = useNavigate();
    
    const progressInterval = useRef<NodeJS.Timeout | null>(null);

    const handleHold = () => {
        setIsHolding(true);
        if (progressInterval.current) {
            clearInterval(progressInterval.current);
        }

        progressInterval.current = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(progressInterval.current!);
                    navigate('/sign-up');
                    return 100;
                }
                return prev + 10;
            });
        }, 100);
    };

    const handleRelease = () => {
        setIsHolding(false);
        if (progressInterval.current) {
            setProgress(0);
            clearInterval(progressInterval.current);
        }
    };

    return (
        <div className="bg-background h-screen w-screen flex flex-col">
            <Titlebar />
    
            {/* Main content */}
            <div className="flex-grow flex flex-col items-center justify-start mt-16 w-full">
    
                {/* Warning header at the top center */}
                <div className="flex items-center justify-center mb-2">
                    <img src="/assets/icons/Warning.png" alt="Warning" className="w-7 h-7 mr-4" />
                    <h1 className="text-2xl font-bold">Warning</h1>
                </div>

                {/* Expanded warning frame */}
                <div className="text-left max-w-4xl p-0 rounded-lg bg-primary shadow-lg mt-10 w-full">
                    {/* List of warnings */}
                    <ul className="list-disc text-[#959595] pl-0 space-y-6 mt-20 mb-20 text-sm ml-6 leading-relaxed">
                        <li>• We don't guarantee an FPS & game performance increase.</li>
                        <li>• A system backup has already been created, but make sure to backup other important data.</li>
                        <li>• Reverse engineering/cracking of this software is strictly prohibited and would result in an auto blacklist and ban.</li>
                        <li>• By using this, you agree that Elite™ Tweaking Utilities is not responsible for any damages incurred.</li>
                        <li>• The program was designed for unmodified versions of Windows 11/10. Using custom OS's or other "tweaking software" is not supported.</li>
                        <li>• Make sure to read the description of each tweak before you apply it.</li>
                        <li>• Upgrade to Premium for the best experience for you and your PC xD.</li>
                        <li>
                            • More info at{' '}
                            <a
                                href="#"
                                onClick={(e) => {
                                    e.preventDefault(); // Prevent default behavior
                                    openInBrowser('https://elitetweaks.com/terms'); // Open in browser
                                }}
                                className="text-blue-400 underline"
                            >
                                https://elitetweaks.com/terms
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
    
            {/* Bottom Footer (Agree Button) */}
            <div className="flex flex-col items-center justify-center mt-6 mb-6">
                <p className="text-sm text-center">
                    By pressing "I agree," you accept our Terms & Conditions and agree to the EULA.
                </p>
                <div className="mt-6 flex justify-center">
                    <button 
                        className={`shad-button_special relative overflow-hidden w-32 h-10 flex items-center justify-center ${isHolding ? 'bg-gray-600' : ''}`}
                        onMouseDown={handleHold}
                        onMouseUp={handleRelease}
                        onMouseLeave={handleRelease}
                    >
                        <div 
                            className="absolute top-0 left-0 h-full bg-gray-500 transition-all" 
                            style={{ width: `${progress}%` }}
                        ></div>
                        <span className="relative z-10">I Agree</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WarningPage;
