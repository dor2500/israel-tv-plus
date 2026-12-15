#!/usr/bin/env python3
"""
AI Channel Guardian — Automated 4-hour live stream scanner & self-healer for Israel TV+.
Prioritizes Charlton Sport 1-4 (hamalsport / 2lacasaba, tvnow247, daddylive embeds, iptv-org),
verifies real HLS video/audio segments, promotes working backups if a primary fails,
and syncs playlists/Stremio/docs when --sync is passed.
"""
import argparse
import base64
import concurrent.futures
import datetime
import json
import os
import re
import ssl
import subprocess
import sys
import time
import urllib.parse
import urllib.request
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHANNELS_JSON = os.path.join(ROOT, "channels.json")
STATUS_JSON = os.path.join(ROOT, "ai-guardian-status.json")
FFPROBE_BIN = shutil.which("ffprobe")

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36"
CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = ssl.CERT_NONE

CHARLTON_MAP = {
    "sport1_israel": ("yes-1", "140", "Sport1.il"),
    "sport2_israel": ("yes-2", "141", "Sport2.il"),
    "sport3_israel": ("yes-3", "142", "Sport3.il"),
    "sport4_israel": ("yes-4", "143", "Sport4.il"),
}


def req_bytes(url, hdrs=None, timeout=8, max_bytes=None):
    h = {"User-Agent": UA}
    if hdrs:
        h.update(hdrs)
    req = urllib.request.Request(url, headers=h)
    with urllib.request.urlopen(req, timeout=timeout, context=CTX) as resp:
        data = resp.read(max_bytes) if max_bytes else resp.read()
        return resp.status, resp.geturl(), dict(resp.headers), data


def make_tvnow_url(cid, chain="r2"):
    tok = base64.b64encode(
        json.dumps({"channelId": str(cid), "chain": chain, "ts": int(time.time() * 1000)}, separators=(",", ":")).encode()
    ).decode()
    return f"https://chunk.tvnow247.today/api/proxy/playlist?token={tok}"


def fetch_hamal_url(slug):
    for endpoint, hdrs in [
        (f"https://hamalsport.tv/kanal-izle/{slug}", {"Accept": "text/html,application/xhtml+xml,*/*", "Referer": "https://hamalsport.tv/"}),
        (f"https://hamalsport.tv/ajax?method=channel_stream&stream={slug}", {"Accept": "application/json,*/*", "Referer": f"https://hamalsport.tv/kanal-izle/{slug}"}),
    ]:
        try:
            _, _, _, b = req_bytes(endpoint, hdrs, timeout=8)
            txt = b.decode("utf-8", "replace").replace("\\/", "/")
            m = re.search(r'https?://[^\s"\'<>]*2lacasaba\.site/[^\s"\'<>]+', txt)
            if m:
                return m.group(0).replace("&amp;", "&").replace("mono.css", "index.m3u8")
        except Exception:
            pass
    return None


def fetch_daddylive_tvnow_url(cid):
    try:
        _, _, _, b = req_bytes(
            f"https://daddylivetv.top/embed/tvnow-player.php?c={cid}",
            {"Referer": f"https://daddylivetv.top/watch.php?id={cid}"},
            timeout=8,
        )
        txt = b.decode("utf-8", "replace")
        m = re.search(r'var\s+SRC\s*=\s*"([^"]+)"', txt)
        if m:
            return m.group(1)
    except Exception:
        pass
    return None


def fetch_iptv_org_map():
    out = {}
    for m3u in [
        "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/il.m3u",
        "https://iptv-org.github.io/iptv/countries/il.m3u",
    ]:
        try:
            _, _, _, b = req_bytes(m3u, timeout=8)
            lines = b.decode("utf-8", "replace").splitlines()
            for i, line in enumerate(lines):
                if line.startswith("#EXTINF") and i + 1 < len(lines):
                    u = lines[i + 1].strip()
                    if not u.startswith("http"):
                        continue
                    m = re.search(r'tvg-id="([^"]+)"', line)
                    if m:
                        tvg = m.group(1).split("@")[0].strip()
                        out.setdefault(tvg, []).append(u)
        except Exception:
            pass
    return out


