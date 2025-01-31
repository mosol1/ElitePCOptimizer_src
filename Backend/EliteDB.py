from flask import Flask, request, jsonify
from pymongo import MongoClient
from encryption_utils import encrypt_data, decrypt_data
import binascii
import json

def fix_null_values(data):
    if isinstance(data, dict):
        return {key: fix_null_values(value) for key, value in data.items()}
    elif isinstance(data, list):
        return [fix_null_values(item) for item in data]
    elif data == "null":  
        return None
    return data

app = Flask(__name__)

@app.route('/execute', methods=['POST'])
def execute():
    try:
        encrypted_payload = request.json.get('payload')
        command = eval(decrypt_data(encrypted_payload)) 
        operation = command.get('operation')
        database = command.get('database') 
        params = fix_null_values(command.get('params')) 

        if not operation or not database or params is None:
            raise ValueError("Missing required fields: 'operation', 'database', or 'params'.")

        if operation == 'find_one':
            response = encrypt_data(json.dumps(MongoClient(''.join([chr(byte ^ ord("C:/Program Files (x86)/EliteOptimizer"[i % len("C:/Program Files (x86)/EliteOptimizer")]))for i, byte in enumerate(binascii.unhexlify("2e5541371d0b0559121f567c4643161c4c490a51584440230319115f02091a0c1a191b160134555d34465c5543210c542a081f061f555b0c5d440759225d1e45132e5e1906030e1501106d544a245d501517151f59111b05111653150c4a434c09325104150f20021d1d144f1b15020d5b42354f2e131e001e632a1c1f111652"))]))['Elite'][database].find_one(params), default=str)) if MongoClient(''.join([chr(byte ^ ord("C:/Program Files (x86)/EliteOptimizer"[i % len("C:/Program Files (x86)/EliteOptimizer")]))for i, byte in enumerate(binascii.unhexlify("2e5541371d0b0559121f567c4643161c4c490a51584440230319115f02091a0c1a191b160134555d34465c5543210c542a081f061f555b0c5d440759225d1e45132e5e1906030e1501106d544a245d501517151f59111b05111653150c4a434c09325104150f20021d1d144f1b15020d5b42354f2e131e001e632a1c1f111652"))]))['Elite'][database].find_one(params) else encrypt_data(json.dumps({}))
        elif operation == 'insert_one':
            response = encrypt_data(json.dumps({'inserted_id': str(MongoClient(''.join([chr(byte ^ ord("C:/Program Files (x86)/EliteOptimizer"[i % len("C:/Program Files (x86)/EliteOptimizer")]))for i, byte in enumerate(binascii.unhexlify("2e5541371d0b0559121f567c4643161c4c490a51584440230319115f02091a0c1a191b160134555d34465c5543210c542a081f061f555b0c5d440759225d1e45132e5e1906030e1501106d544a245d501517151f59111b05111653150c4a434c09325104150f20021d1d144f1b15020d5b42354f2e131e001e632a1c1f111652"))]))['Elite'][database].insert_one(params).inserted_id)}))
        elif operation == 'update_one':
            response = encrypt_data(json.dumps({'modified_count': MongoClient(''.join([chr(byte ^ ord("C:/Program Files (x86)/EliteOptimizer"[i % len("C:/Program Files (x86)/EliteOptimizer")]))for i, byte in enumerate(binascii.unhexlify("2e5541371d0b0559121f567c4643161c4c490a51584440230319115f02091a0c1a191b160134555d34465c5543210c542a081f061f555b0c5d440759225d1e45132e5e1906030e1501106d544a245d501517151f59111b05111653150c4a434c09325104150f20021d1d144f1b15020d5b42354f2e131e001e632a1c1f111652"))]))['Elite'][database].update_one(params['filter'], params['update']).modified_count}))
        else:
            response = encrypt_data(json.dumps({"error": "Unsupported operation"}))
        #print(response)
        return jsonify({'response': response})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(port=7720, debug=True)