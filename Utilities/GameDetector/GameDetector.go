/*
Elite Utility: GameDetector.dll Module
// Created: 02/26/2025
// Author: PRDGY_Aceツグ
*/

package main

/*
#include <stdlib.h>
*/
import "C"
import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync"

	"golang.org/x/sys/windows/registry"
)

// Game executables map
var executableNames = map[string]string{
	"Valorant":                    "VALORANT-Win64-Shipping.exe",
	"Counter Strike 2":            "cs2.exe",
	"Fortnite":                    "FortniteClient-Win64-Shipping.exe",
	"Rocket League":               "RocketLeague.exe",
	"Call of Duty Modern Warfare": "ModernWarfare.exe",
	"Call of Duty Black Ops III":  "BlackOps3.exe",
	"Apex Legends":                "r5apex.exe",
	"Call of Duty":                "cod.exe",
	"Overwatch":                   "Overwatch.exe",
	"Gta5":                        "GTA5.exe",
	"FiveM":                       "FiveM.exe",
	"Roblox":                      "RobloxPlayerLauncher.exe",
	"TheFinals":                   "Discovery.exe",
	"Destiny 2":                   "destiny2.exe",
	"League of Legends":           "League of Legends.exe",
	"FallGuys":                    "FallGuys_client.exe",
	"Halo Infinite":               "HaloInfinite.exe",
	"Minecraft":                   "javaw.exe",
	"Genshin Impact":              "GenshinImpact.exe",
	"Dead By Daylight":            "DeadByDaylight-Win64-Shipping.exe",
}

// Excluded directories
var excludedDirs = map[string]bool{
	"windows":         true,
	"windows.old":     true,
	"$sysreset":       true,
	"windows.old.000": true,
	"windows.old.001": true,
	"windows.old.002": true,
	"windows.old.003": true,
}

// Search function
func searchDrive(drive string, foundGames chan<- map[string]string, wg *sync.WaitGroup) {
	defer wg.Done()
	localFoundGames := make(map[string]string)

	filepath.WalkDir(drive, func(path string, d os.DirEntry, err error) error {
		if err != nil {
			return nil // Skip inaccessible files
		}

		// Skip excluded directories
		if d.IsDir() && excludedDirs[strings.ToLower(d.Name())] {
			return filepath.SkipDir
		}

		// Check if file is in executableNames
		if !d.IsDir() {
			for game, exe := range executableNames {
				if strings.EqualFold(d.Name(), exe) {
					localFoundGames[game] = path
				}
			}
		}
		return nil
	})

	foundGames <- localFoundGames
}

// Check if a registry key exists
func checkRegistryKey(path string) bool {
	_, err := registry.OpenKey(registry.CURRENT_USER, path, registry.QUERY_VALUE)
	return err == nil
}

// Check if a file path exists
func checkFilePath(path string) bool {
	_, err := os.Stat(path)
	return err == nil
}

// Detect CS2 via Steam userdata
func detectCS2(steamPathFolder string) string {
	steamPath := filepath.Join(steamPathFolder, "userdata")
	if checkFilePath(steamPath) {
		userDirectories, _ := os.ReadDir(steamPath)
		for _, dir := range userDirectories {
			if dir.IsDir() {
				configPath := filepath.Join(steamPath, dir.Name(), "730", "local", "cfg")
				if checkFilePath(configPath) {
					return configPath
				}
			}
		}
	}
	return ""
}

// Exported function to find games
//
//export FindGames
func FindGames() *C.char {
	foundGames := make(chan map[string]string)
	var wg sync.WaitGroup

	// Get all available drives (C, D, etc.)
	drives := []string{"C:\\"}

	// Start scanning drives concurrently
	for _, drive := range drives {
		wg.Add(1)
		go searchDrive(drive, foundGames, &wg)
	}

	// Wait for all searches to complete
	go func() {
		wg.Wait()
		close(foundGames)
	}()

	// Collect results from all goroutines
	combinedGames := make(map[string]string)
	for localFoundGames := range foundGames {
		for game, path := range localFoundGames {
			combinedGames[game] = path
		}
	}

	// Format results into a JSON-like output
	gameList := "{\n"
	for game, path := range combinedGames {
		gameList += fmt.Sprintf(`  "%s": "%s",`+"\n", game, path)
	}
	if len(combinedGames) > 0 {
		gameList = gameList[:len(gameList)-2] + "\n" // Remove last comma
	}
	gameList += "}"

	return C.CString(gameList)
}

func main() {}
