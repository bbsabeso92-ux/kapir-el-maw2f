/* الوقت: إيقاف مؤقت + سرعة (0/1/2/4) + مواسم. الوقت الأساسي بيمشي بالأفعال؛ السرعة بتخلّيه يمشي لوحده كمان */
const SEAS=['شتاء','ربيع','صيف','خريف'],Season={idx(d){return Math.floor((((d||S.day)-1)%360)/90)},name(){return SEAS[this.idx()]},ramadan(){const d=((S.day-1)%360);return d>=150&&d<180},
 mult(t){const s=this.idx(),r=this.ramadan();let m=1;if(s==2){if(t=='cf')m*=1.12;if(t=='rs')m*=.94;if(t=='tr')m*=1.08}if(s==0){if(t=='rs')m*=1.06;if(t=='tr')m*=.95}if(r&&t=='rs')m*=1.18;if(r&&t=='cf')m*=1.1;if(s==3&&t=='sh')m*=1.06;return m},
 tint(){const s=this.idx();return s==0?'<rect width="960" height="540" fill="#4a7fc1" opacity=".07"/>':s==2?'<rect width="960" height="540" fill="#f6a020" opacity=".06"/>':s==3?'<rect width="960" height="540" fill="#c96a20" opacity=".05"/>':''}};
const Clock={paused:false,tm:null,
start(){if(this.tm)return;this.tm=setInterval(()=>this.tick(),1000)},
busy(){return CUR=='title'||!$('#dlg').hidden||!$('#phone').hidden||(typeof RS!='undefined'&&RS&&RS.st=='play'&&CUR=='rest')},
tick(){if(this.paused||!S.speed||this.busy())return;addTime(S.speed*2);UI()},
pause(on){this.paused=on;if(typeof RS!='undefined'&&RS&&RS.st=='play')RS.paused=on;if(on)Chat.stop();else Chat.start(CUR);try{if(Sound.c)on?Sound.c.suspend():Sound.c.resume()}catch(e){}const p=$('#pause');p.hidden=!on;p.innerHTML=on?`<div class="dbox pop" style="flex-direction:column;align-items:center"><b style="font-size:22px">اللعبة واقفة</b><div class="row"><button class="g" data-a="pause">كمّل</button><button data-a="sett">الإعدادات</button><button data-a="slots|manage">خانات الحفظ</button><button data-a="saveNow">حفظ</button><button data-a="go|guide">الدليل</button></div></div>`:''}};
ACT.pause=()=>Clock.pause(!Clock.paused);ACT.spd=n=>{S.speed=+n;UI()};
document.addEventListener('keydown',e=>{if(CUR=='title'||(e.target&&/INPUT|TEXTAREA/.test(e.target.nodeName)))return;if(e.key=='p'||e.key=='P'||e.key=='Escape'&&!$('#dlg').hidden===false&&false)ACT.pause()});
