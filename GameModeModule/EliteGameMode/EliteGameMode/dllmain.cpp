// dllmain.cpp : Defines the entry point for the DLL application.

#include <windows.h>
#include <tlhelp32.h>
#include <stdio.h>
#include "pch.h"
/*
Features:
- Detect installed Games


Game Mode Settings:
 - Empty workingsets
 - Empty modifiedpagelist
 - Empty priority0standbylist
 - Empty standbylist

 { scheduling Thread & Priority (processthreadsapi.h) }
- HIGH_PRIORITY_CLASS SetPriorityClass (0x00000080)
- SetProcessDefaultCpuSetMasks
- SetProcessDefaultCpuSets

- SetProcessPriorityBoost

- NtSetTimerResolution

(memoryapi.h) (kernel32.dll)
- SetProcessWorkingSetSize

- dwMinimumWorkingSetSize

- dwMaximumWorkingSetSize

(Dwmapi.dll)
- DwmEnableMMCSS
https://learn.microsoft.com/en-us/windows/win32/api/dwmapi/nf-dwmapi-dwmenablemmcss

*/
