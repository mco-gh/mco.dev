// node build/test.mjs          synthetic voices, where the right answer is known
// node build/test.mjs --say    also macOS text-to-speech voices saying real words (silent)
// For each voice: how its own vowels are judged, and how often a different vowel
// is wrongly accepted as the target.
import { pitch, rms, median } from '../formants.js';
import { VOWELS, calibrate, judge } from '../vowels.js';
import { synth } from '../synth.js';
import { execFile } from 'node:child_process';
import { readFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { tmpdir, availableParallelism } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile), FS = 48000, LEN = 2048, self = fileURLToPath(import.meta.url);
let seed = 1;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const cut = (x, from = 0, to = x.length, hop = 1024) => {
  const out = [];
  for (let i = from; i + LEN <= to; i += hop) out.push(x.subarray(i, i + LEN));
  return out;
};

function speaker(name, framesFor) {
  const fr = Object.fromEntries(VOWELS.map(v => [v.id, framesFor(v)]));
  const cal = calibrate(fr.heed, fr.hod, FS);
  if (!cal) return `${name.padEnd(20)} CALIBRATION FAILED`;
  const own = { close: 0, unsure: 0, notyet: 0 }, notes = [];
  let accepted = 0;
  for (const said of VOWELS) {
    const f0 = median(fr[said.id].map(x => pitch(x, FS).f0));
    for (const want of VOWELS) {
      const j = judge(fr[said.id], FS, want, cal, f0);
      if (said === want) { own[j.verdict]++; if (j.verdict !== 'close') notes.push(`${said.id}:${j.verdict}${j.f ? '~' + j.heard.id : ''}`); }
      else if (j.verdict === 'close') { accepted++; notes.push(`${said.id}=>${want.id}`); }
    }
  }
  return `${name.padEnd(20)} band ${cal.ceiling} scale ${cal.scale.toFixed(2)} misfit ${cal.misfit.toFixed(2)}${cal.ok ? '' : ' REJECTED'} | own: close ${own.close} unsure ${own.unsure} notyet ${own.notyet} | wrong accepted ${accepted}/56 | ${notes.join(' ')}`;
}

if (process.argv[2] === '--voice') {
  const [,,, voice, dir] = process.argv, slug = voice.replace(/\W/g, '');
  console.log(speaker(voice.replace(' (English (US))', ''), read));
  function read(v) {
    const b = readFileSync(join(dir, `${slug}-${v.id}.wav`)), at = b.indexOf('data') + 8, x = new Float32Array((b.length - at) >> 1);
    for (let i = 0; i < x.length; i++) x[i] = b.readInt16LE(at + 2 * i) / 32768;
    const fr = cut(x, 0, x.length, 512), loud = Math.max(...fr.map(rms));
    const on = fr.filter(q => rms(q) > loud * 0.35 && pitch(q, FS).strength > 0.5), n = on.length;
    return on.slice(Math.floor(n * 0.25), Math.ceil(n * 0.65)); // away from the consonants
  }
} else {
  for (const [who, f0s] of [['men', [90, 120, 160]], ['women', [180, 220, 270]]])
    for (const f0 of f0s) console.log(speaker(`synthetic ${who} ${f0}`, v => cut(synth(v[who], { f0, noise: 0.02, random }), 6000, 28000)));
  if (process.argv.includes('--say')) {
    const us = n => `${n} (English (US))`;
    const groups = { 'used while tuning': ['Samantha', 'Fred', 'Kathy', 'Ralph'], 'held out': ['Eddy', 'Flo', 'Reed', 'Rocko', 'Sandy', 'Shelley', 'Grandma', 'Grandpa'].map(us).concat('Junior') };
    const dir = join(tmpdir(), 'vowels-say-cache'); // clips are kept, so later runs are quick
    mkdirSync(dir, { recursive: true });
    const jobs = Object.values(groups).flat(), out = {};
    await Promise.all(Array.from({ length: Math.max(2, Math.min(8, availableParallelism() - 2)) }, async () => {
      for (let voice; (voice = jobs.shift());) {
        for (const v of VOWELS) {
          const file = join(dir, `${voice.replace(/\W/g, '')}-${v.id}.wav`), part = file.replace('.wav', '.part.wav');
          if (existsSync(file)) continue;
          await run('say', ['-v', voice, '-r', '110', '--data-format=LEI16@48000', '-o', part, v.word]);
          renameSync(part, file);
        }
        out[voice] = (await run(process.execPath, [self, '--voice', voice, dir])).stdout.trim();
      }
    }));
    for (const [g, list] of Object.entries(groups)) console.log(`\n-- ${g}\n` + list.map(v => out[v]).join('\n'));
  }
}
