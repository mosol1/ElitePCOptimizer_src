import ctypes
import os

def load_dll(dll_name, function_definitions=None):
    """
    Load a DLL and automatically define its functions.

    :param dll_name: Name of the DLL file (without extension).
    :param function_definitions: A dictionary of function names and their return types.
    :return: The loaded DLL object.
    """
    # Ensure the correct DLL path with extension
    dll_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), f"{dll_name}.dll")

    try:
        dll = ctypes.CDLL(dll_path)
        print(f"{dll_name}.dll loaded successfully.")
    except OSError as e:
        print(f"Failed to load DLL: {e}")
        exit(1)

    # Set return types for the functions if provided
    if function_definitions:
        for func_name, restype in function_definitions.items():
            if hasattr(dll, func_name):
                getattr(dll, func_name).restype = restype
                print(f"Function {func_name} found and return type set to {restype}.")
            else:
                print(f"Function {func_name} not found in {dll_name}.dll")

    return dll


# Load the DLL and set the function definition for 'FindGames'
dll = load_dll(r"C:\Users\Solar\Desktop\elite-optimizer\Backend\GameDetector\GameDetector", function_definitions={"FindGames": ctypes.c_char_p})

# Now call the function
gamefinder = dll.FindGames
result = gamefinder()

# Assuming the result is a string, decode and print it
print(result.decode("utf-8"))
