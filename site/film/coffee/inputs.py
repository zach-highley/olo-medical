"""Verify the exact editions before tracking, redaction and timing."""
from hashlib import file_digest
import json
from pathlib import Path


def check(path, digest):
    with Path(path).open("rb") as stream:
        if file_digest(stream, "sha256").hexdigest() != digest:
            raise ValueError(f"Take changed. Recheck framing and redaction before using {path}.")


def main():
    manifest = json.loads(Path("sources.json").read_text())
    for name, source in manifest["footage"].items():
        check(f"source/{name}.mp4", source["sha256"])
    for name, digest in manifest["app_captures"].items():
        check(name, digest)
    check("out/coffee.flac", manifest["mixed_audio"])
    print("Verified source clips, TEST captures and finished sound.")


if __name__ == "__main__":
    main()
