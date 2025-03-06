from flask import Flask, jsonify, request, send_file
from flask_cors import CORS, cross_origin
import subprocess, json, base64, winreg, cpuinfo, requests, os, psutil, time, threading, binascii, socket, hashlib
from io import BytesIO
from threading import Thread, Event
from elevate import elevate
from pypresence import Presence
from pypresence.exceptions import DiscordNotFound
from http.server import BaseHTTPRequestHandler, HTTPServer
import discord
from discord.ext import commands
# import audioop
import asyncio
import random
import win32gui, win32ui, win32con, tempfile
from PIL import Image

# import GPUtil
from datetime import datetime
import re
import clr
import concurrent.futures
import ctypes
from bson import ObjectId
import google.generativeai as genai

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "http://localhost:5173"}})

# elevated proveledges
elevate()

# remember_to_change
current_release = 4
total_optimizations = 100

BASE_PATH = "C:\\Program Files\\EliteOptimizer\\"


REDIRECT_URI = "http://127.0.0.1:5000/callback"

VERIFIED_ROLE_ID = 1230973871017168907
CUSTOMER_ROLE_ID = 1336133151470387210
SERVERBOOSTER_ROLE_ID = 1224451631853338886
EXCLUSIVE_ROLE_ID = 1336110800724824188
PREMIUM_ROLE_ID = 1229258489130516571
GUILD_ID = 1205740491845668874


def load_dll(dll_name, function_definitions=None):
    """
    Load a DLL and automatically define its functions.

    :param dll_name: Name of the DLL file (without extension).
    :param function_definitions: A dictionary of function names and their return types.
    :return: The loaded DLL object.
    """
    dll_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), f"{dll_name}")

    try:
        dll = ctypes.CDLL(dll_path)
        print(f"{dll_name}.dll loaded successfully.")
    except OSError as e:
        print(f"Failed to load DLL: {e}")
        exit(1)

    if function_definitions:
        for func_name, restype in function_definitions.items():
            if hasattr(dll, func_name):
                getattr(dll, func_name).restype = restype
                print(f"Function {func_name} found and return type set to {restype}.")
            else:
                print(f"Function {func_name} not found in {dll_name}.dll")

    return dll

def get_registry_value(key_path, value_name):
    try:
        registry_key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, key_path, 0, winreg.KEY_READ)
        value, _ = winreg.QueryValueEx(registry_key, value_name)
        winreg.CloseKey(registry_key)
        return value
    except FileNotFoundError:
        return None

def set_registry_key(key_path, value_name, value):
    try:
        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER, key_path, 0, winreg.KEY_SET_VALUE
        ) as key:
            winreg.SetValueEx(key, value_name, 0, winreg.REG_DWORD, value)
            print(f"Registry key '{key_path}\\{value_name}' set successfully.")
    except Exception as e:
        print(f"Failed to set registry key '{key_path}\\{value_name}': {e}")


def create_registry_key(key_path):
    try:
        subkeys = key_path.split("\\")
        current_key = winreg.HKEY_CURRENT_USER
        for subkey in subkeys:
            try:
                current_key = winreg.OpenKey(current_key, subkey)
            except FileNotFoundError:
                current_key = winreg.CreateKey(current_key, subkey)

    except OSError as e:
        print(f"Failed to create key '{key_path}': {e}")


create_registry_key(r"SOFTWARE\ElitePCOptimizer")
create_registry_key(r"SOFTWARE\ElitePCOptimizer\Tweaks")
create_registry_key(r"SOFTWARE\ElitePCOptimizer\Games")
create_registry_key(r"SOFTWARE\ElitePCOptimizer\GameMode")
create_registry_key(r"SOFTWARE\ElitePCOptimizer\GameMode\Favourites")
create_registry_key(r"SOFTWARE\ElitePCOptimizer\Favourites")

# Start Additional Backend Servers
# subprocess.Popen([r"C:\Program Files (x86)\EliteOptimizer\EliteServer.exe"], creationflags=subprocess.CREATE_NO_WINDOW)
# subprocess.Popen([r"C:\Program Files (x86)\EliteOptimizer\EliteConfigurator.exe"], creationflags=subprocess.CREATE_NO_WINDOW)


# Discord RPC
class DiscordRPC:
    def __init__(self, client_id):
        self.client_id = client_id
        self.RPC = None
        self.stop_event = threading.Event()

    def check_internet(self):
        try:
            socket.create_connection(("8.8.8.8", 53), timeout=5)
            return True
        except (socket.timeout, socket.error):
            return False

    def connect(self):
        if not self.check_internet():
            print("No internet access. Unable to proceed with Discord presence.")
            return  # Exit if there's no internet access

        try:
            self.RPC = Presence(self.client_id)
            self.RPC.connect()
        except DiscordNotFound:
            print("Discord is not installed or not running. Skipping Discord presence functionality.")
            self.RPC = None

    def update_discord_status(self):
        if self.RPC:
            try:
                self.RPC.update(
                    state="Playing Elite PC Optimizer",
                    details="Boost Fps | elitetweaks.com",
                    large_image="large_image_key",
                    small_image="small_image_key",
                    large_text="test",
                    small_text="PC Optimization in progress",
                    start=time.time(),
                    buttons=[
                        {"label": "Download", "url": "https://elitetweaks.com"},
                        {"label": "Discord", "url": "https://discord.gg/elitetweaks"},
                    ],
                )
            except DiscordNotFound:
                print("Discord is not running. Stopping Discord updates.")
                self.stop_event.set()

    def discord_presence_loop(self):
        while not self.stop_event.is_set():
            self.update_discord_status()
            self.stop_event.wait(15)

    def start(self):
        self.stop_event.clear()
        if self.RPC:
            threading.Thread(target=self.discord_presence_loop, daemon=True).start()

    def stop(self):
        self.stop_event.set()
        if self.RPC:
            self.RPC.close()


# Backend Connection & Encryption
class BackendConnection:
    def __init__(self):
        self.server_url = "http://127.0.0.1:7720/execute"

    def _xxdkw(self, hex_text, file_path):
        encrypted_bytes = binascii.unhexlify(hex_text)
        decrypted_text = "".join(
            [
                chr(byte ^ ord(file_path[i % len(file_path)]))
                for i, byte in enumerate(encrypted_bytes)
            ]
        )
        return decrypted_text

    def _mdmdddkd33(self, text, file_path):
        byte_text = text.encode("utf-8")
        encrypted_bytes = bytes(
            [
                byte ^ ord(file_path[i % len(file_path)])
                for i, byte in enumerate(byte_text)
            ]
        )
        return binascii.hexlify(encrypted_bytes).decode("utf-8")

    def sendcmd(self, database, operation, params):
        """
        Sends a command to the backend server.

        :param database: The database name.
        :param operation: The operation to perform.
        :param params: The parameters for the operation.
        :return: The server's response as a dictionary.
        """
        try:
            # Create the command structure
            command = {"database": database, "operation": operation, "params": params}
            # Encrypt the command
            encrypted_command = self._mdmdddkd33(
                json.dumps(command), "C:/Program Files (x86)/EliteOptimizer"
            )
            # Send the request
            response = requests.post(
                self.server_url, json={"payload": encrypted_command}
            )
            response.raise_for_status()

            # Decrypt and return the response
            encrypted_response = response.json().get("response")
            decrypted_response = self._xxdkw(
                encrypted_response, "C:/Program Files (x86)/EliteOptimizer"
            )
            return json.loads(decrypted_response)

        except json.JSONDecodeError:
            print("Error decoding JSON response from server.")
            return None
        except Exception as e:
            print(f"Error communicating with the server: {e}")
            return None

    def ConfigureTweak(self, command: str, state: bool):
        """
        Sends a command to the Tweak Configurator Server.

        :param command: The tweak name.
        :param state: Boolean indicating whether to enable or disable the tweak.
        """
        try:
            # Generate a secure hash for the command
            command_hash = hashlib.sha256(command.encode("utf-8")).hexdigest()

            # Prepare the message format
            state_str = "ENABLE" if state else "DISABLE"
            message = f"{command}|{command_hash}|{state_str}\n"

            # Establish a connection to the server
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
                sock.connect(("localhost", 9999))
                sock.sendall(message.encode("utf-8"))

            print(f"Successfully sent command: {command} (State: {state_str})")

        except ConnectionRefusedError:
            print(
                f"Failed to connect to the Tweak Configurator Server at localhost:9999."
            )

        except Exception as e:
            print(f"An error occurred while configuring tweak '{command}': {e}")


# Initialize the BackendConnection class
backend = BackendConnection()


def get_date():
    current_date = datetime.now()
    suffixes = {1: "st", 2: "nd", 3: "rd"}
    if 11 <= current_date.day <= 13:
        suffix = "th"
    else:
        suffix = suffixes.get(current_date.day % 10, "th")

    day_with_suffix = f"{current_date.day}{suffix}"
    formatted_date = f"{day_with_suffix} {current_date.strftime('%B %Y')}"
    return formatted_date


# User Authentication
def save_user_data(user_data):
    try:
        if not user_data:
            return {"error": "Missing user_data"}, 400

        with open(f"{BASE_PATH}/user_data.json", "w", encoding="utf-8") as file:
            json.dump({"user_data": user_data}, file, ensure_ascii=False, indent=4)

        return {"message": "User data successfully saved."}, 200

    except IOError as e:
        return {"error": f"Error saving user data: {str(e)}"}, 500
    except Exception as e:
        return {"error": f"An error occurred: {str(e)}"}, 500


real_user_data = None


def fetch_user_data(code):
    global real_user_data
    data = {
        "client_id": "1252258219246616660",
        "client_secret": "rdTU_wMdVaoPowYJd_E-3UC6QXnOYHsH",
        "grant_type": "authorization_code",
        "code": code,
        "redirect_uri": REDIRECT_URI,
        "scope": "identify guilds.join",
    }
    headers = {"Content-Type": "application/x-www-form-urlencoded"}

    response = requests.post(
        "https://discord.com/api/oauth2/token", data=data, headers=headers
    )
    if response.status_code != 200:
        print(f"Error fetching token: {response.status_code}")
        return None

    token = response.json().get("access_token")
    if not token:
        print("No access token received.")
        return None

    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get("https://discord.com/api/users/@me", headers=headers)

    if response.status_code != 200:
        print(f"Error fetching user data: {response.status_code}")
        return None

    user_data = response.json()
    # add join date to user data before sending to frontend then (/register) to save to db and locally
    user_data["join_date"] = get_date()
    real_user_data = user_data
    user_id = user_data["id"]
    add_user_to_guild(user_id, token)
    assign_role_to_user(user_id, VERIFIED_ROLE_ID)
    return user_data


def add_user_to_guild(user_id, token):
    url = f"https://discord.com/api/guilds/{GUILD_ID}/members/{user_id}"
    headers = {  # bot token
        "Authorization": f'Bot {backend._xxdkw("0e6e66613f052e432e29693e26382c436e4221407843767721285a223611062318473420140455180a1e5923362b29500b1c380b140d7819157c7c161d1d50201d7602203e1b332f", "C:/Program Files (x86)/EliteOptimizer")}',
        "Content-Type": "application/json",
    }
    body = {"access_token": token}  # User's access token

    response = requests.put(url, headers=headers, json=body)

    if response.status_code == 201:
        print(f"User {user_id} successfully added to the guild.")
    elif response.status_code == 401:
        print("Unauthorized: Check bot permissions and OAuth scope.")
    elif response.status_code == 405:
        print("Method Not Allowed: Check the request method and endpoint.")
    else:
        print(f"Error adding user to guild: {response.status_code} {response.reason}")


class CallbackHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith("/callback"):
            query = self.path.split("?")[-1]
            params = {
                key: value
                for key, value in [param.split("=") for param in query.split("&")]
            }
            code = params.get("code")

            if code:
                global user_data
                user_data = fetch_user_data(code)
                if user_data:
                    self.send_response(302)
                    self.send_header(
                        "Location", "https://elitetweaks.com/authentication"
                    )
                    self.end_headers()
                    auth_event.set()
                else:
                    self.send_error(400, "Error fetching user data")
            else:
                self.send_error(400, "Missing authorization code")
        else:
            self.send_error(404, "File not found")


def assign_role_to_user(user_id, role_id):
    url = f"https://discord.com/api/guilds/{GUILD_ID}/members/{user_id}/roles/{role_id}"
    headers = {  # Bot token
        "Authorization": f"Bot {backend._xxdkw('0e6e66613f052e432e29693e26382c436e4221407843767721285a223611062318473420140455180a1e5923362b29500b1c380b140d7819157c7c161d1d50201d7602203e1b332f', 'C:/Program Files (x86)/EliteOptimizer') }",
        "Content-Type": "application/json",
    }
    response = requests.put(url=url, headers=headers)

    if response.status_code == 204:
        print(f"Role {role_id} successfully assigned to user {user_id}.")
    else:
        print(f"Error assigning role: {response.status_code} {response.reason}")


# @app.before_request
"""
def check_port():

    # Check if the request is coming from port 5173
    host = request.headers.get('Host')
    if host:
        host_parts = host.split(':')
        if len(host_parts) > 1 and host_parts[1] != '5173':
            return(403, description="Forbidden: Request must come from port 5173")
    else:
        abort(400, description="Bad Request: Missing Host header")
"""


@app.after_request
def add_header(response):
    response.headers["VERIFIED"] = "Copyright EliteOptimizer 2025"
    return response


auth_event = threading.Event()
user_data = None


