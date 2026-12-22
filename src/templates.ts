import {blankDocument,node,parseDocument} from './model';
import type {DesignDocument,DesignNode} from './model';
import {cloneLocalDocument,localName} from './file-browser';
import {makeDesignClipboard,pasteDesignClipboard} from './clipboard-transfer';
import {addConnector,addSticky,createWhiteboardDocument} from './whiteboard';
import {addSlide,createSlideDocument} from './slides';
import {brandStarterDocument} from './brand-starters';

export const TEMPLATE_BYTES=5_000_000,TEMPLATE_NODES=5000,TEMPLATE_COUNT=50,TEMPLATE_TOTAL_BYTES=100_000_000;
export interface StarterKit {format:'forma-starter-kit';version:1;id:string;name:string;createdAt:string;document:DesignDocument;}
export interface TemplateDefinition {id:string;name:string;category:'Web'|'Mobile'|'Dashboard'|'Whiteboard'|'Presentation'|'Brand';description:string;create:()=>DesignDocument;}
/** Bounded local copies. These are original Forma examples, not community assets. */
export function templateDocument(value:unknown):DesignDocument{
 const raw=JSON.stringify(value);if(!raw||new TextEncoder().encode(raw).length>TEMPLATE_BYTES)throw Error('Starter kits support projects up to 5 MB.');
 const doc=parseDocument(raw);if(doc.pages.length>100||doc.pages.reduce((n,p)=>n+p.nodes.length,0)>TEMPLATE_NODES)throw Error('Starter kits support up to 100 pages and 5,000 layers.');
 for(const p of doc.pages){const map=new Map(p.nodes.map(n=>[n.id,n]));for(const n of p.nodes){let at=n,depth=0;while(at.parentId){if(++depth>128)throw Error('Starter kit hierarchies support up to 128 ancestors.');at=map.get(at.parentId)!;}}}
 if(doc.fonts?.some(f=>f.embeddable===false))throw Error('Remove restricted embedded font files before saving a starter kit. Installed licensed fonts can still be used by name.');
 return doc;
}
export function starterKit(value:unknown):StarterKit{
 const v=value as StarterKit;if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!['format','version','id','name','createdAt','document'].includes(k))||v.format!=='forma-starter-kit'||v.version!==1||typeof v.id!=='string'||!v.id||v.id.length>200||/[\x00-\x1f]/.test(v.id)||typeof v.name!=='string'||v.name!==localName(v.name,'Starter kit name')||typeof v.createdAt!=='string'||v.createdAt.length>64||!Number.isFinite(Date.parse(v.createdAt)))throw Error('Invalid local starter kit. Stored data has not been removed.');
 if(new TextEncoder().encode(JSON.stringify(v)).length>TEMPLATE_BYTES)throw Error('Starter kits support up to 5 MB including metadata.');
 return {format:v.format,version:1,id:v.id,name:v.name,createdAt:v.createdAt,document:templateDocument(v.document)};
}
export function newStarterKit(document:DesignDocument,name:string):StarterKit{const copy=templateDocument(document);delete copy.libraryPublication;return {format:'forma-starter-kit',version:1,id:crypto.randomUUID(),name:localName(name,'Starter kit name'),createdAt:new Date().toISOString(),document:copy};}
export function createFromTemplate(document:DesignDocument,name:string){const copy=cloneLocalDocument(templateDocument(document),localName(name,'File name'));delete copy.libraryPublication;return copy;}
/** Return a validated plan; a caller commits the complete result as one edit. */
export function insertTemplatePage(destination:DesignDocument,pageId:string,template:DesignDocument,templatePageId:string){
 const source=templateDocument(template),page=source.pages.find(p=>p.id===templatePageId);if(!page)throw Error('Choose an existing template page.');
 if(destination.workspace==='slides'||source.workspace==='slides')throw Error('Create a new presentation from this template. Page insertion does not edit slide decks.');
 if((destination.workspace??'design')!==(source.workspace??'design'))throw Error('Insert Design templates into Design files and Whiteboard templates into Whiteboards. Create a new file for a different workspace.');
 if(!page.nodes.length)throw Error('This template page has no layers to insert.');
 const payload=makeDesignClipboard(source,page.id,page.nodes.filter(n=>!n.parentId).map(n=>n.id)),copy=structuredClone(destination),roots=pasteDesignClipboard(copy,pageId,payload);
 return {document:parseDocument(JSON.stringify(copy)),roots,warnings:[...payload.warnings,'Inserted page artwork and its supported dependencies. Page comments, page settings, Motion timelines and file-level review metadata are not inserted.']};
}
function design(name:string,width:number,height:number,fill:string){const d=blankDocument();d.name=name;d.pages[0].name=name;const f=node('frame',{name,x:80,y:80,width,height,fill});d.pages[0].nodes.push(f);const add=(type:DesignNode['type'],props:Partial<DesignNode>)=>{const n=node(type,{parentId:f.id,...props});d.pages[0].nodes.push(n);return n;};
 const text=(name:string,x:number,y:number,value:string,size:number,width:number,more:Partial<DesignNode>={})=>add('text',{name,x:x+80,y:y+80,text:value,fontFamily:'Inter',fontSize:size,width,height:size*1.5,fill:'#262a32',...more});return {d,f,add,text};}
