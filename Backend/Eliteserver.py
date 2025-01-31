from flask import Flask, jsonify, request, redirect
from flask_cors import CORS, cross_origin
import subprocess, json, base64, winreg, cpuinfo, requests, os, psutil, time, threading, binascii
from io import BytesIO
from threading import Thread, Event
from elevate import elevate
import hashlib
from pypresence import Presence
from pypresence.exceptions import DiscordNotFound
from encryption_utils import encrypt_data, decrypt_data
from http.server import BaseHTTPRequestHandler, HTTPServer
import pythoncom
import discord
from discord.ext import commands
import audioop
import asyncio
import wmi
import random
#import GPUtil
from datetime import datetime
import re
import concurrent.futures

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "http://localhost:5173"}})

# elevated proveledges
elevate()

# remember_to_change
current_release = 4
total_optimizations = 100

BASE_PATH = 'C:\\Program Files\\EliteOptimizer\\'


GUILD_ID = "1205740491845668874"
REDIRECT_URI = 'http://127.0.0.1:5000/callback'

def set_registry_key(key_path, value_name, value):
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key_path, 0, winreg.KEY_SET_VALUE) as key:
            winreg.SetValueEx(key, value_name, 0, winreg.REG_DWORD, value)
            print(f"Registry key '{key_path}\\{value_name}' set successfully.")
    except Exception as e:
        print(f"Failed to set registry key '{key_path}\\{value_name}': {e}")

def create_registry_key(key_path):
    try:
        subkeys = key_path.split('\\')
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

    def connect(self):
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
                        {"label": "Discord", "url": "https://discord.gg/elitetweaks"}
                    ]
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
        self.server_url = "http://localhost:7720/execute"

    def _xxdkw(self, hex_text, file_path):
        encrypted_bytes = binascii.unhexlify(hex_text)
        decrypted_text = ''.join(
            [chr(byte ^ ord(file_path[i % len(file_path)])) for i, byte in enumerate(encrypted_bytes)]
        )
        return decrypted_text

    def _mdmdddkd33(self, text, file_path):
        byte_text = text.encode('utf-8')
        encrypted_bytes = bytes(
            [byte ^ ord(file_path[i % len(file_path)]) for i, byte in enumerate(byte_text)]
        )
        return binascii.hexlify(encrypted_bytes).decode('utf-8')

    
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
            command = {
                "database": database,
                "operation": operation,
                "params": params
            }
            # Encrypt the command
            encrypted_command = encrypt_data(json.dumps(command))

            # Send the request
            response = requests.post(
                self.server_url,
                json={'payload': encrypted_command}
            )
            response.raise_for_status()

            # Decrypt and return the response
            encrypted_response = response.json().get('response')
            decrypted_response = decrypt_data(encrypted_response)
            return json.loads(decrypted_response)

        except json.JSONDecodeError:
            print("Error decoding JSON response from server.")
            return None
        except Exception as e:
            print(f"Error communicating with the server: {e}")
            return None

# Initialize the BackendConnection class
backend = BackendConnection()

def get_date():
    current_date = datetime.now()
    suffixes = {1: 'st', 2: 'nd', 3: 'rd'}
    if 11 <= current_date.day <= 13: 
        suffix = 'th'
    else:
        suffix = suffixes.get(current_date.day % 10, 'th')
    
    day_with_suffix = f"{current_date.day}{suffix}"
    formatted_date = f"{day_with_suffix} {current_date.strftime('%B %Y')}"
    return formatted_date


# User Authentication
def save_user_data(user_data):
    try:
        if not user_data:
            return {"error": "Missing user_data"}, 400

        with open(f"{BASE_PATH}/user_data.json", 'w', encoding='utf-8') as file:
            json.dump({'user_data': user_data}, file,  ensure_ascii=False, indent=4)

        return {"message": "User data successfully saved."}, 200

    except IOError as e:
        return {"error": f"Error saving user data: {str(e)}"}, 500
    except Exception as e:
        return {"error": f"An error occurred: {str(e)}"}, 500

real_user_data = None
def fetch_user_data(code):
    global real_user_data
    data = {
        'client_id': '1252258219246616660',
        'client_secret': 'rdTU_wMdVaoPowYJd_E-3UC6QXnOYHsH',
        'grant_type': 'authorization_code',
        'code': code,
        'redirect_uri': REDIRECT_URI,
        'scope': 'identify guilds.join'
    }
    headers = {'Content-Type': 'application/x-www-form-urlencoded'}
    
    response = requests.post('https://discord.com/api/oauth2/token', data=data, headers=headers)
    if response.status_code != 200:
        print(f"Error fetching token: {response.status_code}")
        return None

    token = response.json().get('access_token')
    if not token:
        print("No access token received.")
        return None

    headers = {'Authorization': f'Bearer {token}'}
    response = requests.get('https://discord.com/api/users/@me', headers=headers)

    if response.status_code != 200:
        print(f"Error fetching user data: {response.status_code}")
        return None

    user_data = response.json()
    # add join date to user data before sending to frontend then (/register) to save to db and locally
    user_data['join_date'] = get_date()
    real_user_data = user_data 
    add_user_to_guild(user_data['id'], token)
    assign_role_to_user(user_data['id'], 1230973871017168907)
    return user_data

def add_user_to_guild(user_id, token):
    url = f'{'https://discord.com/api'}/guilds/{GUILD_ID}/members/{user_id}'  
    headers = {                  # bot token 
        'Authorization': f'Bot {backend._xxdkw("0e6e66613f052e432e29693e26382c436e4221407843767721285a223611062318473420140455180a1e5923362b29500b1c380b140d7819157c7c161d1d50201d7602203e1b332f", "C:/Program Files (x86)/EliteOptimizer")}',  
        'Content-Type': 'application/json'
    }
    body = {
        'access_token': token  # User's access token
    }
    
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
        if self.path.startswith('/callback'):
            query = self.path.split('?')[-1]
            params = {key: value for key, value in [param.split('=') for param in query.split('&')]}
            code = params.get('code')

            if code:
                global user_data
                user_data = fetch_user_data(code)
                if user_data:
                    self.send_response(302)
                    self.send_header('Location', 'https://elitetweaks.com/authentication')
                    self.end_headers()
                    auth_event.set()
                else:
                    self.send_error(400, "Error fetching user data")
            else:
                self.send_error(400, "Missing authorization code")
        else:
            self.send_error(404, "File not found")

