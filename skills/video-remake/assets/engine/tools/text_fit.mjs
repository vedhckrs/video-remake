// Text-fit probe runner (called by skills/video-remake/scripts/text_fit.py; run from the engine folder).
//   node tools/text_fit.mjs <compositionId> <out.jsonl> [--every 6] [--from 0] [--to N] [--gl angle]
// Bundles once, renders every Nth frame tiny (scale 0.1, the pixels are thrown away) with inputProps
// {textProbe: true}, and writes each frame's `TEXTFIT {...}` console line (kit/textprobe.tsx) to out.jsonl.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';

const [id, outFile, ...rest] = process.argv.slice(2);
if (!id || !outFile) {
  console.error('usage: text_fit.mjs <compositionId> <out.jsonl> [--every 6] [--from F] [--to F] [--gl angle]');
  process.exit(2);
}
const opt = (k, d) => {
  const i = rest.indexOf(`--${k}`);
  return i >= 0 ? rest[i + 1] : d;
};
const every = Number(opt('every', 6));
const gl = opt('gl', null);
const root = process.cwd();
const inputProps = {textProbe: true};

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const composition = await selectComposition({serveUrl, id, inputProps, ...(gl ? {chromiumOptions: {gl}} : {})});
const from = Math.max(0, Number(opt('from', 0)));
const to = Math.min(composition.durationInFrames - 1, Number(opt('to', composition.durationInFrames - 1)));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'textfit-'));
const out = fs.createWriteStream(outFile);
let lines = 0;
let errs = 0;
await renderFrames({
  composition,
  serveUrl,
  inputProps,
  outputDir: tmp,
  imageFormat: 'jpeg',
  jpegQuality: 20,
  scale: 0.1,
  everyNthFrame: every,
  frameRange: [from, to],
  concurrency: Math.max(1, Math.floor(os.cpus().length / 2)),
  ...(gl ? {chromiumOptions: {gl}} : {}),
  onStart: ({frameCount}) => console.log(`[text_fit] probing ${frameCount} frames (${from}-${to}, every ${every})`),
  onFrameUpdate: (done) => {
    if (done % 100 === 0) console.log(`[text_fit] ${done} frames`);
  },
  onBrowserLog: (log) => {
    const t = log.text ?? '';
    if (t.startsWith('TEXTFIT ')) {
      out.write(t.slice(8) + '\n');
      lines++;
    } else if (t.startsWith('TEXTFIT_ERR ')) {
      errs++;
      if (errs < 5) console.error('[text_fit] probe error', t.slice(12));
    }
  },
});
out.end();
fs.rmSync(tmp, {recursive: true, force: true});
console.log(`[text_fit] ${lines} probe lines -> ${outFile}${errs ? ` (${errs} probe errors)` : ''}`);
