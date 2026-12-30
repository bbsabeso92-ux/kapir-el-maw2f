const run=require('./harness.js');
const old={v:3,name:'كريم',day:12,cash:777,debt:15000,due:30,shifts:3,met:1,offer:1,hired:1,firstDay:1,rate:4.5,rateN:6,rep:9,flags:{humble:1},msgs:[{f:'x',t:'y',d:1}],ledger:[{d:1,t:'a',a:5}],cos:[{id:1,t:'cf',name:'كافيه',cap:100,lvl:1,mgr:0,debt:0,last:5,hist:[],sw:0}],staff:[{id:2,n:'س',role:'drv',sal:150,sk:3,mor:70,co:1}],props:[{uid:3,id:'ks',val:60000,rented:true}],myst:{stage:'done',land:'l1',lvl:1,due:0},uid:10};
run(`
localStorage.setItem('kabir_v3',JSON.stringify(${JSON.stringify(old)}));
ok(Save.legacy(),'legacy V2 save found and migrated into slot 1');
ok(Save.exists(1)&&S.name=='كريم'&&S.cash==777&&S.day==12&&S.debt==15000,'old progress preserved (name/cash/day/debt)');
ok(S.sv==3&&S.cos[0].stock==70&&S.cos[0].br==1&&S.staff[0].perf==70&&S.stations.length==1&&S.rs>0,'schema upgraded: company/staff/station fields + reputation dims');
ok(localStorage.getItem('kabir_v3')!==null,'legacy key left untouched');
Save.slot=2;S.cash=999;ok(Save.saveTo(2)&&Save.info(2).name=='كريم','save to slot 2 ('+Save.info(2).nw+')');
Save.slot=2;S.cash=1234;Save.save();ok(Save.load(2)&&S.cash==1234,'load slot 2');
// corruption
const k=Save.key(2);const raw=JSON.parse(localStorage.getItem(k));raw.d=raw.d.replace('1234','9999999');localStorage.setItem(k,JSON.stringify(raw));
ok(Save.info(2).bad===true,'tampered save detected by checksum');
ok(Save.load(2)&&Save.recovered==1&&S.cash==999,'corrupt slot recovered from previous backup (cash '+S.cash+')');
ok(Save.load(3)===false,'empty slot refuses to load');
// once guard
S.once={};let n=0;once('k',()=>n++);once('k',()=>n++);ok(n==1,'once() prevents double reward');
// pause/speed
go('dash');S.speed=2;const m0=S.min;Clock.tick();ok(S.min==m0+4,'speed 2 advances time (+4 min)');Clock.pause(true);const m1=S.min;Clock.tick();ok(S.min==m1,'paused: time frozen');Clock.pause(false);
ok(Season.name()&&['شتاء','ربيع','صيف','خريف'].includes(Season.name()),'season '+Season.name());
// icons
ok(Ico.fix('💰 100').includes('<svg')&&!/💰/.test(Ico.fix('💰 100')),'emoji converted to SVG icon');
ok(Ico.i('coin').includes('<svg')&&Object.keys(IC).length>=50,'icon library '+Object.keys(IC).length);
go('dash');UI();ok(true,'HUD renders with icons');
`,{store:{}});