function landing(){const {d,add,text}=design('Orbit · creative studio',1200,880,'#f3f1eb');text('Brand',48,32,'ORBIT / STUDIO',18,280,{fontWeight:700});text('Navigation',748,36,'Work        About        Contact',14,400);text('Eyebrow',48,164,'INDEPENDENT DESIGN FOR AMBITIOUS IDEAS',12,1000,{letterSpacing:2});text('Headline',48,205,'Make space\nfor the unexpected.',72,790,{height:180,lineHeight:1.08,fontWeight:600});text('Description',48,418,'Strategy, identity and digital experiences.\nA thoughtful foundation for what comes next.',20,650,{height:65});add('rectangle',{name:'Contact button',x:128,y:590,width:220,height:52,radius:26,fill:'#262a32'});text('Contact label',70,525,'Let’s create together  ↗',16,200,{fill:'#ffffff'});add('ellipse',{name:'Coral planet',x:920,y:310,width:260,height:260,fill:'#ee937c'});add('ellipse',{name:'Lilac moon',x:1030,y:210,width:130,height:130,fill:'#c6b7ed'});add('rectangle',{name:'Selected work',x:128,y:740,width:1104,height:150,radius:16,fill:'#dedfe6'});text('Work caption',72,690,'01 — A fresh perspective',24,750);return d;}
function reader(){const {d,add,text}=design('Margin · reading companion',390,844,'#fbf5e9');text('Brand',28,28,'margin',26,220,{fontWeight:700});text('Greeting',28,105,'A little time\nfor a good story.',36,335,{height:100,lineHeight:1.1});add('rectangle',{name:'Featured book',x:108,y:320,width:334,height:280,radius:18,fill:'#b8cbb9'});add('ellipse',{name:'Book illustration',x:195,y:365,width:160,height:160,fill:'#ecba82'});text('Featured category',48,456,'THIS WEEK’S READING',10,280,{letterSpacing:1.5});text('Book title',48,482,'The art of noticing',25,280,{fontWeight:600});text('Shelf title',28,566,'Your bookshelf',22,320,{fontWeight:600});for(let i=0;i<3;i++){add('rectangle',{name:'Shelf book '+(i+1),x:108+i*115,y:698,width:102,height:128,radius:8,fill:['#d7b4c3','#d3be8f','#b5bfd7'][i]});}text('Navigation',28,787,'Library        Discover        Profile',14,335);return d;}
function dashboard(){const {d,add,text}=design('Tempo · project dashboard',1200,800,'#f4f5f9');add('rectangle',{name:'Sidebar',x:80,y:80,width:220,height:800,fill:'#242c39'});text('Brand',28,32,'TEMPO',24,170,{fill:'#ffffff',fontWeight:700});text('Sidebar navigation',28,126,'Overview\n\nProjects\n\nTeam\n\nSettings',16,170,{fill:'#d7deec',height:350});text('Page title',264,40,'Project overview',34,800,{fontWeight:600});text('Summary',264,95,'Everything you need to keep your work moving.',16,800,{fill:'#637083'});for(let i=0;i<3;i++){add('rectangle',{name:'Metric card '+(i+1),x:344+i*300,y:260,width:276,height:128,radius:14,fill:'#ffffff'});text('Metric label '+i,284+i*300,200,['Active projects','Tasks completed','Team members'][i],14,240,{fill:'#637083'});text('Metric value '+i,284+i*300,232,['12','248','8'][i],34,240,{fontWeight:600});}add('rectangle',{name:'Project table',x:344,y:430,width:876,height:380,radius:14,fill:'#ffffff'});text('Table heading',284,374,'Projects in progress',22,800,{fontWeight:600});for(let i=0;i<4;i++)text('Project row '+i,284,438+i*64,['Brand foundations                 In review','Website refresh                     In progress','Mobile companion                Research','Launch campaign                  Planning'][i],17,800);return d;}
function retro(){const d=createWhiteboardDocument();d.name='Team retrospective';d.pages[0].name='Retrospective';for(let i=0;i<3;i++){d.pages[0].nodes.push(node('text',{name:'Column '+i,x:80+i*320,y:70,width:280,height:60,text:['What worked','What we learned','What comes next'][i],fontSize:28,fontWeight:600}));addSticky(d,d.pages[0].id,{x:80+i*320,y:180},['A small win worth celebrating…','One thing we want to understand…','A concrete next step…'][i],'Team',['#bde8d0','#d8caf8','#fff1a8'][i]);}return d;}
function journey(){const d=createWhiteboardDocument();d.name='Customer journey';d.pages[0].name='Journey';const ids=['Discover','Try','Return'].map((name,i)=>addSticky(d,d.pages[0].id,{x:80+i*360,y:160},name+'\n\nWhat does the person need?','Team',['#c4e5fb','#f9c3d5','#bde8d0'][i]));addConnector(d,d.pages[0].id,ids[0],ids[1],'elbow','First impression');addConnector(d,d.pages[0].id,ids[1],ids[2],'elbow','Build confidence');return d;}
function story(){const d=createSlideDocument();d.name='An idea worth sharing';addSlide(d,'section');addSlide(d,'grid');return d;}
/** Complete projects with photographs. They are files beside the editor, read only when someone picks one. */
export const exampleProjects:Omit<TemplateDefinition,'create'>[]=[
 {id:'shop',name:'Nook · furniture shop',category:'Mobile',description:'Three linked phone screens and a website for a furniture shop.'},
 {id:'trips',name:'Coastline · travel guide',category:'Mobile',description:'Full-height photographs with gradients, blur and large type.'},
 {id:'board',name:'Nook · launch plan',category:'Whiteboard',description:'Sticky notes, connected decisions and a task table.'},
 {id:'deck',name:'House on the hill · review',category:'Presentation',description:'Five slides with speaker notes and a fade between them.'}
];
export async function loadExample(id:string):Promise<DesignDocument>{const example=exampleProjects.find(e=>e.id===id);if(!example)throw Error('Choose a listed example.');const response=await fetch(`./examples/${example.id}.json`);if(!response.ok)throw Error('This example could not be read. Try again.');return templateDocument(await response.json());}
export const templates:TemplateDefinition[]=[
 {id:'orbit',name:'Orbit · creative studio',category:'Web',description:'A warm editorial landing page with an editable hero, shapes and work card.',create:landing},
 {id:'margin',name:'Margin · reading companion',category:'Mobile',description:'A mobile reading library, featured book and bookshelf.',create:reader},
 {id:'tempo',name:'Tempo · project dashboard',category:'Dashboard',description:'A desktop workspace with navigation, metric cards and project rows.',create:dashboard},
 {id:'retrospective',name:'Team retrospective',category:'Whiteboard',description:'Three columns with editable native sticky notes for your next review.',create:retro},
 {id:'journey',name:'Customer journey',category:'Whiteboard',description:'Connected sticky notes that retain Whiteboard editing behavior.',create:journey},
 {id:'brand-campaign',name:'Campaign starter',category:'Brand',description:'A local brand project with a sample kit, three published templates and editable text and image slots.',create:brandStarterDocument},
 {id:'story',name:'An idea worth sharing',category:'Presentation',description:'A three-slide starter deck with native slide templates and presenter tools.',create:story},
];
