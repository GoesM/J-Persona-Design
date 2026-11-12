/** Build articulated assets from the original SVG parts. No network or raster generation. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const {JSDOM}=require(path.join(root,'../日程app/node_modules/jsdom'));
const context={};vm.runInNewContext(fs.readFileSync(path.join(root,'src/characters.js'),'utf8'),context);
const rigs=JSON.parse(fs.readFileSync(path.join(root,'src/pet-rigs.json'),'utf8'));
const metadata=JSON.parse(fs.readFileSync(path.join(root,'src/pet-parts.json'),'utf8'));
const art={};
for(const c of context.JPersona.characters){
  const dom=new JSDOM(context.JPersona.svg(c.id),{contentType:'image/svg+xml'});
  const svg=dom.window.document.querySelector('g > svg'),rig=rigs[c.id];
  art[c.id]=[...svg.children].map((element,index)=>{
    const b=metadata[c.id][index];let part='body';
    for(const group of ['shadow','leftLeg','rightLeg','leftArm','rightArm'])if(rig[group].includes(index))part=group;
    if(part==='body'&&b.y+b.h/2<rig.headMax)part='head';
    const [x1,y1,x2,y2]=rig.eyes;
    if(b.fill==='rgb(43, 43, 43)'&&b.w<14&&b.h<18&&b.y<140)part='eye';
    return {part,svg:element.outerHTML,center:[b.x+b.w/2,b.y+b.h/2]};
  });
  dom.window.close();
}
fs.mkdirSync(path.join(root,'pet'),{recursive:true});
const manifest={version:'1.0.0',characters:context.JPersona.characters.map(({id,name})=>({id,name})),states:['idle','walk','start','settle','wave','added','celebrate','sleep'],canvas:[256,256],anchor:[128,238],bounds:[8,8,240,240],source:'16Personalities / NERIS Analytics Limited',runtime:'pet-runtime.js'};
fs.writeFileSync(path.join(root,'pet/manifest.json'),JSON.stringify(manifest,null,2));
fs.writeFileSync(path.join(root,'pet/pet-data.js'),'window.JPetData='+JSON.stringify({manifest,rigs,art})+';\n');
fs.copyFileSync(path.join(root,'src/pet-runtime.js'),path.join(root,'pet/pet-runtime.js'));
fs.copyFileSync(path.join(root,'LICENSE.md'),path.join(root,'pet/NOTICE.md'));
console.log('Built eight articulated characters, '+manifest.states.length+' states.');
