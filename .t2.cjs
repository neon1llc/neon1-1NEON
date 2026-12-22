const pw=require('playwright');const B='http://127.0.0.1:5830/1NEON/engagement.html#';
const SP='*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';
(async()=>{const b=await pw.chromium.launch();const p=await b.newPage({viewport:{width:320,height:800}});
await p.goto(B+'/o/harborline-outfitters/projects/POS-1/closeout');await p.waitForTimeout(1500);await p.addStyleTag({content:SP});await p.waitForTimeout(400);
console.log(await p.evaluate(()=>{const cw=document.documentElement.clientWidth;return {sw:document.documentElement.scrollWidth,over:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>cw+1).slice(0,8).map(e=>e.tagName+'.'+e.className.toString().slice(0,30)+' '+Math.round(e.getBoundingClientRect().right)+' '+e.textContent.trim().slice(0,30))}}));
for(const w of [320,390,1280]){await p.setViewportSize({width:w,height:800});await p.goto(B+'/o/harborline-outfitters/workspace');await p.waitForTimeout(1800);
console.log(w,await p.evaluate(()=>[...document.querySelectorAll('button.day')].map(e=>{const c=e.getBoundingClientRect();return Math.round(c.width)+'x'+c.height.toFixed(1)+' '+e.closest('.strip')?.className}).filter((x,i,a)=>a.indexOf(x)===i).slice(0,4)))}
await b.close()})();