def redact_url(u):
    if not u:
        return ""
    try:
        p = urllib.parse.urlparse(u)
        return f"{p.scheme}://{p.netloc}{p.path}" + ("?[redacted]" if p.query else "")
    except Exception:
        return u.split("?")[0]


def classify_error(exc):
    s = str(exc)
    sl = s.lower()
    if "403" in sl:
        return "HTTP_403"
    if "404" in sl:
        return "HTTP_404"
    if any(x in sl for x in ["500", "502", "503", "504"]):
        return "HTTP_5XX"
    if "timed out" in sl or "timeout" in sl:
        return "TIMEOUT"
    if "ssl" in sl or "certificate" in sl:
        return "TLS_ERROR"
    if "getaddrinfo" in sl or "name or service not known" in sl or "nodename" in sl:
        return "DNS_ERROR"
    return s[:50]


def probe_media_ffprobe(url, hdrs=None):
    """Layer 3 media probe (safe argv, no shell) when ffprobe is available."""
    if not FFPROBE_BIN or not url or not url.startswith("http"):
        return None
    cmd = [FFPROBE_BIN, "-v", "error", "-rw_timeout", "5000000"]
    if hdrs:
        h_str = "".join(f"{k}: {v}\r\n" for k, v in hdrs.items())
        cmd += ["-headers", h_str]
    cmd += ["-show_entries", "stream=codec_type,width,height", "-of", "json", url]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=9, shell=False)
        if res.returncode != 0:
            return {"ok": False, "code": "DECODE_ERROR"}
        j = json.loads(res.stdout or "{}")
        streams = j.get("streams") or []
        v = next((s for s in streams if s.get("codec_type") == "video"), None)
        a = next((s for s in streams if s.get("codec_type") == "audio"), None)
        if not v and not a:
            return {"ok": False, "code": "NO_VIDEO"}
        res_str = f"{v.get('width')}x{v.get('height')}" if (v and v.get("width")) else "audio"
        return {"ok": True, "video": bool(v), "audio": bool(a), "resolution": res_str}
    except subprocess.TimeoutExpired:
        return {"ok": False, "code": "TIMEOUT"}
    except Exception:
        return None


