// Connects the site to your Spotify account. Run `pnpm spotify:login` once, and again every
// 6 months when Spotify's permission runs out.
//
// It asks for your Spotify app's Client ID and Client Secret, opens Spotify so you can approve,
// and creates the "Song pond" playlist the first time. Everything is saved in .env, and on a Mac
// also copied so you can paste it into Netlify.
import { execFile, execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';

// Has to match the redirect URI in your Spotify app exactly.
const REDIRECT_URI = 'http://127.0.0.1:8888/callback';
const SCOPES = 'user-read-currently-playing user-read-recently-played user-top-read playlist-modify-public';

if (existsSync('.env')) process.loadEnvFile('.env');
const id = await setting('SPOTIFY_CLIENT_ID', 'Client ID');
const secret = await setting('SPOTIFY_CLIENT_SECRET', 'Client Secret');

/** Reads a value from .env, or asks for it until it looks right and saves it there. */
async function setting(name, label) {
  const looksRight = (value) => /^[0-9a-f]{32}$/.test(value ?? '');
  let value = process.env[name];
  while (!looksRight(value)) {
    // What you type or paste stays off the screen.
    process.stdout.write(`${label} (from your app on developer.spotify.com/dashboard, hidden as you paste): `);
    const hidden = new Writable({ write: (chunk, encoding, done) => done() });
    const prompt = createInterface({ input: process.stdin, output: hidden, terminal: process.stdin.isTTY });
    prompt.on('SIGINT', () => process.exit(1));
    value = (await prompt.question('')).trim();
    prompt.close();
    console.log(
      looksRight(value)
        ? 'Got it.'
        : `That was ${value.length} characters${value.includes('://') ? ' and looks like a link' : ''}. The ${label} is 32 letters and numbers. Copy it and paste again.\n`,
    );
  }
  if (process.env[name] !== value) saveToEnv(name, value);
  return value;
}

const state = randomBytes(16).toString('hex');
const loginUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams({
  response_type: 'code',
  client_id: id,
  scope: SCOPES,
  redirect_uri: REDIRECT_URI,
  state,
})}`;

async function requestToken(body) {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${btoa(`${id}:${secret}`)}` },
    body: new URLSearchParams(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error_description ?? result.error ?? `Spotify answered ${response.status}`);
  return result;
}

async function createPond(accessToken) {
  const response = await fetch('https://api.spotify.com/v1/me/playlists', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Song pond', description: 'Songs people left for me at promax.dev/music', public: true }),
  });
  if (!response.ok) throw new Error(`Spotify answered ${response.status} when creating the playlist. Your account needs Premium.`);
  return (await response.json()).id;
}

/** Copies the four values Netlify needs. Returns false where that isn't possible. */
function copyForNetlify() {
  const lines = readFileSync('.env', 'utf8').split('\n').filter((line) => line.startsWith('SPOTIFY_'));
  try {
    execFileSync('pbcopy', { input: lines.join('\n') });
    return true;
  } catch {
    return false;
  }
}

function saveToEnv(name, value) {
  process.env[name] = value;
  const lines = existsSync('.env') ? readFileSync('.env', 'utf8').trimEnd().split('\n') : [];
  const index = lines.findIndex((line) => line.startsWith(`${name}=`));
  if (index >= 0) lines[index] = `${name}=${value}`;
  else lines.push(`${name}=${value}`);
  writeFileSync('.env', `${lines.join('\n')}\n`, { mode: 0o600 });
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, REDIRECT_URI);
  if (url.pathname !== '/callback') return response.writeHead(404).end();

  let message;
  try {
    if (url.searchParams.get('state') !== state) throw new Error('This reply is not from the login you just started.');
    if (url.searchParams.has('error')) throw new Error(`Spotify said: ${url.searchParams.get('error')}`);

    const first = await requestToken({
      grant_type: 'authorization_code',
      code: url.searchParams.get('code'),
      redirect_uri: REDIRECT_URI,
    });
    // Use it once, to be sure it works before you copy it to Netlify.
    const second = await requestToken({ grant_type: 'refresh_token', refresh_token: first.refresh_token });
    saveToEnv('SPOTIFY_REFRESH_TOKEN', second.refresh_token ?? first.refresh_token);
    if (second.refresh_token && second.refresh_token !== first.refresh_token) {
      console.warn('Spotify replaced the token as soon as it was used, so a copy in Netlify would stop working. The function needs somewhere to store new tokens.');
    }

    if (!process.env.SPOTIFY_POND_PLAYLIST_ID) {
      saveToEnv('SPOTIFY_POND_PLAYLIST_ID', await createPond(second.access_token));
    }

    const expires = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000);
    message = 'Connected. You can close this tab.';
    console.log(`Connected, and saved in .env.
${copyForNetlify() ? 'The four values are copied. In Netlify' : 'Copy the four SPOTIFY_ lines from .env. In Netlify'}, open Environment variables, choose Import from a .env file, and paste.
Run this again before ${expires.toDateString()}.`);
  } catch (error) {
    message = `Not connected. ${error.message}`;
    if (error.message.toLowerCase().includes('invalid client') || error.message === 'invalid_client') {
      message += '. Spotify refused the Client Secret. Delete SPOTIFY_CLIENT_SECRET from .env and run this again.';
    }
    console.error(message);
    process.exitCode = 1;
  }
  response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }).end(message);
  server.close();
});

server.listen(8888, '127.0.0.1', () => {
  console.log(`Approve access in your browser. If it didn't open, go to:\n${loginUrl}\n`);
  if (process.platform === 'darwin') execFile('open', [loginUrl], () => {});
});
