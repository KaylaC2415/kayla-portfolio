import { spawn, spawnSync } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';

const directory = dirname(fileURLToPath(import.meta.url));
const repo = dirname(directory);
const work = resolve(directory,'.render');
const require = createRequire(import.meta.url);
const playwrightPath = process.env.PORTFOLIO_PLAYWRIGHT || resolve(homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');
const { chromium } = require(playwrightPath);
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ffmpeg = args => {
  const result = spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'});
  if (result.status !== 0) throw new Error('FFmpeg failed');
};
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.avif':'image/avif'};
const origin = 'https://film.portfolio.test';
const fps = 60;
const length = 23;
await mkdir(resolve(work,'handoff'),{recursive:true});
await mkdir(resolve(work,'arcade'),{recursive:true});
ffmpeg(['-i',resolve(repo,'assets/event-content-workspace/c1W4wfH3EgnnlxAiH7XaqL1K6HE.mp4'),'-vf','fps=30,scale=1620:-2','-q:v','2',resolve(work,'handoff/%04d.jpg')]);
ffmpeg(['-i',resolve(directory,'media/light-it-out-magfest.mp4'),'-q:v','2',resolve(work,'arcade/%04d.jpg')]);
const browser = await chromium.launch({executablePath:chrome,headless:true,args:['--disable-background-networking']});
const context = await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1.5,reducedMotion:'reduce'});
await context.route(origin+'/**',async route => {
  const path = resolve(repo,'.'+decodeURIComponent(new URL(route.request().url()).pathname));
  if (!path.startsWith(repo+'/')) return route.abort();
  try {
    await route.fulfill({body:await readFile(path),contentType:mime[extname(path)] || 'application/octet-stream'});
  } catch {
    await route.fulfill({status:404,body:''});
  }
});
async function openPage() {
  const page = await context.newPage();
  page.on('pageerror',error=>console.error(error));
  await page.goto(origin+'/portfolio-teaser/film.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.filmReady,{},{timeout:30000});
  return page;
}
async function draw(page,time) {
  const source = 1 + Math.round((.7 + Math.max(0,time - 3.5) * 1.34) * 30);
  const arcade = 1 + Math.min(134,Math.max(0,Math.floor((time - 15) * 30)));
  await page.evaluate(([time,source,arcade])=>window.renderFrame(time,source,arcade),[time,source,arcade]);
  return page.screenshot({type:'jpeg',quality:96,animations:'allow'});
}
try {
  const argumentsList = process.argv.slice(2);
  const selection = argumentsList.find(value=>value.startsWith('--shots='))?.slice(8).split(',').map(Number);
  const samples = argumentsList.filter(value=>!value.startsWith('--shots='));
  if (samples.length) {
    const page = await openPage();
    const { writeFile } = await import('node:fs/promises');
    for (const value of samples) await writeFile(resolve(work,'frame-'+value+'.jpg'),await draw(page,Number(value)));
  } else {
    const ranges = [[0,210],[210,480],[480,660],[660,900],[900,1170],[1170,1380]];
    const queue = ranges.map(([start,end],index)=>({start,end,index})).filter(shot=>!selection || selection.includes(shot.index+1));
    if (!queue.length) throw new Error('No selected shots');
    await Promise.all(Array.from({length:Math.min(3,queue.length)},async () => {
      const page = await openPage();
      while(queue.length) {
        const {start,end,index} = queue.shift();
        const output = resolve(work,'part-'+index+'.mp4');
        const encoder = spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','17','-vf','scale=out_color_matrix=bt709','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-pix_fmt','yuv420p',output],{stdio:['pipe','ignore','inherit']});
        const complete = once(encoder,'close');
        for(let frame=start;frame<end;frame++) {
          if(!encoder.stdin.write(await draw(page,frame/fps))) await once(encoder.stdin,'drain');
        }
        encoder.stdin.end();
        if ((await complete)[0] !== 0) throw new Error('Encoding shot '+index+' failed');
        console.log('Shot '+(index+1)+' complete');
      }
    }));
    const { writeFile } = await import('node:fs/promises');
    const playlist = resolve(work,'parts.txt');
    await writeFile(playlist,ranges.map((_,i)=>"file 'part-"+i+".mp4'").join('\n')+'\n');
    ffmpeg(['-f','concat','-safe','0','-i',playlist,'-t',String(length),'-c','copy','-movflags','+faststart',resolve(directory,'portfolio-teaser.mp4')]);
  }
} finally {
  await browser.close();
}
