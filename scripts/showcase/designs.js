// Example projects for the App Store screenshots and the website films. Runs inside the editor page, so it uses the
// same builders the app does. Pictures are Oana Rinaldi's own photographs and furniture renders.
export async function build(img){
 const M=await import('/src/model.ts'),P=await import('/src/paints.ts'),W=await import('/src/whiteboard.ts'),S=await import('/src/slides.ts'),R=await import('/src/prototype.ts');
 const {node,uid,blankDocument,parseDocument}=M;
 const INK='#1f2a2b',SERIF='Playfair Display',SANS='DM Sans';
 const shadow=(y=18,radius=40,opacity=.14,color='#1f2a2b')=>({id:uid(),type:'drop-shadow',visible:true,color,opacity,x:0,y,radius,spread:0});
 const maker=(nodes)=>{
  const at=(parent,type,props)=>{const n=node(type,{parentId:parent?.id??null,...props,x:(parent?.x??0)+(props.x??0),y:(parent?.y??0)+(props.y??0)});nodes.push(n);return n;};
  const text=(p,name,x,y,value,size,width,more={})=>{const lh=more.lineHeight??1.3,lines=value.split('\n').length;return at(p,'text',{name,x,y,text:value,fontSize:size,width,height:more.height??Math.ceil(size*lh*lines),fontFamily:SANS,fill:INK,lineHeight:lh,textResize:'fixed',...more});};
  const box=(p,name,x,y,width,height,fill,radius=0,more={})=>at(p,'rectangle',{name,x,y,width,height,fill,radius,cornerSmoothing:radius>12?.6:0,...more});
  const pic=(p,name,x,y,width,height,key,more={})=>at(p,'image',{name,x,y,width,height,image:img[key],fill:'#ffffff',...more});
  const line=(p,name,x,y,path,w,h,color=INK,strokeWidth=2)=>at(p,'path',{name,x,y,width:w,height:h,pathWidth:w,pathHeight:h,path,fill:'none',stroke:color,strokeWidth});
  return {at,text,box,pic,line};
 };
 const connect=(n,frame,type='smart-animate',duration=450)=>{const r=R.createReaction('click');r.actions=[{...r.actions[0],type:'navigate',targetId:frame.id,transition:{type,duration,easing:'ease-out',direction:'left'}}];n.reactions=[r];};

 function shop(){
  const d=blankDocument();d.name='Nook furniture';d.pages[0].name='App and website';d.pages[0].background={color:'#ebe7e0',opacity:1,visible:true};
  d.colors=[{name:'Ink',value:INK},{name:'Paper',value:'#f7f3ec'},{name:'Lagoon',value:'#cfe1dd'},{name:'Honey',value:'#f3d9a4'},{name:'Blush',value:'#f2d3cd'},{name:'Clay',value:'#c96f4a'}];
  const nodes=d.pages[0].nodes,{at,text,box,pic,line}=maker(nodes);
  const phone=(name,x,fill)=>{const f=at(null,'frame',{name,x,y:0,width:390,height:844,fill,radius:44,cornerSmoothing:.6,effects:[shadow(30,70,.16)]});text(f,'Time',34,20,'9:41',15,60,{fontWeight:700});box(f,'Battery',330,24,26,12,INK,4);box(f,'Signal',302,24,20,12,INK,3);return f;};
  const tabs=f=>{const bar=box(f,'Tab bar',20,764,350,60,INK,30);[['M2 9 L10 2 L18 9 V18 H2 Z',0],['M8 2 A6 6 0 1 1 7.9 2 M12.5 12.5 L18 18',1],['M10 17 C-4 8 4 0 10 6 C16 0 24 8 10 17 Z',2],['M4 6 H16 L17 18 H3 Z M7 6 C7 0 13 0 13 6',3]].forEach(([p,i])=>line(f,['Home','Search','Saved','Bag'][i]+' icon',66+i*80,784,p,20,20,i?'#8f9c9c':'#ffffff',2));return bar;};
  const card=(f,x,y,w,h,fill,key,name,price)=>{const c=at(f,'frame',{name:'Card / '+name,x,y,width:w,height:h,fill,radius:26,cornerSmoothing:.6,clip:false});const pw=Math.min(w-16,(h-66)*900/706);pic(c,name+' photo',(w-pw)/2,8,pw,pw*706/900,key,{blendMode:'multiply'});text(c,'Name',18,h-60,name,15,w-60,{fontWeight:600});text(c,'Price',18,h-36,price,14,90,{fill:'#5b6869'});box(c,'Add',w-48,h-48,32,32,'#ffffff',16);line(c,'Plus',w-38,h-38,'M6 0 V12 M0 6 H12',12,12);return c;};
  // Home
  const home=phone('Home',0,'#f7f3ec');
  text(home,'Wordmark',28,66,'nook',28,120,{fontFamily:SERIF,fontWeight:700});box(home,'Avatar',326,64,38,38,'#c96f4a',19);text(home,'Initial',326,73,'O',15,38,{fill:'#ffffff',fontWeight:700,textAlign:'center'});
  text(home,'Headline',28,122,'Find a chair\nworth keeping.',35,330,{fontFamily:SERIF,fontWeight:600,lineHeight:1.12});
  ['Lounge','Dining','Sofas','Stools'].forEach((t,i)=>{const w=[84,78,70,76][i],x=[28,120,206,284][i];box(home,'Chip '+t,x,220,w,36,i?'#ebe4d8':INK,18);text(home,'Chip label '+t,x,229,t,13,w,{textAlign:'center',fontWeight:600,fill:i?INK:'#ffffff'});});
  const hero=at(home,'frame',{name:'Card / Shell lounge',x:20,y:276,width:350,height:252,fill:'#cfe1dd',radius:32,cornerSmoothing:.6,clip:false});
  const heroPic=pic(hero,'Shell lounge photo',72,6,276,217,'a29',{blendMode:'multiply'});text(hero,'New label',22,22,'NEW IN',11,90,{letterSpacing:1.6,fontWeight:700});text(hero,'Name',22,170,'Shell\nlounge',25,120,{fontFamily:SERIF,fontWeight:600,lineHeight:1.1});text(hero,'Price',290,206,'€640',16,50,{fontWeight:700});
  card(home,20,544,169,200,'#f3d9a4','a43','Mustard wing','€520');card(home,201,544,169,200,'#f2d3cd','a46','Blush cube','€480');
  tabs(home);
  // Product
  const product=phone('Product',450,'#cfe1dd');box(product,'Backdrop',0,0,390,500,'#cfe1dd',44);text(product,'Time',34,20,'9:41',15,60,{fontWeight:700});box(product,'Back button',24,64,44,44,'#ffffff',22);line(product,'Back',41,78,'M8 0 L0 8 L8 16',8,16);box(product,'Save button',322,64,44,44,'#ffffff',22);line(product,'Heart',334,77,'M10 17 C-4 8 4 0 10 6 C16 0 24 8 10 17 Z',20,17,'#c96f4a',2);
  pic(product,'Shell lounge photo',-28,104,446,350,'a29',{blendMode:'multiply'});
  const sheet=at(product,'frame',{name:'Details sheet',x:0,y:456,width:390,height:388,fill:'#ffffff',radius:40,corners:[40,40,0,0],cornerSmoothing:.6});
  text(sheet,'Name',28,32,'Shell lounge',30,250,{fontFamily:SERIF,fontWeight:600});text(sheet,'Price',282,40,'€640',20,80,{fontWeight:700,textAlign:'right'});text(sheet,'Maker',28,74,'Velvet and oak, made to order',14,300,{fill:'#6d7a7b'});
  ['#2f8f8b','#c96f4a','#e0ab3c','#39434f'].forEach((c,i)=>{if(!i)box(sheet,'Selected ring',24,114,40,40,'#ffffff',20,{stroke:c,strokeWidth:2});box(sheet,'Swatch '+(i+1),30+i*50,120,28,28,c,14);});
  text(sheet,'Story',28,174,'A deep, quilted seat that holds its shape. The oak legs are turned by hand and oiled, never lacquered.',15,334,{lineHeight:1.5,height:72,fill:'#46545a'});
  [['82 cm','Width'],['74 cm','Depth'],['91 cm','Height']].forEach(([a,b],i)=>{box(sheet,'Size '+b,28+i*114,250,106,50,'#f7f3ec',14);text(sheet,b+' value',28+i*114,257,a,14,106,{fontWeight:700,textAlign:'center'});text(sheet,b,28+i*114,277,b,11,106,{textAlign:'center',fill:'#6d7a7b'});});
  const add=at(sheet,'frame',{name:'Button / Primary',x:28,y:316,width:334,height:52,fill:INK,radius:26,cornerSmoothing:.6});text(add,'Label',0,16,'Add to bag',16,334,{fill:'#ffffff',fontWeight:600,textAlign:'center'});
  // Bag
  const bag=phone('Bag',900,'#f7f3ec');text(bag,'Title',28,72,'Your bag',34,250,{fontFamily:SERIF,fontWeight:600});text(bag,'Count',290,86,'3 pieces',14,72,{textAlign:'right',fill:'#6d7a7b'});
  [['a29','#cfe1dd','Shell lounge','Lagoon velvet','€640'],['a39','#f6dcc0','Rocker 57','Amber wool','€710'],['a42','#ebdfd3','Workshop stools','Set of three','€390']].forEach(([k,c,n,s,p],i)=>{const r=at(bag,'frame',{name:'Row / '+n,x:20,y:138+i*128,width:350,height:116,fill:'#ffffff',radius:26,cornerSmoothing:.6});const t=at(r,'frame',{name:'Thumbnail',x:10,y:10,width:96,height:96,fill:c,radius:20,cornerSmoothing:.6,clip:false});pic(t,n+' photo',2,12,92,72,k,{blendMode:'multiply'});text(r,'Name',122,22,n,16,170,{fontWeight:600});text(r,'Finish',122,45,s,13,170,{fill:'#6d7a7b'});text(r,'Price',122,74,p,16,80,{fontWeight:700});box(r,'Stepper',258,68,76,32,'#f3ede2',16);text(r,'Stepper label',258,75,'–   1   +',14,76,{textAlign:'center',fontWeight:600});});
  text(bag,'Delivery',28,544,'Delivery',15,120,{fill:'#6d7a7b'});text(bag,'Delivery price',262,544,'Free',15,100,{textAlign:'right'});box(bag,'Rule',28,580,334,1,'#dcd3c4');text(bag,'Total',28,598,'Total',18,120,{fontWeight:600});text(bag,'Total price',222,590,'€1,740',26,140,{textAlign:'right',fontFamily:SERIF,fontWeight:700});
  box(bag,'Pay button',28,652,334,56,'#c96f4a',28);text(bag,'Pay label',28,669,'Check out',16,334,{fill:'#ffffff',fontWeight:600,textAlign:'center'});tabs(bag);
  connect(hero,product);connect(add,bag);
  d.pages[0].flows=[{id:uid(),name:'Buy a chair',frameId:home.id,description:'From the home screen to the bag.'}];
  // Website
  const web=at(null,'frame',{name:'Website home',x:0,y:960,width:1290,height:820,fill:'#f7f3ec',radius:18,effects:[shadow(30,70,.12)]});
  text(web,'Wordmark',56,38,'nook',30,140,{fontFamily:SERIF,fontWeight:700});['Shop','Rooms','Makers','Journal'].forEach((t,i)=>text(web,'Nav '+t,470+i*92,47,t,15,80,{fontWeight:500,textAlign:'center'}));box(web,'Bag button',1130,34,104,42,INK,21);text(web,'Bag label',1130,45,'Bag  3',14,104,{fill:'#ffffff',fontWeight:600,textAlign:'center'});
  text(web,'Headline',56,150,'Quiet furniture\nfor loud lives.',72,620,{fontFamily:SERIF,fontWeight:600,lineHeight:1.06});text(web,'Intro',56,328,'Chairs, sofas and stools from small workshops.\nBuilt to be repaired, not replaced.',18,470,{lineHeight:1.6,fill:'#5b6869'});box(web,'Shop button',56,412,176,54,'#c96f4a',27);text(web,'Shop label',56,428,'See the chairs',16,176,{fill:'#ffffff',fontWeight:600,textAlign:'center'});text(web,'Rooms link',256,428,'Visit a room',16,120,{fontWeight:600,decorations:['underline']});
  const stage=at(web,'frame',{name:'Hero stage',x:690,y:108,width:544,height:400,fill:'#f4c98f',radius:36,cornerSmoothing:.6,clip:false});pic(stage,'Rocker 57 photo',42,16,460,361,'a39',{blendMode:'multiply'});box(stage,'Tag',24,332,166,44,'#ffffff',22);text(stage,'Tag label',24,344,'Rocker 57  €710',14,166,{fontWeight:600,textAlign:'center'});
  [['a28','#cddbe0','Harbour sofa','€1,480'],['a35','#f3dcd9','Pleat tub','€430'],['a36','#ecd9c6','Saddle pair','€960'],['a40','#e2dbd6','Pebble chair','€590']].forEach(([k,c,n,p],i)=>{card(web,56+i*298,540,284,250,c,k,n,p);});
  return d;
 }
 function trips(){
  const d=blankDocument();d.name='Coastline travel';d.pages[0].name='Screens';d.pages[0].background={color:'#10232e',opacity:1,visible:true};const nodes=d.pages[0].nodes,{at,text,box,pic}=maker(nodes);
  const screen=(name,x,key,px,pw,ph)=>{const f=at(null,'frame',{name,x,y:0,width:390,height:844,fill:'#0c1b24',radius:44,cornerSmoothing:.6,clip:true,effects:[shadow(30,80,.4,'#000000')]});pic(f,name+' photo',px,0,pw,ph,key);return f;};
  const veil=(f,y,h,c='#0c1b24')=>{const p=P.createPaint(c,'linear');p.angle=90;p.stops=[{id:uid(),position:0,color:c,opacity:0},{id:uid(),position:1,color:c,opacity:.92}];box(f,'Veil',0,y,390,h,c,0,{paints:[p]});};
  const data=[['Dubrovnik','f42','Croatia','Old stone,\nclear water.','4 days  ·  from €320'],['Rome','f5','Italy','A city best\nseen slowly.','3 days  ·  from €260'],['Bucharest','f32','Romania','Doors with\nstories.','2 days  ·  from €140']];
  data.forEach(([n,k,c,h,m],i)=>{const f=screen(n,i*450,k,-420,1210,844);veil(f,380,464);text(f,'Time',34,20,'9:41',15,60,{fill:'#ffffff',fontWeight:700});const g=box(f,'Country pill',24,66,110,38,'#ffffff',19,{opacity:1});g.paints=[{...P.createPaint('#ffffff'),opacity:.22}];g.effects=[{id:uid(),type:'background-blur',visible:true,color:'#ffffff',opacity:1,x:0,y:0,radius:18,spread:0}];text(f,'Country',24,76,c,14,110,{fill:'#ffffff',fontWeight:600,textAlign:'center'});
   text(f,'Headline',28,500,h,44,340,{fill:'#ffffff',fontFamily:SERIF,fontWeight:600,lineHeight:1.08});text(f,'Meta',28,612,m,15,300,{fill:'#d5e2e6'});['Walk','Eat','Swim'].forEach((t,j)=>{const b=box(f,'Tag '+t,28+j*92,650,82,36,'#ffffff',18);b.paints=[{...P.createPaint('#ffffff'),opacity:.16}];text(f,'Tag label '+t,28+j*92,660,t,13,82,{fill:'#ffffff',fontWeight:600,textAlign:'center'});});box(f,'Plan button',28,722,334,58,'#ffd27a',29);text(f,'Plan label',28,740,'Plan this trip',16,334,{fontWeight:700,textAlign:'center'});});
  return d;
 }
 function board(){
  const d=W.createWhiteboardDocument();d.name='Nook launch plan';const p=d.pages[0],id=p.id;p.name='Launch plan';p.background={color:'#f6f4f0',opacity:1,visible:true};const {text,pic}=maker(p.nodes);
  text(null,'Title',60,20,'Nook launch plan',46,700,{fontFamily:SERIF,fontWeight:700});text(null,'Subtitle',62,82,'What we heard, what we build first, and who does it.',18,700,{fill:'#6d7a7b'});
  const col=['#ffe7a3','#cdeadd','#f8cfd8','#cfdcfb'];
  const a=W.addSticky(d,id,{x:60,y:140},'People want to see a chair in a real room before they buy it.','Oana',col[0]),b=W.addSticky(d,id,{x:310,y:140},'Delivery dates matter more than discounts.','Manuel',col[1]),c=W.addSticky(d,id,{x:60,y:390},'Nobody could find the fabric samples.','Oana',col[2]),e=W.addSticky(d,id,{x:310,y:390},'Repairs are the story. Put them first.','Manuel',col[3]);
  const s1=W.addWhiteboardShape(d,id,{x:680,y:170},'rectangle','Room photos on\nevery product'),s2=W.addWhiteboardShape(d,id,{x:680,y:330},'rectangle','Honest delivery\ndates'),s3=W.addWhiteboardShape(d,id,{x:680,y:490},'rectangle','Order free\nsamples'),go=W.addWhiteboardShape(d,id,{x:985,y:300},'ellipse','Ready for\nspring?'),yes=W.addWhiteboardShape(d,id,{x:1260,y:330},'ellipse','Launch');
  const fill=(k,f,s)=>{const n=p.nodes.find(n=>n.id===k);n.fill=f;n.stroke=s;n.strokeWidth=2;n.radius=n.type==='rectangle'?18:n.radius;};fill(s1,'#ffffff','#2f8f8b');fill(s2,'#ffffff','#2f8f8b');fill(s3,'#ffffff','#2f8f8b');fill(go,'#fff3d1','#e0ab3c');fill(yes,'#c96f4a','#c96f4a');
  W.addConnector(d,id,b,s1,'curved');W.addConnector(d,id,s1,go,'elbow');W.addConnector(d,id,s2,go,'straight');W.addConnector(d,id,s3,go,'elbow');W.addConnector(d,id,go,yes,'straight','yes');
  pic(null,'Shell lounge photo',960,60,240,188,'a29');pic(null,'Workshop stools photo',1230,60,240,188,'a42');
  const t=W.addTable(d,id,{x:900,y:520},4,4);const table=d.whiteboard.tables.at(-1),cells=[['Task','Owner','Week','State'],['Photo shoot','Oana','2','Booked'],['Samples box','Manuel','3','Draft'],['Launch page','Oana','4','Next']];for(const q of table.cells){const tx=p.nodes.find(n=>n.id===q.textId);tx.text=cells[q.row][q.column];tx.fontWeight=q.row?400:700;if(!q.row){p.nodes.find(n=>n.id===q.rectId).fill='#cdeadd';}}
  W.updateWhiteboard(d);return d;
 }
 function deck(){
  const d=S.createSlideDocument();d.name='House on the hill';while(d.slides.slides.length<5)S.addSlide(d,'blank');const p=d.pages.find(p=>p.id===d.slides.pageId);
  const W0=d.slides.width,k=W0/1280;const names=['House on the hill','The site','Light','Materials','Next steps'];
  d.slides.slides.forEach((s,i)=>{const f=p.nodes.find(n=>n.id===s.frameId);p.nodes=p.nodes.filter(n=>n.parentId!==f.id);s.roles={};s.name=f.name=names[i];s.template='blank';});
  const {text,box,pic}=maker(p.nodes),F=i=>p.nodes.find(n=>n.id===d.slides.slides[i].frameId),T=(i,n,x,y,v,z,w,m={})=>text(F(i),n,x*k,y*k,v,z*k,w*k,m),B=(i,n,x,y,w,h,c,r=0,m={})=>box(F(i),n,x*k,y*k,w*k,h*k,c,r*k,m),I=(i,n,x,y,w,h,key,m={})=>pic(F(i),n,x*k,y*k,w*k,h*k,key,m);
  F(0).fill='#14181a';I(0,'House photo',480,0,960,720,'a20');B(0,'Panel',0,0,520,720,'#14181a');T(0,'Label',72,84,'CONCEPT REVIEW',14,360,{fill:'#d99a6c',letterSpacing:3,fontWeight:700});T(0,'Title',72,240,'House on\nthe hill',76,460,{fill:'#ffffff',fontFamily:SERIF,fontWeight:600,lineHeight:1.05});T(0,'Subtitle',72,424,'A family home that follows the slope,\nin timber and dark steel.',20,420,{fill:'#b9c1c4',lineHeight:1.5});T(0,'Author',72,610,'Oana Rinaldi, architect',16,360,{fill:'#7f8a8e'});
  F(1).fill='#f4efe7';T(1,'Title',72,72,'The site gives us the plan',46,900,{fontFamily:SERIF,fontWeight:600});I(1,'Terrace photo',72,170,560,470,'a10');[['12 m','of slope from street to garden'],['South','light all day on the long side'],['3 levels','each one opens onto the ground']].forEach(([a,b],j)=>{T(1,'Fact '+(j+1),700,190+j*150,a,48,480,{fontFamily:SERIF,fontWeight:700,fill:'#c96f4a'});T(1,'Fact note '+(j+1),700,254+j*150,b,19,480,{fill:'#5b6869'});});
  F(2).fill='#ffffff';I(2,'Barn photo',0,0,900,720,'a18');T(2,'Title',950,230,'Dark outside,\nwarm inside',40,320,{fontFamily:SERIF,fontWeight:600,lineHeight:1.15});T(2,'Note',950,350,'Deep window reveals keep the summer sun out and let the winter sun in.',18,270,{lineHeight:1.5,height:140*k,fill:'#5b6869'});
  F(3).fill='#f4efe7';T(3,'Title',72,72,'Four materials, used honestly',46,900,{fontFamily:SERIF,fontWeight:600});[['#8a5a3c','Larch'],['#2f3437','Steel'],['#cfc8bd','Lime plaster'],['#7d8b7a','Slate']].forEach(([c,n],j)=>{B(3,n,72+j*290,180,266,340,c,24);T(3,n+' label',72+j*290,540,n,22,266,{fontWeight:600});});
  F(4).fill='#c96f4a';T(4,'Title',72,220,'Next: a model\nyou can hold.',76,900,{fill:'#ffffff',fontFamily:SERIF,fontWeight:600,lineHeight:1.08});T(4,'Date',72,430,'Second review on 14 January',22,600,{fill:'#ffe3d3'});
  d.slides.slides[0].notes='Start with the walk up the hill. Pause on the photo before the title.';d.slides.slides[1].notes='Three facts, one breath each.';return d;
 }
 const out={};for(const [name,f] of Object.entries({shop,trips,board,deck}))out[name]=JSON.stringify(parseDocument(JSON.stringify(f())));
 return out;
}
