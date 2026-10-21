const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
app.setPath('userData',path.join(root,'.cache/app-icons'));
app.disableHardwareAcceleration();
require('../src/characters.js');require('../src/app-icons.js');
const sizes=[16,24,32,48,64,72,96,128,144,192,256,512,1024];
function ico(dir){const dims=[16,24,32,48,64,128,256],bufs=dims.map(n=>fs.readFileSync(path.join(dir,`icon-${n}.png`))),header=Buffer.alloc(6+16*dims.length);header.writeUInt16LE(1,2);header.writeUInt16LE(dims.length,4);let offset=header.length;dims.forEach((n,i)=>{let j=6+16*i;header[j]=n===256?0:n;header[j+1]=header[j];header.writeUInt16LE(1,j+4);header.writeUInt16LE(32,j+6);header.writeUInt32LE(bufs[i].length,j+8);header.writeUInt32LE(offset,j+12);offset+=bufs[i].length;});return Buffer.concat([header,...bufs]);}
app.whenReady().then(async()=>{try{
 const win=new BrowserWindow({show:false,width:1440,height:1200,webPreferences:{contextIsolation:true}});
 await win.loadFile(path.join(root,'app-icons.html'));
 const manifest={version:'0.3.0',characterSource:'16Personalities / NERIS Analytics Limited',design:'Static character + schedule panel / ledger badge',icons:[]};
 for(const c of JPersona.characters)for(const kind of ['schedule','ledger']){
  const dir=path.join(root,'app-icons',c.id,kind);fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'icon.svg'),JAppIcons.svg(c.id,kind));
  fs.writeFileSync(path.join(dir,'foreground.svg'),JAppIcons.svg(c.id,kind,{transparent:true}));
  const images=await win.webContents.executeJavaScript(`(async()=>{
   const id=${JSON.stringify(c.id)},kind=${JSON.stringify(kind)};
   async function canvas(svg,n){const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();const cv=document.createElement('canvas');cv.width=cv.height=n;cv.getContext('2d').drawImage(img,0,0,n,n);return cv;}
   const out={};for(const n of ${JSON.stringify(sizes)})out['icon-'+n+'.png']=(await canvas(JAppIcons.svg(id,kind),n)).toDataURL();
   out['icon-square-512.png']=(await canvas(JAppIcons.svg(id,kind,{square:true}),512)).toDataURL();
   out['foreground-512.png']=(await canvas(JAppIcons.svg(id,kind,{transparent:true}),512)).toDataURL();
   const fg=document.createElement('canvas');fg.width=fg.height=432;fg.getContext('2d').drawImage(await canvas(JAppIcons.svg(id,kind,{transparent:true}),216),108,108);out['android-foreground.png']=fg.toDataURL();return out;
  })()`);
  for(const [name,data]of Object.entries(images))fs.writeFileSync(path.join(dir,name),Buffer.from(data.split(',')[1],'base64'));
  fs.writeFileSync(path.join(dir,'app.ico'),ico(dir));
  const res=path.join(dir,'android','res');
  for(const [density,n]of Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192})){const target=path.join(res,'mipmap-'+density);fs.mkdirSync(target,{recursive:true});fs.copyFileSync(path.join(dir,`icon-${n}.png`),path.join(target,'ic_launcher.png'));}
  for(const d of ['drawable-xxxhdpi','values','mipmap-anydpi-v26'])fs.mkdirSync(path.join(res,d),{recursive:true});
  fs.copyFileSync(path.join(dir,'android-foreground.png'),path.join(res,'drawable-xxxhdpi','j_app_foreground.png'));
  fs.writeFileSync(path.join(res,'values','j_app_colors.xml'),`<resources><color name="j_app_background">${c.light}</color></resources>`);
  fs.writeFileSync(path.join(res,'mipmap-anydpi-v26','ic_launcher.xml'),'<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/j_app_background"/><foreground android:drawable="@drawable/j_app_foreground"/></adaptive-icon>');
  manifest.icons.push({character:c.id,app:kind,basePath:`${c.id}/${kind}/`,svg:'icon.svg',png:'icon-512.png',windows:'app.ico',android:'android/res',sizes});
 }
 fs.writeFileSync(path.join(root,'app-icons','manifest.json'),JSON.stringify(manifest,null,2));
 await win.reload();await new Promise(r=>setTimeout(r,300));
 const qa=await win.webContents.executeJavaScript(`({cards:document.querySelectorAll('.card').length,broken:Array.from(document.images).filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src),overflow:document.documentElement.scrollWidth>innerWidth})`);
 fs.writeFileSync(path.join(root,'preview','app-icons.png'),(await win.webContents.capturePage()).toPNG());
 win.setContentSize(390,844);await new Promise(r=>setTimeout(r,100));
 qa.mobileOverflow=await win.webContents.executeJavaScript('document.documentElement.scrollWidth>innerWidth');
 fs.writeFileSync(path.join(root,'preview','app-icons-qa.json'),JSON.stringify(qa,null,2));
 if(qa.cards!==8||qa.broken.length||qa.overflow||qa.mobileOverflow)throw new Error(JSON.stringify(qa));
 console.log('16 icon sets exported. '+JSON.stringify(qa));app.quit();
 }catch(e){console.error(e);app.exit(1);}});
