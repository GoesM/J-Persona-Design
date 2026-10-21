const {app,BrowserWindow,Menu}=require('electron');
const path=require('node:path');
require('../src/characters.js');
app.setPath('userData',path.join(__dirname,'../.cache/desktop-demo'));
app.whenReady().then(async()=>{
 const win=new BrowserWindow({width:260,height:280,transparent:true,frame:false,resizable:false,alwaysOnTop:true,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
 await win.loadFile(path.join(__dirname,'desktop.html'));
 const change=(key,value)=>win.webContents.executeJavaScript(`document.querySelector('j-persona').setAttribute(${JSON.stringify(key)},${JSON.stringify(value)})`);
 win.webContents.on('context-menu',()=>Menu.buildFromTemplate([
  {label:'角色',submenu:JPersona.characters.map(c=>({label:c.id+' '+c.name,click:()=>change('character',c.id)}))},
  {label:'动作',submenu:JPersona.states.map(s=>({label:s,click:()=>change('state',s)}))},
  {type:'separator'},{label:'退出桌宠',click:()=>app.quit()}
 ]).popup({window:win}));
});
app.on('window-all-closed',()=>app.quit());
