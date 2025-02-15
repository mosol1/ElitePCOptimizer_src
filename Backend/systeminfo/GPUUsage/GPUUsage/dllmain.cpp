// dllmain.cpp : Defines the entry point for the DLL application.
#include "pch.h"
#include <windows.h>
#include <pdh.h>
#include <pdhmsg.h>
#include <iostream>
#include <thread>
#include <atomic>
#include <chrono>

#pragma comment(lib, "pdh.lib")

std::atomic<bool> running(false);
std::atomic<float> gpu3DUsage(0);
std::atomic<float> gpuCopyUsage(0);
std::atomic<float> gpuVideoEncodeUsage(0);
std::atomic<float> gpuVideoDecodeUsage(0);

void MonitorGPU() {
    PDH_HQUERY query;
    PDH_HCOUNTER counter3D, counterCopy, counterVideoEncode, counterVideoDecode;

    // Initialize PDH query
    if (PdhOpenQuery(nullptr, 0, &query) != ERROR_SUCCESS) {
        std::cerr << "Failed to open PDH query." << std::endl;
        return;
    }

    // Add counters for GPU utilization
    if (PdhAddCounter(query, L"\\GPU Engine(*)\\Utilization Percentage", 0, &counter3D) != ERROR_SUCCESS) {
        std::cerr << "Failed to add 3D counter." << std::endl;
    }
    if (PdhAddCounter(query, L"\\GPU Engine(*)\\Utilization Percentage", 0, &counterCopy) != ERROR_SUCCESS) {
        std::cerr << "Failed to add Copy counter." << std::endl;
    }
    if (PdhAddCounter(query, L"\\GPU Engine(*)\\Utilization Percentage", 0, &counterVideoEncode) != ERROR_SUCCESS) {
        std::cerr << "Failed to add Video Encode counter." << std::endl;
    }
    if (PdhAddCounter(query, L"\\GPU Engine(*)\\Utilization Percentage", 0, &counterVideoDecode) != ERROR_SUCCESS) {
        std::cerr << "Failed to add Video Decode counter." << std::endl;
    }

    while (running) {
        // Collect data
        PdhCollectQueryData(query);

        // Get counter values
        PDH_FMT_COUNTERVALUE counterValue;
        if (PdhGetFormattedCounterValue(counter3D, PDH_FMT_DOUBLE, nullptr, &counterValue) == ERROR_SUCCESS) {
            gpu3DUsage.store(static_cast<float>(counterValue.doubleValue));
            std::cout << "GPU 3D Usage: " << gpu3DUsage.load() << "%" << std::endl;
        }
        if (PdhGetFormattedCounterValue(counterCopy, PDH_FMT_DOUBLE, nullptr, &counterValue) == ERROR_SUCCESS) {
            gpuCopyUsage.store(static_cast<float>(counterValue.doubleValue));
            std::cout << "GPU Copy Usage: " << gpuCopyUsage.load() << "%" << std::endl;
        }
        if (PdhGetFormattedCounterValue(counterVideoEncode, PDH_FMT_DOUBLE, nullptr, &counterValue) == ERROR_SUCCESS) {
            gpuVideoEncodeUsage.store(static_cast<float>(counterValue.doubleValue));
            std::cout << "GPU Video Encode Usage: " << gpuVideoEncodeUsage.load() << "%" << std::endl;
        }
        if (PdhGetFormattedCounterValue(counterVideoDecode, PDH_FMT_DOUBLE, nullptr, &counterValue) == ERROR_SUCCESS) {
            gpuVideoDecodeUsage.store(static_cast<float>(counterValue.doubleValue));
            std::cout << "GPU Video Decode Usage: " << gpuVideoDecodeUsage.load() << "%" << std::endl;
        }

        // Sleep for 1 second
        std::this_thread::sleep_for(std::chrono::seconds(1));
    }

    // Clean up
    PdhCloseQuery(query);
}

extern "C" __declspec(dllexport) void StartMonitoring() {
    if (!running) {
        running = true;
        std::thread(MonitorGPU).detach();
    }
}

extern "C" __declspec(dllexport) void StopMonitoring() {
    running = false;
}

extern "C" __declspec(dllexport) float GetGPU3DUsage() {
    return gpu3DUsage.load();
}

extern "C" __declspec(dllexport) float GetGPUCopyUsage() {
    return gpuCopyUsage.load();
}

extern "C" __declspec(dllexport) float GetGPUVideoEncodeUsage() {
    return gpuVideoEncodeUsage.load();
}

extern "C" __declspec(dllexport) float GetGPUVideoDecodeUsage() {
    return gpuVideoDecodeUsage.load();
}