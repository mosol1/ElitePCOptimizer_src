// dllmain.cpp : Defines the entry point for the DLL application.
#include "pch.h"

#include <windows.h>
#include <string>
#include <vector>
#include <iostream>
#include <wbemidl.h>
#pragma comment(lib, "wbemuuid.lib")

std::wstring GetWMIValue(const std::wstring& query, const std::wstring& property) {
    HRESULT hres;
    IWbemLocator* pLoc = nullptr;
    IWbemServices* pSvc = nullptr;
    IEnumWbemClassObject* pEnumerator = nullptr;
    IWbemClassObject* pclsObj = nullptr;
    ULONG uReturn = 0;
    std::wstring result = L"UNKNOWN";

    hres = CoInitializeEx(0, COINIT_MULTITHREADED);
    if (FAILED(hres)) return result;

    hres = CoInitializeSecurity(
        nullptr, -1, nullptr, nullptr,
        RPC_C_AUTHN_LEVEL_DEFAULT,
        RPC_C_IMP_LEVEL_IMPERSONATE,
        nullptr, EOAC_NONE, nullptr
    );

    if (FAILED(hres)) {
        CoUninitialize();
        return result;
    }

    hres = CoCreateInstance(
        CLSID_WbemLocator, nullptr, CLSCTX_INPROC_SERVER,
        IID_IWbemLocator, (LPVOID*)&pLoc
    );

    if (FAILED(hres)) {
        CoUninitialize();
        return result;
    }

    hres = pLoc->ConnectServer(
        BSTR(L"ROOT\\CIMV2"),
        nullptr, nullptr, nullptr, 0, nullptr, nullptr, &pSvc
    );

    if (FAILED(hres)) {
        pLoc->Release();
        CoUninitialize();
        return result;
    }

    hres = CoSetProxyBlanket(
        pSvc, RPC_C_AUTHN_WINNT, RPC_C_AUTHZ_NONE, nullptr,
        RPC_C_AUTHN_LEVEL_CALL, RPC_C_IMP_LEVEL_IMPERSONATE,
        nullptr, EOAC_NONE
    );

    if (FAILED(hres)) {
        pSvc->Release();
        pLoc->Release();
        CoUninitialize();
        return result;
    }

    hres = pSvc->ExecQuery(
        BSTR(L"WQL"),
        BSTR(query.c_str()),
        WBEM_FLAG_FORWARD_ONLY | WBEM_FLAG_RETURN_IMMEDIATELY,
        nullptr,
        &pEnumerator
    );

    if (FAILED(hres)) {
        pSvc->Release();
        pLoc->Release();
        CoUninitialize();
        return result;
    }

    while (pEnumerator) {
        hres = pEnumerator->Next(WBEM_INFINITE, 1, &pclsObj, &uReturn);
        if (uReturn == 0) break;

        VARIANT vtProp;
        hres = pclsObj->Get(property.c_str(), 0, &vtProp, nullptr, nullptr);
        if (SUCCEEDED(hres) && vtProp.vt == VT_BSTR) {
            result = vtProp.bstrVal;
        }
        VariantClear(&vtProp);
        pclsObj->Release();
    }

    pSvc->Release();
    pLoc->Release();
    CoUninitialize();

    return result;
}

extern "C" __declspec(dllexport) const wchar_t* GetMotherboardUUID() {
    static std::wstring result = GetWMIValue(L"SELECT UUID FROM Win32_ComputerSystemProduct", L"UUID");
    return result.c_str();
}

extern "C" __declspec(dllexport) const wchar_t* GetPCName() {
    static std::wstring result = GetWMIValue(L"SELECT Name FROM Win32_ComputerSystem", L"Name");
    return result.c_str();
}

extern "C" __declspec(dllexport) const wchar_t* GetBIOSSerial() {
    static std::wstring result = GetWMIValue(L"SELECT SerialNumber FROM Win32_BIOS", L"SerialNumber");
    return result.c_str();
}

extern "C" __declspec(dllexport) const wchar_t* GetDiskSerial() {
    static std::wstring result = GetWMIValue(L"SELECT SerialNumber FROM Win32_DiskDrive", L"SerialNumber");
    return result.c_str();
}
