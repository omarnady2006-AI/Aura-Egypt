import os
import sys
import subprocess
import signal
import threading
import pathlib


SETTINGS_MODULE = "aura_egypt.settings"
DJANGO_HOST = "0.0.0.0"
DJANGO_PORT = "8000"
FRONTEND_PORT = "5500"

# Repo root = folder containing main.py
REPO_DIR     = pathlib.Path(__file__).parent
# Django project root = where manage.py lives
BASE_DIR     = REPO_DIR / "src"
# Frontend static files
FRONTEND_DIR = REPO_DIR / "src" / "ui"


def run_step(label: str, args: list[str]) -> None:
    print(f"\n-- {label} {'-' * (40 - len(label))}")
    result = subprocess.run(args, cwd=str(BASE_DIR))
    if result.returncode != 0:
        print(f"\n[ERROR] Step failed: {label} (exit code {result.returncode})")
        sys.exit(result.returncode)


def stream_output(proc: subprocess.Popen, prefix: str) -> None:
    """Forward a subprocess's stdout/stderr to our console with a prefix."""
    for line in proc.stdout:
        print(f"[{prefix}] {line}", end="")


def main() -> None:
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", SETTINGS_MODULE)
    py = sys.executable

    # -- Install/verify dependencies ------------------------------------
    run_step("Installing dependencies", [py, "-m", "pip", "install", "-r", str(REPO_DIR / "requirements.txt"), "-q"])

    # -- Sequential setup steps ------------------------------------------
    run_step("Making migrations", [py, "manage.py", "makemigrations"])
    run_step("Applying migrations", [py, "manage.py", "migrate"])
    run_step("Seeding hotels",      [py, "manage.py", "loaddata", "fixtures/hotels.json"])
    run_step("Seeding rooms",       [py, "manage.py", "loaddata", "fixtures/rooms.json"])

    print("\n-- Starting servers " + "-" * 21)
    print(f"  Django   -> http://127.0.0.1:{DJANGO_PORT}")
    print(f"  Frontend -> http://127.0.0.1:{FRONTEND_PORT}")
    print()

    # -- Django dev server ------------------------------------------------
    django_proc = subprocess.Popen(
        [py, "manage.py", "runserver", f"{DJANGO_HOST}:{DJANGO_PORT}"],
        cwd=str(BASE_DIR),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )

    # -- Static frontend server -------------------------------------------
    frontend_proc = subprocess.Popen(
        [py, "-m", "http.server", FRONTEND_PORT, "--directory", str(FRONTEND_DIR)],
        cwd=str(BASE_DIR),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )

    procs = {"django": django_proc, "frontend": frontend_proc}

    # Stream output from both servers in background threads
    for name, proc in procs.items():
        t = threading.Thread(target=stream_output, args=(proc, name), daemon=True)
        t.start()

    # -- Watch: if either process dies, kill the other and exit -----------
    def watchdog(name: str, proc: subprocess.Popen) -> None:
        proc.wait()
        code = proc.returncode
        if code is not None and code != 0:
            print(f"\n[ERROR] '{name}' exited with code {code}. Shutting down.")
        else:
            print(f"\n[INFO] '{name}' stopped. Shutting down.")
        for other_name, other_proc in procs.items():
            if other_name != name:
                try:
                    other_proc.terminate()
                except Exception:
                    pass
        os.kill(os.getpid(), signal.SIGTERM)

    for name, proc in procs.items():
        t = threading.Thread(target=watchdog, args=(name, proc), daemon=True)
        t.start()

    # -- Block until Ctrl-C -----------------------------------------------
    try:
        signal.pause() if hasattr(signal, "pause") else django_proc.wait()
    except (KeyboardInterrupt, SystemExit):
        print("\n[INFO] Shutting down all servers-")
        for proc in procs.values():
            try:
                proc.terminate()
            except Exception:
                pass
        for proc in procs.values():
            try:
                proc.wait(timeout=5)
            except Exception:
                pass
        print("[INFO] Done.")


if __name__ == "__main__":
    main()
