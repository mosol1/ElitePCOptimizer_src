
import wmi
import random
#import GPUtil
from datetime import datetime
import re
import concurrent.futures
from ctypes import wintypes
import ctypes
import os
# Load the DLL
dll_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), r"C:\Program Files\EliteOptimizer\systeminfo.dll")

try:
    systeminfo = ctypes.CDLL(dll_path)
    print("DLL loaded successfully.")
except OSError as e:
    print(f"Failed to load DLL: {e}")
    exit(1)
# Load the DLL

# Set return type to ensure proper decoding
systeminfo.GetMotherboardUUID.restype = ctypes.c_wchar_p
systeminfo.GetPCName.restype = ctypes.c_wchar_p
systeminfo.GetBIOSSerial.restype = ctypes.c_wchar_p
systeminfo.GetDiskSerial.restype = ctypes.c_wchar_p

# Call functions
print("Motherboard UUID:", systeminfo.GetMotherboardUUID())
print("PC Name:", systeminfo.GetPCName())
print("BIOS Serial Number:", systeminfo.GetBIOSSerial())
print("Disk Serial Number:", systeminfo.GetDiskSerial())