def assign_role_to_user(user_id, role_id):
    url = f"{'https://discord.com/api'}/guilds/{GUILD_ID}/members/{user_id}/roles/{role_id}"
    headers = {                                         # Bot token
        "Authorization": f"Bot {backend._xxdkw("0e6e66613f052e432e29693e26382c436e4221407843767721285a223611062318473420140455180a1e5923362b29500b1c380b140d7819157c7c161d1d50201d7602203e1b332f", "C:/Program Files (x86)/EliteOptimizer") }",
        'Content-Type': 'application/json'
    }
    response = requests.put(url=url, headers=headers)

    if response.status_code == 204:
        print(f"Role {role_id} successfully assigned to user {user_id}.")
    else:
        print(f"Error assigning role: {response.status_code} {response.reason}")

#@app.before_request
'''
def check_port():

    # Check if the request is coming from port 5173
    host = request.headers.get('Host')
    if host:
        host_parts = host.split(':')
        if len(host_parts) > 1 and host_parts[1] != '5173':
            return(403, description="Forbidden: Request must come from port 5173")
    else:
        abort(400, description="Bad Request: Missing Host header")
'''
@app.after_request
def add_header(response):
    response.headers['VERIFIED'] = 'Copyright EliteOptimizer 2025'
    return response

auth_event = threading.Event()
user_data = None
@app.route('/api/auth_discord', methods=['POST'])
def auth_discord():
    try:
        # Start callback server
        server_address = ('', 5000)
        httpd = HTTPServer(server_address, CallbackHandler)
        thread = threading.Thread(target=httpd.serve_forever)
        thread.daemon = True
        thread.start()

        auth_url = f'https://discord.com/api/oauth2/authorize?client_id=1252258219246616660&redirect_uri={REDIRECT_URI}&response_type=code&scope=identify guilds.join'


        subprocess.Popen(['start', '', auth_url], shell=True)

        auth_event.wait()

        if user_data:
            return jsonify(user_data), 200 
        else:
            return jsonify({"error": "Failed to fetch user data"}), 400

    except Exception as e:
        return jsonify({"error": str(e)}), 500



@app.route('/api/auth/register', methods=['POST'])
@cross_origin()
def handle_auth():
    try:
        raw_data = json.loads(request.data.decode('utf-8'))

        data = json.loads(backend._xxdkw(raw_data.get('encryptedPayload'), "C:/Program Files (x86)/EliteOptimizer"))

        email = data.get('email')
        password = data.get('password')
        discord_id = data.get('discord_id')
        user_data = data.get('user_data')
        user_data['elite_email'] = email
        real_user_data['elite_email'] = email

        print(user_data)
        if not email or not password:
            return jsonify({"success": False, "message": "Email and password are required"}), 400
        
        # Lower so the query is not case sensitive
        email = email.lower()

        # Check if user already exists
        user_exists = backend.sendcmd('Users', 'find_one', {'email': email})
        discord_exists = backend.sendcmd('Users', 'find_one', {'discord_id': discord_id})
        if user_exists:
            # User Already Exists # success: false, message: "User already exists"
            return jsonify({"shxguwtksjxwf": "dddirforguorg2222", "wedef": "9284830304838"}), 409
        elif discord_exists:
            # Discord user already exists # success: false, message: "discord already exists"
            return jsonify({"shxguwtksjxwf": "dddirforguorg2222", "wedef": "263389279499384", 'user': discord_exists.get('email')}), 409

        backend.sendcmd('Users', 'insert_one', {
            'email': email,
            'password': password,
            'discord_id': discord_id,
            'user_data': user_data,
            'ratings': [],
            'tweak_ratings': [],
        })
        
        save_user_data(real_user_data) 

        # Account created successfully
        return jsonify({"shxguwtksjxwf": "248fj38593**!k"}), 201

    except json.JSONDecodeError:
        return jsonify({"success": False, "message": "Invalid JSON data"}), 400
    except Exception as e:
        print(f"Error handling auth: {e}")
        return jsonify({"success": False, "message": "An internal server error occurred"}), 500

    
@app.route('/api/auth/login', methods=['POST', 'OPTIONS'])
@cross_origin()
def handle_auth_login():
    if request.method == 'OPTIONS':
        return '', 200  # Respond to preflight
    try:
        raw_data = json.loads(request.data.decode('utf-8'))
        encrypted_payload = raw_data.get('encryptedPayload')
        if not encrypted_payload:
            return jsonify({"success": False, "message": "No encrypted payload provided"}), 400

        data = json.loads(backend._xxdkw(encrypted_payload, "C:/Program Files (x86)/EliteOptimizer")) 
        email = data.get('email')
        email = email.lower()
        password = data.get('password')

        user_exists = backend.sendcmd('Users', 'find_one', {'email': email})
        if not user_exists:
            return jsonify({"shxguwtksjxwf": "dddirforguorg2222", "wedef": "2748837459573843333333"}), 409
        if user_exists.get('password') != password:
            return jsonify({"shxguwtksjxwf": "dddirforguorg2222", "wedef": "2222222222222222222"}), 300
        if not os.path.exists(f"{BASE_PATH}/user_data.json"):
            with open(f"{BASE_PATH}/user_data.json", "w", encoding="utf-8") as file:
                user_data = user_exists.get('user_data', {})
                # Decode all string fields properly to handle full UTF-8 characters
                for key, value in user_data.items():
                    if isinstance(value, str):
                        user_data[key] = value.encode('latin1').decode('utf-8')
                json.dump({'user_data': user_data}, file,  ensure_ascii=False, indent=4)
        return jsonify({"shxguwtksjxwf": "248fj38593**!k"}), 201
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/api/auth/login/discord', methods=['POST'])
@cross_origin()
def auth_discord_login():
    try:
        # Start local HTTP server to handle Discord OAuth2 callback
        server_address = ('', 5000)
        httpd = HTTPServer(server_address, CallbackHandler)
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()

        auth_url = f'https://discord.com/api/oauth2/authorize?client_id=1252258219246616660&redirect_uri={REDIRECT_URI}&response_type=code&scope=identify guilds.join'
        subprocess.Popen(f'start "" "{auth_url}"', shell=True)

        # Wait for the authentication event with a timeout to prevent indefinite blocking
        if not auth_event.wait(timeout=60):  
            return jsonify({"error": "Authentication timeout"}), 408

        discord_id = user_data.get('id')
        if not discord_id:
            return jsonify({"error": "No Discord ID in response"}), 400

        found_user = backend.sendcmd('Users', 'find_one', {'discord_id': discord_id})
        if not found_user:
            return jsonify({'found': "false"}), 200  # Return 200 for clarity

        found_user_email = found_user.get('email')
        found_user_password = found_user.get('password')

        if found_user_email and found_user_password:
            # Save found user's data locally
            user_data_path = os.path.join(BASE_PATH, "user_data.json")
            os.makedirs(os.path.dirname(user_data_path), exist_ok=True)

            with open(user_data_path, "w", encoding="utf-8") as file:
                user_data_to_save = found_user.get('user_data', {})
                
                # Ensure all string fields are properly decoded to UTF-8
                for key, value in user_data_to_save.items():
                    if isinstance(value, str):
                        user_data_to_save[key] = value.encode('latin1').decode('utf-8')
                
                json.dump({'user_data': user_data_to_save}, file, ensure_ascii=False, indent=4)

            return jsonify({'email': found_user_email, 'password': found_user_password}), 200
        else:
            return jsonify({"error": "User data incomplete"}), 402

    except Exception as e:
        return jsonify({"error": f"Unexpected error: {str(e)}"}), 500

    
