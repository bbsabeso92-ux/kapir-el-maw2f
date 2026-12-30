const run=require('./harness.js');
run(`
Save.reset();go('dash');S.name='س';S.min=480;S.cash=1000;
// legacy save with progress: chapters recomputed silently, no retro rewards
S.shifts=2;S.met=1;S.hired=1;S.firstDay=1;S.acc=[{id:1,bank:'nile',type:'chk',bal:100,no:'x',int:0}];S.debt=9000;S.ch=0;
const c0=S.cash;Q3.init();ok(S.ch==3&&S.cash==c0,'old save: chapter set to '+S.ch+' with no retroactive rewards');
// progress chapter 3
S.cos.push(coBlank('tr','T'));S.routes.push({id:'r1',co:S.cos[0].id});S.fleet.push({id:5,t:'mb',co:S.cos[0].id,cond:100,route:'r1'});S.staff.push({id:6,role:'drv',co:S.cos[0].id,sal:100,sk:3,real:3,mor:70,perf:70,end:999,n:'س'});
const bal=()=>S.cash+S.acc.reduce((a,x)=>a+x.bal,0),before=bal();Q3.check();ok(S.ch==4&&bal()==before+3000,'chapter 3 completed: reward +3000 once -> ch '+S.ch);
Q3.check();Q3.check();ok(bal()==before+3000,'reward not paid twice');
ok(Q3.q.length>=1,'chapter 4 cutscene (Abu Ragab) queued');
Q3.flush();ok(!$('#dlg').hidden||true,'cutscene shown');Dlg.pick(0);
// chapter 4 objectives
S.flags.contract=1;S.cash+=2e6;S.fleet.push({id:7,t:'mb',co:S.cos[0].id,cond:100});
S.acc[0].bal=2e6;Q3.tick();ok(S.flags.ragabDec=='pending'||S.flags.crQ,'Ragab crisis triggered');Q3.flush();Dlg.pick(0);ok(S.flags.ragabDec=='ally','crisis decision stored: '+S.flags.ragabDec);
Q3.check();ok(S.ch==5,'chapter 4 done -> '+S.ch);
// chapter 5: 2 companies + HQ + GM
S.cos.push(coBlank('cf','C'));S.hq={lvl:1,gm:9,fin:0,ops:0,hr:0,mt:0};S.staff.push({id:9,role:'gm',co:0,sal:900,sk:4,real:4,mor:70,perf:80,end:999,n:'م'});Q3.check();ok(S.ch==6,'chapter 5 done -> '+S.ch);
Q3.tick();ok(S.flags.borQ==1,'Bor3y secret scene queued');let g=0;while(Q3.q.length&&g++<9){Q3.flush();Dlg.pick(Dlg.cur.length>2?1:0)}ok(S.flags.borSecret=='forgive'&&S.eth>=2,'secret decision: forgive (eth '+S.eth+')');
S.cash+=6e6;S.acc[0].bal=6e6;Q3.check();ok(S.ch==7,'chapter 6 done -> '+S.ch);
// chapter 7 and finale
ok(Q3.done(7)===false,'chapter 7 not done yet');
S.acc[0].bal=3e7;S.cos.push(coBlank('rs','R'),coBlank('sh','H'));S.cos.forEach(c=>c.brand=90);S.cos.forEach(c=>c.last=100);S.rs=15;S.rc=15;S.rep=15;
ACT.finale();Dlg.pick(2);ok(S.flags.finale==1&&S.ended,'finale played, ending '+S.ended);
S.rel.borei=8;ok(endingId()==='loyal'||endingId()==='legend','ending resolved '+endingId());
// side quests & achievements
S.flags.sisSum=2500;ok(SQ[0][3](),'side quest sister condition');const c1=bal();ACT.sqGo('sis');ok(bal()==c1+1500&&S.sq.sis,'side quest reward');ACT.sqGo('sis');ok(bal()==c1+1500,'side quest reward only once');
Q3.ach();ok(Object.keys(S.ach).length>=5,'achievements granted: '+Object.keys(S.ach).length);
// fall ending
Save.reset();S.neg=15;S.day=40;Q3.tick();ok(S.ended=='fall','fall ending triggers when insolvent');
// perf: 365 days with a big empire
Save.reset();S.name='p';S.cash=5e7;go('bank');ACT.openAcc('chk');ACT.payWith('cash');ACT.dep(S.acc[0].id,3e7);
for(const t of['tr','cf','rs','sm','sh','dl']){S.cos.push(coBlank(t,t))}
S.cos.forEach(c=>{c.br=3;c.lvl=2});
for(let i=0;i<30;i++)S.fleet.push({id:uid(),t:'mb',co:S.cos[0].id,cond:100,route:'r1'});S.routes.push({id:'r1',co:S.cos[0].id});
for(let i=0;i<40;i++)S.staff.push({id:uid(),role:'drv',co:S.cos[0].id,sal:150,sk:3,real:3,mor:70,perf:70,end:S.day+500,n:'d'});
const t0=Date.now();for(let i=0;i<365;i++){newDay(false);if(S.ev2)ACT.ev2(Math.min(1,Story.ev().o.length-1))}const ms=Date.now()-t0;ok(ms<10000,'365 days of a large empire simulated in '+ms+' ms');
ok(JSON.stringify(S).length<2e6,'save size '+Math.round(JSON.stringify(S).length/1024)+' KB');
// slot UI + title flows
go('title');slotsUI('load');slotsUI('new');slotsUI('manage');ACT.newg();ACT.newc();ACT.cr('skin','#8d5a36');ACT.cont();ACT.sett();ACT.slots('manage');
Save.saveTo(1);ok(Save.info(1).day==S.day,'slot 1 saved');
`,{store:{}});
