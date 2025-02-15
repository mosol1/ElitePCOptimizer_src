#include <windows.h>
#include <iostream>
#include <vector>
#include <unordered_map>
#include <thread>
#include <filesystem>
#include <unordered_set>  // For std::unordered_set
#include <mutex>          // For std::mutex and std::lock_guard
#include "GameDetector.h" // Header file for detect_installed_games()
#include "pch.h"

BOOL APIENTRY DllMain(HMODULE hModule, DWORD ul_reason_for_call, LPVOID lpReserved) {
    switch (ul_reason_for_call) {
    case DLL_PROCESS_ATTACH:
    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
    case DLL_PROCESS_DETACH:
        break;
    }
    return TRUE;
}

namespace fs = std::filesystem;

std::unordered_map<std::string, std::string> executable_names = {
    {"Valorant", "VALORANT-Win64-Shipping.exe"},
    {"Counter Strike 2", "cs2.exe"},
    {"Fortnite", "FortniteClient-Win64-Shipping.exe"},
    {"Rocket League", "RocketLeague.exe"},
    {"Call of Duty Modern Warfare", "ModernWarfare.exe"},
    {"Call of Duty Black Ops III", "BlackOps3.exe"},
    {"Apex Legends", "r5apex.exe"},
    {"Call of Duty", "cod.exe"},
    {"Overwatch", "Overwatch.exe"},
    {"Gta5", "GTA5.exe"},
    {"FiveM", "FiveM.exe"},
    {"Roblox", "RobloxPlayerLauncher.exe"},
    {"TheFinals", "Discovery.exe"},
    {"Destiny 2", "destiny2.exe"},
    {"League of Legends", "League of Legends.exe"},
    {"FallGuys", "FallGuys_client.exe"},
    {"Halo Infinite", "HaloInfinite.exe"},
    {"Minecraft", "javaw.exe"},
    {"Genshin Impact", "GenshinImpact.exe"},
    {"Dead By Daylight", "DeadByDaylight-Win64-Shipping.exe"}
};

std::unordered_set<std::string> excluded_dirs = {
    "windows", "windows.old", "$sysreset", "windows.old.000",
    "windows.old.001", "windows.old.002", "windows.old.003"
};

std::unordered_map<std::string, std::string> found_games;
std::mutex found_games_mutex;

void search_drive(const std::string& drive) {
    try {
        for (const auto& entry : fs::recursive_directory_iterator(drive, fs::directory_options::skip_permission_denied)) {
            if (entry.is_directory()) {
                std::string dir_name = entry.path().filename().string();
                if (excluded_dirs.count(dir_name)) {
                    continue;  // Skip excluded directories
                }
            }

            if (entry.is_regular_file() && entry.path().extension() == ".exe") {
                std::string filename = entry.path().filename().string();
                for (const auto& [game, exe_name] : executable_names) {
                    if (filename == exe_name) {
                        std::lock_guard<std::mutex> lock(found_games_mutex);
                        found_games[game] = entry.path().string();
                        break;
                    }
                }
            }
        }
    }
    catch (const std::exception& e) {
        std::cerr << "Error searching " << drive << ": " << e.what() << std::endl;
    }
}

std::unordered_map<std::string, std::string> detect_installed_games() {
    std::vector<std::thread> threads;

    // Clear previous results
    {
        std::lock_guard<std::mutex> lock(found_games_mutex);
        found_games.clear();
    }

    // Get available drives
    DWORD drives = GetLogicalDrives();
    for (char letter = 'A'; letter <= 'Z'; ++letter) {
        if (drives & (1 << (letter - 'A'))) {
            std::string drive = std::string(1, letter) + ":\\";
            threads.emplace_back(search_drive, drive);
        }
    }

    // Wait for all threads to complete
    for (auto& thread : threads) {
        thread.join();
    }

    return found_games;
}

int main() {
    std::unordered_map<std::string, std::string> detected_games = detect_installed_games();
    for (const auto& [game, path] : detected_games) {
        std::cout << game << " found at: " << path << std::endl;
    }
    return 0;
}

// Exported function for Python
extern "C" __declspec(dllexport) const char* get_detected_games() {
    static std::string output;
    output.clear();

    auto games = detect_installed_games();
    for (const auto& [game, path] : games) {
        output += game + " : " + path + "\n";
    }

    return output.c_str();
}