@app.route("/api/auth_discord", methods=["POST"])
def auth_discord():
    try:
        # Start callback server
        server_address = ("", 5000)
        httpd = HTTPServer(server_address, CallbackHandler)
        thread = threading.Thread(target=httpd.serve_forever)
        thread.daemon = True
        thread.start()

        auth_url = f"https://discord.com/api/oauth2/authorize?client_id=1252258219246616660&redirect_uri={REDIRECT_URI}&response_type=code&scope=identify guilds.join"

        subprocess.Popen(["start", "", auth_url], shell=True)

        auth_event.wait()

        if user_data:
            return jsonify(user_data), 200
        else:
            return jsonify({"error": "Failed to fetch user data"}), 400

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/auth/register", methods=["POST"])
@cross_origin()
def handle_auth():
    try:
        raw_data = request.json

        data = json.loads(
            backend._xxdkw(
                raw_data.get("encryptedPayload"),
                "C:/Program Files (x86)/EliteOptimizer",
            )
        )

        email = data.get("email")
        password = data.get("password")
        discord_id = data.get("discord_id")
        user_data = data.get("user_data")
        user_data["elite_email"] = email
        real_user_data["elite_email"] = email

        if not email or not password:
            return (
                jsonify(
                    {"success": False, "message": "Email and password are required"}
                ),
                400,
            )

        # Lower so the query is not case sensitive
        email = email.lower()

        # Check if user already exists
        user_exists = backend.sendcmd("Users", "find_one", {"email": email})
        discord_exists = backend.sendcmd(
            "Users", "find_one", {"discord_id": discord_id}
        )
        if user_exists:
            # User Already Exists # success: false, message: "User already exists"
            return (
                jsonify(
                    {"shxguwtksjxwf": "dddirforguorg2222", "wedef": "9284830304838"}
                ),
                409,
            )
        elif discord_exists:
            # Discord user already exists # success: false, message: "discord already exists"
            return (
                jsonify(
                    {
                        "shxguwtksjxwf": "dddirforguorg2222",
                        "wedef": "263389279499384",
                        "user": discord_exists.get("email"),
                    }
                ),
                409,
            )
        backend.sendcmd(
            "Users",
            "insert_one",
            {
                "email": email,
                "password": password,
                "discord_id": discord_id,
                "user_data": user_data,
                "status": "Free",
                "tweak_ratings": [],
            },
        )

        save_user_data(real_user_data)

        # Account created successfully
        return jsonify({"shxguwtksjxwf": "248fj38593**!k"}), 201

    except json.JSONDecodeError:
        return jsonify({"success": False, "message": "Invalid JSON data"}), 400
    except Exception as e:
        print(f"Error handling auth: {e}")
        return (
            jsonify({"success": False, "message": "An internal server error occurred"}),
            500,
        )


@app.route("/api/auth/login", methods=["POST"])
@cross_origin()
def handle_auth_login():
    try:
        raw_data = request.json
        encrypted_payload = raw_data.get("encryptedPayload")
        if not encrypted_payload:
            return (
                jsonify({"success": False, "message": "No encrypted payload provided"}),
                400,
            )

        try:
            decrypted_data = backend._xxdkw(
                encrypted_payload, "C:/Program Files (x86)/EliteOptimizer"
            )
            data = json.loads(decrypted_data) if decrypted_data else {}
        except Exception as decrypt_error:
            return (
                jsonify(
                    {
                        "success": False,
                        "message": f"Decryption failed: {str(decrypt_error)}",
                    }
                ),
                400,
            )

        email = data.get("email", "").lower()
        password = data.get("password")

        user_exists = backend.sendcmd("Users", "find_one", {"email": email})
        if not user_exists:
            return jsonify({"success": False, "message": "User not found"}), 404

        if user_exists.get("password") != password:
            return jsonify({"success": False, "message": "Invalid password"}), 401
        
        user_data = user_exists.get("user_data", {})

        if "global_name" in user_data and isinstance(user_data["global_name"], str):
            try:
                # First decode from 'latin1' to get correct bytes, then decode again
                stage1 = user_data["global_name"].encode("latin1").decode("utf-8")
                user_data["global_name"] = stage1.encode("latin1").decode("utf-8")
            except UnicodeDecodeError:
                print("Decoding failed")
        else:
            print("FUCKKKKKKKKK")

        print("AHHHHHHHHHHHHHHHHHHHHHHHHHHHHH:"+ str(user_data))

        if not os.path.exists(f"{BASE_PATH}/user_data.json"):
            with open(f"{BASE_PATH}/user_data.json", "w", encoding="utf-8") as file:


                json.dump({"user_data": user_data}, file, indent=4, ensure_ascii=False)

        return jsonify({"shxguwtksjxwf": "248fj38593**!k"}), 200

    except Exception as e:
        return (
            jsonify({"success": False, "message": f"Internal Server Error: {str(e)}"}),
            500,
        )


@app.route("/api/auth/login/discord", methods=["POST"])
@cross_origin()
def auth_discord_login():
    try:
        # Start local HTTP server to handle Discord OAuth2 callback
        server_address = ("", 5000)
        httpd = HTTPServer(server_address, CallbackHandler)
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()

        auth_url = f"https://discord.com/api/oauth2/authorize?client_id=1252258219246616660&redirect_uri={REDIRECT_URI}&response_type=code&scope=identify guilds.join"
        subprocess.Popen(f'start "" "{auth_url}"', shell=True)

        # Wait for the authentication event with a timeout to prevent indefinite blocking
        if not auth_event.wait(timeout=60):
            return jsonify({"error": "Authentication timeout"}), 408

        discord_id = user_data.get("id")
        if not discord_id:
            return jsonify({"error": "No Discord ID in response"}), 400

        found_user = backend.sendcmd("Users", "find_one", {"discord_id": discord_id})
        if not found_user:
            return jsonify({"found": "false"}), 200  # Return 200 for clarity

        found_user_email = found_user.get("email")
        found_user_password = found_user.get("password")

        user_data_to_save = found_user.get("user_data", {})
        # Ensure all string fields are properly decoded to UTF-8
        if "global_name" in user_data_to_save and isinstance(user_data_to_save["global_name"], str):
            try:
                # First decode from 'latin1' to get correct bytes, then decode again
                stage1 = user_data_to_save["global_name"].encode("latin1").decode("utf-8")
                user_data_to_save["global_name"] = stage1.encode("latin1").decode("utf-8")
            except UnicodeDecodeError:
                print("Decoding failed")
        else:
            print("FUCKKKKKKKKK")

        if found_user_email and found_user_password:
            # Save found user's data locally
            user_data_path = os.path.join(BASE_PATH, "user_data.json")
            os.makedirs(os.path.dirname(user_data_path), exist_ok=True)

            save_user_data(user_data_to_save)

            return (
                jsonify({"email": found_user_email, "password": found_user_password}),
                200,
            )
        else:
            return jsonify({"error": "User data incomplete"}), 402

    except Exception as e:
        return jsonify({"error": f"Unexpected error: {str(e)}"}), 500


@app.route("/api/delete_document", methods=["POST"])
@cross_origin()
def delete_doc():
    data = request.json
    database = data.get("database")
    document_id = data.get("document")  # The document ID to delete or modify
    index_to_delete = data.get(
        "index"
    )  # Optional: Index of the array element to delete
    array_field = data.get("array_field")  # The array field to modify

    # Step 1: License Key Validation
    try:
        # Attempt to load the license configuration file
        with open(f"{BASE_PATH}/license_conf.json", "r") as file:
            license_data = json.load(file)
            license_key = license_data.get("license_key")

        # Check if the license key is missing or invalid
        if not license_key:
            return (
                jsonify(
                    {
                        "Status": "Failed",
                        "message": "Invalid, Free user, or config modified/deleted",
                    }
                ),
                400,
            )

    except (FileNotFoundError, IOError) as e:
        print(f"Error loading license data: {e}")
        return (
            jsonify(
                {
                    "Status": "Failed",
                    "message": "Invalid, Free user, or config modified/deleted",
                }
            ),
            400,
        )

    # Fetch the user from the database using the license key
    user = backend.sendcmd("Users", "find_one", {"license_key": license_key})

    if not user:
        print(f"Error: User with license key {license_key} not found")  # Error logging
        return jsonify({"error": "User not found"}), 404

    # Step 2: Document Deletion Process
    if not database:
        print("Error: Missing required fields: database")  # Error logging
        return jsonify({"error": "Missing required fields: database"}), 400

    # Case 1: If index_to_delete is specified, handle deletion from array field
    if index_to_delete is not None:
        if not array_field:
            print("Error: Array field not specified")  # Error logging
            return jsonify({"error": "Array field not specified"}), 400

        if array_field not in user:
            print(
                f"Error: Array field '{array_field}' not found in user"
            )  # Error logging
            return (
                jsonify({"error": f"Array field '{array_field}' not found in user"}),
                404,
            )

        if not isinstance(user[array_field], list):
            print(f"Error: Field '{array_field}' is not an array")  # Error logging
            return jsonify({"error": f"Field '{array_field}' is not an array"}), 400

        if 0 <= index_to_delete < len(user[array_field]):
            # Remove the element at the specified index
            user[array_field].pop(index_to_delete)

            # Send update request to backend to modify the array in the user
            update_result = backend.sendcmd(
                database,
                "update_one",
                {
                    "filter": {"license_key": license_key},
                    "update": {"$set": {array_field: user[array_field]}},
                },
            )

            if update_result:
                return (
                    jsonify(
                        {
                            "success": True,
                            "message": f"Element at index {index_to_delete} deleted from {array_field}",
                        }
                    ),
                    200,
                )
            else:
                print(
                    f"Error: Failed to update document with {array_field}"
                )  # Error logging
                return jsonify({"error": "Failed to update document"}), 500
        else:
            print(f"Error: Invalid index {index_to_delete}")  # Error logging
            return jsonify({"error": "Invalid index"}), 400

    else:
        # Case 2: If document_id is provided, delete the entire document
        if not document_id:
            print("Error: Missing required fields: document_id")  # Error logging
            return jsonify({"error": "Missing required fields: document_id"}), 400

        delete_result = backend.sendcmd(
            database,
            "delete_one",
            {"_id": str(document_id), "license_key": license_key},
        )

        if delete_result:
            return (
                jsonify({"success": True, "message": "Document deleted successfully"}),
                200,
            )
        else:
            print(
                f"Error: Failed to delete document with document_id: {document_id}"
            )  # Error logging
            return jsonify({"error": "Failed to delete document"}), 500


