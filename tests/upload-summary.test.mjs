import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {readBackupFragment,format} from '../src/core.mjs';
import {transfer,validSize,duration,totalCost} from '../src/transfer.mjs';

test('result conditions follow validated inputs and disappear on editing or invalid recalculation',()=>{
 const nodes=new Map();
 const element=()=>({value:'',hidden:false,textContent:'',style:{},listeners:{},children:[],addEventListener(k,v){this.listeners[k]=v;},append(...x){this.children.push(...x);},replaceChildren(){this.children=[];},setAttribute(){},focus(){}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};
 const values={amount:'10',unit:'GB',speed:'20',deadline:'30',ratio:'25',prep:'14',alternate:'100'};
 const document={getElementById:get,querySelectorAll:()=>[],createElement:element,dispatchEvent(){}};
 class FormData {constructor(){return Object.entries(values)[Symbol.iterator]();}}
 const source=fs.readFileSync('src/upload.mjs','utf8').replace(/^import .*;\n/gm,'');
 vm.runInNewContext(source,{document,FormData,readBackupFragment,format,transfer,validSize,duration,totalCost,location:{hash:''},window:{addEventListener(){}},CustomEvent:class{}});
 assert.equal(get('send-amount').textContent,'合計容量：10 GB');
 assert.equal(get('send-speed').textContent,'平均上り：20 Mbps');
 assert.equal(get('send-deadline').textContent,'残り時間：30 分');
 assert.match(get('send-bars').children[1].children[0].children[1].textContent,/40秒超過/);
 values.prep='13';get('send-form').listeners.input();
 assert.equal(get('report').hidden,true);assert.equal(get('send-amount').textContent,'');
 const submit=()=>get('send-form').listeners.submit({preventDefault(){}});
 submit();assert.match(get('send-bars').children[1].children[0].children[1].textContent,/残り20秒/);
 values.unit='GiB';values.speed='21';values.deadline='31';submit();
 assert.equal(get('send-amount').textContent,'合計容量：10 GiB');
 assert.equal(get('send-speed').textContent,'平均上り：21 Mbps');
 assert.equal(get('send-deadline').textContent,'残り時間：31 分');
 values.speed='0';submit();assert.equal(get('report').hidden,true);
 for(const id of ['send-amount','send-speed','send-deadline'])assert.equal(get(id).textContent,'');
});
