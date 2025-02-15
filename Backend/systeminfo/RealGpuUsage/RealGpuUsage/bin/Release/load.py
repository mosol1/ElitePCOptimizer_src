import ctypes
import pythoncom
import time

# Define the COM object GUID
GPU_UTIL_GUID = "{401AF325-CB56-4A5D-A08D-AD61D13377FA}"

# Load the COM library
com_lib = ctypes.windll.LoadLibrary("RealGpuUsage.dll")

# Initialize COM
pythoncom.CoInitialize()

# Create the COM object
gpu_util = pythoncom.CoCreateInstance(
    pythoncom.CLSIDFromString(GPU_UTIL_GUID),
    None,
    pythoncom.CLSCTX_INPROC_SERVER,
    pythoncom.IID_IDispatch
)

try:
    while True:
        # Call the GetGPUUtilization method
        utilization = gpu_util.GetGPUUtilization()
        print(f"GPU Utilization: {utilization}%")
        time.sleep(1)
except KeyboardInterrupt:
    print("Stopping...")
finally:
    # Clean up
    gpu_util.Dispose()
    pythoncom.CoUninitialize()