@app.route('/api/delete_file', methods=['POST'])
@cross_origin()
def delete_file():
    data = request.json
    file_path = data.get('file_path')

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


@app.route('/write_file', methods=['POST'])
@cross_origin()
def write_file():
    data = request.json
    file_path = data.get('file_path')
    content = data.get('content')

    if not file_path or content is None:
        return jsonify({"error": "File path and content are required"}), 400

    try:
        with open(file_path, 'w') as file:
            file.write(content)
        return jsonify({"message": f"File '{file_path}' written successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/check_file_exists', methods=['GET'])
@cross_origin()
def check_file_exists():
    try:
        file_path = request.args.get('file_path')
        if not file_path:
            return jsonify({"error": "File path is required"}), 400

        exists = os.path.exists(file_path)
        return jsonify({"exists": exists}), 200

    except Exception as e:
        return jsonify({"error": f"An error occurred: {str(e)}"}), 500

class PCInfo:
    @staticmethod
    def get_cpu_info():
        cpu_info = cpuinfo.get_cpu_info()
        processor_name = cpu_info.get('brand_raw', 'Unknown')
        max_length = 28
        if len(processor_name) > max_length:
            processor_name = processor_name[:max_length - 3] + '...'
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
                    if any(vendor in gpu_name_candidate.upper() for vendor in ["NVIDIA", "AMD", "ATI", "INTEL"]):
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
                ['wmic', 'PATH', 'Win32_VideoController', 'GET', 'AdapterRAM'],
                capture_output=True,
                text=True,
                creationflags=subprocess.CREATE_NO_WINDOW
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
    def get_motherboard_id():
        try:
            command = ["powershell", "-Command", "(Get-WmiObject -Class Win32_BaseBoard).Product"]
            result = subprocess.run(
                command, capture_output=True, text=True, check=True, creationflags=subprocess.CREATE_NO_WINDOW
            )
            return result.stdout.strip() or "Unknown"
        except subprocess.CalledProcessError:
            return "Unknown"

    @staticmethod
    def get_hwid():
        pythoncom.CoInitialize()
        try:
            command = ["powershell", "-Command", "(Get-WmiObject -Class Win32_ComputerSystemProduct).UUID"]
            result = subprocess.run(
                command, capture_output=True, text=True, check=True, creationflags=subprocess.CREATE_NO_WINDOW
            )
            uuid = result.stdout.strip()
            if not uuid or uuid.lower() == "null":
                return "Unknown"

            cpu_info = cpuinfo.get_cpu_info()
            gpu_name = PCInfo.get_gpu_info()
            motherboard = PCInfo.get_motherboard_id()

            id_string = f"{uuid}|{cpu_info.get('brand_raw', 'Unknown')}|{gpu_name}|{motherboard}"
            return hashlib.sha256(id_string.encode()).hexdigest()
        except Exception as e:
            return "Unknown"
        finally:
            pythoncom.CoUninitialize()

    @staticmethod
    def get_cpu_frequency():
        try:
            with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, r"HARDWARE\DESCRIPTION\System\CentralProcessor\0") as key:
                mhz = winreg.QueryValueEx(key, "~MHz")[0]
                return mhz / 1000  # Convert MHz to GHz
        except FileNotFoundError:
            return "Unknown"

    @staticmethod
    def get_disk_info():
        try:
            result = subprocess.check_output("wmic diskdrive get model", shell=True, text=True)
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

@app.route('/api/pc_info', methods=['GET'])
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
            "vram": f"{video_total_memory_mb} MB" if isinstance(video_total_memory_mb, int) else "Unknown",
            "cpu_freq": f"{cpu_freq:.2f} GHz" if isinstance(cpu_freq, float) else "Unknown",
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
        disk_usage = psutil.disk_usage('/')
        disk_io_initial = psutil.disk_io_counters()
        time.sleep(1)
        disk_io_after = psutil.disk_io_counters()

        read_speed = (disk_io_after.read_bytes - disk_io_initial.read_bytes) / (1024 * 1024)  # MB/s
        write_speed = (disk_io_after.write_bytes - disk_io_initial.write_bytes) / (1024 * 1024)  # MB/s

        return {
            "percent": disk_usage.percent,
            "read_speed": read_speed,
            "write_speed": write_speed
        }
    except Exception as e:
        print(f"Error fetching disk usage: {e}")
        return {"percent": 0, "read_speed": 0, "write_speed": 0}  # Default values on error
    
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
            sent_bytes = net_io_after[active_adapter].bytes_sent - net_io_initial[active_adapter].bytes_sent
            recv_bytes = net_io_after[active_adapter].bytes_recv - net_io_initial[active_adapter].bytes_recv

            sent_bps = max(sent_bytes * 8, 0)
            recv_bps = max(recv_bytes * 8, 0)

            max_bandwidth = get_network_bandwidth(active_adapter)
            adapter_type = "Wi-Fi" if "wi-fi" in active_adapter.lower() else "Ethernet"
            upload_speed = format_speed(sent_bps)
            download_speed = format_speed(recv_bps)
            percent_usage = (max(sent_bps, recv_bps) / (max_bandwidth * 1_000_000)) * 100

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

@app.route('/api/usage_data', methods=['GET'])
@cross_origin()
def usage_data():
    with gpu_usage_lock, disk_usage_lock, network_usage_lock:
        return jsonify({
            "gpu_usage": gpu_usage_data,
            "disk_usage": disk_usage_data,
            "network_usage": network_usage_data
        })


@app.route('/api/progress', methods=['GET'])
@cross_origin()
def get_progress():
    reg_key = r"HKCU\SOFTWARE\EliteOptimizer\Tweaks"
    cmd_query = f'reg query "{reg_key}" /s'
    try:
        output = subprocess.check_output(cmd_query, shell=True, universal_newlines=True)
        lines = output.split('\n')
        dword_count = sum(1 for line in lines if "REG_DWORD" in line)
    except subprocess.CalledProcessError:
        dword_count = 0
    percentage = (dword_count / total_optimizations) * 100 if total_optimizations else 0
    print(percentage)
    return jsonify({
        "dwordCount": dword_count,
        "totalOptimizations": total_optimizations,
        "percentage": round(percentage, 2)
    })


@app.route('/api/user_info', methods=['GET'])
@cross_origin()
def get_user_info():
    def display_user_data(user_data):
        userdata = user_data.get('user_data', {})
        display_name = userdata.get('global_name', "")  
        join_date = userdata.get('join_date', "")  
        elite_email = userdata.get('elite_email', "")  
        username = userdata.get('username', "")  
        locale = userdata.get('locale', "")  


        if display_name:
            display_name = str(display_name)  

        avatar_id = userdata.get('avatar', "")

        if avatar_id:
            profile_picture_url = f"https://cdn.discordapp.com/avatars/{userdata['id']}/{avatar_id}.png"
            response = requests.get(profile_picture_url)
            if response.status_code == 200:
                # Convert the image to base64 encoding
                image = base64.b64encode(response.content).decode('utf-8')
            else:
                print("Failed to load profile picture from URL. Using default avatar.")
                image = get_default_avatar()
        else:
            image = get_default_avatar()

        return image, display_name, join_date, elite_email, username, locale

    def get_default_avatar():
        github_url = "https://github.com/mosol1/Elite/raw/main/resources/null_avatar.png"
        try:
            response = requests.get(github_url)
            if response.status_code == 200:
                # Convert the image to base64 encoding
                return base64.b64encode(response.content).decode('utf-8')
            else:
                print(f"Failed to fetch default avatar. Status code: {response.status_code}")
                return ""
        except Exception as e:
            print(f"Error fetching default avatar: {e}")
            return ""

    user_data_path = os.path.join(BASE_PATH, "user_data.json")
    if not os.path.exists(user_data_path):
        return jsonify({"error": "user_data.json file not found"}), 404

    try:
        with open(user_data_path, 'r', encoding='utf-8') as file:  
            user_data = json.load(file)
    except json.JSONDecodeError:
        return jsonify({"error": "Invalid JSON format in user_data.json"}), 400

    image, display_name, join_date, elite_email, username, locale = display_user_data(user_data)

    return jsonify({
        'display_name': display_name,
        'image': image, 
        'join_date': join_date,
        'email': elite_email,
        'discord': username,
        'locale': locale,
    })

@app.route('/api/reviews_info', methods=['GET'])
@cross_origin()
def get_reviews():
    reviews = [
        {
            "id": 1,
            "username": "John Doe",
            "avatar": "https://i.pravatar.cc/150?img=1",
            "rating": 5,
            "text": "This software is amazing! It has improved my gaming experience significantly.",
            "join_date": "2023-08-15",
            "locale": "US"
        },
        {
            "id": 2,
            "username": "Jane Smith",
            "avatar": "https://i.pravatar.cc/150?img=2",  # Placeholder for missing avatar
            "rating": 4,
            "text": "I'm satisfied with the performance improvements, but there's room for improvement.",
            "join_date": "2023-08-14",
            "locale": "UK"
        },
        {
            "id": 3,
            "username": "Mike Johnson",
            "avatar": "https://i.pravatar.cc/150?img=3",
            "rating": 5,
            "text": "The Elite Optimizer has exceeded my expectations. Highly recommended!",
            "join_date": "2023-08-13",
            "locale": "CA"
        },
        {
            "id": 4,
            "username": "Emily Brown",
            "avatar": "https://i.pravatar.cc/150?img=4",
            "rating": 4,
            "text": "I've noticed a slight improvement in my gaming performance, but there's still room for improvement.",
            "join_date": "2023-08-12",
            "locale": "AU"
        },
        {
            "id": 5,
            "username": "David Wilson",
            "avatar": "https://i.pravatar.cc/150?img=4",
            "rating": 5,
            "text": "The Elite Optimizer has made a noticeable difference in my gaming performance. Highly recommended!",
            "join_date": "2023-08-11",
            "locale": "DE"
        },
        {
            "id": 6,
            "username": "Sarah Davis",
            "avatar": "https://i.pravatar.cc/150?img=6",
            "rating": 4,
            "text": "The Elite Optimizer has improved my gaming performance, but there's room for improvement.",
            "join_date": "2023-08-10",
            "locale": "FR"
        },
        {
            "id": 7,
            "username": "Michael Lee",
            "avatar": "https://i.pravatar.cc/150?img=7",
            "rating": 5,
            "text": "The Elite Optimizer has made a significant difference in my gaming performance. Highly recommended!",
            "join_date": "2023-08-09",
            "locale": "ES"
        },
        {
            "id": 8,
            "username": "Jessica Miller",
            "avatar": "https://i.pravatar.cc/150?img=8",
            "rating": 4,
            "text": "The Elite Optimizer has improved my gaming performance, but there's room for improvement.",
            "join_date": "2023-08-08",
            "locale": "IT"
        },
        {
            "id": 9,
            "username": "Daniel Anderson",
            "avatar": "https://i.pravatar.cc/150?img=9",
            "rating": 5,
            "text": "The Elite Optimizer has made a noticeable difference in my gaming performance. Highly recommended!",
            "join_date": "2023-08-07",
            "locale": "JP"
        },
        {
            "id": 10,
            "username": "Olivia Martinez",
            "avatar": "https://i.pravatar.cc/150?img=10",
            "rating": 4,
            "text": "The Elite Optimizer has improved my gaming performance, but there's room for improvement.",
            "join_date": "2023-08-06",
            "locale": "BR"
        },
        {
            "id": 11,
            "username": "William Taylor",
            "avatar": "https://i.pravatar.cc/150?img=11",
            "rating": 5,
            "text": "The Elite Optimizer has made a significant difference in my gaming performance. Highly recommended!",
            "join_date": "2023-08-05",
            "locale": "IN"
        },
        {
            "id": 12,
            "username": "Sophia Hernandez",
            "avatar": "https://i.pravatar.cc/150?img=12",
            "rating": 4,
            "text": "The Elite Optimizer has improved my gaming performance, but there's room for improvement.",
            "join_date": "2023-08-04",
            "locale": "MX"
        },
        {
            "id": 13,
            "username": "James Clark",
            "avatar": "https://i.pravatar.cc/150?img=13",
            "rating": 5,
            "text": "The Elite Optimizer has made a noticeable difference in my gaming performance. Highly recommended!",
            "join_date": "2023-08-03",
            "locale": "AU"
        },
    ]
    
    return jsonify({"reviews": reviews})
intents = discord.Intents.default()
client = commands.Bot(command_prefix='!', intents=intents)

# Filtered words list
FILTERED_WORDS = ['asshole', 'bitch', 'dick', 'hell', 'pussy', 'nigga', 'black', 'sex', 'gay', 'titty', 'testicle', 'monkey', 'porn', 'horny', 'cock', 'breast', 'mum', 'mom', 'dad', 'balls', 'arab', 'palestine', 'israel', 'allah', 'africa']



@app.route('/api/Review_rating', methods=['POST'])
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
            with open(timestamp_path, 'r') as file:
                last_feedback_timestamp = float(file.read().strip())
                current_timestamp = time.time()
                elapsed_time = current_timestamp - last_feedback_timestamp
                delay_seconds = 86400  # 24 hours delay

                if elapsed_time < delay_seconds:
                    remaining_time = delay_seconds - elapsed_time
                    time_string = format_remaining_time(remaining_time)
                    return jsonify({"error": f"You need to wait {time_string} till you can send your next review"}), 403
        except Exception as e:
            return jsonify({"error": "Failed to update user review", "details": str(e)}), 500

    # Retrieve and validate review data
    message = data.get('message', "").strip()
    rating = data.get('rating')

    if not message or not isinstance(rating, (int, float)) or not (1 <= rating <= 5):
        return jsonify({"error": "Rating (1-5) and a non-empty message are required"}), 400

    # Check for user data file
    user_data_path = os.path.join(BASE_PATH, "user_data.json")
    if not os.path.exists(user_data_path):
        return jsonify({"error": "user_data.json file not found"}), 404

    # Load user data
    try:
        with open(user_data_path, 'r', encoding='utf-8') as file:
            user_data = json.load(file)
    except json.JSONDecodeError:
        return jsonify({"error": "Invalid JSON format in user_data.json"}), 400

    userdata = user_data.get('user_data', {})
    elite_email = userdata.get('elite_email', "").lower()
    user_id = userdata.get('id', "")
    avatar_id = userdata.get('avatar', "")

    # Fetch user's profile picture
    profile_picture_url = get_profile_picture_url(user_id, avatar_id)

    # Check if user exists in backend
    user = backend.sendcmd("Users", 'find_one', {"email": elite_email})
    if not user:
        return jsonify({"error": "User not found"}), 404

    # Determine the target review channel based on user status
    target_channel_name = get_target_channel_name(user)

    # Validate message content
    if not validate_message(message):
        return jsonify({"error": "Your feedback contains inappropriate language."}), 400

    # Schedule the send_review coroutine in the bot's event loop
    asyncio.run_coroutine_threadsafe(
        send_review(target_channel_name, user_id, message, rating, profile_picture_url, timestamp_path),
        client.loop
    )

    return jsonify({"success": "Review submitted successfully"})

# Helper functions

def format_remaining_time(remaining_time):
    time_units = [('day', 86400), ('hour', 3600), ('minute', 60), ('second', 1)]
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
        profile_picture_url = f"https://cdn.discordapp.com/avatars/{user_id}/{avatar_id}.png"
        response = requests.get(profile_picture_url)
        if response.status_code == 200:
            return profile_picture_url
    return None

def get_target_channel_name(user):
    if user.get("status", "Exclusive"):
        return '🏆┃𝗘xclusive-reviews'
    elif user.get("status", "Premium"):
        return '✅┃premium-reviews'
    else:
        return '⭐┃free-reviews'

def validate_message(message):
    if any(word in message.lower() for word in FILTERED_WORDS):
        print("Your feedback contains inappropriate language.")
        return False
    if len(message) > 200:
        print("Your feedback exceeds the maximum character limit of 200.")
        return False
    if re.search(r'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+', message):
        print("Your feedback contains a link.")
        return False
    return True

def create_embed(user_mention, message, rating, profile_picture_url):
    filled_stars = "⭐" * int(rating)
    empty_stars = "☆" * (5 - int(rating))
    rating_stars = filled_stars + empty_stars
    
    embed = discord.Embed(
        title="User Review",
        description=message,
        color=discord.Color.blue()
    )
    embed.set_author(name=user_mention, icon_url=profile_picture_url)
    embed.add_field(name="Rating", value=rating_stars, inline=False)
    return embed

async def send_review(target_channel_name, user_id, message, rating, profile_picture_url, timestamp_path):
    target_channel = discord.utils.get(client.get_all_channels(), name=target_channel_name)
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
            color=discord.Color.gold()  # Use a gold color for a premium feel
        )

        # Add the profile picture as the embed's thumbnail
        if profile_picture_url:
            embed.set_thumbnail(url=profile_picture_url)

        # Add the rating field with consistent star sizes
        rating_stars = "⭐" * int(rating) + "☆" * (5 - int(rating))
        embed.add_field(
            name="Rating",
            value=f"{rating_stars} ({rating}/5)",
            inline=False
        )

        # Add a footer for additional context
        embed.set_footer(text="Thank you for your feedback!")

        # Send the embed
        review_message = await target_channel.send(embed=embed)

        # Add reactions to the message
        reactions = ['👍', '✅']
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