def test_stream(url, ch=None):
    if not url:
        return False, 99999, "EMPTY_URL"
    if url.startswith("stalker://"):
        return True, 10, "stalker://"
    t0 = time.time()
    ch = ch or {}
    if ch.get("auth") == "mako" or "mako-streaming.akamaized.net" in url:
        try:
            p = urllib.parse.urlparse(url)
            path = p.path + (("?" + p.query) if p.query else "")
            t_req = f"https://mass.mako.co.il/ClicksStatistics/entitlementsServicesV2.jsp?et=gt&lp={urllib.parse.quote(path)}&rv=AKAMAI"
            _, _, _, tb = req_bytes(t_req, timeout=6)
            tj = json.loads(tb.decode("utf-8", "replace"))
            ticket = tj.get("tickets", [{}])[0].get("ticket", "")
            if ticket:
                url = f"{url}{'&' if '?' in url else '?'}{ticket}"
        except Exception as e:
            return False, 99999, f"MAKO_TICKET:{classify_error(e)}"

    hdrs = {}
    if "tvnow247.today" in url and ch.get("tvnowId"):
        url = make_tvnow_url(ch["tvnowId"])
    elif "2lacasaba.site" in url or "hamalsport" in url:
        hdrs = {"Referer": "https://hamalsport.tv/", "Origin": "https://hamalsport.tv"}

    is_radio = (ch.get("kind") == "radio") or (
        any(x in url.lower() for x in [".mp3", ".aac", "icecast", "shoutcast"]) and ".m3u8" not in url.lower()
    )
    if is_radio and ".m3u8" not in url.lower():
        try:
            st, _, _, data = req_bytes(url, hdrs, timeout=7, max_bytes=2048)
            ms = int((time.time() - t0) * 1000)
            if st == 200 and data[:15].lstrip().lower().startswith((b"<html", b"<!doctype")):
                return False, ms, "HTML_NOT_MEDIA"
            return (st == 200 and len(data) > 0), ms, f"HTTP {st} radio"
        except Exception as e:
            return False, 99999, classify_error(e)

    try:
        st, final_url, _, data = req_bytes(url, hdrs, timeout=8, max_bytes=65536)
        txt = data.decode("utf-8", "replace")
        if txt.lstrip()[:20].lower().startswith(("<html", "<!doctype")):
            return False, int((time.time() - t0) * 1000), "HTML_NOT_MEDIA"
        if "#EXTM3U" in txt:
            lines = [l.strip() for l in txt.splitlines() if l.strip() and not l.strip().startswith("#") and "subtitle" not in l.lower()]
            if not lines:
                return False, 99999, "INVALID_PLAYLIST"
            nxt = urllib.parse.urljoin(final_url, lines[0])
            seq_m = re.search(r"#EXT-X-MEDIA-SEQUENCE:(\d+)", txt)
            if any(ext in nxt.lower() for ext in [".m3u", ".m3u8", "mono.css", "playlist", "chunklist", "tracks-"]):
                st2, final2, _, d2 = req_bytes(nxt, hdrs, timeout=8, max_bytes=65536)
                t2 = d2.decode("utf-8", "replace")
                if "#EXTM3U" not in t2:
                    return False, 99999, f"INVALID_PLAYLIST_HTTP_{st2}"
                seq_m = re.search(r"#EXT-X-MEDIA-SEQUENCE:(\d+)", t2) or seq_m
                l2 = [l.strip() for l in t2.splitlines() if l.strip() and not l.strip().startswith("#")]
                if not l2:
                    return False, 99999, "INVALID_PLAYLIST"
                seg = urllib.parse.urljoin(final2, l2[-1])
            else:
                seg = nxt
            st3, _, _, d3 = req_bytes(seg, hdrs, timeout=8, max_bytes=4096)
            ms = int((time.time() - t0) * 1000)
            if st3 != 200 or len(d3) <= 128:
                return False, ms, f"SEGMENT_ERROR_{st3}"
            seq_tag = f" seq={seq_m.group(1)}" if seq_m else ""
            return True, ms, f"LIVE HTTP {st3}{seq_tag}"
        ms = int((time.time() - t0) * 1000)
        return (st == 200 and len(data) > 0), ms, f"HTTP {st} direct"
    except Exception as e:
        return False, 99999, classify_error(e)


