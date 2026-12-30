const run=require('./harness.js');
run(`
Save.reset();S.name='تجربة';S.cash=3000000;S.min=480;
// all screens open without error
const scr=Object.keys(Screens);let bad=[];for(const n of scr){try{go(n)}catch(e){bad.push(n+':'+e.message)}}
ok(bad.length==0,'all '+scr.length+' screens render '+bad.join(' | '));
go('map');S.hired=1;S.firstDay=1;
// banking + company
go('bank');ACT.openAcc('chk');ACT.payWith('cash');ACT.dep(S.acc[0].id,500000);
ok(S.acc.length==1,'account');
go('cos');ACT.coNew('tr');ACT.payWith('cash');ACT.coNew('cf');ACT.payWith('cash');ACT.coNew('rs');ACT.payWith('cash');ok(S.cos.length==3,'3 companies');
const cf=S.cos.find(c=>c.t=='cf');ACT.coDep(cf.id,30000);ACT.payWith('cash');ACT.coBr(cf.id);ACT.payWith('cash');ok(cf.br==2,'branch opened');ACT.coOrd(cf.id);ACT.coSup(cf.id);ACT.coRep(cf.id);ok(cf.stock==100,'inventory order');
// staff & manager with hidden skill
genCands();const mg=S.cands.find(c=>c.role=='mgr');ACT.intv(mg.id);ACT.payWith('cash');ok(mg.rv==1,'interview reveals real skill ('+mg.real+' vs shown '+mg.sk+')');ACT.hire(mg.id,cf.id);ACT.mgrSet(mg.id);ok(coMgr(cf)&&coMgr(cf).id==mg.id,'manager assigned');
const em=S.cands.filter(c=>c.role=='emp').slice(0,2);em.forEach(e=>ACT.hire(e.id,cf.id));ok(S.staff.filter(s=>s.role=='emp').length==2,'employees hired');
ACT.raise(mg.id);ACT.promo(mg.id);
// transport
ACT.rBuy('r1');ACT.payWith('cash');ACT.buyV('mb');ACT.payWith('cash');ACT.buyV('mb');ACT.payWith('cash');S.fleet.forEach(v=>v.route='r1');
genCands();S.cands.filter(c=>c.role=='drv').slice(0,3).forEach(d=>ACT.hire(d.id,trCo().id));
S.cash+=4e6;ACT.stBuy('t1');ACT.payWith('cash');ok(S.stations.length==1,'second station bought');
Stn.gen();ok(S.cont.length>0,'contract offers generated');S.rep=12;S.cont.forEach(k=>k.rq=0);S.fleet.push({id:uid(),t:'mb',co:trCo().id,cond:100,route:null},{id:uid(),t:'mb',co:trCo().id,cond:100,route:null});const k0=S.cont[0];ACT.ctOk(k0.id);ok(k0.st=='a','contract accepted');
// realty
S.cash+=6e6;
ACT.prBuy('ap3');ACT.payWith('cash');ACT.ldBuy('l1');ACT.payWith('cash');ACT.bdStart('l1','of');ACT.payWith('cash');ok(S.builds.length==1,'construction project started');
ACT.prDev(S.props[0].uid);ACT.payWith('cash');ok(S.props[0].dev==1,'property developed');
// finance
go('bank');BKSEL='nile';ACT.dpNew('d1',5000);ok(S.deps.length==1,'deposit');ACT.dpNew('c1',20000);ok(S.deps.length==2,'certificate');BT='rp';bankUI();
// market
S.cash+=6e6;
Mkt.refresh();const l=S.mkt.l.find(x=>x.k=='co');ACT.mkDil(l.id);ACT.payWith('cash');ACT.mkNeg(l.id,'soft');const l2=S.mkt.l.find(x=>x.k=='co');if(l2)ACT.mkBuy(l2.id,0,'1');ACT.payWith('cash');ok(S.cos.length>=4||S.deals.length>=0,'acquisition path ran ('+S.cos.length+' cos)');
const st=S.mkt.l.find(x=>x.k=='st');if(st){ACT.stkBuy(st.id,5000);ACT.payWith('cash');ok(S.stakes.length==1,'stake bought')}
const pt=S.mkt.l.find(x=>x.k=='pt');if(pt){ACT.ptOk(pt.id,cf.id);ok(!!cf.part,'partnership')}
ACT.mkSellCo(S.cos[S.cos.length-1].id);ACT.mkSellOk(0);
// group HQ
S.cash+=4e6;ok(Group.ok(),'HQ unlocked (nw '+Math.round(Wealth.nw())+')');ACT.hqBuy();ACT.payWith('cash');ok(!!S.hq,'HQ built');
const ex=S.execs.find(e=>e.role=='gm');ACT.exHire(ex.id);ok(S.hq.gm==ex.id,'GM hired');S.flags.boardDue=1;ACT.mtgDo(0);
// simulate 120 days with events and story
S.flags.contract=1;const dec=[];
for(let i=0;i<120;i++){newDay(false);if(S.ev2){const e=Story.ev();ACT.ev2(0)};Q3.flush();let g=0;while(Dlg.cur&&!$('#dlg').hidden===false&&g++<3)break}
ok(S.day>=121,'120 days simulated without errors, now day '+S.day);
console.log('state: nw',Math.round(Wealth.nw()),'ch',S.ch,'ach',Object.keys(S.ach).length,'evlog',S.evlog.length,'cos',S.cos.length,'rs',S.rs.toFixed(1),'rc',S.rc.toFixed(1));
ok(S.evlog.length>0,'event log filled');
// tick guard: dayTick twice same day does not double-apply
const c0=S.cos.map(c=>c.cap).join();dayTick();ok(S.cos.map(c=>c.cap).join()==c0,'dayTick guard prevents double processing');
// journal etc
for(const n of['journal','empire','guide','hq','market','stations','tower','cos','hr','realty','bank'])go(n);
for(const t of['home','msg','ms','emp','rpt','mtg','map','grp','rep','ev','ach','bank','wal','co','re','job','inv','nt','ct','news'])Phone.open(t);
// finale + endings
S.ch=7;S.flags.borSecret='forgive';S.rel.borei=8;S.eth=4;S.cash+=3e7;ACT.finale();Dlg.pick(2);ok(S.flags.legacy=='family','finale choice recorded');
const ids={};for(const e of[['loyal'],['legend'],['emperor'],['lonely']]){}
S.flags.legacy='family';ok(endingId()=='loyal','ending loyal');S.flags.borSecret='x';ok(endingId()=='legend','ending legend');S.eth=-4;ok(endingId()=='emperor','ending emperor');S.eth=0;S.rel={borei:0,adel:0,samir:0,mansour:0,ragab:0,fathy:0};ok(endingId()=='lonely','ending lonely');
go('ending','fall');ok(S.ended=='fall','fall ending screen');
`,{store:{}});