performance_settings = [
    # Performance
    {
        'value_name': "EnableFSE",
        'premium': False,
        'title': "Enable FSE",
        'description': "FSE makes your frames render directly which results with lower Input Delay",
        'Category': ["Performance", "Free"],
        'tags': "Popular",
    },
    {
        'value_name': "Superfetch",
        'premium': False,
        'title': "Disable Superfetch",
        'description': "Lowers RAM usage by disabling the preloading of applications before windows boots up.",
        'Category': ["Performance", "Free"],    
        'tags': "SSD",
    },
     {
        'value_name': "IRQ",
        'premium': True,
        'title': "Set IRQ's Priorites",
        'description': "This sets the right interrupt priority control values for your Gpu, Ehci, and System Timers.",
        'Category': ["Latency", "Premium"],
        'tags': "Popular",
    },
     {
        'value_name': "PowerThrottling",
        'premium': False,
        'title': "Disable PowerThrottling",
        'description': "Sets the application to high priority for better performance.",
        'Category': ["Performance", "Processor", "Free"],
        'warning': True,
        'warning_dsc': "Higher Power Consumption",
        'tags': "Power",
    },
     {
        'value_name': "DriverSearching",
        'premium': False,
        'title': "Disable DriverSearching",
        'description': "Stops windows from auto installing drivers Faster boot time & better pc responsiveness",
        'Category': ["Performance", "Free"],
        'tags': "General",
    },
     {
        'value_name': "StorPortIdle",
        'premium': True,
        'title': "Disable StorPortIdle",
        'description': "Disables powersaving in storage devices, improves performance & reduces latency",
        'Category': ["Latency", "Premium"],
        'tags': "Advanced",
    },
     {
        'value_name': "MSI",
        'premium': True,
        'title': "Enable MSI Mode",
        'description': "Enabling MSI allows efficient interrupts control, reducing CPU overhead",
        'Category': ["Performance", "Premium"],
        'tags': "Advanced",
    },
     {
        'value_name': "GameBooster",
        'premium': False,
        'title': "Game Booster",
        'description': "Prioritizes Game Processes & sets windows in a state best for gaming.",
        'Category': ["Performance", "Free"],
        'tags': "Effective",
    },
     {
        'value_name': "IOEfficiency",
        'premium': True,
        'title': "I/O Efficiency",
        'description': "I/O prioritization ensuring processes get right amount of system resources.",
        'Category': ["Performance", "Premium"],
        'tags': "I/O",
    },
     {
        'value_name': "ThreadPriority",
        'premium': True,
        'title': "Thread Priorities",
        'description': "This allocated or CPU time to higher-priority threads, improving your PC's responsivenes.",
        'Category': ["Performance", "Premium"],
        'tags': "processthreadsapi.h", # Scheduling
    },
     {
        'value_name': "DisablePNPDevices",
        'premium': False,
        'title': "Disable PNP Devices",
        'description': "Disables Useless devices in DeviceManager",
        'Category': ["Performance", "Latency", "Free"],
        'Warning': True,
        'warning_dsc': "Feature Breaking",
        'tags': "Experimental", 
    },
     {
        'value_name': "WindowsSettings",
        'premium': False,
        'title': "General Windows Settings",
        'description': "Optimizes Windows Setting for Maximum Performance",
        'Category': ["Performance", "Free"],
        'tags': "General", 
    },
     {
        'value_name': "DisableAutologgers",
        'premium': False,
        'title': "Disable Autologgers",
        'description': "Reducing the overhead from I/O operations, CPU usage, memory consumption, latency",
        'Category': ["Performance", "Free"],
        'tags': "General", 
    },
     {
        'value_name': "ResourceSetsPolicy",
        'premium': True,
        'title': "ResourceSets Policy",
        'description': "Alocates & Prioritizes Resources like CPU, Memory, I/O to Foreground apps / Background tasks",
        'Category': ["Performance", "Premium"],
        'tags': "I/O", 
    },
     {
        'value_name': "LimitBackgroundThreads",
        'premium': False,
        'title': "Limit Background Threads",
        'description': "Limits the amount of Threads background processes use & Memory Usage",
        'Category': ["Performance", "Free"],
        'tags': "Memory", 
    },
     {
        'value_name': "DisableStorageIdle",
        'premium': True,
        'title': "Disables Storage Idle States",
        'description': "Allows Windows to auto spin-down the storage media after a period of disk R/W inactivity.",
        'Category': ["Performance", "Latency", "Premium"],
        'tags': "IPM",  # https://learn.microsoft.com/en-us/windows-hardware/drivers/storage/ipm-hard-disk-drive-idle-timeout
    },
     {
        'value_name': "DisableMitigations",
        'premium': False,
        'title': "Disables Mitigations",
        'description': "Disabling Mitigations like DEP, SEHOP, and ASLR can boost app performance but increase security risks.",
        'Category': ["Performance", "Free"],
        'tags': "Security",  #https://learn.microsoft.com/en-us/windows/security/operating-system-security/device-management/override-mitigation-options-for-app-related-security-policies
    },
     {
        'value_name': "DisableCoreIsolation",
        'premium': False,
        'title': "Disable Core Isolation",
        'description': "Disables Memory Integrity",
        'Category': ["Performance", "Free"],
        'tags': "Memory",  
    },
     {
        'value_name': "DisableDmaRemapping",
        'premium': False,
        'title': "Disable DmaRemapping",
        'description': "Disables DmaRemapping on all Compartible Drivers",
        'Category': ["Performance", "Free"],
        'tags': "Memory",  
    },
     {
        'value_name': "Bcdedit",
        'premium': False,
        'title': "Bcdedit Settings",
        'description': "Sets Best Performance & latency Bcdedit config Settings",
        'Category': ["Performance", "Latency", "Free"],
        'tags': "Popular",  
    },
     {
        'value_name': "VisualEffects",
        'premium': False,
        'title': "Disable VisualEffects",
        'description': "Sets the Visual Effects settings to performance Mode",
        'Category': ["Performance", "Free"],
        'tags': "Appearance",  
    },
     {
        'value_name': "ThreadQuantum",
        'premium': False,
        'title': "ThreadQuantum",
        'description': "Adjusts the processor scheduling to prioritize\nforeground applications",
        'Category': ["Performance", "Free"],
        'tags': "Scheduling",  
    },
     {
        'value_name': "LargePages",
        'premium': True,
        'title': "System LargePages",
        'description': "It reduces a little overhead in the RAM management routines (uses less RAM) and \nreduces PageFaults by a lot.",
        'Category': ["Performance", "Premium"],
        'tags': "Memory",  
    },
     {
        'value_name': "KernelTweaks",
        'premium': True,
        'title': "Kernel Tweaks",
        'description': "Reduces Latency and increases performance",
        'Category': ["Performance", "Latency", "Premium"],
        'tags': "ntoskrnl.sys",  
    },
     {
        'value_name': "IOWorker",
        'premium': True,
        'title': "I/O Worker",
        'description': "Tweaks I/O Worker & reduces PC Input Delay",
        'Category': ["Latency", "Premium"],
        'tags': "I/O",  
    },
     {
        'value_name': "WorkerThreads",
        'premium': True,
        'title': "Worker Threads",
        'description': "Increases the number of critical worker threads created for a specified work queue. Critical worker threads process time-critical work items and have their stack present in physical memory at all times. An insufficient number of threads will reduce the rate at which time-critical work items are serviced; a value that is too high will consume system resources unnecessarily.",
        'Category': ["Performance", "Latency", "Premium"],
        'tags': "Thread Queue",  
    },
     {
        'value_name': "ProcessCycle",
        'premium': False,
        'title': "Process Cycles & Overhead",
        'description': "Reduces the amount of Pagefaults by setting system processes that use cycles to low priority. This will reduce the amount of time the CPU is busy & load put on the cpu at a time.",
        'Category': ["Performance", "Latency", "Free"],
        'tags': "CPU",  
    },

     {
        'value_name': "Appearance",
        'premium': False,
        'title': "Appearance Mode",
        'description': "Changes Windows Appearance for better performance",
        'Category': ["Performance", "Free"],
        'tags': "General",  
    },
     {
        'value_name': "Telementry",
        'premium': False,
        'title': "Disable Telementry",
        'description': "Disables datacollection & Error reporting for performance",
        'Category': ["Performance", "Free"],
        'tags': "Common",  
    },
     {
        'value_name': "PNPPowersavings",
        'premium': True,
        'title': "Disable PNPPowersavings",
        'description': "Disables Powersaving features on all Plug & Play Devices, to make it run at full performance",
        'Category': ["Performance", "Premium"],
        'tags': "PNP",  
    },
     {
        'value_name': "WriteCacheBuffer",
        'premium': True,
        'title': "Disable WriteCacheBuffer",
        'description': "Disables Powersaving features on all Plug & Play Devices, to make it run at full performance",
        'Category': ["Performance", "Premium"],
        'tags': "Memory",  
    },
     {
        'value_name': "DisableHDDParking",
        'premium': True,
        'title': "Disable HDD Parking/APM",
        'description': "Increases drive performance by removing\npower-saving delays",
        'Category': ["Performance", "Premium"],
        'tags': "Memory",  
    },
     {
        'value_name': "DeviceHighPriority",
        'premium': True,
        'title': "High Device Priority",
        'description': "Prioritizes Important Plug n Play drivers to run at full performance",
        'Category': ["Performance", "Premium"],
        'tags': "PNP",  
    },
     {
        'value_name': "OptimizeDrives",
        'premium': True,
        'title': "Optimizes Drives",
        'description': "Optimizes disk/memory usage, Read & Write Speed & storage performance.",
        'Category': ["Performance", "Latency", "Premium"],
        'tags': "SSD/HDD/NVME",  
    },
     {
        'value_name': "EnableHAGS",
        'premium': False,
        'title': "Enable HAGS",
        'description': "Turns on Hardware Accelerated GPU Scheduling",
        'Category': ["Performance", "Free"],
        'tags': "Common",  
    },
     {
        'value_name': "DisableActivityModerators",
        'premium': True,
        'title': "Disable Actvity Mod",
        'description': "Stops the BAM & DAM drivers from monitoring Foreground / Background Activities for better performance",
        'Category': ["Performance", "Premium"],
        'tags': "Experimental",  
    },
     {
        'value_name': "ACPISleep",
        'premium': False,
        'title': "Disable ACPI Sleep",
        'description': "Disables ACPI Idlestates, Prevents PC from going on StandBy.",
        'Category': ["Performance", "Processor", "Free"],
        'tags': "Common",  
    },
     {
        'value_name': "Keyboard/Mouse",
        'premium': False,
        'title': "Keyboard/Mouse Settings",
        'description': "Configure hidden Keyboard & Mouse Input Delay Settings",
        'Category': ["Performance", "Free"],
        'tags': "General",  
    },
     {
        'value_name': "WorkerFactoryThreadIdleTimeout",
        'premium': True,
        'title': "WorkerThread Idle",
        'description': "Optimizes Worker Thread idle Timeout",
        'Category': ["Performance", "Premium"],
        'tags': "I/O",  
    },
     {
        'value_name': "Directx",
        'premium': False,
        'title': "Directx Optimization",
        'description': "Optimizes Directx settings for better performance",
        'Category': ["Performance", "GPU", "Latency", "Free"],
        'tags': "GPU",  
    },
     {
        'value_name': "LargePageDrivers",
        'premium': True,
        'title': "Set LargePageDrivers",
        'description': "Largepagedrivers allows Drivers to allocate, largerblocks of Ram at once, improving boot speed",
        'Category': ["Performance", "Latency", "Premium"],
        'tags': "Memory",  
    },
     {
        'value_name': "CompactOS",
        'premium': False,
        'title': "Enable CompactOS",
        'description': "CompactOS uses windows internal commands to Compress the Windows files and returns around 50% of the space",
        'Category': ["Performance", "Free"],
        'tags': "Compression",  
    },
     {
        'value_name': "TimeStampInterval",
        'premium': False,
        'title': "Disable TimeStampInterval",
        'description': "Reduces amount of logging/data collection Disables HardDisk-Intervall-Writing",
        'Category': ["Performance", "Free"],
        'tags': "Telementry",  
    },
     {
        'value_name': "MenuShowDelay",
        'premium': False,
        'title': "Menu Show Delay",
        'description': "Improving the responsiveness and speed of the user interface and Menus",
        'Category': ["Performance", "Free"],
        'tags': "Desktop",  
    },
     {
        'value_name': "MemoryCompression",
        'premium': False,
        'title': "Disable MemoryCompression",
        'description': "Disables the memory compression feature",
        'Category': ["Performance", "Free"],
        'tags': "Memory",  
    },
     {
        'value_name': "PageCombining",
        'premium': False,
        'title': "Disable PageCombining",
        'description': "Disabling Windows attempt to save as much RAM as possible",
        'Category': ["Performance", "Free"],
        'tags': "Memory",  
    },
]


