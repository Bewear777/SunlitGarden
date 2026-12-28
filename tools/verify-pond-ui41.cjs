'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),THREE=require('../three.min.js');require('../pond41.js');
const P=globalThis.SunlitPond,kit=P.kit(THREE),html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
class Element{constructor(id){this.id=id;this.dataset={};this.hidden=false;this.open=false;this.value='';this.options=[]}setAttribute(){}replaceChildren(...children){this.options=children}showModal(){this.open=true}close(){this.open=false}}
global.Option=class{constructor(text,value){this.text=text;this.value=value}};
const elements=new Map([...html.matchAll(/id="(pond-[\w-]+)"/g)].map(([,id])=>[id,new Element(id)]));const $=id=>elements.get(id);
const scene=new THREE.Scene(),state={objects:[]};let calls={record:0,persist:0,focus:null,selected:null,notice:''},rt;
rt=kit.createRuntime({scene,getState:()=>state,doc:{getElementById:$},record:()=>calls.record++,persist:()=>calls.persist++,refresh:()=>rt.sync(state.objects,new Map(),'plot'),focus:r=>calls.focus=r.uid,notice:s=>calls.notice=s,selectAsset:id=>calls.selected=id});
rt.sync(state.objects,new Map(),'plot');$('pond-open').onclick();assert($('pond-dialog').open&&!$('pond-empty').hidden&&$('pond-controls').hidden);
$('pond-build').onclick();assert.equal(calls.selected,P.ID);assert(!$('pond-dialog').open);
const first={uid:'a',id:P.ID,x:0,z:0,l:0,r:0},second={...first,uid:'b',x:3};state.objects=[first,second];rt.sync(state.objects,new Map(),'plot');
$('pond-open').onclick();assert(!$('pond-controls').hidden&&$('pond-empty').hidden);assert.equal($('pond-select').options.length,2);
$('pond-kind').value='goldfish';$('pond-adopt').onclick();assert.equal(first.fish.length,1);assert.equal(first.fish[0].kind,'goldfish');assert.equal(second.fish.length,0);assert.equal($('pond-count').textContent,'1 / 12 条');
$('pond-name').onchange({target:{value:'橘子'}});assert.equal(first.fish[0].name,'橘子');
$('pond-feed').onclick();assert.equal(first.fish[0].hunger,100);assert.equal(first.fish[0].bond,2);assert.equal(calls.focus,'a');assert(!$('pond-dialog').open);
$('pond-open').onclick();$('pond-select').onchange({target:{value:'b'}});$('pond-kind').value='koi';$('pond-adopt').onclick();assert.equal(first.fish.length,1);assert.equal(second.fish.length,1);assert.equal(second.fish[0].kind,'koi');
$('pond-release').onclick();assert.equal(second.fish.length,0);assert.equal(first.fish.length,1);assert($('pond-feed').disabled&&$('pond-release').disabled);
assert(calls.record>=5&&calls.persist>=5);console.log('PASS pond controls and callbacks against actual HTML ids: create asset, multiple ponds, adopt two fish species, rename, feed, focus, release and empty states.');
