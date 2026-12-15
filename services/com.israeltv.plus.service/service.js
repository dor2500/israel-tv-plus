const Service = require('webos-service');
const http = require('http');
const https = require('https');
const urlMod = require('url');

const service = new Service('com.israeltv.plus.service');
const PORT = 48123;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36';
let server = null;

function fetchUrl(target, extraHeaders, redirects) {
  redirects = redirects || 0;
  return new Promise(function (resolve, reject) {
    if (redirects > 5) return reject(new Error('Too many redirects'));
    var parsed = urlMod.parse(target);
    var lib = parsed.protocol === 'https:' ? https : http;
    var hdrs = Object.assign({ 'User-Agent': UA }, extraHeaders || {});
    if (parsed.hostname && (parsed.hostname.indexOf('2lacasaba') !== -1 || parsed.hostname.indexOf('hamalsport') !== -1)) {
      hdrs.Referer = 'https://hamalsport.tv/';
      hdrs.Origin = 'https://hamalsport.tv';
    }
    var req = lib.request({
      hostname: parsed.hostname,
      port: parsed.port,
      path: parsed.path,
      method: 'GET',
      headers: hdrs,
      rejectUnauthorized: false,
      timeout: 10000
    }, function (res) {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        var next = urlMod.resolve(target, res.headers.location);
        res.resume();
        return resolve(fetchUrl(next, extraHeaders, redirects + 1));
      }
      var chunks = [];
      res.on('data', function (c) { chunks.push(c); });
      res.on('end', function () {
        resolve({ status: res.statusCode, headers: res.headers, finalUrl: target, body: Buffer.concat(chunks) });
      });
    });
    req.on('error', reject);
    req.on('timeout', function () { req.destroy(new Error('timeout')); });
    req.end();
  });
}

function corsHeaders(extra) {
  return Object.assign({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': '*'
  }, extra || {});
}

function startProxy() {
  if (server) return PORT;
  server = http.createServer(async function (req, res) {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, corsHeaders());
      return res.end();
    }
    var u = urlMod.parse(req.url, true);
    if (u.pathname === '/ping') {
      res.writeHead(200, corsHeaders({ 'Content-Type': 'application/json' }));
      return res.end(JSON.stringify({ ok: true, port: PORT }));
    }
    if (u.pathname === '/charlton') {
      var slug = String(u.query.slug || 'yes-1').replace(/[^a-z0-9_-]/gi, '');
      try {
        var r = await fetchUrl('https://hamalsport.tv/kanal-izle/' + slug, { Accept: 'text/html,*/*' });
        var html = r.body.toString('utf8').replace(/\\\//g, '/');
        var m = html.match(/https?:\/\/[^\s"'<>]*2lacasaba\.site\/[^\s"'<>]+/i);
        if (m && m[0]) {
          var fresh = m[0].replace(/&amp;/g, '&').replace('mono.css', 'index.m3u8');
          res.writeHead(200, corsHeaders({ 'Content-Type': 'application/json' }));
          return res.end(JSON.stringify({ ok: true, raw: fresh, url: 'http://127.0.0.1:' + PORT + '/hls?u=' + encodeURIComponent(fresh) }));
        }
        res.writeHead(404, corsHeaders({ 'Content-Type': 'application/json' }));
        return res.end(JSON.stringify({ ok: false, error: 'not_found' }));
      } catch (e) {
        res.writeHead(502, corsHeaders({ 'Content-Type': 'application/json' }));
        return res.end(JSON.stringify({ ok: false, error: String(e) }));
      }
    }
    if (u.pathname === '/hls') {
      var target = u.query.u;
      if (!target) {
        res.writeHead(400, corsHeaders());
        return res.end('missing u');
      }
      try {
        var out = await fetchUrl(target, {});
        var ct = (out.headers['content-type'] || '').toLowerCase();
        var bodyTxt = '';
        var isM3u = ct.indexOf('mpegurl') !== -1 || target.indexOf('.m3u8') !== -1;
        if (isM3u) {
          bodyTxt = out.body.toString('utf8');
          if (bodyTxt.indexOf('#EXTM3U') !== -1) {
            var base = out.finalUrl;
            var rewritten = bodyTxt.split(/\r?\n/).map(function (line) {
              var t = line.trim();
              if (!t) return line;
              if (t.charAt(0) === '#') {
                return line.replace(/URI="([^"]+)"/g, function (_, uri) {
                  var abs = urlMod.resolve(base, uri);
                  return 'URI="http://127.0.0.1:' + PORT + '/hls?u=' + encodeURIComponent(abs) + '"';
                });
              }
              var absSeg = urlMod.resolve(base, t);
              return 'http://127.0.0.1:' + PORT + '/hls?u=' + encodeURIComponent(absSeg);
            }).join('\n');
            res.writeHead(out.status, corsHeaders({ 'Content-Type': 'application/vnd.apple.mpegurl', 'Cache-Control': 'no-cache' }));
            return res.end(rewritten);
          }
        }
        res.writeHead(out.status, corsHeaders({ 'Content-Type': out.headers['content-type'] || 'application/octet-stream' }));
        return res.end(out.body);
      } catch (e) {
        res.writeHead(502, corsHeaders());
        return res.end(String(e));
      }
    }
    res.writeHead(404, corsHeaders());
    res.end('not found');
  });
  server.listen(PORT, '127.0.0.1');
  return PORT;
}

var subTimer = null;
service.register('start', function (message) {
  try {
    var port = startProxy();
    message.respond({ returnValue: true, port: port, subscribed: !!message.isSubscription });
    if (message.isSubscription && !subTimer) {
      subTimer = setInterval(function () {
        try { message.respond({ returnValue: true, port: port, alive: true }); } catch (e) { }
      }, 15000);
    }
  } catch (e) {
    message.respond({ returnValue: false, errorText: String(e) });
  }
}, function () {
  if (subTimer) { clearInterval(subTimer); subTimer = null; }
});

service.register('ping', function (message) {
  message.respond({ returnValue: true, running: !!server, port: PORT });
});
