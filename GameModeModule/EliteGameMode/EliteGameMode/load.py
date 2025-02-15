import os
import ctypes

def load_dll(dll_name, function_definitions=None):
    """
    Load a DLL and automatically define its functions.

    :param dll_name: Name of the DLL file (with or without '.dll' extension).
    :param function_definitions: A dictionary of function names and their return types.
    :return: The loaded DLL object.
    """
    # Ensure the DLL name has a .dll extension
    if not dll_name.lower().endswith(".dll"):
        dll_name += ".dll"

    # Construct the full DLL path
    dll_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), dll_name)

    # Verify the DLL exists before loading
    if not os.path.exists(dll_path):
        raise FileNotFoundError(f"Could not find DLL: {dll_path}")

    try:
        dll = ctypes.CDLL(dll_path)
        print(f"Loaded {dll_name} successfully.")
    except OSError as e:
        raise SystemExit(f"Failed to load DLL: {e}")

    # Set function return types
    if function_definitions:
        for func_name, restype in function_definitions.items():
            if hasattr(dll, func_name):
                getattr(dll, func_name).restype = restype
                print(f"Function '{func_name}' found. Return type set to {restype}.")
            else:
                print(f"Warning: Function '{func_name}' not found in {dll_name}.")

    return dll

functions = {
    "detect_installed_games": ctypes.c_void_p
}

# Load the DLL
game_detector = load_dll(r"C:\Users\Solar\Desktop\elite-optimizer\GameModeModule\EliteGameMode\EliteGameMode\GameDetector.dll", functions)

# Call a function from the DLL (if it exists)
if hasattr(game_detector, "detect_installed_games"):
    game_detector.detect_installed_games()