def scan_charlton(channels, iptv_map, changes):
    charlton_status = {}
    for ch in channels:
        cid = ch.get("id")
        if cid not in CHARLTON_MAP:
            continue
        slug, tv_id, iptv_key = CHARLTON_MAP[cid]
        candidates = []

        # 1. HamalSport / 2lacasaba
        hamal_u = fetch_hamal_url(slug)
        if hamal_u:
            candidates.append(("2lacasaba.site", hamal_u))

        # 2. TVNow247 direct + daddylive embed
        tvnow_u = make_tvnow_url(tv_id, "r2")
        candidates.append(("chunk.tvnow247.today", tvnow_u))
        dl_u = fetch_daddylive_tvnow_url(tv_id)
        if dl_u and dl_u != tvnow_u:
            candidates.append(("daddylive-embed", dl_u))

        # 3. Any iptv-org Sport1..4 entries
        for u in iptv_map.get(iptv_key, []):
            candidates.append(("iptv-org", u))

        # 4. Existing URLs not yet in candidates
        existing = [ch.get("url")] + (ch.get("backups") or []) + (ch.get("fallbackUrls") or [])
        for eu in existing:
            if eu and all(eu.split("?")[0] != cu.split("?")[0] for _, cu in candidates):
                candidates.append(("existing", eu))

        live_ranked = []
        for label, cu in candidates:
            ok, ms, msg = test_stream(cu, ch)
            if ok:
                live_ranked.append((ms, label, cu))
        live_ranked.sort(key=lambda x: x[0])

        if live_ranked:
            best_ms, best_label, best_url = live_ranked[0]
            all_live_urls = []
            seen_hosts = set()
            for _, _, u in live_ranked:
                host = urllib.parse.urlparse(u).netloc
                if host not in seen_hosts:
                    seen_hosts.add(host)
                    all_live_urls.append(u)
            new_primary = all_live_urls[0]
            new_backups = all_live_urls[1:]
            # Also keep tvnow247 as backup even if temporarily slow, so failover always has it
            if all("tvnow247.today" not in u for u in all_live_urls):
                new_backups.append(tvnow_u)

            old_host = urllib.parse.urlparse(ch.get("url", "")).netloc
            new_host = urllib.parse.urlparse(new_primary).netloc
            if ch.get("url") != new_primary or (ch.get("backups") or []) != new_backups:
                ch["url"] = new_primary
                ch["backups"] = new_backups
                ch["fallbackUrls"] = list(new_backups)
                ch["hamalSlug"] = slug
                ch["tvnowId"] = tv_id
                if "2lacasaba" in new_primary:
                    ch["webOk"] = False
                    ch["referer"] = "https://hamalsport.tv/"
                    ch["origin"] = "https://hamalsport.tv"
                else:
                    ch["webOk"] = True
                if old_host != new_host:
                    changes.append(f"{cid}: switched primary {old_host} -> {new_host} ({best_ms}ms)")
                else:
                    changes.append(f"{cid}: refreshed token on {new_host} ({best_ms}ms)")

            hdrs = {"Referer": "https://hamalsport.tv/", "Origin": "https://hamalsport.tv"} if ("2lacasaba.site" in new_primary or "hamalsport" in new_primary) else None
            media = probe_media_ffprobe(new_primary, hdrs)
            seq_val = None
            for _, lbl, cu in live_ranked:
                if cu == new_primary:
                    break
            state = "DEGRADED" if best_ms > 2500 else "ONLINE"
            charlton_status[cid] = {
                "live": True,
                "state": state,
                "primaryHost": new_host,
                "latencyMs": best_ms,
                "liveServers": len(live_ranked),
                "layers": {"connectivity": "OK", "hls": "OK", "media": ("OK " + media.get("resolution", "")) if (media and media.get("ok")) else ("SKIPPED" if not media else media.get("code", "WARN"))},
                "resolution": media.get("resolution") if media else None,
            }
            print(f"  [CHARLTON] {cid}: {state} primary={new_host} ({best_ms}ms), {len(live_ranked)} live server(s)")
        else:
            charlton_status[cid] = {"live": False, "state": "OFFLINE", "primaryHost": urllib.parse.urlparse(ch.get("url", "")).netloc, "latencyMs": -1, "liveServers": 0, "layers": {"connectivity": "FAIL", "hls": "FAIL", "media": "SKIPPED"}}
            print(f"  [CHARLTON] {cid}: OFFLINE no live server responded in this run")

    return charlton_status


