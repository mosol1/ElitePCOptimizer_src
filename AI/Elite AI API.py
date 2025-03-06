import google.generativeai as genai
import os
import subprocess
import json
from typing import Dict, List

# Set your Gemini API key here
API_KEY = "AIzaSyCLIkcab6EoIjQzTdJZzD2VGaWi8rqrvA4"  # Replace with your actual Gemini API key

def setup_gemini_client() -> None:
    """
    Initialize the Gemini API client.
    """
    if not API_KEY:
        raise ValueError("Please set the API key for Google Gemini.")
    genai.configure(api_key=API_KEY)

def generate_risk(app_name: str, category: str) -> Dict:
    """
    """
    setup_gemini_client()
    
    model = genai.GenerativeModel('gemini-pro')
    prompt = (

    )
    
    response = model.generate_content(prompt)
    response_text = response.text.strip()
    
    # Parse the response
    try:
        risk_level = response_text.split("Risk: ")[1].strip()
    except IndexError:
        cute_name, risk_level = "Unknown", "Unknown"

    return {"cute_name": cute_name, "risk": risk_level}

def main():
    uwp_apps = get_uwp_apps()
    cute_apps_list = []
    
    for app in uwp_apps:
        app_name = app.get("Name", "Unknown App")
        category = "General"  # You can modify this as needed
        
        
        cute_app = {
            "id": len(cute_apps_list) + 1,
            "name": cute_data["cute_name"],
            "original_name": app_name,
            "package_name": app.get("PackageFullName", "N/A"),
            "install_location": app.get("InstallLocation", "N/A"),
            "category": category,
            "risk": cute_data["risk"]
        }
        cute_apps_list.append(cute_app)
    
    for app in cute_apps_list:
        print(app)

if __name__ == "__main__":
    main()
