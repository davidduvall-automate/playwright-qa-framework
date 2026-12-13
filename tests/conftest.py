"""Session fixtures that start and stop the local sample portal."""

import os
import socket
import subprocess
import time
from pathlib import Path
from typing import Generator

import pytest
import requests

ROOT = Path(__file__).resolve().parents[1]


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


@pytest.fixture(scope="session")
def base_url() -> Generator[str, None, None]:
    port = _free_port()
    url = f"http://127.0.0.1:{port}"
    env = {**os.environ, "PORT": str(port)}
    proc = subprocess.Popen(
        ["node", str(ROOT / "app" / "server.mjs")],
        cwd=str(ROOT),
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    try:
        deadline = time.time() + 10
        while time.time() < deadline:
            try:
                resp = requests.get(f"{url}/api/health", timeout=0.5)
                if resp.status_code == 200:
                    break
            except requests.RequestException:
                time.sleep(0.1)
        else:
            raise RuntimeError("Sample server failed to start within 10s")
        yield url
    finally:
        proc.terminate()
        proc.wait(timeout=5)