def check_registry(value_name: str, path: str) -> bool:
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, path, 0, winreg.KEY_READ) as reg_key:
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

    # Fetch rating details from backend
    stored_tweak = backend.sendcmd("Ratings", "find_one", {"value_name": tweak_name})

    if stored_tweak:
        rating_count = stored_tweak.get("RatingCount", 0)
        total_rating = stored_tweak.get("TotalRating", 0)

        average_rating = total_rating / rating_count if rating_count > 0 else 0

        tweak["RatingCount"] = rating_count
        tweak["Rating"] = round(average_rating, 2)  
    else:
        tweak["RatingCount"] = 0
        tweak["Rating"] = 0

    return tweak

@app.route('/api/tweaks/tweak_config', methods=['GET'])
@cross_origin()
def get_tweak_config():
    tweaks = performance_settings

    # Use ThreadPoolExecutor to parallelize registry reads
    with concurrent.futures.ThreadPoolExecutor() as executor:
        tweaks = list(executor.map(fetch_tweak_details, tweaks))

    response = jsonify({"encrypted_data": backend._mdmdddkd33(json.dumps(tweaks), "C:/Program Files (x86)/EliteOptimizer")})
    
    # Prevent caching
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"

    return response



# Discord Client Setup
intents = discord.Intents.default()
intents.members = True
client = discord.Client(intents=intents)

