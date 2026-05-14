import logging
import os
import socket
import subprocess
import sys
import time

backend_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(backend_dir)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("mhc-launcher")

DEFAULT_PORT = 5001
MAX_RESTARTS = 50
PORT_SEARCH_LIMIT = 100
RESTART_DELAY = 3


def parse_port(name: str, fallback: int) -> int:
    value = os.environ.get(name, "")
    try:
        port = int(value)
    except ValueError:
        return fallback
    return port if 0 < port <= 65535 else fallback


def is_port_available(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        try:
            sock.bind(("0.0.0.0", port))
        except OSError:
            return False
    return True


def find_available_port(preferred_port: int) -> int:
    last_port = min(65535, preferred_port + PORT_SEARCH_LIMIT)
    for port in range(preferred_port, last_port + 1):
        if is_port_available(port):
            return port
    raise RuntimeError(f"No available port found from {preferred_port} to {last_port}")


def run_server(port: int) -> subprocess.CompletedProcess:
    env = os.environ.copy()
    env["PORT"] = str(port)
    return subprocess.run(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "app.main:app",
            "--host",
            "0.0.0.0",
            "--port",
            str(port),
            "--log-level",
            "info",
        ],
        cwd=backend_dir,
        env=env,
    )


def main() -> int:
    preferred_port = parse_port("PORT", DEFAULT_PORT)
    port = find_available_port(preferred_port)

    if port != preferred_port:
        logger.warning("Port %d is busy, using %d instead.", preferred_port, port)

    for attempt in range(1, MAX_RESTARTS + 1):
        logger.info("Starting server on port %d (attempt %d/%d)...", port, attempt, MAX_RESTARTS)
        result = run_server(port)
        if result.returncode == 0:
            logger.info("Server shut down cleanly.")
            return 0

        logger.error("Server exited with code %d", result.returncode)
        if attempt < MAX_RESTARTS:
            logger.info("Restarting in %ds...", RESTART_DELAY)
            time.sleep(RESTART_DELAY)

    logger.error("Max restarts reached. Giving up.")
    return 1


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        logger.info("Launcher stopped.")
        raise SystemExit(0)
