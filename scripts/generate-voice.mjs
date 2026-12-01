// Generates the spoken exercise guidance as audio files with OpenAI text-to-speech.
//
//   node scripts/generate-voice.mjs --samples        short sample in several voices → dist/audio/samples/
//   node scripts/generate-voice.mjs --voice ash      every clip in one voice → dist/audio/*.m4a + dist/audio/manifest.js
//
// Clips are compressed to 40 kbps mono AAC (.m4a) with macOS afconvert, about a
// third of the size of OpenAI's MP3 output, so phones download far less.
//
// The API key is read from OPENAI_API_KEY or from a .env file in the project root
// (gitignored). Clips whose text hasn't changed are skipped on later runs.
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const MODEL = 'gpt-4o-mini-tts';
const STYLE = 'A calm, warm, encouraging movement coach. Clear British English, unhurried pace, short natural pauses between sentences. Friendly but not cheesy.';
const SAMPLE_VOICES = ['coral', 'sage', 'nova', 'ash', 'ballad', 'fable'];
const OUT = 'dist/audio';

const args = process.argv.slice(2), arg = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
let key = process.env.OPENAI_API_KEY;
if (!key && fs.existsSync('.env')) key = (fs.readFileSync('.env', 'utf8').match(/^OPENAI_API_KEY=(.+)$/m) || [])[1]?.trim();
if (!key) { console.error('No OpenAI API key found. Put OPENAI_API_KEY=... in .env (see README).'); process.exit(1); }

async function tts(text, voice) {
  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({model: MODEL, voice, input: text, instructions: STYLE, response_format: 'mp3'}),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return Buffer.from(await res.arrayBuffer());
}

// The exact phrases the app speaks (keep in sync with voiceClips() in dist/voice.js).
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync('dist/data.js', 'utf8') + fs.readFileSync('dist/voice.js', 'utf8') + ';this.CLIPS=voiceClips(EXERCISES)', ctx);
const clips = ctx.CLIPS;

// MP3 from OpenAI → small mono AAC file.
function compress(mp3, outFile) {
  const tmp = path.join(os.tmpdir(), `movement-voice-${process.pid}.mp3`);
  fs.writeFileSync(tmp, mp3);
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '40000', '-c', '1', tmp, outFile]);
  fs.rmSync(tmp, {force: true});
}

if (args.includes('--samples')) {
  const text = clips.find(c => c.key === 'march-regular').text;
  fs.mkdirSync(`${OUT}/samples`, {recursive: true});
  for (const voice of SAMPLE_VOICES) {
    fs.writeFileSync(`${OUT}/samples/${voice}.mp3`, await tts(text, voice));
    console.log('sample', voice);
  }
  process.exit(0);
}

const voice = arg('--voice');
if (!voice) { console.error('Choose a voice: --voice <name>, or run --samples first.'); process.exit(1); }
fs.mkdirSync(OUT, {recursive: true});
const manifestFile = `${OUT}/manifest.js`, old = {};
if (fs.existsSync(manifestFile)) Object.assign(old, JSON.parse(fs.readFileSync(manifestFile, 'utf8').replace(/^[^{]*/, '').replace(/;\s*$/, '')).clips);
const manifest = {voice, model: MODEL, clips: {}};
let made = 0, chars = 0;
for (const c of clips) {
  const hash = createHash('sha256').update(voice + '|' + STYLE + '|' + c.text).digest('hex').slice(0, 12), file = `${c.key}.m4a`;
  if (!(old[c.key] === hash && fs.existsSync(`${OUT}/${file}`))) {
    compress(await tts(c.text, voice), `${OUT}/${file}`);
    made++; chars += c.text.length;
    process.stdout.write(`\r${made} generated (${c.key})        `);
  }
  manifest.clips[c.key] = hash;
}
fs.writeFileSync(manifestFile, `const VOICE_MANIFEST=${JSON.stringify(manifest)};\n`);
console.log(`\nDone: ${made} new clips (${chars} characters), ${clips.length} total, voice ${voice}.`);
