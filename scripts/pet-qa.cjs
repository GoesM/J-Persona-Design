const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),out=path.join(root,'preview/pet');fs.mkdirSync(out,{recursive:true});
app.disableHardwareAcceleration();app.setPath('userData',path.join(root,'.cache/pet-qa'));
app.whenReady().then(async()=>{const w=new BrowserWindow({show:false,width:1220,height:1060,useContentSize:true,webPreferences:{offscreen:true,backgroundThrottling:false}});
try{await w.loadURL('data:text/html,<html><body></body></html>');for(const f of ['pet-data.js','pet-runtime.js'])await w.webContents.executeJavaScript(fs.readFileSync(path.join(root,'pet',f),'utf8'));
const ids=Object.keys(JSON.parse(fs.readFileSync(path.join(root,'src/pet-rigs.json'),'utf8')));const reports=[];
for(let offset=0;offset<8;offset+=4){
 const data=await w.webContents.executeJavaScript(`(()=>{document.body.style='margin:0;background:#f4f6f3;font:13px sans-serif';document.body.replaceChildren();const results=[];for(const id of ${JSON.stringify(ids.slice(offset,offset+4))})for(const [state,t] of [['idle',0],['walk',.15],['walk',.45],['added',.3],['celebrate',.2],['sleep',1]]){const card=document.createElement('div');card.style='width:200px;height:255px;display:inline-block;vertical-align:top';card.innerHTML='<div>'+id+' · '+state+' '+t+'</div>'+JPet.pose(id,state,t);const svg=card.querySelector('svg');svg.style='width:200px;height:225px';document.body.append(card);const b=svg.getBBox();results.push({id,state,t,bounds:[b.x,b.y,b.width,b.height]});}return results;})()`);
 reports.push(...data);await new Promise(r=>setTimeout(r,500));fs.writeFileSync(path.join(out,'poses-'+offset+'.png'),(await w.webContents.capturePage()).toPNG());
}
fs.writeFileSync(path.join(out,'qa.json'),JSON.stringify(reports,null,2));console.log('48 poses rendered');w.destroy();app.quit();}catch(e){console.error(e);app.exit(1);}});
