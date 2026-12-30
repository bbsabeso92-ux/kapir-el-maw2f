/* السمعة متعددة الجوانب: تجارية (S.rep) + موظفين (S.rs) + عملاء (S.rc) + ثقة مالية (من الائتمان) + علاقات (S.rel). كل واحدة ليها تأثير فعلي */
const REPN={biz:'السمعة التجارية',staff:'سمعتك بين الموظفين',cust:'سمعتك بين العملاء',fin:'الثقة المالية',rel:'العلاقات التجارية'};
const Rp={val(k){return k=='biz'?S.rep:k=='staff'?S.rs:k=='cust'?S.rc:k=='fin'?Math.round(S.credit/10):Math.round(Object.values(S.rel).reduce((a,b)=>a+b,0)/Math.max(1,Object.keys(S.rel).length)*2)},
 add(k,n){if(k=='biz')S.rep=Math.max(0,S.rep+n);else if(k=='staff')S.rs=Math.max(0,Math.min(30,S.rs+n));else if(k=='cust')S.rc=Math.max(0,Math.min(30,S.rc+n));else if(k=='fin')S.credit=Math.max(0,Math.min(100,S.credit+n*10))},
 custMult(){return 1+Math.max(-.1,Math.min(.15,(S.rc-6)*.012))},
 hireQ(){return Math.min(2,Math.floor(S.rs/7))},
 dealMod(){return Math.max(-.1,Math.min(.25,S.rep*.008+this.val('rel')*.01+S.rc*.003))},
 rows(){return['biz','staff','cust','fin','rel'].map(k=>[k,REPN[k],this.val(k)])},
 effects(){return['الصفقات: '+(this.dealMod()>=0?'+':'')+Math.round(this.dealMod()*100)+'% فرصة نجاح','المبيعات: '+(this.custMult()>=1?'+':'')+Math.round((this.custMult()-1)*100)+'%','جودة المرشحين للتوظيف: +'+this.hireQ(),'القروض: سقف وفايدة حسب الثقة المالية والتجارية']}};
function repBars(){return Rp.rows().map(r=>`<div>${r[1]}: <b>${r[2]}</b><div class="pbar"><i style="width:${Math.min(100,r[2]*5)}%"></i></div></div>`).join('')}