PREMIUM_ROLE_ID = 1229258489130516571
SERVERBOOSTER_ROLE_ID = 1224451631853338886
GUILD_ID = 1205740491845668874

bot_ready_lock = threading.Lock()
bot_ready_flag = False

def load_user_data():
    try:
        with open(f"{BASE_PATH}/user_data.json", "r") as file:
            data = json.load(file)
            return data.get("user_data")
    except (FileNotFoundError, IOError) as e:
        print(f"Error loading user data: {e}")
        return None

# Check if the user is banned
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
    serverbooster_role = discord.utils.get(member.guild.roles, id=SERVERBOOSTER_ROLE_ID)

    if serverbooster_role in member.roles and premium_role in member.roles:
        return "Serverbooster"
    elif serverbooster_role in member.roles:
        return "Serverbooster"
    elif premium_role in member.roles:
        return "Premium"
    return False

# Check premium status and HWID
async def check_premium_and_hwid():
    if is_user_banned():
        print("You have been banned.")
        return False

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

    return await check_user_roles(member)

# Flask endpoint to check premium status
@app.route('/api/ispremium', methods=['GET'])
@cross_origin()
def check_premium():
    try:
        premium_status = asyncio.run(check_premium_and_hwid())

        if premium_status == "Serverbooster":
            return jsonify({"melancholy": "2222222", "type": "Serverbooster"})
        elif premium_status == "Premium":
            return jsonify({"melancholy": "2222222", "type": "Premium"})
        else:
            return jsonify({"111111111111": "999999999999999"})
    except Exception as e:
        print(f"Error in premium check: {e}")
        return jsonify({"status": "error", "message": str(e)})


