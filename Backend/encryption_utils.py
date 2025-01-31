from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad
import base64

def encrypt_data(data):
    cipher = AES.new(b'b/qI\xd3\x18\xa8\xac\xddg\x93\xf5\xa6\xa0\xe7\xd9U\xc0\xb5\xaa\xa2+\xba\xe7\x93\xef\xaf[\xf4w\x0b\x07', AES.MODE_CBC)
    iv = cipher.iv
    encrypted_data = cipher.encrypt(pad(data.encode('utf-8'), AES.block_size))
    return base64.b64encode(iv + encrypted_data).decode('utf-8')

def decrypt_data(encrypted_data):
    raw_data = base64.b64decode(encrypted_data)
    iv = raw_data[:16]
    cipher = AES.new(b'b/qI\xd3\x18\xa8\xac\xddg\x93\xf5\xa6\xa0\xe7\xd9U\xc0\xb5\xaa\xa2+\xba\xe7\x93\xef\xaf[\xf4w\x0b\x07', AES.MODE_CBC, iv)
    decrypted_data = unpad(cipher.decrypt(raw_data[16:]), AES.block_size)
    return decrypted_data.decode('utf-8')
