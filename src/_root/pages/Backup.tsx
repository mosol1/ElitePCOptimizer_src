import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { CloudUpload, DatabaseBackup, Download, Trash2, Loader2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const Backup = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [backupName, setBackupName] = useState("");
  const [backups, setBackups] = useState([]);
  const [filteredBackups, setFilteredBackups] = useState([]);
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [isFetchingBackups, setIsFetchingBackups] = useState(false);
  const [isApplyingBackup, setIsApplyingBackup] = useState(false);
  const [deletingBackupId, setDeletingBackupId] = useState(null); // Track which backup is being deleted
  const [applyProgress, setApplyProgress] = useState(0);
  const { toast } = useToast();
  const BACKEND_URL = "http://127.0.0.1:9383";

  // Fetch backups on component mount
  useEffect(() => {
    fetchBackups();
  }, []);

  // Filter backups whenever searchQuery or backups change
  useEffect(() => {
    const filtered = backups.filter((backup) =>
      backup.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredBackups(filtered);
  }, [searchQuery, backups]);

  // Fetch backups from the backend
  const fetchBackups = async () => {
    setIsFetchingBackups(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/Backup/fetch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      setBackups(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch backups.",
      });
    } finally {
      setIsFetchingBackups(false);
    }
  };

  // Create a new backup
  const createBackup = async () => {
    if (!backupName) {
      toast({
        title: "Error",
        description: "Please enter a backup name.",
      });
      return;
    }

    setIsCreatingBackup(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/Backup/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ backup_name: backupName }),
      });
      const data = await response.json();
      if (data.Status === "Success") {
        toast({
          title: "Success",
          description: data.Message,
        });
        fetchBackups(); // Refresh the backup list
      } else {
        toast({
          title: "Error",
          description: data.Message || "Failed to create backup.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create backup.",
      });
    } finally {
      setIsCreatingBackup(false);
      setBackupName(""); // Clear the input field
    }
  };

  // Apply a backup
  const applyBackup = async (sequenceNumber, backupName) => {
    setIsApplyingBackup(true);
    setApplyProgress(0);

    // Simulate progress (you can replace this with actual progress updates from the backend)
    const interval = setInterval(() => {
      setApplyProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 500);

    try {
      const response = await fetch(`${BACKEND_URL}/api/Backup/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sequence_number: sequenceNumber, backup_name: backupName }),
      });
      const data = await response.json();
      if (data.Status === "Success") {
        toast({
          title: "Success",
          description: data.Message,
        });
      } else {
        toast({
          title: "Error",
          description: data.Message || "Failed to apply backup.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to apply backup.",
      });
    } finally {
      setIsApplyingBackup(false);
      clearInterval(interval);
    }
  };

  // Delete a backup (frontend-only)
  const deleteBackup = (backupId) => {
    setBackups((prevBackups) => prevBackups.filter((backup) => backup.id !== backupId));
    toast({
      title: "Success",
      description: "Backup removed from the list.",
    });
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">System Backup</h1>
      </div>

      {/* Search Bar and Button */}
      <div className="flex justify-between items-center">
        <div className="flex items-center w-60 px-2 py-1 bg-transparent border border-[#4e4e4e] rounded-lg">
          <Search className="mr-2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-[rgba(255,255,255,0.5)] border-none text-xs focus:outline-none flex-1"
          />
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button type="button" className="shad-button_accent flex items-center">
              <DatabaseBackup className="mr-2" />
              Create Backup
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[400px] shad-dialog bg-[#0f0f0f] text-white rounded-xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Create Backup</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div className="flex items-center space-x-3 bg-[#202020] p-3 rounded-lg">
                <DatabaseBackup className="text-gray-400" />
                <div>
                  <p className="text-white font-medium">Backup your files.</p>
                  <p className="text-gray-400 text-sm">Make sure to back up your important files </p>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <label className="text-white text-sm font-medium">Configuration</label>
              <input
                type="text"
                placeholder="Name"
                value={backupName}
                onChange={(e) => setBackupName(e.target.value)}
                className="w-full mt-1 p-2 bg-[#1a1a1a] border border-[#333] rounded-lg text-white focus:outline-none"
              />
            </div>
            <Button
              onClick={createBackup}
              disabled={isCreatingBackup}
              className="w-full mt-4 shad-button_accent border-[1px] border-black shadow-lg rounded-lg"
            >
              {isCreatingBackup ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {isCreatingBackup ? "Creating..." : "Create Backup"}
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      {/* Backup List */}
      <div className="h-[620px] mt-14 overflow-y-auto rounded-lg custom-scrollbar space-y-4">
        {isFetchingBackups ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading backups...</span>
          </div>
        ) : filteredBackups.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span>No backups found.</span>
          </div>
        ) : (
          filteredBackups.map((backup) => (
            <div key={backup.id} className="h-20 w-full secondary-frame-container shadow-lg rounded-lg cursor-pointer hover:bg-[#141316] items-center justify-between flex p-3">
              <div className="flex items-center flex-1">
                {/* Icon */}
                <div className="flex items-center rounded-full p-2 bg-[#0f0f0f] border-[#0a0a0a] border-[3px]">
                  <CloudUpload className="text-gray-400 h-5 w-5" />
                </div>

                {/* Backup Name and Date */}
                <div className="flex flex-col ml-4 flex-1 min-w-0">
                  <span className="text-white truncate">{backup.name}</span>
                  <p className="text-gray-400 text-xs font-medium text-left">{new Date(backup.date).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Actions (Delete and Apply) */}
              <div className="flex items-center space-x-4 h-full">
                <div className="h-full w-px bg-gray-800"></div>
                <button
                  onClick={() => deleteBackup(backup.id)} // Delete the backup from the list
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
                <Dialog>
                  <DialogTrigger asChild>
                    <button className="flex items-center rounded-lg bg-[#202020] p-[5px] w-32 justify-center border-[2px] border-[#0a0a0a] hover:bg-[#18171a] shadow-lg">
                      <Download className="text-gray-400 h-5 w-5 mr-1" />
                      Apply
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[400px] shad-dialog bg-[#0f0f0f] text-white rounded-xl">
                    <DialogHeader>
                      <DialogTitle className="text-lg font-semibold">Apply Backup</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 mt-2">
                      <div className="flex items-center space-x-3 bg-[#202020] p-3 rounded-lg">
                        <DatabaseBackup className="text-gray-400" />
                        <div>
                          <p className="text-white font-medium">Warning!</p>
                          <p className="text-gray-400 text-sm">Your PC will restart after applying this backup.</p>
                        </div>
                      </div>
                      <Progress value={applyProgress} className="h-2 custom-progress" />
                    </div>
                    <Button
                      onClick={() => applyBackup(backup.id, backup.name)}
                      disabled={isApplyingBackup}
                      className="w-full mt-4 shad-button_accent border-[1px] border-black shadow-lg rounded-lg"
                    >
                      {isApplyingBackup ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : null}
                      {isApplyingBackup ? "Applying..." : "Apply Backup"}
                    </Button>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Backup;