def run_bot():
    global bot_ready_flag

    @client.event
    async def on_ready():
        global bot_ready_flag
        print(f'Logged in as {client.user}')
        with bot_ready_lock:
            bot_ready_flag = True 
    client.run(backend._xxdkw("0e6e66613f052e432e29693e26382c436e4221407843767721285a223611062318473420140455180a1e5923362b29500b1c380b140d7819157c7c161d1d50201d7602203e1b332f","C:/Program Files (x86)/EliteOptimizer"))

bot_thread = threading.Thread(target=run_bot)
bot_thread.start()

# Wait for the bot to be ready
def wait_for_bot_ready():
    global bot_ready_flag
    while True:
        with bot_ready_lock:
            if bot_ready_flag:
                break
        time.sleep(0.1)  # Sleep briefly to avoid busy-waiting

wait_for_bot_ready()


@client.event
async def on_ready():
    global bot_ready_flag
    if not bot_ready_flag:
        print(f"Bot is ready. Logged in as {client.user}")
        bot_ready_flag = True
        await client.close()


@app.route('/api/tweaks/rating', methods=['POST'])
@cross_origin()
def rate_tweak():
    data = request.json
    tweak_name = data.get('value_name')
    rating = data.get('rating')

    if not tweak_name or rating is None:
        return jsonify({
            "success": False,
            "message": "Both 'value_name' and 'rating' are required."
        }), 400

    try:
        rating = float(rating)
    except ValueError:
        return jsonify({
            "success": False,
            "message": "Invalid rating value. Must be a number."
        }), 400

    if not (1 <= rating <= 5):
        return jsonify({
            "success": False,
            "message": "Rating value must be between 1 and 5."
        }), 400

    # Fetch tweak details
    tweak = backend.sendcmd("Ratings", "find_one", {"value_name": tweak_name})

    # Get user data
    with open(f"{BASE_PATH}/user_data.json", 'r', encoding='utf-8') as file:
        userdata = json.load(file).get('user_data', {})
        user_id = userdata.get('id', "")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "User ID not found in user data."
        }), 400

    # Fetch user details
    user_rated = backend.sendcmd("Users", "find_one", {"discord_id": user_id})
    user_ratings = user_rated.get("ratings", {}) if user_rated else {}

    # Handle existing ratings
    if tweak:
        existing_rating = user_ratings.get(tweak_name)

        if existing_rating:
            # Update existing rating (no change in rating count)
            rating_difference = rating - existing_rating
            new_total_rating = tweak.get("TotalRating", 0) + rating_difference

            backend.sendcmd("Ratings", "update_one", {
                "filter": {"value_name": tweak_name},
                "update": {"$set": {"TotalRating": new_total_rating}}
            })
        else:
            # Add new rating and increment the rating count
            new_total_rating = tweak.get("TotalRating", 0) + rating
            new_rating_count = tweak.get("RatingCount", 0) + 1

            backend.sendcmd("Ratings", "update_one", {
                "filter": {"value_name": tweak_name},
                "update": {"$set": {"TotalRating": new_total_rating, "RatingCount": new_rating_count}}
            })
        
        # Update user rating
        backend.sendcmd("Users", "update_one", {
            "filter": {"discord_id": user_id},
            "update": {"$set": {f"ratings.{tweak_name}": rating}}
        })

        new_avg_rating = round(new_total_rating / tweak.get("RatingCount", 1), 2)
        message = "Your rating for '{tweak_name}' has been updated." if existing_rating else "Your rating for '{tweak_name}' has been added."

        return jsonify({
            "success": True,
            "message": message.format(tweak_name=tweak_name),
            "value_name": tweak_name,
            "rating": rating,
            "new_rating": new_avg_rating,
            "total_ratings": tweak.get("RatingCount", 1)
        })

    # Add new tweak
    new_tweak = {
        "value_name": tweak_name,
        "TotalRating": rating,
        "RatingCount": 1
    }
    backend.sendcmd("Ratings", "insert_one", new_tweak)

    # Fetch stored tweak (to confirm insertion)
    stored_tweak = backend.sendcmd("Ratings", "find_one", {"value_name": tweak_name})

    # Add user rating
    backend.sendcmd("Users", "update_one", {
        "filter": {"discord_id": user_id},
        "update": {"$set": {f"tweak_ratings.{tweak_name}": rating}}
    })

    return jsonify({
        "success": True,
        "message": f"Tweak '{stored_tweak.get('value_name')}' has been added to Ratings with your rating.",
        "value_name": stored_tweak.get("value_name"),
        "rating": stored_tweak.get("TotalRating"),
        "total_ratings": stored_tweak.get("RatingCount")
    })