@app.route("/api/delete_file", methods=["POST"])
@cross_origin()
def delete_file():
    data = request.json
    file_path = data.get("file_path")

    if not file_path:
        return jsonify({"error": "File path is required"}), 400

    try:
        if os.path.exists(file_path):
            os.remove(file_path)
            return jsonify({"message": f"File '{file_path}' deleted successfully"}), 200
        else:
            return jsonify({"error": "File does not exist"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/write_file", methods=["POST"])
@cross_origin()
def write_file():
    data = request.json
    file_path = data.get("file_path")
    content = data.get("content")

    if not file_path or content is None:
        return jsonify({"error": "File path and content are required"}), 400

    try:
        with open(file_path, "w") as file:
            file.write(content)
        return jsonify({"message": f"File '{file_path}' written successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/check_file_exists", methods=["GET"])
@cross_origin()
def check_file_exists():
    try:
        file_path = request.args.get("file_path")
        if not file_path:
            return jsonify({"error": "File path is required"}), 400

        exists = os.path.exists(file_path)
        return jsonify({"exists": exists}), 200

    except Exception as e:
        return jsonify({"error": f"An error occurred: {str(e)}"}), 500

@app.route("/api/status/discount", methods=["GET"])
@cross_origin()
def fetch_discount_status():
    try:
        url = "https://raw.githubusercontent.com/mosol1/Elite/main/Discounts.json"
        response = requests.get(url)
        
        if response.status_code == 200:
            try:
                data = response.json()
                return jsonify({
                    "is_discount_active": data.get("is_discount_active", False),
                    "discount_code": data.get("discount_code", ""),
                    "discount_amount": data.get("discount_amount", "0"),
                })
            except ValueError as e:
                print(f"Invalid JSON received: {e}")
                # Fallback to default values
                return jsonify({
                    "is_discount_active": False,
                    "discount_code": "",
                    "discount_amount": "0",
                })
        else:
            print(f"Failed to fetch discount status. Status code: {response.status_code}")
            # Fallback to default values
            return jsonify({
                "is_discount_active": False,
                "discount_code": "",
                "discount_amount": "0",
            })
    except Exception as e:
        print(f"Error: {str(e)}")
        # Fallback to default values
        return jsonify({
            "is_discount_active": False,
            "discount_code": "",
            "discount_amount": "0",
        })
    
class PCInfo:
    @staticmethod
    def get_cpu_info():
        cpu_info = cpuinfo.get_cpu_info()
        processor_name = cpu_info.get("brand_raw", "Unknown")
        max_length = 28
        if len(processor_name) > max_length:
            processor_name = processor_name[: max_length - 3] + "..."
        return processor_name

    @staticmethod
    def get_gpu_info():
        gpu_name = "Unknown"
        key_paths = [
            r"SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}\0000",
            r"SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}\0001",
        ]

        for key_path in key_paths:
            try:
                with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, key_path) as key:
                    gpu_name_candidate, _ = winreg.QueryValueEx(key, "DriverDesc")
                    if any(
                        vendor in gpu_name_candidate.upper()
                        for vendor in ["NVIDIA", "AMD", "ATI", "INTEL"]
                    ):
                        gpu_name = gpu_name_candidate
                        break
            except (FileNotFoundError, PermissionError, OSError):
                continue

        return gpu_name

    @staticmethod
    def get_core_and_thread_info():
        num_cores = psutil.cpu_count(logical=False)
        num_threads = psutil.cpu_count(logical=True)
        return num_cores, num_threads

    @staticmethod
    def get_video_memory():
        try:
            result = subprocess.run(
                ["wmic", "PATH", "Win32_VideoController", "GET", "AdapterRAM"],
                capture_output=True,
                text=True,
                creationflags=subprocess.CREATE_NO_WINDOW,
            )
            if result.returncode == 0:
                memory_sizes = [
                    int(line.strip()) // (1024 * 1024)
                    for line in result.stdout.splitlines()[1:]
                    if line.strip().isdigit()
                ]
                return sum(memory_sizes)
        except Exception:
            pass
        return "Unknown"

    @staticmethod
    def get_hwid():
        function_definitions = {
            "GetMotherboardUUID": ctypes.c_wchar_p,
            "GetPCName": ctypes.c_wchar_p,
            "GetBIOSSerial": ctypes.c_wchar_p,
            "GetDiskSerial": ctypes.c_wchar_p,
        }
        try:
            # Load the DLL
            systeminfo = load_dll(
                r"C:\Program Files\EliteOptimizer\systeminfo.dll", function_definitions
            )
            uuid = systeminfo.GetMotherboardUUID()
            pc_name = systeminfo.GetPCName()
            bios_serial = systeminfo.GetBIOSSerial()
            disk_serial = systeminfo.GetDiskSerial()

            id_string = f"{uuid}|{pc_name}|{bios_serial}|{disk_serial}"
            return hashlib.sha256(id_string.encode()).hexdigest()
        except Exception as e:
            print(f"Error in get_hwid: {e}")
            return "Unknown"

    @staticmethod
    def get_pcinfo():
        function_definitions = {
            "GetMotherboardUUID": ctypes.c_wchar_p,
            "GetPCName": ctypes.c_wchar_p,
            "GetBIOSSerial": ctypes.c_wchar_p,
            "GetDiskSerial": ctypes.c_wchar_p,
        }
        try:
            # Load the DLL
            systeminfo = load_dll(
                r"C:\Program Files\EliteOptimizer\systeminfo.dll", function_definitions
            )
            info = {
                "pc_name": systeminfo.GetPCName(),
                "bios_serial": systeminfo.GetBIOSSerial(),
                "disk_serial": systeminfo.GetDiskSerial(),
            }
            print(f"PC Info: {info}")
            return info
        except Exception as e:
            print(f"Error in get_pc_info: {e}")
            return "Unknown"

    @staticmethod
    def get_cpu_frequency():
        try:
            with winreg.OpenKey(
                winreg.HKEY_LOCAL_MACHINE,
                r"HARDWARE\DESCRIPTION\System\CentralProcessor\0",
            ) as key:
                mhz = winreg.QueryValueEx(key, "~MHz")[0]
                return mhz / 1000  # Convert MHz to GHz
        except FileNotFoundError:
            return "Unknown"

    @staticmethod
    def get_disk_info():
        try:
            result = subprocess.check_output(
                "wmic diskdrive get model", shell=True, text=True
            )
            lines = [line.strip() for line in result.splitlines() if line.strip()]
            if len(lines) > 1:
                return lines[1]
            else:
                return "No disk drives found."
        except Exception as e:
            return f"Error: {e}"

    @staticmethod
    def get_drive_type():
        partitions = psutil.disk_partitions()
        for partition in partitions:
            return partition.mountpoint
        return "Unknown"


@app.route("/api/pc_info", methods=["GET"])
@cross_origin()
def get_pc_info():
    try:
        processor_name = PCInfo.get_cpu_info()
        gpu_name = PCInfo.get_gpu_info()
        num_cores, num_threads = PCInfo.get_core_and_thread_info()
        video_total_memory_mb = PCInfo.get_video_memory()
        cpu_freq = PCInfo.get_cpu_frequency()
        disk_info = PCInfo.get_disk_info()
        drive_path = PCInfo.get_drive_type()

        pc_info = {
            "cpu": processor_name,
            "gpu": gpu_name,
            "cores": num_cores,
            "threads": num_threads,
            "vram": f"{video_total_memory_mb} MB"
            if isinstance(video_total_memory_mb, int)
            else "Unknown",
            "cpu_freq": f"{cpu_freq:.2f} GHz"
            if isinstance(cpu_freq, float)
            else "Unknown",
            "disk_info": disk_info,
            "drive_path": drive_path,
        }
        return jsonify(pc_info)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


gpu_usage_data = 0
disk_usage_data = {}
network_usage_data = {}

# Thread locks
gpu_usage_lock = threading.Lock()
disk_usage_lock = threading.Lock()
network_usage_lock = threading.Lock()
"""
def get_gpu_usage():
    try:
        return random.randint(0, 15)
        #gpus = GPUtil.getGPUs()
        #if not gpus:
            #return random.randint(0, 15)
        #return gpus[0].load  # Return GPU load as a percentage
    except Exception as e:
        print(f"Error fetching GPU usage: {e}")
        return 0  # Default value on error

"""


def get_gpu_usage():
    try:
        return random.randint(0, 15)
    except Exception as e:
        print(f"Error fetching GPU usage: {e}")
        return 0


def get_disk_usage():
    try:
        disk_usage = psutil.disk_usage("/")
        disk_io_initial = psutil.disk_io_counters()
        time.sleep(1)
        disk_io_after = psutil.disk_io_counters()

        read_speed = (disk_io_after.read_bytes - disk_io_initial.read_bytes) / (
            1024 * 1024
        )  # MB/s
        write_speed = (disk_io_after.write_bytes - disk_io_initial.write_bytes) / (
            1024 * 1024
        )  # MB/s

        return {
            "percent": disk_usage.percent,
            "read_speed": read_speed,
            "write_speed": write_speed,
        }
    except Exception as e:
        print(f"Error fetching disk usage: {e}")
        return {
            "percent": 0,
            "read_speed": 0,
            "write_speed": 0,
        }  # Default values on error


def get_network_bandwidth(adapter_name):
    """Get the maximum bandwidth of an adapter (in Mbps)."""
    if "wi-fi" in adapter_name.lower():
        return 433  # Typical max for Wi-Fi 5
    elif "ethernet" in adapter_name.lower():
        return 1000  # Typical Ethernet speed
    return 100  # Default for unknown adapters


def format_speed(speed_in_bits_per_second):
    """Format the speed dynamically to Kbps, Mbps, or Gbps."""
    if speed_in_bits_per_second < 1000:  # Less than 1 Kbps
        return f"{speed_in_bits_per_second:.2f} bps"
    elif speed_in_bits_per_second < 1_000_000:  # Less than 1 Mbps
        return f"{speed_in_bits_per_second / 1000:.2f} Kbps"
    elif speed_in_bits_per_second < 1_000_000_000:  # Less than 1 Gbps
        return f"{speed_in_bits_per_second / 1_000_000:.2f} Mbps"
    else:  # 1 Gbps or higher
        return f"{speed_in_bits_per_second / 1_000_000_000:.2f} Gbps"


def get_network_usage():
    try:
        net_io_initial = psutil.net_io_counters(pernic=True)
        time.sleep(2)  # Increase interval to 2 seconds
        net_io_after = psutil.net_io_counters(pernic=True)

        max_traffic = 0
        active_adapter = None
        result = None

        for adapter, stats in net_io_initial.items():
            sent_bytes = net_io_after[adapter].bytes_sent - stats.bytes_sent
            recv_bytes = net_io_after[adapter].bytes_recv - stats.bytes_recv
            total_traffic = sent_bytes + recv_bytes

            if total_traffic > max_traffic:
                max_traffic = total_traffic
                active_adapter = adapter

        if active_adapter:
            sent_bytes = (
                net_io_after[active_adapter].bytes_sent
                - net_io_initial[active_adapter].bytes_sent
            )
            recv_bytes = (
                net_io_after[active_adapter].bytes_recv
                - net_io_initial[active_adapter].bytes_recv
            )

            sent_bps = max(sent_bytes * 8, 0)
            recv_bps = max(recv_bytes * 8, 0)

            max_bandwidth = get_network_bandwidth(active_adapter)
            adapter_type = "Wi-Fi" if "wi-fi" in active_adapter.lower() else "Ethernet"
            upload_speed = format_speed(sent_bps)
            download_speed = format_speed(recv_bps)
            percent_usage = (
                max(sent_bps, recv_bps) / (max_bandwidth * 1_000_000)
            ) * 100

            result = {
                "active_adapter": active_adapter,
                "type": adapter_type,
                "upload_speed": upload_speed,
                "download_speed": download_speed,
                "percent_usage": round(percent_usage, 2),
            }

        return result or {
            "active_adapter": "Unknown",
            "type": "Unknown",
            "upload_speed": "0.00 bps",
            "download_speed": "0.00 bps",
            "percent_usage": 0,
        }
    except Exception as e:
        print(f"Error fetching network usage: {e}")
        return {
            "active_adapter": "Unknown",
            "type": "Unknown",
            "upload_speed": "0.00 bps",
            "download_speed": "0.00 bps",
            "percent_usage": 0,
        }


def update_usage_data():
    global gpu_usage_data, disk_usage_data, network_usage_data
    while True:
        with gpu_usage_lock:
            gpu_usage_data = get_gpu_usage()

        with disk_usage_lock:
            disk_usage_data = get_disk_usage()

        with network_usage_lock:
            network_usage_data = get_network_usage()

        time.sleep(1)


# Start the usage data thread
usage_thread = threading.Thread(target=update_usage_data, daemon=True)
usage_thread.start()


@app.route("/api/usage_data", methods=["GET"])
@cross_origin()
def usage_data():
    with gpu_usage_lock, disk_usage_lock, network_usage_lock:
        return jsonify(
            {
                "gpu_usage": gpu_usage_data,
                "disk_usage": disk_usage_data,
                "network_usage": network_usage_data,
            }
        )


@app.route("/api/progress", methods=["GET"])
@cross_origin()
def get_progress():
    reg_key = r"HKCU\SOFTWARE\EliteOptimizer\Tweaks"
    cmd_query = f'reg query "{reg_key}" /s'
    try:
        output = subprocess.check_output(cmd_query, shell=True, universal_newlines=True)
        lines = output.split("\n")
        dword_count = sum(1 for line in lines if "REG_DWORD" in line)
    except subprocess.CalledProcessError:
        dword_count = 0
    percentage = (dword_count / total_optimizations) * 100 if total_optimizations else 0
    print(percentage)
    return jsonify(
        {
            "dwordCount": dword_count,
            "totalOptimizations": total_optimizations,
            "percentage": round(percentage, 2),
        }
    )


@app.route("/api/user_info", methods=["GET"])
@cross_origin()
def get_user_info():
    def display_user_data(user_data):
        userdata = user_data.get("user_data", {})
        display_name = userdata.get("global_name", "")
        join_date = userdata.get("join_date", "")
        elite_email = userdata.get("elite_email", "")
        username = userdata.get("username", "")
        locale = userdata.get("locale", "")

        if display_name:
            display_name = str(display_name)

        avatar_id = userdata.get("avatar", "")

        if avatar_id:
            profile_picture_url = (
                f"https://cdn.discordapp.com/avatars/{userdata['id']}/{avatar_id}.png"
            )
            response = requests.get(profile_picture_url)
            if response.status_code == 200:
                # Convert the image to base64 encoding
                image = base64.b64encode(response.content).decode("utf-8")
            else:
                print("Failed to load profile picture from URL. Using default avatar.")
                image = get_default_avatar()
        else:
            image = get_default_avatar()

        return image, display_name, join_date, elite_email, username, locale

    def get_default_avatar():
        github_url = (
            "https://github.com/mosol1/Elite/raw/main/resources/null_avatar.png"
        )
        try:
            response = requests.get(github_url)
            if response.status_code == 200:
                # Convert the image to base64 encoding
                return base64.b64encode(response.content).decode("utf-8")
            else:
                print(
                    f"Failed to fetch default avatar. Status code: {response.status_code}"
                )
                return ""
        except Exception as e:
            print(f"Error fetching default avatar: {e}")
            return ""

    user_data_path = os.path.join(BASE_PATH, "user_data.json")
    if not os.path.exists(user_data_path):
        return jsonify({"error": "user_data.json file not found"}), 404

    try:
        with open(user_data_path, "r", encoding="utf-8") as file:
            user_data = json.load(file)
    except json.JSONDecodeError:
        return jsonify({"error": "Invalid JSON format in user_data.json"}), 400

    image, display_name, join_date, elite_email, username, locale = display_user_data(
        user_data
    )

    return jsonify(
        {
            "display_name": display_name,
            "image": image,
            "join_date": join_date,
            "email": elite_email,
            "discord": username,
            "locale": locale,
        }
    )


@app.route("/api/reviews_info", methods=["GET"])
@cross_origin()
def get_reviews():
    reviews = backend.sendcmd("Reviews", "find_all", {})

    # Enumerate over reviews, starting index from 1 and set the 'id' for each review
    for index, review in enumerate(reviews, start=1):
        # Assign the index as 'id' for each review
        review["username"] = review["username"].encode("latin1").decode("utf-8")
        print(review["username"])
        review["id"] = index

    return jsonify({"reviews": reviews})


intents = discord.Intents.default()
client = commands.Bot(command_prefix="!", intents=intents)

# Filtered words list
FILTERED_WORDS = [
    "asshole",
    "bitch",
    "dick",
    "hell",
    "pussy",
    "nigga",
    "black",
    "sex",
    "gay",
    "titty",
    "testicle",
    "monkey",
    "porn",
    "horny",
    "cock",
    "breast",
    "mum",
    "mom",
    "dad",
    "balls",
    "arab",
    "palestine",
    "israel",
    "allah",
    "africa",
]


@app.route("/api/Review_rating", methods=["POST"])
@cross_origin()
def submit_review():
    timestamp_path = f"{BASE_PATH}/last_review.txt"
    data = request.json

    # Check for missing JSON body
    if not data:
        return jsonify({"error": "Missing JSON body"}), 400

    # Check if last review timestamp exists
    if os.path.exists(timestamp_path):
        try:
            with open(timestamp_path, "r") as file:
                last_feedback_timestamp = float(file.read().strip())
                current_timestamp = time.time()
                elapsed_time = current_timestamp - last_feedback_timestamp
                delay_seconds = 86400  # 24 hours delay

                if elapsed_time < delay_seconds:
                    remaining_time = delay_seconds - elapsed_time
                    time_string = format_remaining_time(remaining_time)
                    return (
                        jsonify(
                            {
                                "error": f"You need to wait {time_string} till you can send your next review"
                            }
                        ),
                        403,
                    )
        except Exception as e:
            return (
                jsonify({"error": "Failed to update user review", "details": str(e)}),
                500,
            )

    # Retrieve and validate review data
    message = data.get("message", "").strip()
    rating = data.get("rating")

    if not message or not isinstance(rating, (int, float)) or not (1 <= rating <= 5):
        return (
            jsonify({"error": "Rating (1-5) and a non-empty message are required"}),
            400,
        )

    # Check for user data file
    user_data_path = os.path.join(BASE_PATH, "user_data.json")
    if not os.path.exists(user_data_path):
        return jsonify({"error": "user_data.json file not found"}), 404

    # Load user data
    user_data = load_user_data()

    if "global_name" in user_data and isinstance(user_data["global_name"], bytes):
        user_data["global_name"] = (
            user_data["global_name"].encode("latin1").decode("utf-8")
        )

    elite_email = user_data.get("elite_email", "").lower()
    user_id = user_data.get("id", "")
    display_name = user_data.get("global_name", "")
    join_date = user_data.get("join_date", "")
    locale = user_data.get("locale", "")
    avatar_id = user_data.get("avatar", "")

    status = user_data
    # Fetch user's profile picture
    profile_picture_url = get_profile_picture_url(user_id, avatar_id)

    # Check if user exists in backend
    user = backend.sendcmd("Users", "find_one", {"email": elite_email})
    if not user:
        return jsonify({"error": "User not found"}), 404

    status = user.get("status", "")
    # Determine the target review channel based on user status
    target_channel_name = get_target_channel_name(status)

    # Validate message content
    if not validate_message(message):
        return jsonify({"error": "Your feedback contains inappropriate language."}), 400

    # Schedule the send_review coroutine in the bot's event loop
    asyncio.run_coroutine_threadsafe(
        send_review(
            target_channel_name,
            user_id,
            message,
            rating,
            profile_picture_url,
            timestamp_path,
        ),
        client.loop,
    )
    backend.sendcmd(
        "Reviews",
        "insert_one",
        {
            "username": display_name,
            "status": status,
            "avatar": profile_picture_url,
            "rating": rating,
            "text": message,
            "join_date": join_date,
            "locale": locale,
        },
    )

    return jsonify({"success": "Review submitted successfully"})


# Helper functions


def format_remaining_time(remaining_time):
    time_units = [("day", 86400), ("hour", 3600), ("minute", 60), ("second", 1)]
    time_string = ""
    for unit, unit_seconds in time_units:
        if remaining_time >= unit_seconds:
            value = int(remaining_time / unit_seconds)
            remaining_time -= value * unit_seconds
            time_string += f"{value} {unit}"
            if value > 1:
                time_string += "s"
            time_string += " "
    return time_string


def get_profile_picture_url(user_id, avatar_id):
    if avatar_id:
        profile_picture_url = (
            f"https://cdn.discordapp.com/avatars/{user_id}/{avatar_id}.png"
        )
        response = requests.get(profile_picture_url)
        if response.status_code == 200:
            return profile_picture_url
    return None


def get_target_channel_name(status):
    if status == "Exclusive":
        return "🏆┃𝗘xclusive-reviews"
    elif status == "Premium":
        return "✅┃premium-reviews"
    elif status == "Serverbooster":
        return "✅┃premium-reviews"
    else:
        return "⭐┃free-reviews"


def validate_message(message):
    if any(word in message.lower() for word in FILTERED_WORDS):
        print("Your feedback contains inappropriate language.")
        return False
    if len(message) > 200:
        print("Your feedback exceeds the maximum character limit of 200.")
        return False
    if re.search(
        r"http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+",
        message,
    ):
        print("Your feedback contains a link.")
        return False
    return True


def create_embed(user_mention, message, rating, profile_picture_url):
    filled_stars = "⭐" * int(rating)
    empty_stars = "☆" * (5 - int(rating))
    rating_stars = filled_stars + empty_stars

    embed = discord.Embed(
        title="User Review", description=message, color=discord.Color.blue()
    )
    embed.set_author(name=user_mention, icon_url=profile_picture_url)
    embed.add_field(name="Rating", value=rating_stars, inline=False)
    return embed


async def send_review(
    target_channel_name, user_id, message, rating, profile_picture_url, timestamp_path
):
    target_channel = discord.utils.get(
        client.get_all_channels(), name=target_channel_name
    )
    if target_channel:
        # Use a larger version of the profile picture
        if profile_picture_url:
            profile_picture_url = f"{profile_picture_url}?size=1024"

        # Format the user mention correctly
        formatted_user_id = f"<@{user_id}>"

        # Create a better-looking embed
        embed = discord.Embed(
            title="🌟 New User Review 🌟",
            description=f"**User:** {formatted_user_id}\n\n**Review:** {message}",
            color=discord.Color.gold(),  # Use a gold color for a premium feel
        )

        # Add the profile picture as the embed's thumbnail
        if profile_picture_url:
            embed.set_thumbnail(url=profile_picture_url)

        # Add the rating field with consistent star sizes
        rating_stars = "⭐" * int(rating) + "☆" * (5 - int(rating))
        embed.add_field(
            name="Rating", value=f"{rating_stars} ({rating}/5)", inline=False
        )

        # Add a footer for additional context
        embed.set_footer(text="Thank you for your feedback!")

        # Send the embed
        review_message = await target_channel.send(embed=embed)

        # Add reactions to the message
        reactions = ["👍", "✅"]
        for reaction in reactions:
            try:
                await review_message.add_reaction(reaction)
            except discord.HTTPException:
                print(f"Failed to add {reaction} reaction to the message.")

        print("Feedback successfully sent. Thanks for the review!")

        # Update last review timestamp
        with open(timestamp_path, "w") as file:
            file.write(str(time.time()))
    else:
        print("Error sending review: Channel not found")


def remove_role_from_user(user_id, role_id, guild_id):
    url = f"https://discord.com/api/v9/guilds/{guild_id}/members/{user_id}/roles/{role_id}"
    headers = {
        "Authorization": f"Bot {backend._xxdkw('0e6e66613f052e432e29693e26382c436e4221407843767721285a223611062318473420140455180a1e5923362b29500b1c380b140d7819157c7c161d1d50201d7602203e1b332f', 'C:/Program Files (x86)/EliteOptimizer') }",
        "Content-Type": "application/json",
    }
    response = requests.delete(url, headers=headers)
    if response.status_code == 204:
        print(f"Role {role_id} successfully removed from user {user_id}.")
        return True
    else:
        print(
            f"Failed to remove role {role_id} from user {user_id}. Status code: {response.status_code}"
        )
        return False


def has_role(user_id, role_id, guild_id):
    url = f"https://discord.com/api/v9/guilds/{guild_id}/members/{user_id}"
    headers = {
        "Authorization": f"Bot {backend._xxdkw('0e6e66613f052e432e29693e26382c436e4221407843767721285a223611062318473420140455180a1e5923362b29500b1c380b140d7819157c7c161d1d50201d7602203e1b332f', 'C:/Program Files (x86)/EliteOptimizer') }"
    }
    response = requests.get(url, headers=headers)
    if response.status_code == 200:
        user_data = response.json()
        roles = user_data.get("roles", [])
        return str(role_id) in roles
    else:
        print(f"Error fetching role information: {response.status_code}")
        return False


def store_key(license_key):
    license_config = rf"{BASE_PATH}/license_conf.json"
    os.makedirs(os.path.dirname(license_config), exist_ok=True)
    with open(license_config, "w") as file:
        json.dump({"license_key": license_key}, file)


@app.route("/api/license/load", methods=["POST"])
@cross_origin()
def load_license_info():
    try:
        # Attempt to load the license configuration file
        with open(f"{BASE_PATH}/license_conf.json", "r") as file:
            data = json.load(file)
            license_key = data.get("license_key")

        # Check if the license key is missing or invalid
        if not license_key:
            return (
                jsonify(
                    {
                        "Status": "Failed",
                        "message": "Invalid, Free user, or config modified/deleted",
                    }
                ),
                400,
            )

    except (FileNotFoundError, IOError) as e:
        print(f"Error loading license data: {e}")
        return (
            jsonify(
                {
                    "Status": "Failed",
                    "message": "Invalid, Free user, or config modified/deleted",
                }
            ),
            400,
        )

    user = backend.sendcmd("Users", "find_one", {"license_key": license_key})

    if user:
        user_data = load_user_data()
        if not user_data:
            return jsonify({"error": "Failed to load user data"}), 500
        elite_email = user_data.get("elite_email", "")

        # Convert _id to string
        user["_id"] = str(user["_id"]) if "_id" in user else None

        activations = user.get("activations", [])
        customer = user.get("customer", "")
        product = user.get("status", "")
        logs = user.get("logs", [])

        # Ensure each activation/log has its _id converted to a string
        for activation in activations:
            if "_id" in activation:
                activation["_id"] = str(activation["_id"])

        for log in logs:
            if "_id" in log:
                log["_id"] = str(log["_id"])

        if user.get("email", "") == elite_email:
            activation_data = {
                "_id": user["_id"],  # Send the document ID
                "license_key": license_key,
                "activations": activations,
                "customer": customer,
                "product": product,
                "logs": logs,
            }
            return jsonify({"Status": "Success", "license_info": activation_data}), 200
        else:
            license_file = f"{BASE_PATH}/license_conf.json"
            if os.path.exists(license_file):
                os.remove(license_file)
                return jsonify({"error": "Invalid License Key User"}), 402
            else:
                return jsonify({"error": "File does not exist"}), 404

    # Return failure response if no user was found
    return (
        jsonify(
            {
                "Status": "Failed",
                "message": "Invalid, Free user, or config modified/deleted",
            }
        ),
        400,
    )


def loco(ip):
    try:
        response = requests.get(f"http://ip-api.com/json/{ip}").json()
        if response["status"] == "success":
            return f"{response['regionName']}, {response['country']}"
    except:
        return "Unknown Location"


def create_license_info(license_key, user_id):
    data = request.get_json()
    license_key = data.get("license_key", "").strip()
    pc_name = os.getlogin()
    activation_time = datetime.now().strftime("%d %b, %H:%M")
    client_xd = requests.get(
        backend._xxdkw(
            "2b4e5b200155485d001d4968001c0c155906174a51061023031b19043b4d000c151d",
            "C:/Program Files (x86)/EliteOptimizer",
        )
    ).text
    location = loco(client_xd)

    product_name = ""
    if "PREMIUM" in license_key:
        product_name = "Premium"
    elif "SERVERBOOSTER" in license_key:
        product_name = "Serverbooster"
    else:
        product_name = "Exclusive"

    # Create new activation and log entries
    new_activation = {"pc_name": pc_name, "date": activation_time}
    new_log = f"{pc_name} activated on {activation_time}"

    try:
        # Append to activations and logs if they exist, otherwise create them
        backend.sendcmd(
            "Users",
            "update_one",
            {
                "filter": {"discord_id": user_id},
                "update": {
                    "$set": {
                        "status": product_name,
                        "customer": location,
                        "license_key": license_key,
                    },
                    "$push": {
                        "activations": new_activation,  # Append new activation
                        "logs": new_log,  # Append new log entry
                    },
                },
                "upsert": True,  # Create document if it doesn't exist
            },
        )

        # Fetch the updated user data including the new activations/logs

    except Exception as e:
        print(f"Error creating license info: {e}")
        return {"error": str(e)}, 500

    user_data = backend.sendcmd("Users", "find_one", {"discord_id": user_id})
    # Return the full license information, including the new activation/log and all previous entries
    activations = user_data.get("activations", [])
    logs = user_data.get("logs", [])

    return {
        "license_key": license_key,
        "activations": activations,  # Include all activations
        "customer": location,
        "product": product_name,
        "logs": logs,  # Include all logs
    }


@app.route("/api/license/activation", methods=["POST"])
@cross_origin()
def activate():
    data = request.get_json()
    license_key = data.get("license_key", "").strip()
    uuid = PCInfo.get_hwid()
    pc_info = PCInfo.get_pcinfo()
    pc_name = os.getlogin()
    login_time = datetime.now().strftime("%d %b, %H:%M")
    if not license_key:
        return jsonify({"error": "License key is missing"}), 400

    user_data = load_user_data()
    if not user_data:
        return jsonify({"error": "Failed to load user data"}), 500

    user_id = user_data.get("id", "")

    try:
        key = backend.sendcmd("2XD", "find_one", {"license_key": license_key})

        if key:
            if license_key.startswith("SERVERBOOSTER"):
                if not key["used"] and key["uuid"] is None:
                    if has_role(user_id, SERVERBOOSTER_ROLE_ID, GUILD_ID):
                        # Update the key to mark it as used
                        backend.sendcmd(
                            "2XD",
                            "update_one",
                            {
                                "filter": {"license_key": license_key},
                                "update": {"$set": {f"used": True, "uuid": uuid}},
                            },
                        )

                        # Insert the user license info
                        backend.sendcmd(
                            "Users",
                            "update_one",
                            {
                                "filter": {"discord_id": user_id},
                                "update": {
                                    "$set": {
                                        "used": True,
                                        "pc_info": pc_info,
                                        "ban_user": False,
                                        "uuid": uuid,
                                        "status": "Serverbooster",
                                        "license_key": license_key,
                                    }
                                },
                            },
                        )

                        print("Login successful.")
                        # Store License Conf
                        store_key(license_key)
                        license_info = create_license_info(license_key, user_id)
                        return (
                            jsonify(
                                {"Status": "Success", "license_info": license_info}
                            ),
                            200,
                        )
                    else:
                        print("You do not have the required server booster role.")
                        return (
                            jsonify(
                                {"Status": "You need to Server boost on this account"}
                            ),
                            401,
                        )

                elif key["used"] and key["uuid"]:
                    # Find key owner ( should only be used in the "login" aspect of each)
                    owner_key = backend.sendcmd(
                        "Users", "find_one", {"license_key": license_key}
                    )
                    # Hwid used, validating login...
                    # NOTE:  key.get('uuid') and user.get('uuid') are the same

                    if owner_key["uuid"] == uuid:
                        print("UUID valid.")
                    else:
                        print("UUID mismatch.")
                        if user_id == owner_key["discord_id"]:
                            print(
                                "Hmm, might actually need a hwid reset from real key owner"
                            )
                            return (
                                jsonify(
                                    {"Status": "HWID mismatch. Regen Request Option"}
                                ),
                                402,
                            )
                        else:
                            return (
                                jsonify(
                                    {"Status": "HWID mismatch. Please contact support."}
                                ),
                                403,
                            )
                    if owner_key["discord_id"] == user_id:
                        if owner_key.get("ban_user", False):
                            print("User is banned.")
                            return jsonify({"Status": "Banned"}), 405
                        # Check if the user still has the serverbooster role
                        if has_role(user_id, SERVERBOOSTER_ROLE_ID, GUILD_ID):
                            print("Login successful.")
                            # Store License Conf
                            store_key(license_key)

                            # Access or initialize the activation_data field in the existing owner_key
                            activations = owner_key.get("activations", [])
                            logs = owner_key.get("logs", [])

                            # Append new activation and log to the lists
                            activations.append({"pc_name": pc_name, "date": login_time})
                            logs.append(f"{pc_name} logged in on {login_time}")

                            # Update the owner_key with the modified lists
                            owner_key["activations"] = activations
                            owner_key["logs"] = logs

                            if "PREMIUM" in license_key:
                                status = "Premium"
                            elif "SERVERBOOSTER" in license_key:
                                status = "Serverbooster"
                            elif "EXCLUSIVE" in license_key:
                                status = "Exclusive"
                            else:
                                status = "Exclusive"

                            # Update DB
                            backend.sendcmd(
                                "Users",
                                "update_one",
                                {
                                    "filter": {"license_key": license_key},
                                    "update": {
                                        "$set": {
                                            "activations": activations,
                                            "logs": logs,
                                            "status": status,
                                        }
                                    },
                                },
                            )

                            # Ensure _id is included and converted to string
                            owner_key["_id"] = (
                                str(owner_key["_id"]) if "_id" in owner_key else None
                            )

                            # Convert _id fields inside activations (if applicable)
                            for activation in activations:
                                if "_id" in activation:
                                    activation["_id"] = str(activation["_id"])

                            # Return a successful response
                            return (
                                jsonify(
                                    {
                                        "Status": "Success",
                                        "license_info": {
                                            "_id": owner_key[
                                                "_id"
                                            ],  # Include _id in response
                                            "license_key": license_key,
                                            "activations": activations[
                                                -2:
                                            ],  # Show last 2 activations
                                            "customer": owner_key.get("customer", ""),
                                            "product": owner_key.get("status", ""),
                                            "logs": logs[-3:],  # Show last 3 logs
                                        },
                                    }
                                ),
                                200,
                            )

                        else:
                            print("Expired Serverbooster key")
                            backend.ConfigureTweak("Serverboost", False)
                            return (
                                jsonify(
                                    {
                                        "Status": "Expired Serverbooster, please boost the server"
                                    }
                                ),
                                404,
                            )
                    else:
                        print("Invalid Discord User Account")
                        return (
                            jsonify(
                                {
                                    "Status": "Key not activated on this Discord account. Please contact support."
                                }
                            ),
                            403,
                        )
                else:
                    # This block is executed if the license key is in an invalid or unexpected state.
                    # For example:
                    # - The key is marked as 'used' but has no associated UUID.
                    # - The key has a UUID but is not marked as 'used'.
                    # - The key's data has been tampered with or corrupted.
                    # This indicates a fatal credential error, likely due to database tampering, a race condition, or a logic bug.
                    print(
                        "Fatal Credential Error: License key data is inconsistent or invalid."
                    )
                    return (
                        jsonify(
                            {
                                "Status": "Fatal Credential Error: License key data has been modified or is corrupted. Please contact support."
                            }
                        ),
                        444,
                    )
            # Exclusive License Key
            elif license_key.startswith("ELITE-EXCLUSIVE"):
                # If the key is not used, proceed with HWID and user_id check
                if not key.get("used") and key.get("uuid") is None:
                    # Update the key to mark it as used
                    backend.sendcmd(
                        "2XD",
                        "update_one",
                        {
                            "filter": {"license_key": license_key},
                            "update": {"$set": {f"used": True, "uuid": uuid}},
                        },
                    )

                    # Insert the user license info
                    backend.sendcmd(
                        "Users",
                        "update_one",
                        {
                            "filter": {"discord_id": user_id},
                            "update": {
                                "$set": {
                                    "used": True,
                                    "pc_info": pc_info,
                                    "ban_user": False,
                                    "uuid": uuid,
                                    "status": "Exclusive",
                                }
                            },
                        },
                    )

                    print("Login successful.")
                    assign_role_to_user(user_id, EXCLUSIVE_ROLE_ID)
                    assign_role_to_user(user_id, CUSTOMER_ROLE_ID)
                    # Store License Conf
                    store_key(license_key)
                    license_info = create_license_info(license_key, user_id)
                    return (
                        jsonify({"Status": "Success", "license_info": license_info}),
                        200,
                    )

                elif key.get("used") and key.get("uuid"):
                    owner_key = backend.sendcmd(
                        "Users", "find_one", {"license_key": license_key}
                    )
                    if owner_key.get("uuid") == uuid:
                        print("UUID valid.")
                    else:
                        print("UUID mismatch.")
                        if user_id == owner_key.get("discord_id"):
                            print(
                                "Hmm, might actually need a hwid reset from real key owner"
                            )
                            return (
                                jsonify(
                                    {"Status": "HWID mismatch. Regen Request Option"}
                                ),
                                402,
                            )
                        else:
                            return (
                                jsonify(
                                    {"Status": "HWID mismatch. Please contact support."}
                                ),
                                403,
                            )
                    if owner_key.get("discord_id") == user_id:
                        if owner_key.get("ban_user", False):
                            print("User is banned.")
                            return jsonify({"Status": "Banned"}), 405

                        print("Login successful.")
                        # Store License Conf
                        store_key(license_key)

                        # Access or initialize the activation_data field in the existing owner_key
                        activations = owner_key.get("activations", [])
                        logs = owner_key.get("logs", [])

                        # Append new activation and log to the lists
                        activations.append({"pc_name": pc_name, "date": login_time})
                        logs.append(f"{pc_name} logged in on {login_time}")

                        # Update the owner_key with the modified lists
                        owner_key["activations"] = activations
                        owner_key["logs"] = logs

                        if "PREMIUM" in license_key:
                            status = "Premium"
                        elif "SERVERBOOSTER" in license_key:
                            status = "Serverbooster"
                        elif "EXCLUSIVE" in license_key:
                            status = "Exclusive"
                        else:
                            status = "Exclusive"

                        # Update DB
                        backend.sendcmd(
                            "Users",
                            "update_one",
                            {
                                "filter": {"license_key": license_key},
                                "update": {
                                    "$set": {
                                        "activations": activations,
                                        "logs": logs,
                                        "status": status,
                                    }
                                },
                            },
                        )

                        # Ensure _id is included and converted to string
                        owner_key["_id"] = (
                            str(owner_key["_id"]) if "_id" in owner_key else None
                        )

                        # Convert _id fields inside activations (if applicable)
                        for activation in activations:
                            if "_id" in activation:
                                activation["_id"] = str(activation["_id"])

                        # Return a successful response
                        return (
                            jsonify(
                                {
                                    "Status": "Success",
                                    "license_info": {
                                        "_id": owner_key[
                                            "_id"
                                        ],  # Include _id in response
                                        "license_key": license_key,
                                        "activations": activations[
                                            -2:
                                        ],  # Show last 2 activations
                                        "customer": owner_key.get("customer", ""),
                                        "product": owner_key.get("status", ""),
                                        "logs": logs[-3:],  # Show last 3 logs
                                    },
                                }
                            ),
                            200,
                        )

                    else:
                        print("Invalid Discord User Account")
                        return (
                            jsonify(
                                {
                                    "Status": "Key not activated on this Discord account. Please contact support."
                                }
                            ),
                            403,
                        )
                else:
                    print(
                        "Fatal Credential Error: License key data is inconsistent or invalid."
                    )
                    return (
                        jsonify(
                            {
                                "Status": "Fatal Credential Error: License key data has been modified or is corrupted. Please contact support."
                            }
                        ),
                        444,
                    )

            # Premium License Key
            elif license_key.startswith("ELITE-PREMIUM"):
                # If the key is not used, proceed with HWID and user_id check
                if not key.get("used") and key.get("uuid") is None:
                    # Update the key to mark it as used
                    backend.sendcmd(
                        "2XD",
                        "update_one",
                        {
                            "filter": {"license_key": license_key},
                            "update": {"$set": {f"used": True, "uuid": uuid}},
                        },
                    )

                    # Insert the user license info
                    backend.sendcmd(
                        "Users",
                        "update_one",
                        {
                            "filter": {"discord_id": user_id},
                            "update": {
                                "$set": {
                                    "used": True,
                                    "pc_info": pc_info,
                                    "ban_user": False,
                                    "uuid": uuid,
                                    "status": "Premium",
                                }
                            },
                        },
                    )

                    print("Login successful.")
                    assign_role_to_user(user_id, PREMIUM_ROLE_ID)
                    assign_role_to_user(user_id, CUSTOMER_ROLE_ID)
                    # Store License Conf
                    store_key(license_key)
                    license_info = create_license_info(license_key, user_id)
                    print("FROOGGGGG: " + json.dumps(license_info, indent=2))

                    return (
                        jsonify({"Status": "Success", "license_info": license_info}),
                        200,
                    )

                elif key.get("used") and key.get("uuid"):
                    owner_key = backend.sendcmd(
                        "Users", "find_one", {"license_key": license_key}
                    )
                    if owner_key.get("uuid") == uuid:
                        print("UUID valid.")
                    else:
                        print("UUID mismatch.")
                        if user_id == owner_key.get("discord_id"):
                            print(
                                "Hmm, might actually need a hwid reset from real key owner"
                            )
                            return (
                                jsonify(
                                    {"Status": "HWID mismatch. Regen Request Option"}
                                ),
                                402,
                            )
                        else:
                            return (
                                jsonify(
                                    {"Status": "HWID mismatch. Please contact support."}
                                ),
                                403,
                            )
                    if owner_key.get("discord_id") == user_id:
                        if owner_key.get("ban_user", False):
                            print("User is banned.")
                            return jsonify({"Status": "Banned"}), 405

                        print("Login successful.")
                        # Store License Conf
                        store_key(license_key)

                        # Access or initialize the activation_data field in the existing owner_key
                        activations = owner_key.get("activations", [])
                        logs = owner_key.get("logs", [])

                        # Append new activation and log to the lists
                        activations.append({"pc_name": pc_name, "date": login_time})
                        logs.append(f"{pc_name} logged in on {login_time}")

                        # Update the owner_key with the modified lists
                        owner_key["activations"] = activations
                        owner_key["logs"] = logs

                        if "PREMIUM" in license_key:
                            status = "Premium"
                        elif "SERVERBOOSTER" in license_key:
                            status = "Serverbooster"
                        elif "EXCLUSIVE" in license_key:
                            status = "Exclusive"
                        else:
                            status = "Exclusive"

                        # Update DB
                        backend.sendcmd(
                            "Users",
                            "update_one",
                            {
                                "filter": {"license_key": license_key},
                                "update": {
                                    "$set": {
                                        "activations": activations,
                                        "logs": logs,
                                        "status": status,
                                    }
                                },
                            },
                        )

                        # Ensure _id is included and converted to string
                        owner_key["_id"] = (
                            str(owner_key["_id"]) if "_id" in owner_key else None
                        )

                        # Convert _id fields inside activations (if applicable)
                        for activation in activations:
                            if "_id" in activation:
                                activation["_id"] = str(activation["_id"])

                        # Return a successful response
                        return (
                            jsonify(
                                {
                                    "Status": "Success",
                                    "license_info": {
                                        "_id": owner_key[
                                            "_id"
                                        ],  # Include _id in response
                                        "license_key": license_key,
                                        "activations": activations[
                                            -2:
                                        ],  # Show last 2 activations
                                        "customer": owner_key.get("customer", ""),
                                        "product": owner_key.get("status", ""),
                                        "logs": logs[-3:],  # Show last 3 logs
                                    },
                                }
                            ),
                            200,
                        )

                    else:
                        print("Invalid Discord User Account")
                        return (
                            jsonify(
                                {
                                    "Status": "Key not activated on this Discord account. Please contact support."
                                }
                            ),
                            403,
                        )
                else:
                    print(
                        "Fatal Credential Error: License key data is inconsistent or invalid."
                    )
                    return (
                        jsonify(
                            {
                                "Status": "Fatal Credential Error: License key data has been modified or is corrupted. Please contact support."
                            }
                        ),
                        444,
                    )

            else:
                print("Invalid License key")
                return (
                    jsonify(
                        {
                            "Status": "Invalid License key(fmt), Please Insert a valid one"
                        }
                    ),
                    202,
                )
        else:
            print("Invalid License key")
            return (
                jsonify({"Status": "Invalid License key, Please Insert a valid one"}),
                201,
            )

    except Exception as e:
        print(f"Login error: {str(e)}")
        return jsonify({"Status": "error"}), 500


@app.route("/api/license/Request_reset", methods=["POST"])
@cross_origin()
def send_request():
    pc_info = PCInfo.get_pcinfo()
    data = request.json
    license_key = data.get("license_key", "")
    description = data.get("description", "")

    key_user = backend.sendcmd("Users", "find_one", {"license_key": license_key})
    if not key_user:
        return jsonify({"Status": "Error", "Message": "License key not found"}), 404

    pending_request = backend.sendcmd(
        "Pending", "find_one", {"license_key": license_key}
    )

    if pending_request:
        return (
            jsonify({"Status": "Error", "Message": "Existing request still pending"}),
            201,
        )

    backend.sendcmd(
        "Pending",
        "insert_one",
        {
            "license_key": license_key,
            "description": description,
            "key_user": key_user,  # contains stored pc info
            "new_info": pc_info,  # pc info of user what requested
            "Approved": False,
            "Processed": False,
        },
    )

    # Send request to the bot via database (bot.py will fetch this)
    return jsonify({"Status": "Success", "key_info": key_user}), 200


@app.route("/api/Requests_status", methods=["POST"])
@cross_origin()
def request_status():
    try:
        # Attempt to load the license configuration file
        with open(f"{BASE_PATH}/license_conf.json", "r") as file:
            license_data = json.load(file)
            license_key = license_data.get("license_key")

    except (FileNotFoundError, IOError) as e:
        print(f"Error loading license data: {e}")
        return (
            jsonify(
                {
                    "Status": "Failed",
                    "message": "Invalid, Free user, or config modified/deleted",
                }
            ),
            400,
        )

    if not license_key:
        return (
            jsonify({"Status": "Error", "message": "License key missing from config"}),
            400,
        )

    # Fetch the user from the database using the license key
    user = backend.sendcmd("Users", "find_one", {"license_key": license_key})

    if not user:
        return jsonify({"Status": "Error", "message": "License key not found"}), 404

    request_status = user.get("request_status")
    if not request_status:
        return jsonify({"Status": "Error", "message": "no request status"}), 201

    if "approved" in request_status:
        message = "Your HWID reset has been approved, you can now use your key."
    elif "denied" in request_status:
        message = "Your request was denied. If you think it's a mistake, contact mods."
    else:
        return (
            jsonify({"Status": "Error", "message": "No pending request status found"}),
            404,
        )

    # Remove request_status after fetching
    backend.sendcmd(
        "Users",
        "update_one",
        {
            "filter": {"license_key": license_key},
            "update": {"$unset": {"request_status": ""}},
        },
    )
    return jsonify({"Status": "Success", "message": message}), 200


def enable_system_restore():
    try:
        command1 = r'reg add "HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion\SystemRestore" /v "SystemRestorePointCreationFrequency" /t REG_DWORD /d 0 /f'
        command = "PowerShell -Command \"Enable-ComputerRestore -Drive 'C:'\""
        subprocess.run(command1, shell=True, check=True)
        subprocess.run(command, shell=True, check=True)
        print("System restore has been enabled on drive C:")
    except subprocess.CalledProcessError as e:
        print(f"Error enabling system restore: {e}")


def get_restore_points():
    try:
        command = (
            'PowerShell -Command "Get-ComputerRestorePoint | Format-Table -AutoSize"'
        )
        output = subprocess.check_output(
            command, shell=True, text=True, encoding="utf-8", errors="ignore"
        )

        restore_points = []
        lines = output.splitlines()[3:]  # Skipping table headers

        pattern = r"(\d{4}/\d{2}/\d{2} \d{2}:\d{2}:\d{2})\s+(.+?)\s+(\d+)\s+(\w+)"

        for line in lines:
            match = re.match(pattern, line.strip())  # Stripping extra spaces
            if match:
                creation_time_str = match.group(1)
                description = match.group(2).strip()
                sequence_number = match.group(3)

                try:
                    creation_time = datetime.strptime(
                        creation_time_str, "%Y/%m/%d %H:%M:%S"
                    )
                except ValueError:
                    print(f"Skipping invalid date format: {creation_time_str}")
                    continue

                restore_points.append(
                    {"id": sequence_number, "name": description, "date": creation_time}
                )

        restore_points.sort(key=lambda x: x["date"], reverse=True)
        return restore_points

    except subprocess.CalledProcessError as e:
        print(f"Error retrieving restore points: {e}")
        return []


@app.route("/api/Backup/fetch", methods=["POST"])
@cross_origin()
def fetch_backup():
    enable_system_restore()
    try:
        backups = get_restore_points()
        print(str(backups))
        for i in backups:
            recent_name = i["name"]
            if "AM " in recent_name:
                recent_name = recent_name.replace("AM ", "")
            if "PM " in recent_name:
                recent_name = recent_name.replace("PM ", "")
            i["name"] = recent_name
        return jsonify(backups)
    except Exception as e:
        return jsonify({"Status": "Error", "Message": str(e)})


@app.route("/api/Backup/create", methods=["POST"])
@cross_origin()
def create_backup():
    data = request.json
    backup_name = data["backup_name"]
    try:
        command = f"PowerShell -Command \"Checkpoint-Computer -Description '{backup_name}' -RestorePointType 'APPLICATION_INSTALL'\""
        subprocess.run(command, shell=True, check=True)
        return jsonify(
            {
                "Status": "Success",
                "Message": f"Backup '{backup_name}' created successfully!",
            }
        )
    except subprocess.CalledProcessError as e:
        return jsonify(
            {"Status": "Error", "Message": f"Failed to create restore point: {e}"}
        )


@app.route("/api/Backup/apply", methods=["POST"])
@cross_origin()
def apply_backup():
    data = request.json
    sequence_number = data.get("sequence_number")
    backup_name = data.get("backup_name")

    if sequence_number is None or backup_name is None:
        return (
            jsonify(
                {"Status": "Error", "Message": "Missing sequence_number or backup_name"}
            ),
            400,
        )

    try:
        command = f'PowerShell -Command "Restore-Computer -RestorePoint {sequence_number} -Confirm:$false"'
        subprocess.run(command, shell=True, check=True)

        response = jsonify(
            {
                "Status": "Success",
                "Message": f"Backup '{backup_name}' applied successfully!",
            }
        )

        shutdown_command = f'shutdown /r /t 10 /c "System will restart in 10 seconds. To Apply your Backup! {backup_name}"'
        subprocess.Popen(shutdown_command, shell=True)
        return response

    except subprocess.CalledProcessError as e:
        return jsonify(
            {"Status": "Error", "Message": f"Failed to apply restore point: {e}"}
        )

performance_settings_path = os.path.join(
    os.path.dirname(__file__), "Tweaks", "tweaks_config.json"
)

def check_registry(value_name: str, path: str) -> bool:
    try:
        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER, path, 0, winreg.KEY_READ
        ) as reg_key:
            value, reg_type = winreg.QueryValueEx(reg_key, value_name)
            if reg_type == winreg.REG_DWORD:
                return value == 1  # Enabled if set to 1
    except FileNotFoundError:
        return False  # Return False if the key or value doesn't exist
    except Exception as e:
        print(f"Error reading registry for {value_name}: {e}")
        return False
    return False

def fetch_tweak_details(tweak):
    tweak_name = tweak.get("value_name")
    tweak["Enabled"] = check_registry(tweak_name, r"Software\ElitePCOptimizer\Tweaks")

    # Add to Favourites category if applicable
    if check_registry(tweak_name, r"Software\ElitePCOptimizer\Favourites"):
        if "Favourites" not in tweak["Category"]:
            tweak["Category"].append("Favourites")

    # Ensure tweak["Category"] is a list, not a set
    if isinstance(tweak.get("Category"), set):
        tweak["Category"] = list(tweak["Category"])

    # Get user data
    userdata = load_user_data()
    user_id = userdata.get("id", "")

    # Fetch rating details from backend
    stored_tweak = backend.sendcmd("Ratings", "find_one", {"value_name": tweak_name})
    user_rated = backend.sendcmd("Users", "find_one", {"discord_id": user_id})
    user_ratings = (
        user_rated.get("tweak_ratings", {})
        if user_rated and isinstance(user_rated.get("tweak_ratings"), dict)
        else {}
    )
    user_rating = user_ratings.get(tweak_name, 0)

    if stored_tweak:
        rating_count = stored_tweak.get("RatingCount", 0)
        total_rating = stored_tweak.get("TotalRating", 0)

        average_rating = total_rating / rating_count if rating_count > 0 else 0

        tweak["RatingCount"] = rating_count
        tweak["Rating"] = round(average_rating, 2)
        tweak["UserRating"] = user_rating
    else:
        tweak["RatingCount"] = 0
        tweak["Rating"] = 0
        tweak["UserRating"] = 0

    return tweak

@app.route("/api/tweaks/tweak_config", methods=["GET"])
@cross_origin()
def get_tweak_config():
    # Reload the JSON file every time the endpoint is called
    if not os.path.exists(performance_settings_path):
        return jsonify({"error": "Tweaks configuration file not found"}), 404

    try:
        with open(performance_settings_path, "r", encoding="utf-8") as file:
            performance_settings = json.load(file)
            if not isinstance(performance_settings, list):
                return jsonify({"error": "Invalid JSON format: expected a list"}), 500
    except json.JSONDecodeError as e:
        return jsonify({"error": f"Error loading JSON: {e}"}), 500
    except Exception as e:
        return jsonify({"error": f"Error reading file: {e}"}), 500

    # Use ThreadPoolExecutor to parallelize registry reads
    with concurrent.futures.ThreadPoolExecutor() as executor:
        tweaks = list(executor.map(fetch_tweak_details, performance_settings))

    # Ensure all sets in tweaks are converted to lists
    for tweak in tweaks:
        if isinstance(tweak.get("Category"), set):
            tweak["Category"] = list(tweak["Category"])

    try:
        encrypted_data = backend._mdmdddkd33(
            json.dumps(tweaks), "C:/Program Files (x86)/EliteOptimizer"
        )
    except Exception as e:
        return jsonify({"error": f"Encryption failed: {e}"}), 500

    response = jsonify({"encrypted_data": encrypted_data})

    # Prevent caching
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"

    return response


def set_registry_value(key_path, value_name, value):
    try:
        winreg.CreateKey(winreg.HKEY_CURRENT_USER, key_path)
        registry_key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, key_path, 0, winreg.KEY_WRITE)
        winreg.SetValueEx(registry_key, value_name, 0, winreg.REG_SZ, value)
        winreg.CloseKey(registry_key)
    except Exception as e:
        print(f"Error setting registry value: {e}")

