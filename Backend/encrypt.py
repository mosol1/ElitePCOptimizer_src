import binascii

def xor_encrypt(text, key):
    encrypted_bytes = bytes([ord(char) ^ ord(key[i % len(key)]) for i, char in enumerate(text)])
    return binascii.hexlify(encrypted_bytes).decode('utf-8')

def xor_decrypt(hex_text, key):
    encrypted_bytes = binascii.unhexlify(hex_text)
    decrypted_text = ''.join([chr(byte ^ ord(key[i % len(key)])) for i, byte in enumerate(encrypted_bytes)])
    return decrypted_text

# Set the passkey
file_path = "C:/Program Files (x86)/EliteOptimizer" 
# MongoDB URI
thing = "AIzaSyCLIkcab6EoIjQzTdJZzD2VGaWi8rqrvA4"

print(xor_encrypt(thing, file_path))
# Encrypt the MongoDB URI
#encrypted_mongo_uri = xor_encrypt(txt_main, file_path)
#print(f"Encrypted MongoDB URI: {encrypted_mongo_uri}")


# mongodb - mongodb+srv://solarinmofope:Mynewpassword4321@atlascluster.vg1w1va.mongodb.net/?retryWrites=true&w=majority&appName=AtlasCluster
# Bot token - MTI1MjI1ODIxOTI0NjYxNjY2MA.GyarJu.NEfGo7Zl6DDJDpMuTng-Pa-JU9Xq9Tx9rTWvZU
#SERVER_URL = "http://localhost:7720/execute"
# Webhook = https://discord.com/api/webhooks/1264426986382557225/J7ydH39BnCJdnGJdKSh6tig6jygxYhLgpraCwnEC9LQa5Fh2x0kP0zZNWKFsFKBJScJ8
# Gemini API Key = AIzaSyCLIkcab6EoIjQzTdJZzD2VGaWi8rqrvA4