// Parse untrusted documents off the assistant event loop, one file per worker.
import { parentPort, workerData } from 'node:worker_threads';
import yauzl from 'yauzl';
import { DOMParser } from 'linkedom';

function slides(bytes) {
  return new Promise((resolve, reject) => {
    yauzl.fromBuffer(bytes, {lazyEntries:true}, (error, zip) => {
      if (error) return reject(error);
      const pages = [];
      let total = 0;
      zip.on('error', reject);
      zip.on('end', () => resolve(pages.sort((a,b) => a.number-b.number)));
      zip.on('entry', entry => {
        const slide = /^ppt\/slides\/slide(\d{1,6})\.xml$/.exec(entry.fileName);
        if (!slide) return zip.readEntry();
        total += entry.uncompressedSize;
        if (total > 24_000_000 || entry.uncompressedSize > 2_000_000 || pages.length >= 500)
          return reject(Error('Slide limit'));
        zip.openReadStream(entry, async (err, stream) => {
          if (err) return reject(err);
          try {
            const chunks = [];
            for await (const chunk of stream) chunks.push(chunk);
            const xml = new DOMParser().parseFromString(Buffer.concat(chunks).toString('utf8'), 'text/xml');
            const text = Array.from(xml.getElementsByTagName('a:t'), n => n.textContent).join(' ');
            pages.push({number:Number(slide[1]), text});
            zip.readEntry();
          } catch (e) { reject(e); }
        });
      });
      zip.readEntry();
    });
  });
}

async function read({data, ext}) {
  if (ext === 'pptx') return slides(Buffer.from(data));
  let text;
  if (ext === 'pdf') {
    const {extractText} = await import('unpdf');
    ({text} = await extractText(data, {mergePages:false}));
  } else {
    text = Buffer.from(data).toString('utf8').match(/[\s\S]{1,2400}/g) || [];
  }
  return text.map((text, i) => ({number:i + 1, text}));
}
const pages = await read(workerData);
let budget = 1_000_000;
const output = [];
for (const {number,text} of pages) {
  const clean = text.replace(/\s+/g,' ').trim();
  if (!clean) continue;
  output.push({number, text:clean.slice(0,budget)});
  if ((budget -= clean.length) <= 0) break;
}
parentPort.postMessage(output);