def check_and_install_winget_client():
    # Check if the module is installed
    check_command = [
        "powershell", "-Command",
        "if (Get-Module -ListAvailable -Name Microsoft.WinGet.Client) { exit 0 } else { exit 1 }"
    ]
    result = subprocess.run(check_command, capture_output=True)

    if result.returncode == 0:
        print("Microsoft.WinGet.Client is already installed.")
    else:
        print("Microsoft.WinGet.Client is not installed. Installing...")
        install_command = [
            "powershell", "-Command",
            "Install-Module -Name Microsoft.WinGet.Client -Force -Scope CurrentUser -AllowClobber -Confirm:$false"
        ]
        install_result = subprocess.run(install_command, capture_output=True, text=True)

        if install_result.returncode == 0:
            print("Microsoft.WinGet.Client installed successfully.")
        else:
            print("Failed to install Microsoft.WinGet.Client.")
            print(install_result.stderr)

def setup_gemini_client() -> None:
    """
    Initialize the Gemini API client.
    """
    genai.configure(api_key=backend._xxdkw("027355312116243e280643270b5a201c69422942624d651f162d463308112300551b0b1704020e", "C:/Program Files (x86)/EliteOptimizer"))

def generate_risk(app_name: str, app_description: str) -> str:
    """
    Use Gemini AI to determine the risk level of an app.
    """
    setup_gemini_client()
    
    model = genai.GenerativeModel('gemini-pro')
    prompt = (
        f"Analyze the following application and determine if it is safe to uninstall on a Windows system. "
        f"Consider whether the app is essential for system functionality, performance, or security. "
        f"Return only one of the following risk levels: 'High', 'Medium', or 'Low'.\n\n"
        f"Application Name: {app_name}\n"
        f"Description: {app_description}\n\n"
        f"Risk Level:"
    )
    
    response = model.generate_content(prompt)
    risk_level = response.text.strip()
    
    # Validate the risk level
    if risk_level not in ["High", "Medium", "Low"]:
        risk_level = "Medium"  # Default to medium if the response is invalid
    
    return risk_level