@app.route('/api/tweaks/toggle', methods=['POST'])
@cross_origin()
def tweaks_toggle():
    try:
        data = request.json
        tweak_name = data.get('value_name')
        toggle_value = data.get('toggle_value')

        if toggle_value:
            print(f"Enabled {tweak_name}")
            set_registry_key(r"SOFTWARE\ElitePCOptimizer\Tweaks", tweak_name, 1)
        else:
            print(f"Disabled {tweak_name}")
            set_registry_key(r"SOFTWARE\ElitePCOptimizer\Tweaks", tweak_name, 0)
        # Return a valid JSON response
        return jsonify({"success": True, "tweak_name": tweak_name, "toggle_value": toggle_value}), 200

    except Exception as e:
        print(f"Error in tweaks_toggle: {e}")
        # Return error response
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/tweaks/favourite', methods=['POST'])
@cross_origin()
def tweaks_favourite():
    try:
        data = request.json
        tweak_name = data.get('value_name')
        fav_value = data.get('favourite_value')
        if fav_value:
            print(f"Enabled {tweak_name}")
            set_registry_key(r"SOFTWARE\ElitePCOptimizer\Favourites", tweak_name, 1)
        else:
            print(f"Disabled {tweak_name}")
            set_registry_key(r"SOFTWARE\ElitePCOptimizer\Favourites", tweak_name, 0)
        return jsonify({"success": True, "tweak_name": tweak_name, "value": fav_value}), 200

    except Exception as e:
        print(f"Error in tweaks_toggle: {e}")
        return jsonify({"success": False, "error": str(e)}), 500



if __name__ == '__main__':
    try:
    # Discord RPC Setup
        discord_rpc = DiscordRPC('1252258219246616660')
        discord_rpc.connect()
        discord_rpc.start()

        app.run(debug=False, port=9383)
    except KeyboardInterrupt:
        print("Shutting down application...")
    finally:
        # Ensure proper cleanup
        discord_rpc.stop()
    
