import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {transfer, duration, validSize, totalCost} from '../src/transfer.mjs';
import {bytes, backupFragment, readBackupFragment} from '../src/core.mjs';
const example={amount:10,unit:'GB',speed:20,deadline:30,ratio:25,prep:14,alternate:100};
test('10 GB at 20 Mbps, rendering pushes the smaller copy past the deadline',()=>{
 const r=transfer(example);
 assert.equal(r.original,4000);assert.equal(r.light,1840);assert.equal(r.encode,1000);
 assert.equal(r.light-r.seconds,40);assert.equal(r.compare,800);
 assert.equal(r.maxBytes,4500000000);assert.equal(Math.ceil(r.required*100),4445);
 assert.equal(duration(r.original),'1時間6分40秒');
 assert.equal(duration(86400.2),'1日1秒');assert.equal(duration(0),'0秒');
});
test('unit conversions, exact deadline and subsecond estimates',()=>{
 assert.ok(Math.abs(transfer({...example,unit:'GiB'}).original-4294.967296)<1e-9);
 assert.equal(transfer({...example,amount:4.5}).original,1800);
 assert.equal(duration(transfer({...example,amount:0.5,unit:'MB'}).original),'1秒');
 assert.equal(transfer({...example,amount:150,unit:'MB',speed:10}).original,120);
});
test('limits and invalid input',()=>{
 for(const [key,v] of Object.entries({speed:0,amount:0,unit:'bad',prep:-1,deadline:'',ratio:101,alternate:Infinity})){
  assert.throws(()=>transfer({...example,[key]:v}));
 }
 assert.equal(validSize(100e12),true);assert.equal(validSize(100e12+1),false);
 assert.throws(()=>transfer({...example,amount:100001}));
});
test('only capacity is transferred by fragment',()=>{
 const f=backupFragment(8.25e9);
 assert.equal(f,'#capacity=8250000000');
 const v=readBackupFragment(f);
 assert.equal(bytes(v.original,v.unit),8.25e9);
 assert.equal(transfer({...example,amount:v.original,unit:v.unit}).original,3300);
});
test('compare 24 monthly charges, including one-time costs',()=>{
 const input={monthly:'5000',initial:3000,extra:6000,discount:12000};
 assert.equal(totalCost(input),117000);
 for(const monthly of ['',-1,'0.5',NaN])assert.throws(()=>totalCost({...input,monthly}));
});
test('upload page has no vendor tags, forms stay local and script has no outgoing channel',()=>{
 const html=fs.readFileSync('dist/upload/index.html','utf8');
 assert.match(html,/src="\/upload.mjs"/);assert.doesNotMatch(html,/src="\/app.mjs"|type="file"|action="/);
 const js=fs.readFileSync('dist/upload.mjs','utf8');
 assert.doesNotMatch(js,/fetch\(|sendBeacon|localStorage|document\.cookie|XMLHttpRequest/);
 const map=fs.readFileSync('dist/sitemap.xml','utf8');
 if(html.includes('noindex,nofollow')) assert.doesNotMatch(map,/<loc>/);
 else assert.match(map,/\/upload\//);
});
test('visitors can reach the upload tool from guides and the main navigation',()=>{
 for(const file of ['index','storage/index','video-guide/index','about/index','upload/index']) {
  const html=fs.readFileSync('dist/'+file+'.html','utf8');
  assert.match(html,/<nav[^>]*>.*?<a href="\/upload\/">送信時間<\/a>.*?<\/nav>/);
 }
 assert.match(fs.readFileSync('dist/upload/index.html','utf8'),/id="send-jump" href="#report" hidden/);
 assert.match(fs.readFileSync('dist/video-guide/index.html','utf8'),/動画の送信時間を計算/);
});
test('a 500 yen monthly saving can be outweighed by upfront cost',()=>{
 const common={extra:0,discount:0};
 assert.equal(totalCost({...common,monthly:4500,initial:18000})-totalCost({...common,monthly:5000,initial:0}),6000);
});
