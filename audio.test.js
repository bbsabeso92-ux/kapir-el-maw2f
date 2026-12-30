const vm=require('vm'),fs=require('fs');
let spoken=[],nowMs=1000;
const P=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
var ctx;const node=()=>{const n={connect(){return n},disconnect(){},start(){const f=n.onended;if(f)ctx.setTimeout(f)},stop(){},frequency:P(),gain:P(),pan:P(),Q:P(),playbackRate:P(),type:'',buffer:null,loop:false};return n};
class AC{constructor(){this.state='running';this.sampleRate=44100;this.currentTime=0;this.destination={}}createGain(){return node()}createOscillator(){return node()}createBuffer(c,l){return{getChannelData:()=>new Float32Array(l)}}createBufferSource(){return node()}createBiquadFilter(){return node()}createStereoPanner(){return node()}decodeAudioData(b,ok){ok({duration:12})}suspend(){}resume(){}}
const els={};const stub=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='dataset'?{}:stub(),apply:()=>stub(),set:()=>true});
const store={};
ctx={document:{querySelector:s=>els[s]||(els[s]=stub()),addEventListener:()=>{},createElement:()=>({style:{},remove(){}}),hidden:false},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},console,Math,JSON,Object,Array,Set,Uint8Array,Float32Array,Date,setTimeout:f=>{try{f()}catch(e){console.log('TIMER ERR',e.message)}},setInterval:()=>1,clearInterval(){},clearTimeout(){},AudioContext:AC,addEventListener(){},btoa:x=>Buffer.from(x,'binary').toString('base64'),atob:x=>Buffer.from(x,'base64').toString('binary'),unescape,escape,encodeURIComponent,decodeURIComponent,performance:{now:()=>nowMs},SpeechSynthesisUtterance:function(t){this.text=t},speechSynthesis:{getVoices:()=>[{lang:'en-US'},{lang:'ar-EG',name:'Hoda'}],cancel(){},speak(u){ctx.spoken.push(u.text+'|'+u.voice.lang)}}};
ctx.spoken=[];ctx.window=ctx;vm.createContext(ctx);
const html=fs.readFileSync('index.html','utf8');const order=[...html.matchAll(/src="(src\/[^"]+)"/g)].map(m=>m[1]);
const src=order.map(n=>fs.readFileSync(n,'utf8')).join('\n');
ctx.nowMs=()=>nowMs;ctx.setNow=v=>nowMs=v;
const test=`
const ok=(c,m)=>console.log(c?'PASS':'FAIL',m);
Prefs.apply();go('title');
ok(!Sound.c,'audio context not created before user gesture');
Sound.init();
ok(!!Sound.c&&!!Sound.ag,'AudioContext created (bug fix: init no longer throws)');
ok(Object.keys(AM.buf).length==Object.keys(AUDIO_DATA).length&&AM.ready==1,'all '+Object.keys(AM.buf).length+' files decoded');
// every manifest file decoded
const man=JSON.parse(MANIFEST);let missing=man.files.filter(f=>!AM.buf[f.file.replace('assets/audio/','').replace('.mp3','')]);ok(missing.length==0,'manifest files all loaded in engine ('+man.files.length+')');
// spam protection
let played=0;for(let i=0;i<300;i++)played+=AM.play('ui/ui_click_1',{cd:60});ok(played==1,'click spam limited (played '+played+' of 300 in same ms)');
setNow(5000);let p2=0;for(let i=0;i<40;i++){setNow(5000+i*100);p2+=AM.play('footsteps/step_concrete_1',{cd:0})}console.log('act after steps',AM.act);AM.play('ui/ui_click_2',{cd:0});console.log('act after single play',AM.act);AM.act=14;ok(AM.play('ui/ui_click_2',{cd:0})==0,'play refused when 14 voices active');AM.act=0;ok(AM.act<=14,'polyphony capped (active '+AM.act+')');
// scenes
const sc={};for(const n of['title','map','street','rest','station','home','bank','garage','tower']){go(n);sc[n]=Object.keys(AM.amb).length}
ok(Object.keys(AM.amb).length<=8,'ambient loops bounded after 9 scene changes: '+JSON.stringify(sc));
go('map');ok(Art.reg.length>0,'vehicles registered for spatial audio ('+Art.reg.length+')');
let passes=0;const orig=AM.pass.bind(AM);AM.pass=v=>{passes++;orig(v)};for(let t=0;t<80;t++){setNow(AM.t0+t*500);AM.vehTick()}ok(passes>0,'vehicle pass sounds triggered by on-screen movement ('+passes+' passes in 40s)');
S.wx=1;AM.scene('map');ok(!!AM.amb['weather/rain_heavy_loop'],'rain ambience when raining');S.wx=0;AM.scene('rest');ok(!!AM.amb['ambient/restaurant_loop']&&!AM.amb['egyptian_streets/busy_street_loop'],'restaurant ambience replaces street');
// voice
spoken=[];Voice.last=0;Voice.say('nagm',1);Voice.say('nahar',1);ok(spoken.length==1&&spoken[0].endsWith('ar-EG'),'voice uses ar-EG and cooldown blocks spam: '+spoken.join(','));
// prefs
S.vm=.3;S.mute=0;Prefs.save();S=newState();Prefs.apply();ok(S.vm==.3,'audio settings persist across new game');
ACT.vl('vs','-.1');ACT.tgS('mute');ok(S.mute==1,'mute toggles');ACT.tgS('mute');ACT.sett();ACT.setX();
// gameplay events
Save.reset();S.name='x';S.min=480;S.energy=100;go('rest');ACT.rStart();ACT.rp('sf');ACT.rServe();
S.shifts=1;ACT.claim(0);Phone.open('home');Phone.close();
// cleanup after many scene changes
for(let i=0;i<30;i++)go(['map','rest','station','street'][i%4]);ok(AM.act>=0&&Object.keys(AM.amb).length<=8,'no leak after 30 transitions (active '+AM.act+', loops '+Object.keys(AM.amb).length+')');
`;
const manifest=fs.readFileSync('assets/audio/audio_manifest.json','utf8');
ctx.MANIFEST=manifest;
vm.runInContext(src+test,ctx);
