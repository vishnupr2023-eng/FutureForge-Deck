"""Optional FutureForge collector. Run on the agent computer with Python 3.10+."""
import json
import os
import shutil
import sys
import time
from pathlib import Path
from urllib import parse, request


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def fetch(url, token=None, data=None, method=None):
    headers = {"User-Agent": "FutureForge-Deck/1"}
    if token:
        headers["Authorization"] = "Bearer " + token
    if data is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(data).encode()
    req = request.Request(url, data, headers, method=method)
    opener = request.build_opener(request.ProxyHandler({}), NoRedirect())
    with opener.open(req, timeout=10) as resp:
        if data is not None or method == "HEAD":
            return resp.status
        return json.loads(resp.read(2_000_000))


def publish(key, value, sub=""):
    report = {"value": str(value)[:100], "sub": str(sub)[:150]}
    fetch("http://127.0.0.1:8765/api/push/forge-" + key + "?ttl=900", data=report)


def youtube(env):
    q = parse.urlencode({"part": "statistics", "id": env["FF_CHANNEL"], "key": env["FF_YOUTUBE_KEY"]})
    stats = fetch("https://www.googleapis.com/youtube/v3/channels?" + q)["items"][0]["statistics"]
    return stats["viewCount"] + " views", stats.get("subscriberCount", "Hidden") + " subscribers"


def vercel(env):
    q = parse.urlencode({"projectId": env["FF_VERCEL_PROJECT"], "limit": 1})
    if env.get("FF_VERCEL_TEAM"):
        q += "&" + parse.urlencode({"teamId": env["FF_VERCEL_TEAM"]})
    item = fetch("https://api.vercel.com/v6/deployments?" + q, env["FF_VERCEL_TOKEN"])["deployments"][0]
    return item.get("state") or item.get("readyState", "Unknown"), "Latest deployment"


def supabase(env):
    ref = parse.quote(env["FF_SUPABASE_REF"], safe="")
    info = fetch("https://api.supabase.com/v1/projects/" + ref, env["FF_SUPABASE_TOKEN"])
    return info["status"], "Project status"


def uptime(env):
    site = env["FF_SITE"]
    if parse.urlsplit(site).scheme != "https":
        raise ValueError("HTTPS required")
    start = time.monotonic()
    status = fetch(site, method="HEAD")
    return f"HTTP {status}", f"{round((time.monotonic()-start)*1000)} ms"


def disk(env):
    total, used, free = shutil.disk_usage(Path.home())
    return f"{free / 1e9:.1f} GB free", f"Home volume, {used / total:.0%} used"


def collect(env):
    sources = [(disk, "ssd", ()), (youtube, "youtube", ("FF_CHANNEL", "FF_YOUTUBE_KEY")),
               (vercel, "vercel", ("FF_VERCEL_PROJECT", "FF_VERCEL_TOKEN")),
               (supabase, "supabase", ("FF_SUPABASE_REF", "FF_SUPABASE_TOKEN")),
               (uptime, "uptime", ("FF_SITE",))]
    for fn, key, required in sources:
        if not all(env.get(k) for k in required):
            continue
        try:
            values = fn(env)
        except Exception:
            values = ("Unavailable", "Check credentials and connection")
        try:
            publish(key, *values)
            print(key, "reported", flush=True)
        except Exception:
            print("Cannot reach local desktop agent on port 8765.", file=sys.stderr)
            return False
    return True


if __name__ == "__main__":
    while True:
        success = collect(os.environ)
        if "--watch" not in sys.argv:
            sys.exit(0 if success else 1)
        time.sleep(300)