def heal_all_channels(channels, iptv_map, changes):
    def check_ch(ch):
        cid = ch.get("id", "")
        if cid in CHARLTON_MAP or ch.get("kind") == "app":
            return "SKIP", ch, None
        u = ch.get("url", "")
        ok, ms, msg = test_stream(u, ch)
        if ok:
            return "OK", ch, None
        baks = list(dict.fromkeys((ch.get("backups") or []) + (ch.get("fallbackUrls") or [])))
        tvg = (ch.get("iptv") or "").split("@")[0].strip()
        if tvg and tvg in iptv_map:
            for iu in iptv_map[tvg]:
                if iu not in baks and iu != u:
                    baks.append(iu)
        for b in baks:
            if not b or b == u:
                continue
            bok, bms, bmsg = test_stream(b, ch)
            if bok:
                return "PROMOTE", ch, (b, msg)
        return "FAIL", ch, msg

    ok_cnt = 0
    promoted_cnt = 0
    fail_list = []

    with concurrent.futures.ThreadPoolExecutor(max_workers=20) as ex:
        for status, ch, info in ex.map(check_ch, channels):
            cid = ch.get("id", "")
            if status == "OK" or status == "SKIP":
                ok_cnt += 1
            elif status == "PROMOTE":
                new_url, old_err = info
                old_url = ch.get("url")
                baks = [x for x in dict.fromkeys((ch.get("backups") or []) + (ch.get("fallbackUrls") or []) + [old_url]) if x and x != new_url]
                ch["url"] = new_url
                ch["backups"] = baks
                ch["fallbackUrls"] = list(baks)
                promoted_cnt += 1
                changes.append(f"{cid}: auto-promoted working backup ({old_err})")
                print(f"  [HEALED] {cid}: promoted {new_url[:70]}")
            else:
                fail_list.append({"id": cid, "name": ch.get("name", ""), "err": info})
                print(f"  [FAIL] {cid} ({ch.get('name')}): {info}")

    return ok_cnt, promoted_cnt, fail_list


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--sync", action="store_true", help="Run make_sources/channel_list/playlists/stremio if channels.json changed")
    args = parser.parse_args()

    with open(CHANNELS_JSON, "r", encoding="utf-8") as f:
        raw_before = f.read()
    data = json.loads(raw_before)
    channels = data if isinstance(data, list) else data.get("channels", [])

    print(f"=== AI Channel Guardian starting ({len(channels)} channels) ===")
    iptv_map = fetch_iptv_org_map()
    changes = []

    print("\n--- Phase 1: Charlton Sport 1-4 Deep Scan ---")
    charlton_status = scan_charlton(channels, iptv_map, changes)

    print("\n--- Phase 2: Full Channel Health & Backup Auto-Healer ---")
    ok_cnt, promoted_cnt, fail_list = heal_all_channels(channels, iptv_map, changes)

    raw_after = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    changed = raw_after != raw_before
    if changed:
        with open(CHANNELS_JSON, "w", encoding="utf-8") as f:
            f.write(raw_after)
        print(f"\nUpdated channels.json ({len(changes)} changes).")
    else:
        print("\nNo changes needed to channels.json.")

    prev_status = {}
    if os.path.exists(STATUS_JSON):
        try:
            with open(STATUS_JSON, "r", encoding="utf-8") as pf:
                prev_status = json.load(pf)
        except Exception:
            prev_status = {}

    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    healthy_cnt = ok_cnt + promoted_cnt
    uptime_pct = round((healthy_cnt / max(1, len(channels))) * 100.0, 1)

    prev_incidents = {inc["id"]: inc for inc in (prev_status.get("incidents") or []) if isinstance(inc, dict) and inc.get("id")}
    fail_ids = {f["id"] for f in fail_list}
    incidents = []
    for f in fail_list[:30]:
        old = prev_incidents.get(f["id"])
        incidents.append({
            "id": f["id"],
            "name": f["name"],
            "state": "OPEN",
            "reason": f["err"],
            "openedAt": old.get("openedAt", now_iso) if old and old.get("state") == "OPEN" else now_iso,
        })
    for oid, old in prev_incidents.items():
        if oid not in fail_ids and old.get("state") == "OPEN":
            incidents.append({
                "id": oid,
                "name": old.get("name", oid),
                "state": "RESOLVED",
                "reason": old.get("reason", ""),
                "openedAt": old.get("openedAt", now_iso),
                "resolvedAt": now_iso,
            })

    history = (prev_status.get("history") or [])[-23:]
    history.append({
        "at": now_iso,
        "healthy": healthy_cnt,
        "failed": len(fail_list),
        "uptimePct": uptime_pct,
    })

    status_obj = {
        "updatedAt": now_iso,
        "total": len(channels),
        "healthy": healthy_cnt,
        "promoted": promoted_cnt,
        "failed": len(fail_list),
        "uptimePct": uptime_pct,
        "probeLayers": ["Connectivity (DNS/TLS/HTTP)", "HLS Continuity & Anti-HTML", "FFprobe Media" if FFPROBE_BIN else "Segment Bytes"],
        "failedChannels": fail_list[:30],
        "charlton": charlton_status,
        "incidents": incidents[:40],
        "history": history,
        "changes": [redact_url(c) for c in changes[:30]],
    }
    with open(STATUS_JSON, "w", encoding="utf-8") as f:
        json.dump(status_obj, f, ensure_ascii=False, indent=2)
        f.write("\n")

    if args.sync and changed:
        for script in ["make_sources.py", "make_channel_list.py", "make_playlists.py", "make_stremio.py"]:
            sp = os.path.join(ROOT, "tools", script)
            if os.path.exists(sp):
                print(f"Running {script}...")
                subprocess.run([sys.executable, sp], cwd=ROOT, check=True)

    print(f"\n=== Guardian Summary: {status_obj['healthy']}/{status_obj['total']} healthy, {promoted_cnt} healed, {len(fail_list)} failed ===")


if __name__ == "__main__":
    main()
