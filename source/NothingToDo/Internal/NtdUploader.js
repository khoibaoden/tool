#!/usr/bin/env node
'use strict';

// NOTHINGTODO uploader helper, invoked by PlaceAutoUploader / ModelAutoUploader.
//
//   node NtdUploader.js --kind place|model --file <path> --cookie <.ROBLOSECURITY>
//                       [--name <display>] [--proxy <host:port|user:pass@host:port>]
//
// Prints one line on success:  <assetId> <url>

const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const tls = require('tls');
const crypto = require('crypto');

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith('--')) continue;
    const key = k.slice(2);
    if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
      out[key] = argv[++i];
    } else {
      out[key] = 'true';
    }
  }
  return out;
}

function parseProxyUrl(raw) {
  if (!raw || !raw.trim()) return null;
  let line = raw.trim();
  if (!line.includes('://')) line = 'http://' + line;
  return new URL(line);
}

function openProxiedTlsSocket(proxyUrl, targetHost, targetPort) {
  return new Promise((resolve, reject) => {
    const pPort = Number(proxyUrl.port) || 8080;
    const headers = {
      Host: `${targetHost}:${targetPort}`,
    };
    if (proxyUrl.username || proxyUrl.password) {
      const auth = `${decodeURIComponent(proxyUrl.username)}:${decodeURIComponent(proxyUrl.password)}`;
      headers['Proxy-Authorization'] = 'Basic ' + Buffer.from(auth).toString('base64');
    }
    const req = http.request({
      host: proxyUrl.hostname,
      port: pPort,
      method: 'CONNECT',
      path: `${targetHost}:${targetPort}`,
      headers,
      timeout: 20000,
    });
    req.on('connect', (res, socket) => {
      if (res.statusCode !== 200) {
        socket.destroy();
        return reject(new Error(`proxy CONNECT HTTP ${res.statusCode}`));
      }
      const tlsSock = tls.connect({
        socket,
        servername: targetHost,
      });
      tlsSock.on('error', reject);
      resolve(tlsSock);
    });
    req.on('timeout', () => {
      req.destroy(new Error('proxy CONNECT timeout'));
    });
    req.on('error', reject);
    req.end();
  });
}

async function request(options, body, proxyStr) {
  const proxyUrl = parseProxyUrl(proxyStr);
  const reqOpts = { ...options };
  let transport = https;
  if (proxyUrl) {
    const sock = await openProxiedTlsSocket(proxyUrl, options.hostname, options.port || 443);
    const proxyAgent = new http.Agent({ keepAlive: false });
    proxyAgent.createConnection = () => sock;
    reqOpts.agent = proxyAgent;
    reqOpts.port = options.port || 443;
    transport = http;
  }
  return new Promise((resolve, reject) => {
    const req = transport.request(reqOpts, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve({ status: res.statusCode, headers: res.headers, body: text });
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function csrf(cookie, proxy) {
  const res = await request(
    {
      hostname: 'auth.roblox.com',
      path: '/v1/authentication-ticket',
      method: 'POST',
      headers: {
        'User-Agent': UA,
        Cookie: `.ROBLOSECURITY=${cookie}`,
        'Content-Type': 'application/json',
        'Content-Length': 0,
      },
    },
    null,
    proxy
  );
  return res.headers['x-csrf-token'] || '';
}

function sanitizeHeaderVal(val) {
  return String(val || '').replace(/[\r\n"]/g, '');
}

function multipart(fields, fileField, filePath) {
  const boundary = '----NtdUpload' + crypto.randomBytes(12).toString('hex');
  const parts = [];
  for (const [k, v] of Object.entries(fields)) {
    parts.push(
      `--${boundary}\r\nContent-Disposition: form-data; name="${sanitizeHeaderVal(k)}"\r\n\r\n${v}\r\n`
    );
  }
  const name = sanitizeHeaderVal(path.basename(filePath));
  const content = fs.readFileSync(filePath);
  parts.push(
    `--${boundary}\r\nContent-Disposition: form-data; name="${sanitizeHeaderVal(fileField)}"; ` +
      `filename="${name}"\r\nContent-Type: application/octet-stream\r\n\r\n`
  );
  const tail = `\r\n--${boundary}--\r\n`;
  return {
    body: Buffer.concat([Buffer.from(parts.join(''), 'utf8'), content, Buffer.from(tail, 'utf8')]),
    contentType: `multipart/form-data; boundary=${boundary}`,
  };
}

async function uploadWithRetry(host, fields, cookie, filePath, proxy, urlPrefix) {
  let token = await csrf(cookie, proxy);
  const { body, contentType } = multipart(fields, 'file', filePath);

  const send = (tok) =>
    request(
      {
        hostname: host,
        path: '/data/upload',
        method: 'POST',
        headers: {
          'User-Agent': UA,
          Cookie: `.ROBLOSECURITY=${cookie}`,
          'X-CSRF-Token': tok,
          'Content-Type': contentType,
          'Content-Length': body.length,
        },
      },
      body,
      proxy
    );

  let res = await send(token);
  if (res.status === 403 && res.headers['x-csrf-token']) {
    token = res.headers['x-csrf-token'];
    res = await send(token);
  }
  if (res.status !== 200) {
    throw new Error(`data/upload http ${res.status}: ${res.body.slice(0, 200)}`);
  }
  const json = JSON.parse(res.body);
  const id = json.assetId || (json.data && json.data[0] && json.data[0].assetId);
  if (!id) throw new Error('no assetId in upload response');
  return { id, url: `${urlPrefix}${id}` };
}

async function uploadPlace(cookie, filePath, displayName, proxy) {
  return uploadWithRetry(
    'data.roblox.com',
    {
      name: displayName || path.basename(filePath, '.rbxl'),
      description: '',
      isPublic: 'false',
    },
    cookie,
    filePath,
    proxy,
    'https://www.roblox.com/games/'
  );
}

async function uploadModel(cookie, filePath, displayName, proxy) {
  return uploadWithRetry(
    'data.roblox.com',
    {
      name: displayName || path.basename(filePath, '.rbxm'),
      description: '',
      assetType: '10',
    },
    cookie,
    filePath,
    proxy,
    'https://www.roblox.com/library/'
  );
}

(async () => {
  const args = parseArgs(process.argv);
  if (!args.kind || !args.file || !args.cookie) {
    console.error('usage: NtdUploader.js --kind place|model --file <path> --cookie <value> [--proxy <host:port>]');
    process.exit(2);
  }
  if (args.kind !== 'place' && args.kind !== 'model') {
    console.error(`invalid --kind "${args.kind}": expected place or model`);
    process.exit(2);
  }
  if (!fs.existsSync(args.file)) {
    console.error(`file not found: ${args.file}`);
    process.exit(3);
  }
  try {
    const fn = args.kind === 'place' ? uploadPlace : uploadModel;
    const { id, url } = await fn(args.cookie, args.file, args.name, args.proxy);
    console.log(`${id} ${url}`);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
})();
