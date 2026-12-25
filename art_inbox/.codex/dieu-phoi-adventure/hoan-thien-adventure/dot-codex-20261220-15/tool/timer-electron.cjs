const {app,BrowserWindow}=require('electron');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
app.setPath('userData',join(tmpdir(),'sobi-adventure-runtime-23'));
let win;
app.whenReady().then(()=>{
 win=new BrowserWindow({show:false,width:1600,height:900,useContentSize:true,webPreferences:{backgroundThrottling:false,nodeIntegration:false,contextIsolation:true}});
 win.loadURL('about:blank');
});
app.on('window-all-closed',()=>app.quit());
