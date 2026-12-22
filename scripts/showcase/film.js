// Drives the real editor for a film, one frame at a time. A film is a generator that yields the native events of each frame.
// The app sends them through AppKit, then takes a picture of the window. Only the pointer is drawn on top.
(()=>{
 const canvas=()=>document.querySelector('#forma-design-canvas')||document.querySelector('svg.canvas');
 const pointer=document.createElement('div');pointer.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:26px;height:30px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))';
 pointer.innerHTML='<svg width="26" height="30" viewBox="0 0 26 30"><path d="M3 2 L3 23 L8.6 18.2 L12.2 26.4 L16 24.7 L12.5 16.7 L19.8 16.2 Z" fill="#111" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';
 let x=820,y=520,held=false;const place=()=>{(document.querySelector('dialog[open]')||document.fullscreenElement||document.body).append(pointer);pointer.style.transform=`translate(${x-3}px,${y-2}px)`;};
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 const point=(target,fx=.5,fy=.5)=>{if(Array.isArray(target))return target;const e=typeof target==='string'?layer(target):target;if(!e)throw Error('Nothing to point at: '+target);const r=e.getBoundingClientRect();return [r.left+r.width*fx,r.top+r.height*fy];};
 const layer=name=>{const id=window.__ids[name];if(!id)throw Error('No layer '+name);return canvas().querySelector(`[data-node-id="${id}"]`);};
 const F={canvas,layer,point,
  button:label=>[...document.querySelectorAll('button,[role=tab],[role=menuitem]')].filter(b=>b.getBoundingClientRect().width).find(b=>(b.getAttribute('aria-label')||b.textContent).trim()===label),
  field:label=>[...document.querySelectorAll('input,textarea,select')].filter(b=>b.getBoundingClientRect().width).find(b=>b.getAttribute('aria-label')===label),
  *wait(n){for(let i=0;i<n;i++)yield [];},
  *move(target,n,fx,fy){const [tx,ty]=point(target,fx,fy),sx=x,sy=y,d=Math.hypot(tx-sx,ty-sy);n??=Math.round(Math.max(9,Math.min(26,d/34)));for(let i=1;i<=n;i++){const t=ease(i/n),bow=Math.sin(Math.PI*t)*Math.min(26,d*.05);x=sx+(tx-sx)*t;y=sy+(ty-sy)*t-(held?0:bow);place();yield [{type:held?'drag':'move',x,y}];}},
  *press(flags){held=true;yield [{type:'down',x,y,flags}];},
  *release(flags){held=false;yield [{type:'up',x,y,flags}];},
  *click(target,fx,fy){yield* F.move(target,undefined,fx,fy);yield* F.wait(3);yield [{type:'down',x,y}];yield [{type:'up',x,y}];yield* F.wait(4);},
  *focus(label){const field=F.field(label);yield* F.click(field);for(let i=0;i<40&&document.activeElement!==field;i++)yield [];if(document.activeElement!==field)throw Error('No focus in '+label);yield* F.wait(5);yield* F.key('select-all');yield* F.wait(4);},
  *deep(target,fx,fy){yield* F.move(target,undefined,fx,fy);yield* F.wait(3);yield [{type:'down',x,y,command:true},{type:'up',x,y,command:true}];yield* F.wait(4);},
  *double(target,fx,fy){yield* F.move(target,undefined,fx,fy);yield* F.wait(3);yield [{type:'down',x,y},{type:'up',x,y},{type:'down',x,y,count:2},{type:'up',x,y,count:2}];yield* F.wait(5);},
  *drag(from,to,n){yield* F.move(from);yield* F.wait(3);yield* F.press();yield* F.move(to,n);yield* F.wait(3);yield* F.release();yield* F.wait(5);},
  *type(text,gap=1){for(const c of text){yield [{type:'key',text:c}];yield* F.wait(gap);}},
  *key(name){yield [{type:'key',name}];yield* F.wait(3);},
  *run(id,n=3){yield [{type:'command',id}];yield* F.wait(n);},
  // The app gives a lone wheel step a minimum size, so an empty one goes first in case the frame was late.
  *zoom(target,factor,n=30){const [cx,cy]=point(target),total=Math.log(factor);let last=0;for(let i=1;i<=n;i++){const t=ease(i/n);canvas().dispatchEvent(new WheelEvent('wheel',{deltaY:0,ctrlKey:true,clientX:cx,clientY:cy,bubbles:true,cancelable:true}));canvas().dispatchEvent(new WheelEvent('wheel',{deltaY:-(t-last)*total*100,ctrlKey:true,clientX:cx,clientY:cy,bubbles:true,cancelable:true}));last=t;yield [];}},
 };
 window.__film=F;
 window.__roll=play=>{place();const g=play(F);window.__next=async()=>{const r=g.next();for(const e of r.value||[])if(e.type==='command')await window.__studioCommand(e.id);return {done:!!r.done,events:(r.value||[]).filter(e=>e.type!=='command')};};};
})();
