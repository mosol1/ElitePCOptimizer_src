import subprocess

def list_windows_features():
    try:
        # Run the dism command to get the list of installed features
        result = subprocess.run(
            ['dism', '/online', '/get-features', '/format:table'],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            check=True
        )

        # Print the output
        print(result.stdout)

    except subprocess.CalledProcessError as e:
        print(f"Error: {e.stderr}")

if __name__ == "__main__":
    list_windows_features()