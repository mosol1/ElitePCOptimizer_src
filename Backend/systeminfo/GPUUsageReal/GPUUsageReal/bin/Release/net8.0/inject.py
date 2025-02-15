
import os
import time
import sys
assembly_path1 = r"C:\Users\Solar\Desktop\elite-optimizer\Backend\systeminfo\GPUUsageReal\GPUUsageReal\bin\Release\net8.0"
sys.path.append(assembly_path1)

import clr
# Add the path to the DLL
dll_path = r"C:\Users\Solar\Desktop\elite-optimizer\Backend\systeminfo\GPUUsageReal\GPUUsageReal\bin\Release\net8.0\GPUUtilizationMonitor.dll"
clr.AddReference("GPUUtilizationMonitor")

# Import the GPUUtilization class
from GPUUtilizationMonitor import GPUUtilization

# Create an instance of the GPUUtilization class
gpu_util = GPUUtilization()

try:
    while True:
        utilization = gpu_util.GetGPUUtilization()
        print(f"GPU Utilization: {utilization}%")
        time.sleep(1)
except KeyboardInterrupt:
    print("Stopping...")
finally:
    gpu_util.Close()