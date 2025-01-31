import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
} from '@tauri-apps/plugin-notification';

interface TitlebarProps {
  className?: string;
}

let permissionGranted = await isPermissionGranted();

if (!permissionGranted) {
  const permission = await requestPermission();
  permissionGranted = permission === 'granted';
}

const Titlebar: React.FC<TitlebarProps> = ({ className }) => {
  const [appWindow, setAppWindow] = useState<Window | null>(null);

  useEffect(() => {
    const initializeWindow = async () => {
      const window = await getCurrentWindow();
      setAppWindow(window);
    };
    initializeWindow();
  }, []);

  const minimizeWindow = () => {
    appWindow?.minimize();
  };

  const closeWindow = async () => {
    sendNotification({ title: "Minimized to Tray", body: "The app is still running in the system tray." });
    // Emit a custom event to the Rust backend
    appWindow?.close();
  };

  return (
    <section
      data-tauri-drag-region
      className={clsx(
        "titlebar flex justify-between items-center px-2 bg-header mt-1 mb-1", // Default styles
        className // Merge custom styles
      )}
    >
      <div className="flex items-center gap-2">
        <img
          src="/assets/icons/logos/logo.png"
          alt="logo"
          width={18}
          height={17}
        />
        <p className="text-heading2-bold text-light-2 text-xs font-bold max-xs:hidden">
          Elite Pc Optimizer
        </p>
      </div>

      <div className="flex items-center gap-3 pr-0">
        <img
          src="/assets/icons/titlebar/min.svg"
          alt="minimize"
          width={18}
          height={18}
          className="hover:opacity-80 cursor-pointer"
          onMouseEnter={(e) => (e.currentTarget.src = '/assets/icons/titlebar/min_hover.svg')}
          onMouseLeave={(e) => (e.currentTarget.src = '/assets/icons/titlebar/min.svg')}
          onClick={minimizeWindow}
        />
        <img
          src="/assets/icons/titlebar/close.svg"
          alt="close"
          width={18}
          height={18}
          className="hover:opacity-80 cursor-pointer"
          onMouseEnter={(e) => (e.currentTarget.src = '/assets/icons/titlebar/close_hover.svg')}
          onMouseLeave={(e) => (e.currentTarget.src = '/assets/icons/titlebar/close.svg')}
          onClick={closeWindow}
        />
      </div>
    </section>
  );
};


export default Titlebar;