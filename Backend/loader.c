#include <windows.h>
#include <stdio.h>
#include <shlwapi.h> // For PathRemoveFileSpec and PathAppend
#include "embedded_binary.h" // Contains `EliteServer_exe` and `EliteServer_exe`

#pragma comment(lib, "shlwapi.lib") // Link against shlwapi.lib

// Function to create a unique subfolder in the temp directory
BOOL create_temp_subfolder(char* tempFolderPath, size_t tempFolderPathSize) {
    char tempDir[MAX_PATH];
    if (!GetTempPath(MAX_PATH, tempDir)) {
        MessageBox(NULL, "Failed to get temp directory", "Error", MB_OK | MB_ICONERROR);
        return FALSE;
    }

    srand(GetTickCount()); // Seed the random number generator
    snprintf(tempFolderPath, tempFolderPathSize, "%sEliteServer_%04d\\", tempDir, rand() % 10000);

    // Create the subfolder
    if (!CreateDirectory(tempFolderPath, NULL)) {
        if (GetLastError() != ERROR_ALREADY_EXISTS) {
            MessageBox(NULL, "Failed to create temp subfolder", "Error", MB_OK | MB_ICONERROR);
            return FALSE;
        }
    }

    return TRUE;
}

// Function to create a temporary file with the same name as the binary
BOOL create_temp_file(const unsigned char* buffer, size_t size, const char* tempFolderPath, const char* binaryName, char* tempFilePath, size_t tempFilePathSize) {
    // Construct the full path for the temporary file
    snprintf(tempFilePath, tempFilePathSize, "%s%s", tempFolderPath, binaryName);

    FILE* file = fopen(tempFilePath, "wb");
    if (!file) {
        MessageBox(NULL, "Failed to open temp file for writing", "Error", MB_OK | MB_ICONERROR);
        return FALSE;
    }

    fwrite(buffer, 1, size, file);
    fclose(file);

    return TRUE;
}

// Function to execute the binary from the temporary file
BOOL execute_temp_file(const char* tempFilePath) {
    STARTUPINFO si = {0};
    PROCESS_INFORMATION pi = {0};
    si.cb = sizeof(si);

    // Use CREATE_NO_WINDOW to hide the console window
    if (!CreateProcess(tempFilePath, NULL, NULL, NULL, FALSE, CREATE_NO_WINDOW, NULL, NULL, &si, &pi)) {
        char errorMsg[256];
        snprintf(errorMsg, sizeof(errorMsg), "Failed to create process. Error code: %lu", GetLastError());
        MessageBox(NULL, errorMsg, "Error", MB_OK | MB_ICONERROR);
        return FALSE;
    }

    // Wait for the process to finish
    WaitForSingleObject(pi.hProcess, INFINITE);

    // Cleanup process handles
    CloseHandle(pi.hProcess);
    CloseHandle(pi.hThread);

    return TRUE;
}

// Function to delete the temporary file and folder
void cleanup_temp_files(const char* tempFolderPath) {
    char tempFilePath[MAX_PATH];
    snprintf(tempFilePath, MAX_PATH, "%s*", tempFolderPath); // Delete all files in the folder

    // Delete all files in the temp folder
    WIN32_FIND_DATA findFileData;
    HANDLE hFind = FindFirstFile(tempFilePath, &findFileData);
    if (hFind != INVALID_HANDLE_VALUE) {
        do {
            if (!(findFileData.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY)) {
                char fileToDelete[MAX_PATH];
                snprintf(fileToDelete, MAX_PATH, "%s%s", tempFolderPath, findFileData.cFileName);
                DeleteFile(fileToDelete);
            }
        } while (FindNextFile(hFind, &findFileData) != 0);
        FindClose(hFind);
    }

    // Delete the temp folder itself
    RemoveDirectory(tempFolderPath);
}

// Function to check if another instance of the loader is already running
BOOL is_loader_already_running() {
    HANDLE hMutex = CreateMutex(NULL, TRUE, "EliteServerMutex");
    if (GetLastError() == ERROR_ALREADY_EXISTS) {
        // Another instance is already running
        CloseHandle(hMutex);
        return TRUE;
    }
    return FALSE;
}

// Main function to execute the embedded binary
void execute_embedded_binary(const unsigned char* buffer, size_t size, const char* binaryName) {
    char tempFolderPath[MAX_PATH];
    char tempFilePath[MAX_PATH];

    // Step 1: Check if another instance is already running
    if (is_loader_already_running()) {
        return;
    }

    // Step 2: Create a unique subfolder in the temp directory
    if (!create_temp_subfolder(tempFolderPath, MAX_PATH)) {
        return; // Exit if subfolder creation fails
    }

    // Step 3: Create a temporary file with the same name as the binary
    if (!create_temp_file(buffer, size, tempFolderPath, binaryName, tempFilePath, MAX_PATH)) {
        cleanup_temp_files(tempFolderPath); // Clean up the temp folder if file creation fails
        return;
    }

    // Step 4: Execute the binary from the temporary file
    if (!execute_temp_file(tempFilePath)) {
        cleanup_temp_files(tempFolderPath); // Clean up the temp folder if execution fails
        return;
    }

    // Step 5: Clean up the temporary files and folder
    cleanup_temp_files(tempFolderPath);
}

// Entry point
int WINAPI WinMain(HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nCmdShow) {
    // Name of the embedded binary (e.g., "myapp.exe")
    const char* binaryName = "EliteServer.exe";

    // Execute the embedded binary
    execute_embedded_binary(EliteServer_exe, EliteServer_exe_len, binaryName);
    return 0;
}