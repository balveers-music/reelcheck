const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const src=readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const moduleObject={exports:{}};vm.runInNewContext(src,{module:moduleObject,Blob,Uint8Array,DataView,Float32Array,console});
const q=moduleObject.exports;
function box(type,body){const b=Buffer.alloc(8);b.writeUInt32BE(body.length+8);b.write(type,4);return Buffer.concat([b,body]);}
function track(kind){const h=Buffer.alloc(12);h.write(kind,8);return box('trak',box('mdia',box('hdlr',h)));}
(async()=>{
assert.equal(q.timecode('00:01:30,250'),90.25);
assert.equal(q.timecode('01:30.250'),90.25);
assert(Number.isNaN(q.timecode('00:70:00,000')));
let c=q.inspectCaptions('1\n00:00:00,000 --> 00:00:02,000\nHi\n\n2\n00:00:01,000 --> 00:00:31,000\nX',30);
assert.equal(c.count,2);assert.equal(c.overlaps,1);assert.equal(c.outOfRange,1);
const normal=q.grade({duration:30,width:1080,height:1920,audioTracks:1},'30');assert(normal.every(x=>x.status==='pass'));
assert.equal(q.grade({duration:24,width:1920,height:1080,audioTracks:0},'30').filter(x=>x.status==='fail').length,3);
const blob=new Blob([box('ftyp',Buffer.alloc(8)),box('mdat',Buffer.alloc(16)),box('moov',Buffer.concat([track('vide'),track('soun')]))]);assert.equal((await q.inspectMP4(blob)).join(','),'vide,soun');
const a=new Uint8Array(4*10*10);assert.equal(q.pictureMetrics(a,10,10).darkFrac,1);assert.equal(q.pictureMetrics(a,10,10).lapVariance,0);
await assert.rejects(q.inspectMP4(new Blob([Buffer.alloc(12)])));
console.log('PASS: timestamp, caption overlap/out-of-range, duration/aspect/audio status, MP4 track parsing, missing metadata, dark/flat heuristic.');
})().catch(e=>{console.error(e);process.exitCode=1})
