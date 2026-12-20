const {app,BrowserWindow}=require('electron');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
app.setPath('userData',join(tmpdir(),'sobi-adventure-runtime-23'));
let win;
app.whenReady().then(()=>{
 win=new BrowserWindow({show:false,width:1600,height:900,useContentSize:true,webPreferences:{backgroundThrottling:false,nodeIntegration:false,contextIsolation:true}});
 win.loadURL('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview=map_mountain_foot');
});
app.on('window-all-closed',()=>app.quit());
