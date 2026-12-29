'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../tutorial.js');
const {lessons,create}=global.SunlitLessons;
const page=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
class Element{
 constructor(){this.children=[];this.classList={add(){},remove(){}};this.open=false}
 append(node){this.children.push(node)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this[k]=v}
 showModal(){this.open=true}
 close(){this.open=false}
}
const ids=new Map(Array.from(page.matchAll(/\bid="([^"]+)"/g),m=>[m[1],new Element()]));
const doc={getElementById:id=>ids.get(id),createElement:()=>new Element(),querySelector:()=>null};
const data=new Map(),commands=[];
global.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
const $=doc.getElementById,click=id=>$(id).onclick();
const book=create({doc,activate:l=>commands.push(l.id),thumb:id=>'fixture/'+id});
assert.equal(lessons.length,16);
assert.equal(new Set(lessons.map(l=>l.id)).size,16);
assert(!$('lesson-invite').hidden);
click('lesson-start');assert($('guide').open);
for(const [i,l] of lessons.entries()){
 if(l.open)assert($(l.open));
 if(l.mode)assert(page.includes('data-mode="'+l.mode+'"'));
 $('lesson-menu').children[i].onclick();assert.equal($('lesson-list').children.length,3);
 assert.equal(commands.length,i,'reading a lesson cannot start an action');
 click('lesson-try');assert.equal(commands.at(-1),l.id);assert.equal(book.active(),l.id);assert(!$('guide').open);
 book.finish('other');assert.equal(JSON.parse(data.get('sunlit-lessons-v42')).done.length,i);
 book.finish(l.id);book.finish(l.id);
 assert.equal(JSON.parse(data.get('sunlit-lessons-v42')).done.length,i+1);
 click('lesson-pin-open');assert.equal(book.active(),undefined);
}
assert.equal(data.size,1,'tutorial progress separate from world save');
assert.equal($('lesson-bar').value,16);click('close-guide');assert(!$('guide').open);
click('help');click('lesson-try');click('lesson-pin-close');assert($('lesson-pin').hidden);
console.log('PASS 16 lessons, matching controls, opt-in practice and independent completion state');