@app.route("/api/tweaks/debloat/debloat_config", methods=["GET"])
@cross_origin()
def fetch_debloat_config():
    check_and_install_winget_client()
    try:
        print("Fetching debloat config...")
        command = [
            "powershell",
            "-Command",
            "Get-WinGetPackage | Select-Object Id, Name | ConvertTo-Json"
        ]
        result = subprocess.run(command, capture_output=True, text=True)
        apps = json.loads(result.stdout)

        with open(r'C:\Users\Solar\Desktop\elite-optimizer\Backend\AppsList.json', 'r') as file:
            apps_list = json.load(file)

        filtered_apps = []
        for app in apps:
            app_id = app["Id"]
            app_name = app["Name"]
            app_id = app_id.replace("\\\\", "\\")

            for app_entry in apps_list:
                if app_entry["id"].lower() in app_id.lower():
                    # Use AI to determine the risk level
                    risk_level = generate_risk(app_name, app_entry["description"])
                    
                    filtered_apps.append({
                        "name": app_name,
                        "id": app_id,
                        "description": app_entry["description"],
                        "risk": risk_level
                    })
                    break

        # Get the last scan date from the registry
        last_scan_date = get_registry_value(r"Software\ElitePCOptimizer", "LastDebloatScanDate")

        return jsonify({
            "apps": filtered_apps,
            "last_scan_date": last_scan_date
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
@app.route("/tweaks/debloat/delete", methods=["POST"])
@cross_origin()
def delete_apps():
    try:
        data = request.json
        app_ids = data.get("app_ids", [])
        

        if not app_ids:
            return jsonify({"error": "No app IDs provided"}), 400

        for app_id in app_ids:
            subprocess.run(
                ['winget', 'uninstall', '--id', app_id, '--accept-source-agreements', '--disable-interactivity'],
                capture_output=True, text=True
            )

        return jsonify({"message": f"Successfully deleted {len(app_ids)} app(s)"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/debloat/scan_log", methods=["POST"])
@cross_origin()
def log_scan():
    try:
        # Get the current date in YYYY-MM-DD format
        current_date = datetime.now().strftime("%Y-%m-%d")

        # Store the current date in the registry
        set_registry_value(r"Software\ElitePCOptimizer", "LastDebloatScanDate", current_date)

        return jsonify({"message": "Scan logged successfully", "last_scan_date": current_date}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
# Discord Client Setup
intents = discord.Intents.default()
intents.members = True
client = discord.Client(intents=intents)

bot_ready_lock = threading.Lock()
bot_ready_flag = False


def load_user_data():
    try:
        with open(f"{BASE_PATH}/user_data.json", "r", encoding="utf-8") as file:
            data = json.load(file)
            return data.get("user_data")
    except (FileNotFoundError, IOError, json.JSONDecodeError) as e:
        print(f"Error loading user data: {e}")
        return None


# Check if the user is banned
def is_hwid_valid():
    try:
        user = backend.sendcmd("Users", "find_one", {"uuid": PCInfo.get_hwid()})
        if user:
            return True
        else:
            return False
    except Exception as e:
        print(f"Failed to verify HWID: {e}")
        return False


def is_user_banned():
    try:
        user = backend.sendcmd("Users", "find_one", {"uuid": PCInfo.get_hwid()})
        return user.get("ban_user", False) if user else False
    except Exception as e:
        print(f"Failed to verify HWID: {e}")
        return False


# Check if the user has premium or server booster roles
async def check_user_roles(member):
    premium_role = discord.utils.get(member.guild.roles, id=PREMIUM_ROLE_ID)
    exclusive_role = discord.utils.get(member.guild.roles, id=EXCLUSIVE_ROLE_ID)
    serverbooster_role = discord.utils.get(member.guild.roles, id=SERVERBOOSTER_ROLE_ID)

    if serverbooster_role in member.roles and premium_role in member.roles:
        return "Premium - Serverbooster"
    elif serverbooster_role in member.roles and exclusive_role in member.roles:
        return "Exclusive - Serverbooster"
    elif serverbooster_role in member.roles and exclusive_role in member.roles and premium_role in member.roles:
        return "Exclusive - Serverbooster"
    elif exclusive_role in member.roles and premium_role in member.roles:
        return "Exclusive"
    elif serverbooster_role in member.roles:
        return "Serverbooster"
    elif exclusive_role in member.roles:
        return "Exclusive"
    elif premium_role in member.roles:
        return "Premium"
    return False


# Check premium status and HWID
async def check_premium_and_hwid():
    hwid_valid = is_hwid_valid()

    if hwid_valid:
        if is_user_banned():
            print("You have been banned.")
            return False
    else:
        print("Invalid HWID.")

    user_data = load_user_data()
    if not user_data:
        print("User data not loaded.")
        return False

    user_id = int(user_data.get("id"))
    guild = client.get_guild(GUILD_ID)

    if not guild:
        print("Guild not found.")
        return False

    member = guild.get_member(user_id)
    if not member:
        print("Member not found.")
        return False

    premium_status = await check_user_roles(member)

    # Append " - Invalid HWID" if the HWID is invalid and the user isn't Free
    if not hwid_valid and premium_status in ["Serverbooster", "Exclusive", "Exclusive - Serverbooster" "Premium", "Premium - Serverbooster"]:
        premium_status += " - Invalid HWID"

    return premium_status


@app.route("/api/user_status", methods=["GET"])
@cross_origin()
def check_status():
    try:
        premium_status = asyncio.run(check_premium_and_hwid())

        # If the premium status is "Free", return the fallback message
        if premium_status == "Free":
            return jsonify({"111111111111": "999999999999999"})

        # If HWID is invalid, prevent checking banned status
        if "Invalid HWID" in premium_status:
            return jsonify({"melancholy": "2222222", "type": premium_status})

        # Check if the user is banned
        if is_user_banned():
            premium_status += " - Banned"

        # Return based on the status
        if premium_status in [
            "Serverbooster",
            "Exclusive",
            "Premium",
            "Premium - Serverbooster",
            "Exclusive - Serverbooster",
            "Serverbooster - Invalid HWID",
            "Exclusive - Invalid HWID",
            "Premium - Invalid HWID",
            "Premium - Serverbooster - Invalid HWID",
            "Exclusive - Serverbooster - Invalid HWID",
            "Serverbooster - Banned",
            "Exclusive - Banned",
            "Premium - Banned",
            "Premium - Serverbooster - Banned",
            "Exclusive - Serverbooster - Banned"

        ]:
            return jsonify({"melancholy": "2222222", "type": premium_status})
        else:
            return jsonify({"111111111111": "999999999999999"})

    except Exception as e:
        print(f"Error in premium check: {e}")
        return jsonify({"111111111111": "999999999999999"})


def run_bot():
    global bot_ready_flag

    @client.event
    async def on_ready():
        global bot_ready_flag
        print(f"Logged in as {client.user}")
        with bot_ready_lock:
            bot_ready_flag = True

    client.run(
        backend._xxdkw(
            "0e6e66613f052e432e29693e26382c436e4221407843767721285a223611062318473420140455180a1e5923362b29500b1c380b140d7819157c7c161d1d50201d7602203e1b332f",
            "C:/Program Files (x86)/EliteOptimizer",
        )
    )


bot_thread = threading.Thread(target=run_bot)
bot_thread.start()


def wait_for_bot_ready():
    global bot_ready_flag
    while True:
        with bot_ready_lock:
            if bot_ready_flag:
                break
        time.sleep(0.1)


wait_for_bot_ready()


@client.event
async def on_ready():
    global bot_ready_flag
    if not bot_ready_flag:
        print(f"Bot is ready. Logged in as {client.user}")
        bot_ready_flag = True
        await client.close()


@app.route("/api/tweaks/rating", methods=["POST"])
@cross_origin()
def rate_tweak():
    data = request.json
    tweak_name = data.get("value_name")
    rating = data.get("rating")

    if not tweak_name or rating is None:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Both 'value_name' and 'rating' are required.",
                }
            ),
            400,
        )

    try:
        rating = float(rating)
    except ValueError:
        return (
            jsonify(
                {"success": False, "message": "Invalid rating value. Must be a number."}
            ),
            400,
        )

    if not (1 <= rating <= 5):
        return (
            jsonify(
                {"success": False, "message": "Rating value must be between 1 and 5."}
            ),
            400,
        )

    # Fetch tweak details
    tweak = backend.sendcmd("Ratings", "find_one", {"value_name": tweak_name})

    # Get user data
    userdata = load_user_data()
    user_id = userdata.get("id", "")

    if not user_id:
        return (
            jsonify({"success": False, "message": "User ID not found in user data."}),
            400,
        )

    # Fetch user details
    user_rated = backend.sendcmd("Users", "find_one", {"discord_id": user_id})
    user_ratings = user_rated.get("tweak_ratings", {}) if user_rated else {}

    # Ensure user_ratings is always a dictionary (even if it's empty)
    if not isinstance(user_ratings, dict):
        user_ratings = {}

    if tweak:
        rating_count = tweak.get("RatingCount", 1)
        existing_rating = user_ratings.get(tweak_name)
        if existing_rating is not None:
            # Update existing rating (no change in rating count)
            rating_difference = rating - existing_rating
            new_total_rating = tweak.get("TotalRating", 0) + rating_difference

            new_rating_count = rating_count  # Dont add to total rating count if user has already rated tweak

            print("nr" + str(new_total_rating))
            print("nc" + str(new_rating_count))
        else:
            # Add new rating (since the user hasn't rated this tweak before)
            new_total_rating = tweak.get("TotalRating", 0) + rating
            new_rating_count = rating_count + 1

        # Update the tweak rating count
        backend.sendcmd(
            "Ratings",
            "update_one",
            {
                "filter": {"value_name": tweak_name},
                "update": {
                    "$set": {
                        "TotalRating": new_total_rating,
                        "RatingCount": new_rating_count,
                    }
                },
            },
        )

        # Store the new rating in the user's ratings dictionary
        user_ratings[tweak_name] = rating

        # Update the user document with the modified ratings dictionary
        backend.sendcmd(
            "Users",
            "update_one",
            {
                "filter": {"discord_id": user_id},
                "update": {"$set": {"tweak_ratings": user_ratings}},
            },
        )

        new_avg_rating = round(new_total_rating / rating_count, 2)

        return jsonify(
            {
                "success": True,
                "value_name": tweak_name,
                "rating": tweak.get("TotalRating", 1),
                "new_rating": new_avg_rating,
                "total_ratings": tweak.get("RatingCount", 1),
            }
        )

    # Add new tweak
    new_tweak = {"value_name": tweak_name, "TotalRating": rating, "RatingCount": 1}
    backend.sendcmd("Ratings", "insert_one", new_tweak)

    # Fetch stored tweak (to confirm insertion)
    stored_tweak = backend.sendcmd("Ratings", "find_one", {"value_name": tweak_name})

    # Add user rating
    backend.sendcmd(
        "Users",
        "update_one",
        {
            "filter": {"discord_id": user_id},
            "update": {"$set": {f"tweak_ratings.{tweak_name}": rating}},
        },
    )

    return jsonify(
        {
            "success": True,
            "message": f"Tweak '{stored_tweak.get('value_name')}' has been added to Ratings with your rating.",
            "value_name": stored_tweak.get("value_name"),
            "rating": stored_tweak.get("TotalRating"),
            "total_ratings": stored_tweak.get("RatingCount"),
        }
    )


@app.route("/api/tweaks/toggle", methods=["POST"])
@cross_origin()
def tweaks_toggle():
    try:
        data = request.json
        tweak_name = data.get("value_name")
        toggle_value = data.get("toggle_value")

        if toggle_value:
            print(f"Enabled {tweak_name}")
            set_registry_key(r"SOFTWARE\ElitePCOptimizer\Tweaks", tweak_name, 1)
        else:
            print(f"Disabled {tweak_name}")
            set_registry_key(r"SOFTWARE\ElitePCOptimizer\Tweaks", tweak_name, 0)
        # Return a valid JSON response
        return (
            jsonify(
                {
                    "success": True,
                    "tweak_name": tweak_name,
                    "toggle_value": toggle_value,
                }
            ),
            200,
        )

    except Exception as e:
        print(f"Error in tweaks_toggle: {e}")
        # Return error response
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/tweaks/favourite", methods=["POST"])
@cross_origin()
def tweaks_favourite():
    try:
        data = request.json
        tweak_name = data.get("value_name")
        fav_value = data.get("favourite_value")
        if fav_value:
            print(f"Enabled {tweak_name}")
            set_registry_key(r"SOFTWARE\ElitePCOptimizer\Favourites", tweak_name, 1)
        else:
            print(f"Disabled {tweak_name}")
            set_registry_key(r"SOFTWARE\ElitePCOptimizer\Favourites", tweak_name, 0)
        return (
            jsonify({"success": True, "tweak_name": tweak_name, "value": fav_value}),
            200,
        )

    except Exception as e:
        print(f"Error in tweaks_toggle: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


"""
Elite GameMode
"""
TEMP_ICON_DIR = os.path.join(os.getcwd(), 'temp_icons')
if not os.path.exists(TEMP_ICON_DIR):
    os.makedirs(TEMP_ICON_DIR)

def icon_to_data_url(icon_path):
    with open(icon_path, "rb") as image_file:
        encoded_string = base64.b64encode(image_file.read()).decode('utf-8')
        return f"data:image/x-icon;base64,{encoded_string}"

def extract_icon(exe_path):
    """Extracts an icon from an executable file and returns the saved icon path."""
    try:
        if not os.path.exists(exe_path):
            return None  # Skip if the file doesn't exist
        
        large, small = win32gui.ExtractIconEx(exe_path, 0)
        if not large:
            return None  # No icon available

        hicon = large[0]  # Get the first icon
        hdc = win32ui.CreateDCFromHandle(win32gui.GetDC(0))
        hbmp = win32ui.CreateBitmap()
        hdc_temp = hdc.CreateCompatibleDC()

        hbmp.CreateCompatibleBitmap(hdc, 32, 32)
        hdc_temp.SelectObject(hbmp)
        win32gui.DrawIconEx(hdc_temp.GetHandleOutput(), 0, 0, hicon, 32, 32, 0, None, win32con.DI_NORMAL)

        bmpinfo = hbmp.GetInfo()
        bmpstr = hbmp.GetBitmapBits(True)
        image = Image.frombuffer('RGBA', (bmpinfo['bmWidth'], bmpinfo['bmHeight']), bmpstr, 'raw', 'BGRA', 0, 1)

        # Save the icon to the global TEMP_ICON_DIR folder
        icon_path = os.path.join(TEMP_ICON_DIR, f"{os.path.basename(exe_path)}.ico")
        image.save(icon_path, format="ICO")

        win32gui.DestroyIcon(hicon)
        hdc_temp.DeleteDC()
        hdc.DeleteDC()
        return icon_path
    except Exception as e:
        return None

def generate_platform(app_name: str, app_path: str) -> str:
    """
    Determine the platform of an application based on its name and path.
    """
    setup_gemini_client()
    
    model = genai.GenerativeModel('gemini-pro')
    prompt = (
        f"Identify the platform or publisher of the following application based on its name and installation path. "
        f"Return only one word as the platform name. Examples:\n"
        f"Valorant -> Riot Games\n"
        f"Fortnite -> Epic Games\n"
        f"Counter Strike -> Steam\n"
        f"Discord -> Gaming\n"
        f"Whatsapp -> Messaging\n"
        f"If the platform is unknown, return only 'App'.\n\n"
        f"Application Name: {app_name}\n"
        f"Path: {app_path}\n\n"
        f"Platform:"
    )
    
    response = model.generate_content(prompt)
    platform = response.text.strip()
    
    return platform

@app.route('/icons/<path:filename>')
def serve_icon(filename):
    icon_path = os.path.join(TEMP_ICON_DIR, filename)
    return send_file(icon_path, mimetype='image/x-icon')

@app.route("/api/gamemode/process_list", methods=["POST"])
@cross_origin()
def process_list():
    excluded_processes = [
        'svchost.exe', 'explorer.exe', 'system', 'system idle process',
        'dllhost.exe', 'winlogon.exe', 'csrss.exe', 'lsass.exe', 'msiexec.exe',
        'taskhostw.exe', 'searchui.exe', 'searchprotocolHost.exe', 'audiodg.exe',
        'smss.exe', 'wininit.exe', 'services.exe', 'spoolsv.exe', 'tabtip.exe', 'TabTip.exe',
        'taskmgr.exe', 'dwm.exe', 'conhost.exe', 'rundll32.exe', 'ctfmon.exe',
        'wmiprvse.exe', 'vssvc.exe', 'msmpeng.exe', 'dashost.exe', 'wlanext.exe',
        'powershell.exe', 'cmd.exe', 'regedit.exe', 'sihost.exe', 'runtimebroker.exe',
        'wmiprvse.exe', 'dllhost.exe', 'backgroundtaskhost.exe', 'settingsynchost.exe',
        'comppkgsrv.exe', 'shellexperiencehost.exe', 'startMenuexperiencehost.exe',
        'ntoskrnl.exe', 'wudfhost.exe', 'fontdrvhost.exe', 'mictray64.exe', 'nissrv.exe',
        'searchhost.exe', 'mousocoreworker.exe', 'textinputhost.exe', 'securityhealthservice.exe'
    ]
    
    processes = []
    for proc in psutil.process_iter(['pid', 'name', 'exe']):
        try:
            process_info = proc.info
            process_name = process_info['name']
            process_path = process_info['exe']

            if process_name and process_name.lower() not in excluded_processes:
                icon_path = extract_icon(process_path)
                if icon_path:
                    icon_data_url = icon_to_data_url(icon_path)
                    # Delete the icon after use
                    os.remove(icon_path)
                else:
                    icon_data_url = None
                processes.append({
                    'name': process_name,
                    'path': process_path,
                    'icon': icon_data_url
                })
        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
            continue

    return jsonify({"Success": True, "process_list": processes}), 200

@app.route("/api/gamemode/upload_game", methods=["POST"])
@cross_origin()
def upload_game():
    """
    Handles game upload requests.
    Creates a registry key with the game name and path.
    """
    data = request.json
    game_name = data.get("game_name")
    game_path = data.get("game_path")
    
    if not game_name or not game_path:
        return jsonify({"success": False, "message": "Game name and path are required."}), 400

    # Create the registry key
    base_key_path = r"Software\ElitePCOptimizer\GameMode"
    full_key_path = f"{base_key_path}\\{game_name}"

    create_registry_key(full_key_path)  # Ensure the key exists
    platform = "App"
    if platform:
        set_registry_value(full_key_path, "Platform", platform)

    try:
        # Open the registry key
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, full_key_path, 0, winreg.KEY_SET_VALUE) as key:
            winreg.SetValueEx(key, "Path", 0, winreg.REG_SZ, game_path)  # Corrected to REG_SZ for strings
        
        return jsonify({"success": True, "message": "Game uploaded and registry key created successfully."}), 200
    except OSError as e:
        return jsonify({"success": False, "message": f"Failed to set registry value: {e}"}), 500

def open_file_picker():
    try:
        # Run filepicker.exe and capture its output
        command = [os.path.join(BASE_PATH, "resources", "filepicker.exe"), "exe"]
        result = subprocess.run(command, capture_output=True, text=True)
        file_path = result.stdout.strip()
        
        if file_path:
            return file_path
        return None
    except Exception as e:
        print(f"Error opening file picker: {e}")
        return None

@app.route("/api/gamemode/manual_upload", methods=["POST"])
def manual_upload():
    file_path = open_file_picker()
    if not file_path:
        return jsonify({"success": False, "message": "No file selected."}), 400
    
    game_name = os.path.basename(file_path)

    # Create the registry key
    base_key_path = r"Software\ElitePCOptimizer\GameMode"
    full_key_path = f"{base_key_path}\\{game_name}"

    create_registry_key(full_key_path)  
    platform = "App"
    if platform:
        set_registry_value(full_key_path, "Platform", platform)

    try:
        # Open the registry key
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, full_key_path, 0, winreg.KEY_SET_VALUE) as key:
            winreg.SetValueEx(key, "Path", 0, winreg.REG_SZ, file_path)  
        
        print(f" Game Name: {game_name}, Path:  ")
        return jsonify({"success": True, "game_name": game_name, "game_path": file_path})
    except OSError as e:
        return jsonify({"success": False, "message": f"Failed to set registry value: {e}"}), 500



def fetch_game_favourites(game_name=None):
    favourites_data = {}

    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\ElitePCOptimizer\GameMode\Favourites") as reg_key:
            index = 0
            while True:
                try:
                    # Enumerate value names instead of keys
                    game_name_key, fav_value, _ = winreg.EnumValue(reg_key, index)

                    # Convert DWORD to boolean
                    favourites_data[game_name_key] = fav_value == 1
                    
                    index += 1
                except OSError:
                    break  # No more values in the registry key

    except FileNotFoundError:
        return {}  # Registry key doesn't exist, return empty dictionary

    # If a specific game is requested, return its favourite status (default False)
    if game_name:
        return favourites_data.get(game_name, False)

    return favourites_data

def fetch_stored_games():
    game_data = {}
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\ElitePCOptimizer\GameMode") as reg_key:
            index = 0
            while True:
                try:
                    game_name = winreg.EnumKey(reg_key, index)  # Get subkey name
                    index += 1  # Move to the next index

                    # Open the subkey to fetch the path
                    try:
                        with winreg.OpenKey(reg_key, game_name) as game_path_key:
                            path, _ = winreg.QueryValueEx(game_path_key, "path")  # Get 'path' value
                            game_data[game_name] = path
                    except FileNotFoundError:
                        continue  # If the key was deleted in the meantime, continue
                    except OSError:
                        continue  # Handle missing values gracefully

                except OSError:  # No more keys to enumerate
                    break

    except FileNotFoundError:
        return {}

    return game_data



cached_games = None
lock = threading.Lock()  # To ensure thread-safe access to the cached_games variable

def load_dll_and_cache_result():
    global cached_games

    # Load the DLL and fetch the games
    dll = load_dll(r"C:\Program Files\EliteOptimizer\GameDetector.dll", 
                   function_definitions={"FindGames": ctypes.c_char_p})

    gamefinder = dll.FindGames
    result = gamefinder()

    try:
        # Decode and fix invalid escape sequences in the JSON response
        json_string = result.decode("utf-8").replace("\\", "\\\\")  # Ensure valid JSON format
        games_dict = json.loads(json_string)
    except json.JSONDecodeError as e:
        print(f"ERROR - JSON decoding error from DLL response: {e}")
        print("Raw DLL response:", result.decode("utf-8"))  # Debug output
        games_dict = {"error": "Invalid response from DLL"}

    # Fetch fresh data every time
    additional_games = fetch_stored_games()
    print(str(additional_games))

    # Loop through the additional_games dictionary
    for app, path in additional_games.items():
        icon_path = extract_icon(path)  # Extract icon path
        if icon_path:
            icon_data_url = icon_to_data_url(icon_path)  # Convert to data URL
            os.remove(icon_path)  # Delete the icon file after use
            # Update the game entry with its icon
            additional_games[app] = {
                "path": path,
                "icon": icon_data_url
            }
        else:
            # If no icon, just keep the path without the icon field
            additional_games[app] = {
                "path": path
            }

    game_favourites = fetch_game_favourites()

    # Combine games_dict and updated additional_games
    combined_games = {**games_dict, **additional_games}

    for game, game_data in combined_games.items():
        # If the game has an icon field, include it
        if "icon" in game_data:
            combined_games[game] = {
                "path": game_data["path"],
                "favourite": game_favourites.get(game, False),  # Default to False if not found
                "icon": game_data["icon"]
            }
        else:
            # For games without an icon (from games_dict), only include path and favourite
            combined_games[game] = {
                "path": game_data,
                "favourite": game_favourites.get(game, False),  # Default to False if not found
            }

    # Cache the result
    with lock:
        cached_games = combined_games

# Start the background thread to load the DLL and cache the result
threading.Thread(target=load_dll_and_cache_result, daemon=True).start()

@app.route("/api/gamemode/game_list", methods=["POST"]) 
def fetch_games():
    global cached_games

    # Check if the cached result is available
    with lock:
        if cached_games is None:
            return jsonify({"error": "Game data is still being loaded"}), 503  # Service Unavailable

    # Return the cached result
    return jsonify({"games": cached_games})



def apply_preset(preset):
    dll = load_dll(r"C:\Program Files\EliteOptimizer\GamePresets.dll", 
                   function_definitions={"GameDetector": ctypes.c_char_p})

    GameDetector = dll.FindGames
    result = GameDetector()
    print(result)

@app.route("/api/gamemode/launch", methods=["POST"]) 
def launch_game():
    data = request.json
    preset = data.preset
    game_name = data.game_name
    

clr.AddReference(r"C:\Program Files\EliteOptimizer\GamePresets.dll")
from GamePresets import Program

# Corrected fetch_preset function
def fetch_preset(game_name, preset_type):
    try:
        game_name_lower = game_name.lower().replace(" ", "")  # Convert to lowercase and remove spaces
        preset_data = Program.FetchPreset(game_name_lower, preset_type)
        
        if not preset_data or not hasattr(preset_data, 'Settings'):
            print(f"No data found for {game_name} with {preset_type} preset.")
            return None
        
        settings = [f"{key}: {preset_data.Settings[key]}" for key in preset_data.Settings.Keys]
        return settings
    except Exception as e:
        print(f"Error fetching preset: {e}")
        return None


# Route to handle fetching presets
@app.route("/api/gamemode/fetch_preset", methods=["POST"])
@cross_origin()
def fetch_preset_route():
    try:
        data = request.json
        game_name = data.get('game_name')

        if not game_name:
            return jsonify({"error": "game_name is required"}), 400

        performance_preset = fetch_preset(game_name, "Performance")
        quality_preset = fetch_preset(game_name, "Quality")

        return jsonify({
            "performance_preset": performance_preset or [],
            "quality_preset": quality_preset or []
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/gamemode/toggle_favourite", methods=["POST"])
def toggle_favourite():
    data = request.json
    game_name = data.get("game_name")
    favourite = data.get("favourite")

    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\ElitePCOptimizer\GameMode\Favourites", 0, winreg.KEY_WRITE) as reg_key:
            winreg.SetValueEx(reg_key, game_name, 0, winreg.REG_DWORD, 1 if favourite else 0)
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    try:
        # Discord RPC Setup
        discord_rpc = DiscordRPC("1252258219246616660")
        discord_rpc.connect()
        discord_rpc.start()

        app.run(debug=False, port=9383)
    except KeyboardInterrupt:
        print("Shutting down application...")
    finally:
        # Ensure proper cleanup
        discord_rpc.stop()
