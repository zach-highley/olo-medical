"""TEST. Compare the public story on both domains with a checkout of this edition."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
from urllib.request import HTTPRedirectHandler, Request, build_opener

PUBLIC = Path(__file__).resolve().parents[2] / "site" / "public"
HOSTS = ("olomedical.com", "www.olomedical.com")
FILES = (
    "/devices/media/film/coffee.mp4",
    "/devices/media/film/coffee-phone.mp4",
    "/devices/media/film/coffee.vtt",
    "/devices/media/img/together.webp",
)


class StayOnHost(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def fetch(host, path, headers):
    assert host in HOSTS
    request = Request("https://" + host + path, headers={
        "Accept-Encoding": "identity", "User-Agent": "Olo-TEST/2.0", **headers
    })
    with build_opener(StayOnHost()).open(request, timeout=40) as response:
        assert "Set-Cookie" not in response.headers
        return response.status, response.headers, response.read()


def check(job):
    host, path, src, cut = job
    if src is None:
        status, _, body = fetch(host, path, {})
        assert status == 200 and all((file + cut).encode() in body for file in FILES)
        assert body.count(cut.encode()) == 6
        return {"host": host, "page": path, "editionLinks": 6}
    size = len(src)
    tag = sha256(src).hexdigest()
    ranges = 0
    for url in [path, path + cut]:
        status, headers, body = fetch(host, url, {})
        assert status == 200 and body == src, (host, url, status, len(body))
        assert headers.get_content_type() == {".mp4": "video/mp4", ".vtt": "text/vtt",
                                              ".webp": "image/webp"}[Path(path).suffix]
        if not path.endswith(".mp4"):
            continue
        for spec, a, b in [("0-1", 0, 1), ("45000-45127", 45000, 45127), ("-4096", size-4096, size-1)]:
            status, h, body = fetch(host, url, {"Range": "bytes=" + spec})
            assert status == 206 and h.get("Content-Range") == f"bytes {a}-{b}/{size}"
            assert body == src[a:b+1]
            ranges += 1
    if path.endswith(".mp4"):
        status, h, body = fetch(host, path + cut + "&retry=1", {"Range": "bytes=0-1"})
        assert status == 206 and h.get("Content-Range") == f"bytes 0-1/{size}" and body == src[:2]
        ranges += 1
    return {"host": host, "file": path, "sha256": tag, "bytes": size, "fullCopies": 2, "ranges": ranges}


def main():
    data = {f: (PUBLIC / f[1:]).read_bytes() for f in FILES}
    cut = "?cut=" + sha256(b"".join(data.values())).hexdigest()[:12]
    assert cut == "?cut=2a1997ae7df0"
    jobs = [(h, p, data.get(p), cut) for h in HOSTS for p in ("/", "/devices", *FILES)]
    with ThreadPoolExecutor(3) as pool:
        results = list(pool.map(check, jobs))
    print(json.dumps({"type": "TEST", "cut": cut, "checked": results}, indent=2))


if __name__ == "__main__":
    main()
