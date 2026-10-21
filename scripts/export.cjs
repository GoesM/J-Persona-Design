// Run using Electron. Generates deterministic native assets and verifies preview.
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
app.setPath('userData',path.join(root,'.cache','electron'));
require('../src/characters.js');
app.disableHardwareAcceleration();
app.whenReady().then(async()=>{try{
 const win=new BrowserWindow({show:false,width:1440,height:1400,webPreferences:{contextIsolation:true}});
 await win.loadFile(path.join(root,'index.html'));
 const manifest={version:'0.2.0',license:'See LICENSE.md',canvas:[256,256],anchor:[128,232],fps:8,frameCount:8,states:JPersona.states,characters:[]};
 for(const c of JPersona.characters){
  const dir=path.join(root,'assets',c.id);fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'character.svg'),JPersona.svg(c.id));
  fs.writeFileSync(path.join(dir,'icon.svg'),JPersona.svg(c.id,'idle',0,{icon:true,square:true}));
  const result=await win.webContents.executeJavaScript(`(async()=>{
   const id=${JSON.stringify(c.id)};
   async function raster(svg,w,h){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await im.decode();const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);return cv;}
   const out={};for(const size of [48,72,96,144,192,256,512,1024]){out['icon-'+size+'.png']=(await raster(JPersona.svg(id,'idle',0,{icon:true,square:true}),size,size)).toDataURL();}
   out['character.png']=(await raster(JPersona.svg(id),512,512)).toDataURL();
   const fg=document.createElement('canvas');fg.width=432;fg.height=432;fg.getContext('2d').drawImage(await raster(JPersona.svg(id),256,256),88,88);out['android-foreground.png']=fg.toDataURL();
   const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=1536;const ctx=sheet.getContext('2d');
   for(let r=0;r<JPersona.states.length;r++)for(let f=0;f<8;f++){ctx.drawImage(await raster(JPersona.svg(id,JPersona.states[r],f),256,256),f*256,r*256);}
   out['spritesheet.png']=sheet.toDataURL();return out;
  })()`);
  for(const [name,data]of Object.entries(result))fs.writeFileSync(path.join(dir,name),Buffer.from(data.split(',')[1],'base64'));
  const png=fs.readFileSync(path.join(dir,'icon-256.png'));const ico=Buffer.alloc(22);ico.writeUInt16LE(1,2);ico.writeUInt16LE(1,4);ico.writeUInt16LE(1,10);ico.writeUInt16LE(32,12);ico.writeUInt32LE(png.length,14);ico.writeUInt32LE(22,18);fs.writeFileSync(path.join(dir,'app.ico'),Buffer.concat([ico,png]));
  const atlas={image:'spritesheet.png',width:2048,height:1536,anchor:[128,232],animations:Object.fromEntries(JPersona.states.map((s,row)=>[s,{fps:8,loop:true,frames:Array.from({length:8},(_,f)=>({x:f*256,y:row*256,w:256,h:256}))}]))};
  fs.writeFileSync(path.join(dir,'atlas.json'),JSON.stringify(atlas,null,2));
  const android=path.join(dir,'android');fs.mkdirSync(android,{recursive:true});
  fs.writeFileSync(path.join(android,'ic_launcher.xml'),'<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/j_persona_background"/><foreground android:drawable="@drawable/j_persona_foreground"/></adaptive-icon>');
  fs.writeFileSync(path.join(android,'colors.xml'),'<resources><color name="j_persona_background">'+c.light+'</color></resources>');
  manifest.characters.push({...c,basePath:'assets/'+c.id+'/',icon:'icon-512.png',windowsIcon:'app.ico',vector:'character.svg',sprite:'spritesheet.png',atlas:'atlas.json'});
  console.log('Exported '+c.id);
 }
 fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify(manifest,null,2));
 await win.webContents.executeJavaScript(`document.querySelectorAll('j-persona').forEach(p=>p.setAttribute('paused',''));`);
 fs.mkdirSync(path.join(root,'preview'),{recursive:true});
 fs.writeFileSync(path.join(root,'preview','desktop.png'),(await win.webContents.capturePage()).toPNG());
 const qa=await win.webContents.executeJavaScript(`(()=>{const errors=[];for(const c of JPersona.characters){choose(c.id);for(const s of JPersona.states){pet.setAttribute('state',s);if(!pet.shadowRoot.querySelector('svg'))errors.push(c.id+s);}}return {cards:document.querySelectorAll('.card').length,errors,overflow:document.documentElement.scrollWidth>innerWidth};})()`);
 win.setContentSize(390,844);await new Promise(r=>setTimeout(r,200));
 fs.writeFileSync(path.join(root,'preview','mobile.png'),(await win.webContents.capturePage()).toPNG());
 qa.mobileOverflow=await win.webContents.executeJavaScript('document.documentElement.scrollWidth>innerWidth');
 fs.writeFileSync(path.join(root,'preview','qa.json'),JSON.stringify(qa,null,2));
 if(qa.cards!==8||qa.errors.length||qa.overflow||qa.mobileOverflow)throw new Error(JSON.stringify(qa));
 console.log('QA passed '+JSON.stringify(qa));app.quit();
 }catch(e){console.error(e);app.exit(1);}});
