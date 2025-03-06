import { ScanSearch, Trash2, Shield, Package, AlertCircle, Check, X } from "lucide-react";
import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

// Define the type for a bloatware app
interface BloatwareApp {
  id: string;
  name: string;
  description: string;
  risk: string;
}

export const Debloat = () => {
  const BACKEND_URL = "http://127.0.0.1:9383";
  const [scanning, setScanning] = useState(true);
  const [selectedApps, setSelectedApps] = useState<number[]>([]);
  const [lastScan, setLastScan] = useState("2024-03-14");
  const [progress, setProgress] = useState(0);
  const [bloatwareApps, setBloatwareApps] = useState<BloatwareApp[]>([]); // Typed state
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  // Initial load: Fetch debloat_config without logging the scan
  useEffect(() => {
    handleInitialLoad();
  }, []);

  const handleInitialLoad = async () => {
    setScanning(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    try {
      console.log("Fetching debloat config on initial load...");
      const response = await fetch(`${BACKEND_URL}/api/tweaks/debloat/debloat_config`);
      if (!response.ok) {
        throw new Error(`Failed to fetch debloat config: ${response.statusText}`);
      }
      const data = await response.json();
      console.log("Fetched data:", data);
      setBloatwareApps(data.apps);
      setLastScan(data.last_scan_date); // Set last scan date from the response
    } catch (error) {
      console.error("Error fetching debloat config:", error);
      toast({
        title: "Error",
        description: "Failed to fetch debloat config.",
        variant: "destructive",
      });
    } finally {
      clearInterval(interval);
      setScanning(false);
      setProgress(100);
    }
  };

  // Handle scan when the "Scan Now" button is clicked
  const handleScan = async () => {
    setScanning(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    try {
      console.log("Fetching debloat config on scan button click...");
      const response = await fetch(`${BACKEND_URL}/api/tweaks/debloat/debloat_config`);
      if (!response.ok) {
        throw new Error(`Failed to fetch debloat config: ${response.statusText}`);
      }
      const data = await response.json();
      console.log("Fetched data:", data);
      setBloatwareApps(data.apps);

      // Log the scan
      const logResponse = await fetch(`${BACKEND_URL}/debloat/scan_log`, {
        method: "POST",
      });
      if (!logResponse.ok) {
        throw new Error("Failed to log scan");
      }
      const logData = await logResponse.json();
      setLastScan(logData.last_scan_date);

      // Show success toast
      toast({
        title: "Success",
        description: "Scan completed successfully!",
      });
    } catch (error) {
      console.error("Error fetching debloat config:", error);
      toast({
        title: "Error",
        description: "Failed to fetch debloat config.",
        variant: "destructive",
      });
    } finally {
      clearInterval(interval);
      setScanning(false);
      setProgress(100);
    }
  };

  const toggleSelection = (id: number) => {
    setSelectedApps((prev) =>
      prev.includes(id) ? prev.filter((appId) => appId !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = async () => {
    setDeleting(true);
    try {
      const appIdsToDelete = selectedApps.map((index) => bloatwareApps[index].id);
      console.log("Deleting apps:", appIdsToDelete);

      const response = await fetch(`${BACKEND_URL}/tweaks/debloat/delete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ app_ids: appIdsToDelete }),
      });

      if (!response.ok) {
        throw new Error("Failed to delete selected apps");
      }

      await handleScan();
      setSelectedApps([]);

      // Show success toast
      toast({
        title: "Success",
        description: "Selected apps deleted successfully!",
      });
    } catch (error) {
      console.error("Error deleting selected apps:", error);

      // Show error toast
      toast({
        title: "Error",
        description: "Failed to delete selected apps.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteApp = async (appId: string) => {
    try {
      console.log("Deleting app:", appId);
      const response = await fetch(`${BACKEND_URL}/tweaks/debloat/delete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ app_ids: [appId] }),
      });

      if (!response.ok) {
        throw new Error("Failed to delete app");
      }

      await handleScan();

      // Show success toast
      toast({
        title: "Success",
        description: "App deleted successfully!",
      });
    } catch (error) {
      console.error("Error deleting app:", error);

      // Show error toast
      toast({
        title: "Error",
        description: "Failed to delete app.",
        variant: "destructive",
      });
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case "low":
        return "text-green-500";
      case "medium":
        return "text-yellow-500";
      case "high":
        return "text-red-500";
      default:
        return "text-gray-500";
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="flex items-center h-40 bg-secondary border border-secondary-border rounded-lg p-6 relative">
        <div className="w-36 h-full flex items-center justify-center rounded-lg border border-white/20 bg-black bg-opacity-20 backdrop-blur-md shadow-lg">
          <Shield className="w-20 h-20 text-[#8884d8]" />
        </div>

        <div className="ml-6 flex flex-col justify-center flex-grow">
          <h1 className="text-2xl font-bold">Windows Debloater</h1>
          <p className="text-gray-400 mt-2">
            Remove unnecessary applications to optimize your system
          </p>
        </div>

        <div className="flex flex-col items-end justify-center gap-2">
          <button
            onClick={handleScan}
            disabled={scanning}
            className="shad-button_accent text-white font-semibold px-6 py-3 rounded-lg transition duration-300 flex items-center gap-2 disabled:opacity-50"
          >
            <ScanSearch className="w-5 h-5" />
            {scanning ? "SCANNING..." : "SCAN NOW"}
          </button>
          <p className="text-xs text-gray-400">Last Scan: {lastScan || "Never"}</p>
        </div>
      </div>

      {/* Loading Overlay */}
      {scanning && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-secondary border border-secondary-border p-6 rounded-lg text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8884d8] mx-auto mb-4"></div>
            <p className="text-lg font-semibold">Scanning your system...</p>
            <div className="w-64 h-2 bg-gray-700 rounded-full mt-4 overflow-hidden">
              <div
                className="h-full bg-[#8884d8] rounded-full"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Content Section (Hidden During Scan) */}
      {!scanning && (
        <>
          {/* Tabs */}
          <div className="flex gap-4 border-b border-gray-700">
            <button
             // onClick={() => setActiveTab('apps')}
              className={`px-4 py-2 font-medium transition-colors text-[#8884d8] border-b-2 border-[#8884d8]`}
                //${
               // 'apps' === 'apps'
                //</div>  ? 'text-[#8884d8] border-b-2 border-[#8884d8]'
                 // : 'text-gray-400 hover:text-gray-200'
              //}`}
            >
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                Bloatware Apps
              </div>
            </button>
          </div>

          <div className="secondary-frame-container rounded-lg p-6">
            <div className="mb-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold">Installed Bloatware</h2>
                <span className="shad-button_accent text-xs px-2 py-1 rounded-full">
                  {bloatwareApps.length} items
                </span>
              </div>

              <button
                onClick={handleDeleteSelected}
                disabled={selectedApps.length === 0 || deleting}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition duration-300 flex items-center gap-2 disabled:opacity-50"
              >
                {deleting ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <Trash2 className="w-5 h-5" />
                )}
                Remove Selected ({selectedApps.length})
              </button>
            </div>

            {/* Add the custom scrollbar container */}
            <div className="h-[300px] overflow-y-auto custom-scrollbar">
              <div className="space-y-2">
                {bloatwareApps.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 rounded-lg border border-white/20 bg-[#000000] bg-opacity-20 backdrop-blur-md opacity-90 shadow-lg transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="checkbox"
                        checked={selectedApps.includes(index)}
                        onChange={() => toggleSelection(index)}
                        className="w-5 h-5 rounded border-gray-600 text-[#332f85] focus:ring-[#8884d8]"
                      />
                      <div>
                        <h3 className="font-medium">{item.name}</h3>
                        <p className="text-sm text-gray-400">{item.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className={`flex items-center gap-1 ${getRiskColor(item.risk)}`}>
                        <AlertCircle className="w-3 h-3" />
                        <span className="text-xs">{item.risk} Risk</span>
                      </div>
                      <div className="flex gap-2">
                        {item.risk !== "High" && (
                          <button
                            onClick={() => handleDeleteApp(item.id)}
                            className="p-2 hover:bg-red-500/10 rounded-full transition-colors"
                          >
                            <Trash2 className="w-5 h-5 text-red-500" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Info Section */}
          <div className="grid grid-cols-2 gap-4">
            <div className="secondary-frame-container p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Check className="w-5 h-5 text-green-500" />
                <h3 className="font-medium">Safe to Remove</h3>
              </div>
              <p className="text-sm text-gray-400">
                Apps marked with low risk can be safely removed without affecting system stability.
              </p>
            </div>
            <div className="secondary-frame-container p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <X className="w-5 h-5 text-red-500" />
                <h3 className="font-medium">Exercise Caution</h3>
              </div>
              <p className="text-sm text-gray-400">
                High-risk items may be essential for certain Windows functions. Review carefully before removal.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Debloat;