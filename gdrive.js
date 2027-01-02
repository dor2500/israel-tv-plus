/**
 * Israel TV+ Google Identity & Google Drive Cloud Recording Module
 * Handles OAuth 2.0 (GIS Web / Device Authorization Flow for Smart TVs),
 * cloud folder creation ("ישראל TV+ - הקלטות"), and resumable recording
 * of VOD series episodes and of several live channels at once directly to user's Google Drive.
 */
(function (window) {
  'use strict';

  // OAuth clients are loaded from runtime configuration (window.__ITV_GDRIVE_CONFIG__ or localStorage "itv_gdrive_config")
  // so no client IDs or secrets are hardcoded in the repository.
  // While empty, sign-in explains that it is unavailable instead of sending people to a Google error page.
  function getOAuthCfg() {
    var cfg = (typeof window !== 'undefined' && window.__ITV_GDRIVE_CONFIG__) || {};
    if (!cfg.tvClientId && !cfg.webClientId) {
      try {
        var saved = JSON.parse(localStorage.getItem('itv_gdrive_config') || '{}');
        if (saved && typeof saved === 'object') cfg = saved;
      } catch (e) {}
    }
    return {
      webClientId: cfg.webClientId || '',
      tvClientId: cfg.tvClientId || '',
      tvClientSecret: cfg.tvClientSecret || ''
    };
  }
  var WEB_ORIGINS = ['https://dor2500.github.io', 'http://localhost:8080'];
  var SCOPE = 'openid email profile https://www.googleapis.com/auth/drive.file';
  var FOLDER_NAME = 'ישראל TV+ - הקלטות';
  var AUTH_KEY = 'itv_google_auth';
  var FOLDER_KEY = 'itv_gdrive_folder_id';

  var activeTokenClient = null;
  var devicePollTimer = null;

  function jsonOk(r) {
    return r.json().then(function (body) {
      if (!r.ok) throw new Error((body && body.error && (body.error.message || body.error)) || ('HTTP ' + r.status));
      return body;
    });
  }

  // ================================================================== Live recording engine
  // Every recording downloads the channel's own HLS segments, apart from the player: zapping, closing the player or
  // recording more channels does not touch it. Segments go straight to a resumable Drive upload, so a long recording
  // never sits in the TV's memory.
  var STEP = 256 * 1024;                    // Drive wants multiples of 256 KB
  var QUEUE_TOTAL = 96 * 1024 * 1024;       // waiting for upload, all recordings together
  var PENDING_KEY = 'itv_rec_pending_';     // + id: open upload sessions, to save what was recorded if the app is closed
  var PENDING_STALE = 60000;
  var WHOLE_LIMIT = 250 * 1024 * 1024;      // a file without an index is played from memory
  var openedUrl = '';
  var renewing = false;
  var folderWaiters = null;
  var KINDS = {
    ts: { ext: '.ts', mime: 'video/mp2t' },
    fmp4: { ext: '.mp4', mime: 'video/mp4' },
    aac: { ext: '.aac', mime: 'audio/aac' }
  };
  var recordings = [];
  var recTicker = null;
  var recSeq = 0;

  function say(text) { if (window.toast) window.toast(text); }
  function recChanged() {
    if (typeof window.onRecordingStateChange === 'function') window.onRecordingStateChange(recordings.length > 0);
  }

  // ------------------------------------------------------------- HLS playlists
  function httpGet(job, url, binary, range, ok, fail) {
    var x = new XMLHttpRequest();
    var end = function (fn, a, b) { if (job.xhr === x) job.xhr = null; fn(a, b); };
    try {
      x.open('GET', url, true);
      if (binary) x.responseType = 'arraybuffer';
      x.timeout = binary ? 30000 : 10000;
      if (range) x.setRequestHeader('Range', 'bytes=' + range.start + '-' + (range.start + range.length - 1));
    } catch (e) { fail(e); return; }
    x.onload = function () {
      if (x.status < 200 || x.status >= 300) { end(fail, new Error('HTTP ' + x.status)); return; }
      if (!binary) { end(ok, x.responseText, x.responseURL || url); return; }
      var data = new Uint8Array(x.response);
      if (range && x.status === 200) data = data.subarray(range.start, range.start + range.length);
      end(ok, data);
    };
    x.onerror = x.ontimeout = function () { end(fail, new Error('network')); };
    job.xhr = x;
    x.send();
  }

  function attrList(s) {
    var o = {}, re = /([A-Z0-9-]+)=("[^"]*"|[^,]*)/g, m;
    while ((m = re.exec(s))) o[m[1]] = m[2].replace(/^"|"$/g, '');
    return o;
  }

  function parseMaster(text, base) {
    var lines = text.split(/\r?\n/), variants = [], audio = {}, next = null;
    lines.forEach(function (raw) {
      var l = raw.trim(), a;
      if (l.indexOf('#EXT-X-MEDIA:') === 0) {
        a = attrList(l.slice(13));
        if (a.TYPE === 'AUDIO') {
          (audio[a['GROUP-ID']] = audio[a['GROUP-ID']] || []).push({ url: a.URI ? new URL(a.URI, base).href : '', main: a.DEFAULT === 'YES' });
        }
      } else if (l.indexOf('#EXT-X-STREAM-INF:') === 0) {
        next = attrList(l.slice(18));
      } else if (l && l.charAt(0) !== '#' && next) {
        variants.push({
          url: new URL(l, base).href,
          height: parseInt((next.RESOLUTION || '').split('x')[1], 10) || 0,
          bandwidth: parseInt(next.BANDWIDTH, 10) || 0,
          group: next.AUDIO || '',
          audioOnly: !next.RESOLUTION && !!next.CODECS && !/avc|hvc|hev|dvh|vp0?9|av01/i.test(next.CODECS)
        });
        next = null;
      }
    });
    variants.forEach(function (v) {
      var g = audio[v.group] || [];
      var pick = g.filter(function (t) { return t.main; })[0] || g[0];
      v.audioUrl = pick ? pick.url : '';     // empty: the sound is inside the video segments
    });
    return variants;
  }

  /** The best picture up to maxHeight, and a stream with the sound inside it over one with a separate audio playlist. */
  function pickVariant(variants, maxHeight) {
    var pool = variants.filter(function (v) { return !v.audioOnly; });
    if (!pool.length) pool = variants;
    var muxed = pool.filter(function (v) { return !v.audioUrl; });
    if (muxed.length) pool = muxed;
    var fit = pool.filter(function (v) { return v.height <= maxHeight; });
    var rank = function (v) { return v.height * 1e9 + v.bandwidth; };
    if (!fit.length) return pool.sort(function (a, b) { return rank(a) - rank(b); })[0];
    return fit.sort(function (a, b) { return rank(b) - rank(a); })[0];
  }

  function parseMedia(text, base) {
    var out = { segs: [], target: 6, end: false }, seq = 0, key = null, map = null, dur = 0, range = null, gap = false, cut = false, last = {};
    var byteRange = function (v, url) {
      var p = v.split('@'), len = parseInt(p[0], 10);
      var start = p.length > 1 ? parseInt(p[1], 10) : (last[url] || 0);
      last[url] = start + len;
      return { start: start, length: len };
    };
    text.split(/\r?\n/).forEach(function (raw) {
      var l = raw.trim(), a;
      if (!l) return;
      if (l.charAt(0) !== '#') {
        var url = new URL(l, base).href;
        out.segs.push({ url: url, seq: seq++, dur: dur, key: key, map: map, gap: gap, cut: cut, range: range ? byteRange(range, url) : null });
        dur = 0; range = null; gap = cut = false;
      } else if (l.indexOf('#EXTINF:') === 0) dur = parseFloat(l.slice(8)) || 0;
      else if (l.indexOf('#EXT-X-MEDIA-SEQUENCE:') === 0) seq = parseInt(l.slice(22), 10) || 0;
      else if (l.indexOf('#EXT-X-TARGETDURATION:') === 0) out.target = parseFloat(l.slice(22)) || 6;
      else if (l.indexOf('#EXT-X-BYTERANGE:') === 0) range = l.slice(17);
      else if (l === '#EXT-X-ENDLIST') out.end = true;
      else if (l === '#EXT-X-GAP') gap = true;
      else if (l === '#EXT-X-DISCONTINUITY') cut = true;
      else if (l.indexOf('#EXT-X-KEY:') === 0) {
        a = attrList(l.slice(11));
        key = a.METHOD === 'NONE' ? null : { method: a.METHOD, url: a.URI ? new URL(a.URI, base).href : '', iv: a.IV || '' };
      } else if (l.indexOf('#EXT-X-MAP:') === 0) {
        a = attrList(l.slice(11));
        var mu = new URL(a.URI, base).href;
        map = { url: mu, range: a.BYTERANGE ? byteRange(a.BYTERANGE, mu) : null, key: key };
        map.id = mu + '|' + (a.BYTERANGE || '');
      }
    });
    return out;
  }

  // ------------------------------------------------------------- AES-128-CBC (apps run from file://, where WebCrypto is off)
  var aesTab = null;
  function aesTables() {
    if (aesTab) return aesTab;
    var sbox = new Uint8Array(256), inv = new Uint8Array(256), d = new Uint8Array(256), t = [], i, x = 0, xi = 0;
    for (i = 0; i < 4; i++) t.push(new Uint32Array(256));
    for (i = 0; i < 256; i++) d[i] = (i << 1) ^ ((i >> 7) * 0x11b);
    for (i = 0; i < 256; i++) {
      var s = xi ^ (xi << 1) ^ (xi << 2) ^ (xi << 3) ^ (xi << 4);
      s = (s >> 8) ^ (s & 255) ^ 99;
      sbox[x] = s; inv[s] = x;
      var x2 = d[x], x4 = d[x2], x8 = d[x4];
      var v = ((x8 ^ x4 ^ x2) << 24) ^ ((x8 ^ x) << 16) ^ ((x8 ^ x4 ^ x) << 8) ^ (x8 ^ x2 ^ x);   // 14 9 13 11
      for (var k = 0; k < 4; k++) { t[k][s] = v >>> 0; v = (v << 24) | (v >>> 8); }
      if (!x) x = xi = 1;
      else { x = x2 ^ d[d[d[x8 ^ x2]]]; xi ^= d[d[xi]]; }
    }
    aesTab = { sbox: sbox, inv: inv, t: t };
    return aesTab;
  }
  function aesDecryptJs(data, keyBytes, iv) {
    var T = aesTables(), sb = T.sbox, inv = T.inv, t0 = T.t[0], t1 = T.t[1], t2 = T.t[2], t3 = T.t[3];
    var kv = new DataView(keyBytes.buffer, keyBytes.byteOffset, 16), ek = [], dk = [], i, r, w, rcon = 1;
    for (i = 0; i < 4; i++) ek[i] = kv.getUint32(i * 4);
    for (i = 4; i < 44; i++) {
      w = ek[i - 1];
      if (i % 4 === 0) {
        w = (w << 8) | (w >>> 24);
        w = (sb[w >>> 24] << 24) | (sb[(w >> 16) & 255] << 16) | (sb[(w >> 8) & 255] << 8) | sb[w & 255];
        w ^= rcon << 24;
        rcon = (rcon << 1) ^ ((rcon >> 7) * 0x11b);
      }
      ek[i] = (ek[i - 4] ^ w) >>> 0;
    }
    for (r = 0; r <= 10; r++) for (i = 0; i < 4; i++) {
      w = ek[(10 - r) * 4 + i];
      dk.push(r === 0 || r === 10 ? w : (t0[sb[w >>> 24]] ^ t1[sb[(w >> 16) & 255]] ^ t2[sb[(w >> 8) & 255]] ^ t3[sb[w & 255]]));
    }
    var len = data.length & ~15, src = new DataView(data.buffer, data.byteOffset, len), out = new Uint8Array(len), dst = new DataView(out.buffer);
    var ivv = new DataView(iv.buffer, iv.byteOffset, 16), p = [ivv.getUint32(0), ivv.getUint32(4), ivv.getUint32(8), ivv.getUint32(12)];
    for (var o = 0; o < len; o += 16) {
      var c0 = src.getUint32(o), c1 = src.getUint32(o + 4), c2 = src.getUint32(o + 8), c3 = src.getUint32(o + 12);
      var a = c0 ^ dk[0], b = c1 ^ dk[1], c = c2 ^ dk[2], d = c3 ^ dk[3], n = 4, a2, b2, cc;
      for (r = 1; r < 10; r++) {
        a2 = t0[a >>> 24] ^ t1[(d >> 16) & 255] ^ t2[(c >> 8) & 255] ^ t3[b & 255] ^ dk[n++];
        b2 = t0[b >>> 24] ^ t1[(a >> 16) & 255] ^ t2[(d >> 8) & 255] ^ t3[c & 255] ^ dk[n++];
        cc = t0[c >>> 24] ^ t1[(b >> 16) & 255] ^ t2[(a >> 8) & 255] ^ t3[d & 255] ^ dk[n++];
        d = t0[d >>> 24] ^ t1[(c >> 16) & 255] ^ t2[(b >> 8) & 255] ^ t3[a & 255] ^ dk[n++];
        a = a2; b = b2; c = cc;
      }
      dst.setUint32(o, ((inv[a >>> 24] << 24) | (inv[(d >> 16) & 255] << 16) | (inv[(c >> 8) & 255] << 8) | inv[b & 255]) ^ dk[40] ^ p[0]);
      dst.setUint32(o + 4, ((inv[b >>> 24] << 24) | (inv[(a >> 16) & 255] << 16) | (inv[(d >> 8) & 255] << 8) | inv[c & 255]) ^ dk[41] ^ p[1]);
      dst.setUint32(o + 8, ((inv[c >>> 24] << 24) | (inv[(b >> 16) & 255] << 16) | (inv[(a >> 8) & 255] << 8) | inv[d & 255]) ^ dk[42] ^ p[2]);
      dst.setUint32(o + 12, ((inv[d >>> 24] << 24) | (inv[(c >> 16) & 255] << 16) | (inv[(b >> 8) & 255] << 8) | inv[a & 255]) ^ dk[43] ^ p[3]);
      p[0] = c0; p[1] = c1; p[2] = c2; p[3] = c3;
    }
    var pad = len ? out[len - 1] : 0;
    return pad > 0 && pad <= 16 ? out.subarray(0, len - pad) : out;
  }
  function aesDecrypt(data, keyBytes, iv, cb) {
    var js = function () { cb(aesDecryptJs(data, keyBytes, iv)); };
    var subtle = window.crypto && window.crypto.subtle;
    if (!subtle || !subtle.decrypt) { js(); return; }
    subtle.importKey('raw', keyBytes, { name: 'AES-CBC' }, false, ['decrypt']).then(function (k) {
      return subtle.decrypt({ name: 'AES-CBC', iv: iv }, k, data);
    }).then(function (plain) { return new Uint8Array(plain); }, function () { return aesDecryptJs(data, keyBytes, iv); }).then(cb);
  }
  function ivBytes(key, seq) {
    var iv = new Uint8Array(16), i;
    if (key.iv) {
      var h = key.iv.replace(/^0x/i, '');
      while (h.length < 32) h = '0' + h;
      for (i = 0; i < 16; i++) iv[i] = parseInt(h.substr(i * 2, 2), 16);
    } else new DataView(iv.buffer).setUint32(12, seq);
    return iv;
  }

  /** One segment (or init section), decrypted. */
  function fetchPart(job, part, seq, ok, fail) {
    httpGet(job, part.url, true, part.range, function (data) {
      var key = part.key;
      if (!key) { ok(data); return; }
      var open = function () { aesDecrypt(data, job.keys[key.url], ivBytes(key, seq), ok); };
      if (job.keys[key.url]) { open(); return; }
      httpGet(job, key.url, true, null, function (k) {
        if (k.length !== 16) { fail(new Error('key')); return; }
        job.keys[key.url] = k;
        open();
      }, fail);
    }, fail);
  }

  // ------------------------------------------------------------- Fragmented MP4: one file out of separate video and audio
  function boxes(u8, from, to) {
    var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), list = [], p = from;
    while (p + 8 <= to) {
      var size = dv.getUint32(p), head = 8;
      if (size === 1) { size = dv.getUint32(p + 8) * 4294967296 + dv.getUint32(p + 12); head = 16; }
      else if (size === 0) size = to - p;
      if (size < head || p + size > to) break;
      list.push({ type: String.fromCharCode(u8[p + 4], u8[p + 5], u8[p + 6], u8[p + 7]), start: p, body: p + head, end: p + size });
      p += size;
    }
    return list;
  }
  function childBox(u8, box, type) { return boxes(u8, box.body, box.end).filter(function (b) { return b.type === type; })[0]; }
  function viewOf(u8) { return new DataView(u8.buffer, u8.byteOffset, u8.byteLength); }
  function joinBytes(list) {
    var n = 0, o = 0;
    list.forEach(function (a) { n += a.length; });
    var out = new Uint8Array(n);
    list.forEach(function (a) { out.set(a, o); o += a.length; });
    return out;
  }
  function makeBox(type, parts) {
    var body = joinBytes(parts), head = new Uint8Array(8);
    viewOf(head).setUint32(0, body.length + 8);
    for (var i = 0; i < 4; i++) head[4 + i] = type.charCodeAt(i);
    return joinBytes([head, body]);
  }
  function parseInit(u8) {
    var dv = viewOf(u8), info = { u8: u8, tracks: {}, ids: [] };
    info.moov = boxes(u8, 0, u8.length).filter(function (b) { return b.type === 'moov'; })[0];
    if (!info.moov) throw new Error('init');
    boxes(u8, info.moov.body, info.moov.end).forEach(function (b) {
      if (b.type !== 'trak') return;
      var tkhd = childBox(u8, b, 'tkhd'), mdhd = childBox(u8, childBox(u8, b, 'mdia'), 'mdhd');
      var idAt = tkhd.body + (u8[tkhd.body] === 1 ? 20 : 12), id = dv.getUint32(idAt);
      info.ids.push(id);
      info.tracks[id] = { scale: dv.getUint32(mdhd.body + (u8[mdhd.body] === 1 ? 20 : 12)) || 1, newId: id, idAt: idAt };
    });
    return info;
  }
  /**
   * One init section for the file: the tracks of the audio one join the video one. Edit lists are dropped – they shift
   * the picture by the stream's original clock, and the file's clock starts at zero.
   */
  function mergeInits(infos) {
    var top = Math.max.apply(null, infos[0].ids), other = [], traks = [], trex = [];
    infos.forEach(function (info, n) {
      var u8 = new Uint8Array(info.u8), dv = viewOf(u8);
      var cut = function (x) { return u8.subarray(x.start, x.end); };
      if (n) info.ids.forEach(function (id) { info.tracks[id].newId = ++top; dv.setUint32(info.tracks[id].idAt, top); });
      boxes(u8, info.moov.body, info.moov.end).forEach(function (x) {
        var kids = x.type === 'trak' || x.type === 'mvex' ? boxes(u8, x.body, x.end) : [];
        if (x.type === 'trak') traks.push(makeBox('trak', kids.filter(function (k) { return k.type !== 'edts'; }).map(cut)));
        else if (x.type === 'mvex') kids.forEach(function (t) {
          if (t.type !== 'trex') return;
          var old = info.tracks[dv.getUint32(t.body + 4)];
          if (old) dv.setUint32(t.body + 4, old.newId);
          trex.push(cut(t));
        });
        else if (!n) other.push(cut(x));
      });
    });
    var first = infos[0];
    return joinBytes([first.u8.subarray(0, first.moov.start), makeBox('moov', other.concat(traks, [makeBox('mvex', trex)]))]);
  }
  function eachTraf(u8, info, fn) {
    var dv = viewOf(u8);
    boxes(u8, 0, u8.length).forEach(function (m) {
      if (m.type !== 'moof') return;
      boxes(u8, m.body, m.end).forEach(function (t) {
        if (t.type !== 'traf') return;
        var tfhd = childBox(u8, t, 'tfhd'), tfdt = childBox(u8, t, 'tfdt');
        if (!tfhd || !tfdt) return;
        var track = info.tracks[dv.getUint32(tfhd.body + 4)];
        if (!track) return;
        var at = tfdt.body + 4, wide = u8[tfdt.body] === 1;
        fn({
          dv: dv, track: track, idAt: tfhd.body + 4, at: at, wide: wide, absolute: (u8[tfhd.body + 3] & 1) === 1,
          time: wide ? dv.getUint32(at) * 4294967296 + dv.getUint32(at + 4) : dv.getUint32(at)
        });
      });
    });
  }
  function firstTime(u8, info) {
    var min = null;
    eachTraf(u8, info, function (f) { if (f.absolute) throw new Error('offsets'); var s = f.time / f.track.scale; if (min === null || s < min) min = s; });
    return min;
  }
  /** Live streams count from 1970 or from the encoder's start: the file has to start at zero. */
  function rebase(u8, info, base) {
    eachTraf(u8, info, function (f) {
      var t = Math.max(0, f.time - Math.round(base * f.track.scale));
      if (f.wide) { f.dv.setUint32(f.at, Math.floor(t / 4294967296)); f.dv.setUint32(f.at + 4, t % 4294967296); }
      else f.dv.setUint32(f.at, t);
      f.dv.setUint32(f.idAt, f.track.newId);
    });
    var moof = boxes(u8, 0, u8.length).filter(function (b) { return b.type === 'moof'; })[0];
    return moof ? u8.subarray(moof.start) : u8.subarray(0, 0);    // drops styp / sidx / emsg
  }

  // ------------------------------------------------------------- Drive upload of one growing file
  // any number of recordings share the same memory: the more there are, the smaller the pieces each one sends
  function queueLimit() { return QUEUE_TOTAL / Math.max(1, recordings.length); }
  function chunkSize() { return Math.max(1, Math.min(16, Math.floor(queueLimit() / 3 / STEP))) * STEP; }

  function readPending() {
    var all = {};
    try {
      var old = JSON.parse(localStorage.getItem('itv_rec_pending') || '{}');      // 4.12.0 kept them all in one value
      for (var id in old) writePending(id, old[id]);
      localStorage.removeItem('itv_rec_pending');
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k.indexOf(PENDING_KEY) === 0) all[k.slice(PENDING_KEY.length)] = JSON.parse(localStorage.getItem(k));
      }
    } catch (e) {}
    return all;
  }
  function writePending(id, entry) {
    try {
      if (entry) localStorage.setItem(PENDING_KEY + id, JSON.stringify(entry));
      else localStorage.removeItem(PENDING_KEY + id);
    } catch (e) {}
  }
  function putBytes(url, data, range, cb) {
    var x = new XMLHttpRequest();
    x.open('PUT', url, true);
    x.timeout = data ? 300000 : 20000;
    x.setRequestHeader('Content-Range', range);
    x.onload = function () {
      var r = null;
      if (x.status === 308) { try { r = x.getResponseHeader('Range'); } catch (e) {} }
      var m = r && /(\d+)\s*$/.exec(r);
      cb(x.status, m ? parseInt(m[1], 10) + 1 : null);
    };
    x.onerror = x.ontimeout = function () { cb(0, null); };
    x.send(data || null);
  }
  /**
   * The end of every recording holds an index of its segments, inside bytes that other players skip (TS null packets,
   * an mp4 "free" box): the app plays the file from Drive with it, piece by piece and with seeking.
   * index = [[bytes, milliseconds, 1 after a cut], ...]; the last 12 bytes are MAGIC + the length of the index block.
   */
  var MAGIC = 'ITVX';
  function asciiBytes(t) {
    var out = new Uint8Array(t.length);
    for (var i = 0; i < t.length; i++) out[i] = t.charCodeAt(i);
    return out;
  }
  function makeIndex(kind, size, init, index) {
    var json = JSON.stringify({ v: 1, init: init, s: index }), i;
    var end = function (n) { return MAGIC + ('0000000' + n).slice(-8); };
    if (kind === 'fmp4') return makeBox('free', [asciiBytes(json + end(json.length + 20))]);
    if (kind !== 'ts') return asciiBytes(json + end(json.length + 12));
    var packets = Math.ceil((json.length + 12) / 184), pad = (188 - size % 188) % 188;   // pad: a last packet that was cut
    while (json.length < packets * 184 - 12) json += ' ';
    var text = asciiBytes(json + end(packets * 188)), out = new Uint8Array(pad + packets * 188);
    for (i = 0; i < pad; i++) out[i] = 255;
    for (i = 0; i < packets; i++) {
      out.set([0x47, 0x1f, 0xff, 0x10], pad + i * 188);
      out.set(text.subarray(i * 184, (i + 1) * 184), pad + i * 188 + 4);
    }
    return out;
  }
  function trailerLength(tail) {
    var t = String.fromCharCode.apply(null, tail.subarray(Math.max(0, tail.length - 12)));
    return t.slice(0, 4) === MAGIC ? parseInt(t.slice(4), 10) || 0 : 0;
  }
  function readIndex(kind, block) {
    var text = '', i, from = kind === 'fmp4' ? 8 : 0;
    var add = function (a) { for (var k = 0; k < a.length; k += 4096) text += String.fromCharCode.apply(null, a.subarray(k, k + 4096)); };
    if (kind === 'ts') for (i = 0; i < block.length; i += 188) add(block.subarray(i + 4, i + 188));
    else add(block.subarray(from));
    return JSON.parse(text.slice(0, -12));
  }
  function indexPlaylist(url, ix) {
    var at = ix.init || 0, top = 1;
    ix.s.forEach(function (e) { top = Math.max(top, Math.ceil(e[1] / 1000)); });
    var out = ['#EXTM3U', '#EXT-X-VERSION:7', '#EXT-X-PLAYLIST-TYPE:VOD', '#EXT-X-TARGETDURATION:' + top];
    if (at) out.push('#EXT-X-MAP:URI="' + url + '",BYTERANGE="' + at + '@0"');
    ix.s.forEach(function (e, i) {
      if (e[2] && i) out.push('#EXT-X-DISCONTINUITY');
      out.push('#EXTINF:' + (e[1] / 1000).toFixed(3) + ',', '#EXT-X-BYTERANGE:' + e[0] + '@' + at, url);
      at += e[0];
    });
    return out.concat('#EXT-X-ENDLIST', '').join('\n');
  }

  function Sink(id, name, kind, cb) {
    this.id = id; this.name = name; this.kind = kind; this.cb = cb;
    this.q = []; this.size = 0; this.offset = 0; this.part = null;
    this.init = 0; this.index = []; this.total = 0;
    this.url = ''; this.closed = false; this.over = false; this.tries = 0;
    this.open();
  }
  Sink.prototype.open = function () {
    var self = this;
    var again = function (err, fatal) {
      if (fatal || ++self.tries > 8) { self.finish(err); return; }
      setTimeout(function () { self.open(); }, Math.min(30000, 1000 * Math.pow(2, self.tries)));
    };
    GDrive.ensureToken(function (err) {
      var user = GDrive.getUser();
      if (err || !user) { again(err || new Error('לא מחובר ל-Google'), !user); return; }
      GDrive.ensureFolder(user.access_token, function (fErr, folderId) {
        if (fErr || !folderId) { again(fErr || new Error('תיקייה')); return; }
        fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + user.access_token,
            'Content-Type': 'application/json; charset=UTF-8',
            'X-Upload-Content-Type': KINDS[self.kind].mime
          },
          body: JSON.stringify({ name: self.name, parents: [folderId], mimeType: KINDS[self.kind].mime, description: 'הוקלט באמצעות ישראל TV+' })
        }).then(function (r) {
          if (r.status === 404) { try { localStorage.removeItem(FOLDER_KEY); } catch (e) {} }   // the folder was deleted in Drive
          if (!r.ok) throw new Error('Drive ' + r.status);
          var url = r.headers.get('Location');
          if (!url) throw new Error('Drive');
          self.url = url;
          self.tries = 0;
          self.beat();
          self.pump();
        }).catch(function (e) { again(e); });
      });
    });
  };
  Sink.prototype.beat = function () {
    if (!this.url || this.over) return;
    this.beatAt = Date.now();
    writePending(this.id, { url: this.url, name: this.name, kind: this.kind, init: this.init, s: this.index, beat: Date.now() });
  };
  Sink.prototype.write = function (u8) {
    if (this.over || !u8.length) return;
    this.q.push(u8);
    this.size += u8.length;
    this.total += u8.length;
    this.pump();
  };
  /** ms: how long these bytes play. Without it they belong to the segment before them. */
  Sink.prototype.segment = function (u8, ms, cut) {
    if (ms != null || !this.index.length) this.index.push(cut ? [u8.length, ms || 0, 1] : [u8.length, ms || 0]);
    else this.index[this.index.length - 1][0] += u8.length;
    this.write(u8);
  };
  Sink.prototype.close = function () {
    if (this.closed) return;
    this.closed = true;
    this.write(makeIndex(this.kind, this.total, this.init, this.index));
  };
  Sink.prototype.take = function (n) {
    var list = [], left = n;
    while (left > 0) {
      var a = this.q[0];
      if (a.length <= left) { list.push(a); this.q.shift(); left -= a.length; }
      else { list.push(a.subarray(0, left)); this.q[0] = a.subarray(left); left = 0; }
    }
    this.size -= n;
    return joinBytes(list);
  };
  Sink.prototype.pump = function () {
    if (this.part || !this.url || this.over) return;
    // always keeps something back while recording: the last request has to carry data
    var chunk = chunkSize();
    if (this.size > chunk) this.part = { data: this.take(chunk), last: false };
    else if (this.closed && this.size) this.part = { data: this.take(this.size), last: true };
    else return;
    this.send();
  };
  Sink.prototype.send = function () {
    var self = this, p = this.part, end = this.offset + p.data.length;
    putBytes(this.url, p.data, 'bytes ' + this.offset + '-' + (end - 1) + '/' + (p.last ? end : '*'), function (status, got) {
      if (status === 308) self.accepted(got === null ? end : got);
      else self.answer(status);
    });
  };
  Sink.prototype.accepted = function (total) {
    var n = total - this.offset;
    if (n < 0 || n > this.part.data.length) { this.finish(new Error('Drive')); return; }
    if (n > 0) this.tries = 0;
    this.offset = total;
    this.part.data = this.part.data.subarray(n);
    if (n > 0 && Date.now() - this.beatAt > 5000) this.beat();
    if (!this.part.data.length && !this.part.last) { this.part = null; this.pump(); return; }
    if (n > 0 && this.part.data.length) this.send(); else this.retry();
  };
  Sink.prototype.answer = function (status) {
    if (status === 200 || status === 201) this.finish(null);
    else if (status && status < 500 && status !== 408 && status !== 429) this.finish(new Error('Drive ' + status));
    else this.retry();
  };
  Sink.prototype.retry = function () {
    var self = this;
    if (++this.tries > 25) { this.finish(new Error('אין חיבור ל-Google Drive')); return; }
    setTimeout(function () {
      // what did Drive keep of the request that failed?
      putBytes(self.url, null, 'bytes */*', function (status, got) {
        if (status === 308) {
          var total = got === null ? 0 : got;
          if (total === self.offset) self.send(); else self.accepted(total);
        } else self.answer(status);
      });
    }, Math.min(30000, 1000 * Math.pow(2, this.tries)));
  };
  Sink.prototype.finish = function (err) {
    if (this.over) return;
    this.over = true;
    this.q = []; this.size = 0; this.part = null;
    if (!err || /Drive 4(04|10)/.test(err.message)) writePending(this.id, null);
    this.cb(err);
  };

  // ------------------------------------------------------------- One recording
  function recName(job) {
    var d = new Date(job.startedAt), pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return job.channelName.replace(/[\/\\]/g, '-') + ' - ' + pad(d.getDate()) + '-' + pad(d.getMonth() + 1) + '-' + d.getFullYear() +
      '_' + pad(d.getHours()) + '-' + pad(d.getMinutes()) + (job.parts > 1 ? ' - חלק ' + job.parts : '') + KINDS[job.kind].ext;
  }
  function later(job, ms, fn) {
    clearTimeout(job.timer);
    job.timer = setTimeout(function () { if (job.status === 'recording') fn(); }, ms);
  }

  /** Finds a source of the channel that answers and can be recorded; each call goes over all the servers once. */
  function connect(job, done) {
    var i = 0, reason = 'השידור לא עונה';
    var next = function (why) {
      if (job.status !== 'recording') return;
      if (why) reason = why;
      if (i >= job.sources.length) { done(new Error(reason)); return; }
      var answered = false, src = job.sources[i++];
      var one = function (fn) { return function (a) { if (!answered && job.status === 'recording') { answered = true; fn(a); } }; };
      job.resolve(src, one(open), one(function () { next(); }));
    };
    var media = function (url, ok) {
      httpGet(job, url, false, null, function (text, base) {
        var list = text.indexOf('#EXTM3U') === -1 ? null : parseMedia(text, base);
        if (!list || !list.segs.length) { next(); return; }
        if (list.segs.some(function (s) { return s.key && s.key.method !== 'AES-128'; })) { next('השידור מוצפן ואי אפשר להקליט אותו'); return; }
        ok(list);
      }, function () { next(); });
    };
    var use = function (tracks) {
      // only the quality changed: goes on from the same segment
      var next = job.lowered && job.tracks.length === tracks.length ? job.tracks.map(function (t) { return t.next; }) : [];
      job.lowered = false;
      job.tracks = tracks.map(function (u, n) { return { url: u, next: next[n] == null ? null : next[n], init: null, mapId: '', cut: true }; });
      job.fails = 0;
      done(null);
    };
    var open = function (url) {
      httpGet(job, url, false, null, function (text, base) {
        if (text.indexOf('#EXTM3U') === -1) { next('אי אפשר להקליט את סוג השידור הזה'); return; }
        if (text.indexOf('#EXT-X-STREAM-INF') === -1) { media(url, function () { use([url]); }); return; }
        var all = parseMaster(text, base), v = pickVariant(all, job.maxHeight);
        if (!v) { next(); return; }
        job.height = v.height;
        job.heights = all.map(function (x) { return x.audioOnly ? 0 : x.height; });
        media(v.url, function (list) {
          if (!v.audioUrl) { use([v.url]); return; }
          if (!list.segs[0].map) { next('הקול והתמונה של הערוץ משודרים בנפרד, ואי אפשר להקליט אותו'); return; }
          media(v.audioUrl, function (al) {
            if (al.segs[0].map) use([v.url, v.audioUrl]);
            else next('הקול והתמונה של הערוץ משודרים בנפרד, ואי אפשר להקליט אותו');
          });
        });
      }, function () { next(); });
    };
    next();
  }

  function reconnect(job) {
    connect(job, function (err) {
      if (!err) { job.downSince = 0; cycle(job); return; }
      job.downSince = job.downSince || Date.now();
      if (Date.now() - job.downSince > 5 * 60000) { endRecording(job, '⚠️ השידור של ' + job.channelName + ' נפסק – שומר את מה שהוקלט'); return; }
      later(job, 10000, function () { reconnect(job); });
    });
  }

  /** One round: new segments of every track, in order. */
  function cycle(job) {
    var idx = 0, ended = true, target = 6;
    job.round = true;
    var trouble = function () {
      if (++job.fails >= 4) reconnect(job);
      else later(job, 2000, function () { cycle(job); });
    };
    var nextTrack = function () {
      if (job.status !== 'recording') return;
      if (idx >= job.tracks.length) {
        flushHeld(job);
        if (ended) endRecording(job);
        else later(job, Math.max(1000, Math.min(5000, target * 500)), function () { cycle(job); });
        return;
      }
      var tr = job.tracks[idx++];
      httpGet(job, tr.url, false, null, function (text, base) {
        var list = parseMedia(text, base);
        if (!list.segs.length) { trouble(); return; }
        job.fails = 0;
        target = list.target;
        if (!list.end) ended = false;
        var lastSeq = list.segs[list.segs.length - 1].seq;
        if (tr.next !== null && lastSeq + 1 < tr.next) { tr.next = lastSeq; tr.cut = true; }   // the encoder restarted its numbering
        if (tr.next === null) tr.next = list.end ? list.segs[0].seq : Math.max(list.segs[0].seq, lastSeq - 1);
        if (list.segs[0].seq > tr.next) tr.cut = true;                                  // segments went by while offline
        segments(job, tr, list.segs.filter(function (s) { return s.seq >= tr.next; }), nextTrack);
      }, trouble);
    };
    nextTrack();
  }

  var lowSaid = 0;
  /** The network can't keep up: this recording moves to the next lower picture. At most once a minute. */
  function lowerQuality(job) {
    if (Date.now() - (job.loweredAt || 0) < 60000) return;
    var h = Math.max.apply(null, [0].concat((job.heights || []).filter(function (x) { return x < job.height; })));
    if (!h) return;
    job.loweredAt = Date.now();
    job.maxHeight = h;
    job.lowered = true;
    // many recordings are lowered together: one message is enough
    if (Date.now() - lowSaid > 30000) { lowSaid = Date.now(); say('📉 הרשת עמוסה – חלק מההקלטות ממשיכות באיכות נמוכה יותר'); }
  }

  function segments(job, tr, todo, done) {
    if (job.status !== 'recording') return;
    if (!todo.length) { done(); return; }
    if (job.sink && job.sink.size > queueLimit()) {
      // the upload is slower than the broadcast: wait for it instead of filling the TV's memory
      lowerQuality(job);
      later(job, 1000, function () { segments(job, tr, todo, done); });
      return;
    }
    if (job.lowered) { reconnect(job); return; }
    var s = todo.shift(), tries = 0;
    var go = function () { tr.next = s.seq + 1; segments(job, tr, todo, done); };
    if (s.gap) { tr.cut = true; go(); return; }
    var retry = function () {
      if (job.status !== 'recording') return;
      if (++tries >= 3) { job.fails++; tr.cut = true; lowerQuality(job); go(); return; }
      later(job, 700 * tries, load);
    };
    var load = function () {
      if (s.map && s.map.id !== tr.mapId) {
        fetchPart(job, s.map, s.seq, function (init) {
          if (job.status !== 'recording') return;
          try { tr.fresh = parseInit(init); } catch (e) { retry(); return; }
          tr.mapId = s.map.id;
          body();
        }, retry);
      } else body();
    };
    var body = function () {
      fetchPart(job, s, s.seq, function (data) {
        if (job.status !== 'recording') return;
        try { accept(job, tr, data, s); } catch (e) { endRecording(job, '⚠️ אי אפשר להמשיך להקליט את ' + job.channelName); return; }
        if (job.durationSec > 0 && job.media >= job.durationSec) { flushHeld(job); endRecording(job); return; }
        go();
      }, retry);
    };
    load();
  }

  function sameBytes(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  function accept(job, tr, data, s) {
    if (!data.length) return;
    var main = tr === job.tracks[0], cut = tr.cut || s.cut;
    tr.cut = false;
    if (main) job.media += s.dur;
    var kind = s.map ? 'fmp4' : (data[0] === 0x47 ? 'ts' : ((data[0] === 0x49 && data[1] === 0x44) || data[0] === 0xff ? 'aac' : 'ts'));
    if (job.kind && job.kind !== kind) closePart(job);        // another server, another format: goes on in a new file
    job.kind = kind;
    if (kind !== 'fmp4') { output(job).segment(data, Math.round(s.dur * 1000), cut); return; }
    if (tr.fresh) {
      if (tr.init && !sameBytes(tr.init.u8, tr.fresh.u8)) closePart(job);
      if (!tr.init || job.base === null) tr.init = tr.fresh;
      tr.fresh = null;
    }
    var at = firstTime(data, tr.init);
    if (at === null) return;
    // the clock jumped (programme change, new server): the rest goes into a new file
    if (job.base !== null && (at < job.base - 1 || Math.abs(at - tr.lastAt) > 120)) closePart(job);
    tr.lastAt = at;
    if (job.base === null) { job.held.push({ tr: tr, data: data, at: at, ms: main ? s.dur * 1000 : 0 }); return; }
    // with separate sound, everything that came in one round is one segment: its picture and its sound
    var ms = null, sink = output(job);
    if (main && (job.tracks.length === 1 || job.round)) { ms = Math.round(s.dur * 1000); job.round = false; }
    else if (main) sink.index[sink.index.length - 1][1] += Math.round(s.dur * 1000);
    sink.segment(rebase(data, tr.init, job.base), ms, cut);
  }
  /** An mp4 starts once every track has data, so its clock can start at the earliest of them. */
  function flushHeld(job) {
    if (job.kind !== 'fmp4' || job.base !== null || !job.held.length) return;
    var ready = job.tracks.every(function (t) { return job.held.some(function (h) { return h.tr === t; }); });
    if (!ready) return;
    job.base = Math.min.apply(null, job.held.map(function (h) { return h.at; }));
    var init = mergeInits(job.tracks.map(function (t) { return t.init; })), sink = output(job), ms = 0;
    sink.init = init.length;
    sink.write(init);
    job.held.forEach(function (h) { ms += h.ms; });
    sink.segment(joinBytes(job.held.map(function (h) { return rebase(h.data, h.tr.init, job.base); })), Math.round(ms));
    job.held = [];
  }
  function output(job) {
    if (!job.sink) {
      job.parts++;
      job.open++;
      job.sink = new Sink(job.id + '-' + job.parts, recName(job), job.kind, function (err) {
        job.open--;
        if (err) job.error = err;
        else job.saved++;
        if (err && job.status === 'recording') endRecording(job);
        settle(job);
      });
      job.sinks.push(job.sink);
    }
    return job.sink;
  }
  function closePart(job) {
    if (job.sink) job.sink.close();
    job.sink = null;
    job.base = null;
    job.held = [];
  }
  function endRecording(job, note) {
    if (job.status !== 'recording') return;
    job.status = 'saving';
    clearTimeout(job.timer);
    if (job.xhr) { try { job.xhr.abort(); } catch (e) {} job.xhr = null; }
    closePart(job);
    if (note) say(note);
    else if (job.open) say('☁️ שומר ב-Google Drive את ההקלטה של ' + job.channelName + '...');
    settle(job);
  }
  function settle(job) {
    if (job.status !== 'saving' || job.open > 0) { recChanged(); return; }
    var i = recordings.indexOf(job);
    if (i === -1) return;
    recordings.splice(i, 1);
    if (job.error) {
      say('⚠️ ההקלטה של ' + job.channelName + ' לא נשמרה במלואה: ' + job.error.message);
      if (job.onError) job.onError(job.error);
    } else if (job.saved) {
      say('✅ ההקלטה של ' + job.channelName + ' נשמרה ב-Google Drive');
      if (job.onDone) job.onDone();
    } else {
      say('⚠️ לא הוקלט דבר מ' + job.channelName);
    }
    if (!recordings.length && recTicker) { clearInterval(recTicker); recTicker = null; }
    recChanged();
  }
  function tick() {
    var now = Date.now();
    recordings.slice().forEach(function (job) {
      if (job.status === 'recording' && job.durationSec > 0 && now - job.startedAt >= job.durationSec * 1000) endRecording(job);
    });
    if (++recSeq % 10 === 0) recordings.forEach(function (job) { job.sinks.forEach(function (k) { k.beat(); }); });
    recChanged();
  }
  function liveInfo(job) {
    return {
      id: job.id, channelId: job.channelId, channelName: job.channelName, saving: job.status === 'saving',
      elapsed: Math.max(0, Math.floor((Date.now() - job.startedAt) / 1000)), durationSec: job.durationSec
    };
  }

  var GDrive = {
    // ------------------------------------------------------------- Auth State
    getUser: function () {
      try {
        var raw = localStorage.getItem(AUTH_KEY);
        if (!raw) return null;
        var data = JSON.parse(raw);
        if (data && data.access_token) {
          // If expired, return data but mark expired
          var isExpired = data.expires_at && (Date.now() > data.expires_at);
          data.isExpired = isExpired;
          return data;
        }
      } catch (e) {}
      return null;
    },

    saveUser: function (user) {
      try {
        if (!user) {
          localStorage.removeItem(AUTH_KEY);
        } else {
          localStorage.setItem(AUTH_KEY, JSON.stringify(user));
        }
      } catch (e) {}
      if (typeof window.onGoogleAuthChange === 'function') {
        window.onGoogleAuthChange(user);
      }
    },

    isSignedIn: function () {
      var u = GDrive.getUser();
      return !!(u && u.access_token && (!u.isExpired || u.refresh_token));
    },

    // Passes through when nobody is signed in: the callers start the sign-in themselves.
    // early: renew already this many milliseconds before the token runs out.
    ensureToken: function (callback, early) {
      var u = GDrive.getUser();
      if (!u || !(u.isExpired || (early && u.expires_at - Date.now() < early))) { callback(null); return; }
      if (!u.refresh_token) { callback(new Error('פג תוקף ההתחברות – התנתקו והתחברו שוב בהגדרות')); return; }
      var cfg = getOAuthCfg();
      var params = new URLSearchParams();
      params.append('client_id', cfg.tvClientId);
      params.append('client_secret', cfg.tvClientSecret);
      params.append('refresh_token', u.refresh_token);
      params.append('grant_type', 'refresh_token');
      fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString()
      })
      .then(jsonOk)
      .then(function (t) {
        u.access_token = t.access_token;
        u.expires_at = Date.now() + ((t.expires_in || 3600) * 1000);
        delete u.isExpired;
        GDrive.saveUser(u);
        callback(null);
      })
      .catch(function () {
        callback(new Error('פג תוקף ההתחברות – התנתקו והתחברו שוב בהגדרות'));
      });
    },

    reportAuthError: function (err, onError) {
      console.warn('Google sign-in:', err);
      if (onError) { onError(err); return; }
      if (window.openDialog) {
        window.openDialog({
          ico: '⚠️',
          title: 'ההתחברות ל-Google נכשלה',
          html: '<p>' + String((err && err.message) || err) + '</p>'
        });
      }
    },

    reportUnavailable: function (onError) {
      GDrive.reportAuthError(new Error('התחברות עם Google עדיין לא זמינה בגרסה הזו. הצפייה וכל שאר התכונות עובדות כרגיל.'), onError);
    },

    isTv: function () {
      if (typeof window !== 'undefined' && window.IS_TV) return true;
      var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
      if (/Web0S|webOS|Tizen|SMART-TV|SmartTV|AndroidTV|GoogleTV|AppleTV|HbbTV|NetCast|VIDAA|AFT[BMT]|POV_TV|BRAVIA|MiTV|MiBOX/i.test(ua)) return true;
      if (typeof window !== 'undefined' && window.AndroidApp && window.AndroidApp.isTv && window.AndroidApp.isTv()) return true;
      if (typeof window !== 'undefined' && window.location && new URLSearchParams(window.location.search).get('tv') === '1') return true;
      if (typeof window !== 'undefined' && window.TVUI) return true;
      return false;
    },

    signIn: function (onSuccess, onError) {
      if (GDrive.isTv()) {
        GDrive.startDeviceFlow(onSuccess, onError);
      } else {
        GDrive.signInWeb(onSuccess, onError);
      }
    },

    // ------------------------------------------------------------- Web Sign-In (GIS)
    signInWeb: function (onSuccess, onError) {
      // Smart TVs and limited environments must always use the Device Code Flow
      var cfg = getOAuthCfg();
      if (GDrive.isTv() || WEB_ORIGINS.indexOf(window.location.origin) === -1 || !cfg.webClientId) {
        GDrive.startDeviceFlow(onSuccess, onError);
        return;
      }
      if (!(window.google && window.google.accounts && window.google.accounts.oauth2)) {
        GDrive.startDeviceFlow(onSuccess, onError);
        return;
      }
      try {
        if (!activeTokenClient) {
          activeTokenClient = window.google.accounts.oauth2.initTokenClient({
            client_id: cfg.webClientId,
            scope: SCOPE,
            callback: function () {}
          });
        }
        activeTokenClient.callback = function (tokenResp) {
          if (tokenResp && tokenResp.access_token) {
            GDrive.fetchUserProfile(tokenResp.access_token, tokenResp.expires_in, onSuccess, onError);
          } else {
            GDrive.reportAuthError(new Error((tokenResp && tokenResp.error) || 'ההתחברות בוטלה'), onError);
          }
        };
        activeTokenClient.error_callback = function (e) {
          // closing the Google window is a choice, not a failure: only a blocked window moves to the code flow
          if (e && e.type === 'popup_failed_to_open') GDrive.startDeviceFlow(onSuccess, onError);
          else if (onError) onError(new Error('ההתחברות בוטלה'));
        };
        activeTokenClient.requestAccessToken({ prompt: '' });
      } catch (e) {
        console.warn('GIS error, falling back to the code flow:', e);
        GDrive.startDeviceFlow(onSuccess, onError);
      }
    },

    // ------------------------------------------------------------- Smart TV Device Code Flow
    stopDevicePoll: function () {
      if (devicePollTimer) {
        clearTimeout(devicePollTimer);
        devicePollTimer = null;
      }
    },

    startDeviceFlow: function (onSuccess, onError) {
      GDrive.stopDevicePoll();
      var cfg = getOAuthCfg();
      if (!cfg.tvClientId) {
        GDrive.reportUnavailable(onError);
        return;
      }

      // Request device code
      var params = new URLSearchParams();
      params.append('client_id', cfg.tvClientId);
      params.append('scope', SCOPE);

      fetch('https://oauth2.googleapis.com/device/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString()
      })
      .then(jsonOk)
      .then(function (data) {
        var deviceCode = data.device_code;
        var interval = (data.interval || 5) * 1000;
        var deadline = Date.now() + (data.expires_in || 1800) * 1000;

        // Display TV dialog
        GDrive.showTvDeviceModal(data.user_code, data.verification_url || 'https://www.google.com/device');

        var fail = function (message) {
          GDrive.stopDevicePoll();
          GDrive.closeTvDeviceModal();
          GDrive.reportAuthError(new Error(message), onError);
        };

        // Poll for completion
        var poll = function () {
          if (Date.now() > deadline) {
            fail('פג תוקף הקוד. אנא נסו שוב.');
            return;
          }
          var pollParams = new URLSearchParams();
          pollParams.append('client_id', cfg.tvClientId);
          pollParams.append('client_secret', cfg.tvClientSecret);
          pollParams.append('device_code', deviceCode);
          pollParams.append('grant_type', 'urn:ietf:params:oauth:grant-type:device_code');

          fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: pollParams.toString()
          })
          .then(function (tr) { return tr.json(); })
          .then(function (tData) {
            if (!devicePollTimer) return;   // cancelled meanwhile
            if (tData.access_token) {
              GDrive.stopDevicePoll();
              GDrive.closeTvDeviceModal();
              GDrive.fetchUserProfile(tData.access_token, tData.expires_in, onSuccess, onError, tData.refresh_token);
            } else if (tData.error === 'authorization_pending') {
              devicePollTimer = setTimeout(poll, interval);
            } else if (tData.error === 'slow_down') {
              interval += 5000;
              devicePollTimer = setTimeout(poll, interval);
            } else if (tData.error === 'access_denied') {
              fail('ההתחברות נדחתה בחשבון Google.');
            } else {
              fail('שגיאה מ-Google: ' + (tData.error || 'לא ידועה'));
            }
          })
          .catch(function () {
            // a network hiccup on a TV is not the end of the flow
            if (devicePollTimer) devicePollTimer = setTimeout(poll, interval);
          });
        };
        devicePollTimer = setTimeout(poll, interval);
      })
      .catch(function (err) {
        GDrive.reportAuthError(new Error('לא ניתן להתחיל התחברות ל-Google (' + err.message + ')'), onError);
      });
    },

    showTvDeviceModal: function (userCode, verifyUrl) {
      var baseVerify = verifyUrl || 'https://www.google.com/device';
      // Embedding the user_code parameter allows mobile QR scanners to automatically prefill the code on Google's page!
      var pairUrl = baseVerify + (baseVerify.indexOf('?') === -1 ? '?user_code=' : '&user_code=') + encodeURIComponent(userCode);

      var modalHtml = '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2.5rem;padding:1.5rem 1rem;direction:rtl;text-align:right;">' +
        '<div style="text-align:center;background:#fff;padding:16px;border-radius:20px;box-shadow:0 12px 32px rgba(0,0,0,0.4);display:inline-block;">' +
        '<div id="gdrive-qr" style="width:200px;height:200px;display:flex;align-items:center;justify-content:center;color:#475569;font-size:0.95rem;font-weight:600;">' +
        '<span>טוען קוד QR...</span>' +
        '</div>' +
        '<div style="margin-top:8px;font-size:0.85rem;font-weight:700;color:#2563eb;letter-spacing:0.02em;">סריקה מהירה בנייד 📱</div>' +
        '</div>' +
        '<div style="max-width:400px;text-align:right;">' +
        '<div style="font-size:1.2rem;font-weight:800;color:#fff;margin-bottom:0.4rem;">1. סרקו את הקוד עם מצלמת הנייד</div>' +
        '<div style="font-size:0.95rem;color:#94a3b8;margin-bottom:1.2rem;line-height:1.4;">קוד ההתחברות יוזן אוטומטית בטלפון ללא צורך בהקלדה.</div>' +
        '<div style="font-size:1.1rem;font-weight:700;color:#fff;margin-bottom:0.4rem;">2. או היכנסו בדפדפן אל:</div>' +
        '<div style="font-size:1.2rem;font-weight:800;color:#60a5fa;margin-bottom:0.9rem;direction:ltr;text-align:right;user-select:all;">' + baseVerify + '</div>' +
        '<div style="font-size:1.1rem;font-weight:700;color:#fff;margin-bottom:0.4rem;">והזינו את הקוד:</div>' +
        '<div style="font-size:2.5rem;font-weight:900;letter-spacing:0.18em;background:rgba(255,255,255,0.08);' +
        'border:2px dashed #3b82f6;border-radius:14px;padding:0.4rem 1rem;display:inline-block;color:#facc15;font-family:monospace;direction:ltr;user-select:all;">' +
        userCode + '</div>' +
        '<div style="font-size:0.88rem;color:#94a3b8;margin-top:1.2rem;line-height:1.4;">לאחר האישור, הטלוויזיה תתחבר מיד לחשבון ה-Google Drive שלכם ותסנכרן את ההקלטות והמועדפים.</div>' +
        '</div>' +
        '</div>';

      if (window.openDialog) {
        window.openDialog({
          ico: '☁️',
          title: GDrive.isTv() ? 'התחברות לחשבון Google בטלוויזיה' : 'התחברות לחשבון Google',
          html: modalHtml,
          wide: true,
          buttons: [{ label: 'ביטול', primary: true }],
          onClose: GDrive.stopDevicePoll
        });

        var renderQr = function () {
          var qrBox = document.getElementById('gdrive-qr');
          if (!qrBox || !window.qrcode) return;
          try {
            var q = window.qrcode(0, 'M');
            q.addData(pairUrl);
            q.make();
            qrBox.innerHTML = q.createSvgTag(5, 0);
            var svg = qrBox.querySelector('svg');
            if (svg) {
              svg.style.width = '200px';
              svg.style.height = '200px';
              svg.style.display = 'block';
            }
          } catch (e) {
            console.warn('QR error, fallback to short url:', e);
            try {
              var q2 = window.qrcode(0, 'L');
              q2.addData(baseVerify);
              q2.make();
              qrBox.innerHTML = q2.createSvgTag(5, 0);
              var svg2 = qrBox.querySelector('svg');
              if (svg2) {
                svg2.style.width = '200px';
                svg2.style.height = '200px';
                svg2.style.display = 'block';
              }
            } catch (e2) {}
          }
        };

        if (window.loadQrLib) {
          window.loadQrLib(renderQr);
        } else if (window.qrcode) {
          renderQr();
        }
      }
    },

    closeTvDeviceModal: function () {
      if (window.closeDialog) window.closeDialog();
    },

    // ------------------------------------------------------------- Profile Retrieval
    fetchUserProfile: function (accessToken, expiresIn, onSuccess, onError, refreshToken) {
      fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { 'Authorization': 'Bearer ' + accessToken }
      })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (info) {
        var user = {
          email: info.email,
          name: info.name || info.email.split('@')[0],
          picture: info.picture || '',
          access_token: accessToken,
          refresh_token: refreshToken || '',
          expires_at: Date.now() + ((expiresIn || 3600) * 1000)
        };
        GDrive.saveUser(user);
        // Pre-create/verify Israel TV+ Recordings folder
        GDrive.ensureFolder(accessToken, function () {});
        if (window.toast) {
          window.toast('✅ מחובר ל-Google: ' + user.name);
        }
        if (onSuccess) onSuccess(user);
      })
      .catch(function (err) {
        GDrive.reportAuthError(new Error('לא ניתן לקרוא את פרטי חשבון Google (' + err.message + ')'), onError);
      });
    },

    signOut: function (onComplete) {
      var u = GDrive.getUser();
      if (u && u.access_token) {
        fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(u.refresh_token || u.access_token), {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        }).catch(function () {});
      }
      GDrive.saveUser(null);
      try { localStorage.removeItem(FOLDER_KEY); } catch (e) {}
      if (window.toast) window.toast('🚪 התנתקת מחשבון Google');
      if (onComplete) onComplete();
    },

    // ------------------------------------------------------------- Drive Folder Management
    ensureFolder: function (accessToken, callback) {
      var cachedId = localStorage.getItem(FOLDER_KEY);
      if (cachedId) {
        callback(null, cachedId);
        return;
      }
      // recordings that start together wait for one answer, so the folder is never created twice
      if (folderWaiters) { folderWaiters.push(callback); return; }
      folderWaiters = [callback];
      callback = function (err, id) {
        var list = folderWaiters;
        folderWaiters = null;
        list.forEach(function (fn) { fn(err, id); });
      };

      var q = encodeURIComponent("name = '" + FOLDER_NAME + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
      fetch('https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id,name)', {
        headers: { 'Authorization': 'Bearer ' + accessToken }
      })
      .then(jsonOk)
      .then(function (data) {
        if (data.files && data.files.length) {
          var folderId = data.files[0].id;
          localStorage.setItem(FOLDER_KEY, folderId);
          callback(null, folderId);
        } else {
          // Create folder
          fetch('https://www.googleapis.com/drive/v3/files', {
            method: 'POST',
            headers: {
              'Authorization': 'Bearer ' + accessToken,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              name: FOLDER_NAME,
              mimeType: 'application/vnd.google-apps.folder',
              description: 'תיקיית הקלטות ענן של ישראל TV+ עבור סדרות ושידורים חיים'
            })
          })
          .then(jsonOk)
          .then(function (newFolder) {
            var fId = newFolder.id;
            localStorage.setItem(FOLDER_KEY, fId);
            callback(null, fId);
          })
          .catch(function (err) { callback(err, null); });
        }
      })
      .catch(function (err) { callback(err, null); });
    },

    // ------------------------------------------------------------- List Recordings
    listRecordings: function (callback) {
      var user = GDrive.getUser();
      if (!user || !user.access_token) {
        callback(new Error('משתמש לא מחובר'), []);
        return;
      }
      GDrive.ensureFolder(user.access_token, function (err, folderId) {
        if (err || !folderId) {
          callback(err || new Error('תיקייה לא נמצאה'), []);
          return;
        }
        var q = encodeURIComponent("'" + folderId + "' in parents and trashed = false");
        fetch('https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id,name,size,createdTime,webViewLink,webContentLink,thumbnailLink,videoMediaMetadata)&orderBy=createdTime+desc&pageSize=500', {
          headers: { 'Authorization': 'Bearer ' + user.access_token }
        })
        .then(jsonOk)
        .then(function (data) {
          callback(null, data.files || []);
        })
        .catch(function (e) { callback(e, []); });
      });
    },

    // ------------------------------------------------------------- Record VOD Series Episode
    recordVodEpisode: function (series, episode, onProgress, onDone, onError) {
      var user = GDrive.getUser();
      if (!user || !user.access_token) {
        GDrive.signInWeb(function () {
          GDrive.recordVodEpisode(series, episode, onProgress, onDone, onError);
        }, onError);
        return;
      }

      var fileName = series.title + ' - ' + episode.title + '.mp4';
      var streamUrl = episode.url;

      if (window.toast) {
        window.toast('🔴 מתחיל הקלטה ל-Google Drive: ' + series.title + ' ' + episode.title);
      }

      GDrive.ensureFolder(user.access_token, function (fErr, folderId) {
        if (fErr || !folderId) {
          if (onError) onError(fErr || new Error('שגיאה ביצירת תיקיית הקלטות'));
          return;
        }

        // Fetch stream content (via Blob or proxy stream)
        var xhr = new XMLHttpRequest();
        xhr.open('GET', streamUrl, true);
        xhr.responseType = 'blob';

        xhr.onprogress = function (e) {
          if (e.lengthComputable && onProgress) {
            var pct = Math.round((e.loaded / e.total) * 50);
            onProgress(pct, 'מוריד שידור: ' + pct + '%');
          }
        };

        xhr.onload = function () {
          if (xhr.status >= 200 && xhr.status < 300) {
            var blob = xhr.response;
            GDrive.uploadFileToDrive(user.access_token, folderId, fileName, blob, function (upPct) {
              var totalPct = 50 + Math.round(upPct * 0.5);
              if (onProgress) onProgress(totalPct, 'מעלה ל-Google Drive: ' + totalPct + '%');
            }, function (result) {
              if (window.toast) {
                window.toast('✅ ' + fileName + ' נשמר בהצלחה ב-Google Drive!');
              }
              if (onDone) onDone(result);
            }, onError);
          } else {
            // If direct blob download is restricted by CORS/manifest, record stream directly via segment upload
            GDrive.createStreamReferenceRecording(user.access_token, folderId, series, episode, onDone, onError);
          }
        };

        xhr.onerror = function () {
          // Fallback to stream descriptor in Google Drive folder
          GDrive.createStreamReferenceRecording(user.access_token, folderId, series, episode, onDone, onError);
        };

        xhr.send();
      });
    },

    createStreamReferenceRecording: function (token, folderId, series, ep, onDone, onError) {
      var fileName = series.title + ' - ' + ep.title + '.m3u8';
      var content = '#EXTM3U\n#EXT-X-VERSION:3\n#EXTINF:-1,' + series.title + ' - ' + ep.title + '\n' + ep.url + '\n';
      var blob = new Blob([content], { type: 'application/vnd.apple.mpegurl' });

      GDrive.uploadFileToDrive(token, folderId, fileName, blob, function () {}, function (res) {
        if (window.toast) {
          window.toast('🔗 נשמר קישור לפרק ב-Google Drive (לא קובץ וידאו): ' + series.title);
        }
        if (onDone) onDone(res);
      }, onError);
    },

    // ------------------------------------------------------------- Live Broadcast Recording (several channels at once)
    /** Everything that is being recorded now; withSaving adds the ones that are still uploading their end. */
    getRecordings: function (withSaving) {
      return recordings.filter(function (j) { return withSaving || j.status === 'recording'; }).map(liveInfo);
    },

    getRecordingState: function (channelId) {
      return GDrive.getRecordings().filter(function (r) { return r.channelId === channelId; })[0] || null;
    },

    isRecording: function () { return GDrive.getRecordings().length > 0; },

    /**
     * opts.sources   stream addresses of the channel, best first
     * opts.resolve   function (source, ok(url), fail()) – turns a source into a playable address (tickets, portals)
     * opts.maxHeight the highest picture to record
     */
    recordLiveStream: function (channel, durationSec, opts, onDone, onError) {
      var user = GDrive.getUser();
      if (!user || !user.access_token) {
        GDrive.signIn(function () { GDrive.recordLiveStream(channel, durationSec, opts, onDone, onError); }, onError);
        return;
      }
      if (GDrive.getRecordingState(channel.id)) { say('🔴 ' + channel.name + ' כבר בהקלטה'); return; }
      var job = {
        id: 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
        channelId: channel.id, channelName: channel.name || '', startedAt: Date.now(), durationSec: durationSec || 0,
        sources: opts.sources || [], resolve: opts.resolve || function (u, ok) { ok(u); }, maxHeight: opts.maxHeight || 1080,
        status: 'recording', kind: '', tracks: [], keys: {}, held: [], base: null, media: 0, fails: 0, downSince: 0,
        sink: null, sinks: [], parts: 0, open: 0, saved: 0, error: null, onDone: onDone, onError: onError
      };
      recordings.push(job);
      if (!recTicker) recTicker = setInterval(tick, 1000);
      recChanged();
      connect(job, function (err) {
        if (err) {
          recordings.splice(recordings.indexOf(job), 1);
          job.status = 'failed';
          say('⚠️ לא ניתן להקליט את ' + job.channelName + ': ' + err.message);
          recChanged();
          if (onError) onError(err);
          return;
        }
        say('🔴 מקליט את ' + job.channelName + (durationSec > 0 ? ' (' + Math.round(durationSec / 60) + ' דקות)' : '') + ' – אפשר לעבור ערוץ, ההקלטה ממשיכה');
        cycle(job);
      });
    },

    stopRecording: function (id) {
      recordings.forEach(function (j) { if (j.id === id) endRecording(j); });
    },

    stopAllRecordings: function () {
      recordings.slice().forEach(function (j) { endRecording(j); });
    },

    /**
     * Plays a file of the recordings folder inside the app: gives an address for the player.
     * New recordings are read from Drive piece by piece; older files have no index and are downloaded whole.
     */
    openRecording: function (file, ok, fail, onProgress) {
      var url = 'https://www.googleapis.com/drive/v3/files/' + file.id + '?alt=media', size = parseInt(file.size, 10) || 0;
      var ext = (/\.(\w+)$/.exec(file.name || '') || [])[1] || '';
      var kind = { ts: 'ts', mp4: 'fmp4', aac: 'aac' }[ext];
      var get = function (from, type, done) {
        var x = new XMLHttpRequest();
        x.open('GET', url, true);
        x.responseType = type;
        x.setRequestHeader('Authorization', 'Bearer ' + GDrive.getUser().access_token);
        if (from !== null) x.setRequestHeader('Range', 'bytes=' + from + '-' + (size - 1));
        x.onprogress = function (e) { if (from === null && onProgress && size) onProgress(Math.round(e.loaded / size * 100)); };
        x.onload = function () { if (x.status === 200 || x.status === 206) done(x.response); else fail(new Error('Drive ' + x.status)); };
        x.onerror = function () { fail(new Error('אין חיבור ל-Google Drive')); };
        x.send();
      };
      var give = function (blob, hash) {
        if (openedUrl) URL.revokeObjectURL(openedUrl);
        openedUrl = URL.createObjectURL(blob);
        ok(openedUrl + hash);
      };
      var whole = function () {
        if (size > WHOLE_LIMIT) { fail(new Error('הקובץ גדול מדי לניגון בתוך האפליקציה. אפשר לפתוח אותו ב-Google Drive')); return; }
        get(null, 'blob', function (b) { give(b, '#rec.mp4'); });
      };
      var play = function (block) {
        var list;
        try { list = indexPlaylist(url, readIndex(kind, block)); } catch (e) { fail(new Error('הקובץ פגום')); return; }
        give(new Blob([list], { type: 'application/vnd.apple.mpegurl' }), '');
      };
      if (ext === 'm3u8') {
        get(null, 'text', function (t) {
          var link = t.split(/\r?\n/).filter(function (l) { return /^https?:/i.test(l); })[0];
          if (link) ok(link); else fail(new Error('אין קישור בקובץ'));
        });
        return;
      }
      if (!kind || size < 12) { whole(); return; }
      var from = Math.max(0, size - 65536);
      get(from, 'arraybuffer', function (buf) {
        var tail = new Uint8Array(buf);
        if (tail.length > size - from) tail = tail.subarray(from);       // the server sent the whole file
        var n = trailerLength(tail);
        if (!n || n > size) { whole(); return; }
        if (n <= tail.length) { play(tail.subarray(tail.length - n)); return; }
        get(size - n, 'arraybuffer', function (b2) { play(new Uint8Array(b2)); });
      });
    },

    /** hls.js xhrSetup: signs the requests to Drive, and renews the token before it runs out in a long recording. */
    signRequest: function (xhr, url) {
      if (url.indexOf('https://www.googleapis.com/drive/') !== 0) return;
      var u = GDrive.getUser();
      if (!u) return;
      xhr.setRequestHeader('Authorization', 'Bearer ' + u.access_token);
      if (u.expires_at - Date.now() < 10 * 60000 && !renewing) {
        renewing = true;
        GDrive.ensureToken(function () { renewing = false; }, 10 * 60000);
      }
    },

    /** Recordings cut off by closing the app or by a power cut: what already reached Drive becomes a file. */
    recoverRecordings: function () {
      var all = readPending();
      Object.keys(all).forEach(function (id) {
        var e = all[id];
        if (Date.now() - (e.beat || 0) < PENDING_STALE || recordings.some(function (j) { return id.indexOf(j.id + '-') === 0; })) return;
        e.beat = Date.now();
        writePending(id, e);              // no other window takes it meanwhile
        putBytes(e.url, null, 'bytes */*', function (status, got) {
          if (status !== 308) { if (status && status !== 429 && status < 500) writePending(id, null); return; }
          if (!got) { writePending(id, null); return; }
          var sum = e.init || 0, whole = (e.s || []).filter(function (x) { sum += x[0]; return sum <= got; });
          var end = makeIndex(e.kind, got, e.init || 0, whole), total = got + end.length;
          putBytes(e.url, end, 'bytes ' + got + '-' + (total - 1) + '/' + total, function (st) {
            if (st !== 200 && st !== 201) return;
            writePending(id, null);
            say('✅ הקלטה שנקטעה נשמרה ב-Google Drive: ' + e.name);
          });
        });
      });
    },

    // ------------------------------------------------------------- Resumable Google Drive Upload
    
    // ------------------------------------------------------------- Cloud Data & Settings Sync
    getLastSyncFormatted: function () {
      try {
        var t = parseInt(localStorage.getItem('itv_last_sync_time') || '0', 10);
        if (!t) return 'טרם בוצע סנכרון';
        var diff = Math.floor((Date.now() - t) / 1000);
        if (diff < 60) return 'זה עתה';
        if (diff < 3600) return 'לפני ' + Math.floor(diff / 60) + ' דקות';
        if (diff < 86400) return 'לפני ' + Math.floor(diff / 3600) + ' שעות';
        return new Date(t).toLocaleDateString('he-IL');
      } catch (e) {
        return 'טרם בוצע סנכרון';
      }
    },

    syncData: function (localPayload, onComplete, onError) {
      var user = GDrive.getUser();
      if (!user || !user.access_token) {
        if (onError) onError(new Error('משתמש אינו מחובר'));
        return;
      }

      GDrive.ensureFolder(user.access_token, function (fErr, folderId) {
        if (fErr || !folderId) {
          if (onError) onError(fErr || new Error('תיקייה לא נמצאה'));
          return;
        }

        var fileName = 'israel_tv_backup.json';
        var q = encodeURIComponent("name = '" + fileName + "' and '" + folderId + "' in parents and trashed = false");

        fetch('https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id,name,modifiedTime)', {
          headers: { 'Authorization': 'Bearer ' + user.access_token }
        })
        .then(jsonOk)
        .then(function (data) {
          if (data.files && data.files.length) {
            var fileId = data.files[0].id;
            // Fetch cloud data to compare timestamps
            fetch('https://www.googleapis.com/drive/v3/files/' + fileId + '?alt=media', {
              headers: { 'Authorization': 'Bearer ' + user.access_token }
            })
            .then(jsonOk)
            .then(function (cloudJson) {
              var cloudTime = (cloudJson && cloudJson.updatedAt) || 0;
              var localTime = (localPayload && localPayload.updatedAt) || 0;

              if (cloudTime > localTime) {
                // Cloud has newer data, apply to local
                localStorage.setItem('itv_last_sync_time', String(Date.now()));
                if (onComplete) onComplete(cloudJson);
              } else {
                // Local is newer or equal, update cloud file (the phone app keeps its profiles in the same file)
                if (cloudJson && cloudJson.phoneProfiles) localPayload.phoneProfiles = cloudJson.phoneProfiles;
                fetch('https://www.googleapis.com/upload/drive/v3/files/' + fileId + '?uploadType=media', {
                  method: 'PATCH',
                  headers: {
                    'Authorization': 'Bearer ' + user.access_token,
                    'Content-Type': 'application/json; charset=UTF-8'
                  },
                  body: JSON.stringify(localPayload)
                })
                .then(jsonOk)
                .then(function () {
                  localStorage.setItem('itv_last_sync_time', String(Date.now()));
                  if (onComplete) onComplete(null);
                })
                .catch(function (upErr) { if (onError) onError(upErr); });
              }
            })
            .catch(function (readErr) { if (onError) onError(readErr); });
          } else {
            // Create new backup file
            var metadata = {
              name: fileName,
              parents: [folderId],
              description: 'גיבוי נתוני משתמש, מועדפים והגדרות ישראל TV+',
              mimeType: 'application/json'
            };
            var boundary = '-------314159265358979323846';
            var delimiter = '\r\n--' + boundary + '\r\n';
            var close_delim = '\r\n--' + boundary + '--';
            var multipartBody = delimiter +
              'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
              JSON.stringify(metadata) +
              delimiter +
              'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
              JSON.stringify(localPayload) +
              close_delim;

            fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
              method: 'POST',
              headers: {
                'Authorization': 'Bearer ' + user.access_token,
                'Content-Type': 'multipart/related; boundary=' + boundary
              },
              body: multipartBody
            })
            .then(jsonOk)
            .then(function () {
              localStorage.setItem('itv_last_sync_time', String(Date.now()));
              if (onComplete) onComplete(null);
            })
            .catch(function (err) { if (onError) onError(err); });
          }
        })
        .catch(function (err) { if (onError) onError(err); });
      });
    },

    uploadFileToDrive: function (accessToken, folderId, name, blob, onProgress, onDone, onError) {
      var metadata = {
        name: name,
        parents: [folderId],
        description: 'הוקלט באמצעות ישראל TV+ | איכות שידור מלאה',
        mimeType: blob.type || 'video/mp4'
      };

      // 1. Resumable Upload Session
      fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + accessToken,
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Type': blob.type || 'video/mp4'
        },
        body: JSON.stringify(metadata)
      })
      .then(function (initRes) {
        if (!initRes.ok) throw new Error('Failed to initiate Drive upload: ' + initRes.status);
        var uploadUrl = initRes.headers.get('Location');
        if (!uploadUrl) throw new Error('No upload URL returned by Drive API');

        // 2. Upload binary payload
        var xhr = new XMLHttpRequest();
        xhr.open('PUT', uploadUrl, true);
        xhr.setRequestHeader('Content-Type', blob.type || 'video/mp4');

        xhr.upload.onprogress = function (e) {
          if (e.lengthComputable && onProgress) {
            var pct = Math.round((e.loaded / e.total) * 100);
            onProgress(pct, pct + '%');
          }
        };

        xhr.onload = function () {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              var resJson = JSON.parse(xhr.responseText);
              if (onDone) onDone(resJson);
            } catch (je) {
              if (onDone) onDone({ success: true, name: name });
            }
          } else {
            if (onError) onError(new Error('Upload failed: ' + xhr.status));
          }
        };

        xhr.onerror = function (err) {
          if (onError) onError(err);
        };

        xhr.send(blob);
      })
      .catch(function (err) {
        if (onError) onError(err);
      });
    }
  };

  // An access token lives for an hour: everything that talks to Drive renews it first
  function withFreshToken(name, errorArg) {
    var inner = GDrive[name];
    GDrive[name] = function () {
      var args = arguments;
      GDrive.ensureToken(function (err) {
        if (err) {
          if (args[errorArg]) args[errorArg](err);
          else GDrive.reportAuthError(err);
          return;
        }
        inner.apply(GDrive, args);
      });
    };
  }
  withFreshToken('openRecording', 2);
  withFreshToken('listRecordings', 0);
  withFreshToken('recordVodEpisode', 4);
  withFreshToken('recordLiveStream', 4);
  withFreshToken('syncData', 2);

  window.GDrive = GDrive;
})(window);

