/* ===== 节日特效系统（保留三段视频主题，升级为抖音质感） ===== */
/* 素材扩展区：替换 lottie / audio 路径即可换主题素材，留空则使用内置 Canvas 动画 */
var FEST_MEDIA={
  xmas:{lottie:"",audio:"",poster:""},
  new:{lottie:"",audio:"",poster:""},
  spring:{lottie:"",audio:"",poster:""}
};
var FEST_DETAIL={
  xmas:{glow:"#ffb6d2",msg:"毛毛熊圣诞节快乐哦",word:"圣诞快乐",bg:["#0a1426","#1b2c4b","#0a0f1e"],cues:[0,1900,4300,6800]},
  new:{glow:"#ffd98a",msg:"毛毛熊小宝宝元旦快乐吖",word:"元旦快乐",bg:["#07060a","#1a0d16","#050408"],cues:[0,700,1400,2400,3600,4700,5800,6900,8000,9100,10200,11300,12400]},
  spring:{glow:"#ff6b6b",msg:"毛毛小宝宝新年快乐呀",word:"新年快乐",bg:["#08070b","#150f1c","#050409"],cues:[0,650,1500,2600,3700,4800,5900,7000,8100,9200,10300,11400,12500,13600]}
};
var fxOn=localStorage.getItem("maomao-fx")!=="off",fxSnd=localStorage.getItem("maomao-fxsnd")!=="off";
var fxCanvas=$("#fxCanvas"),fxCtx=fxCanvas.getContext("2d"),fxRAF=null,fxTimers=[],fxActive=null,fxClock=0,fxLottie=null,fxAudio=null;
var FX_SMALL=innerWidth<768||/Mobi|Android/i.test(navigator.userAgent);
function fxN(n){return Math.max(5,Math.round(n*(FX_SMALL?.46:1)))}
function fxRand(a,b){return a+Math.random()*(b-a)}
function fxEaseOut(t){t=Math.max(0,Math.min(1,t));return 1-Math.pow(1-t,3)}
function fxEaseInOut(t){t=Math.max(0,Math.min(1,t));return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function fxEdge(x,y,m,W,H){var k=Math.min(1,x/m,(W-x)/m,y/m,(H-y)/m);return fxEaseOut(Math.max(0,k))}
function fxSizing(){var d=Math.min(devicePixelRatio||1,2);fxCanvas.width=innerWidth*d;fxCanvas.height=innerHeight*d;fxCtx.setTransform(d,0,0,d,0,0)}
function fxLater(fn,ms){var t=setTimeout(fn,ms);fxTimers.push(t);return t}
function fxUnmountLottie(){if(fxLottie){try{fxLottie.destroy()}catch(e){}fxLottie=null}if($("#fxLottie"))$("#fxLottie").innerHTML=""}
function fxClear(){
  fxTimers.forEach(clearTimeout);fxTimers=[];
  if(fxRAF)cancelAnimationFrame(fxRAF);fxRAF=null;
  fxCtx.clearRect(0,0,innerWidth,innerHeight);
  fxUnmountLottie();
  if(fxAudio){try{fxAudio.pause();fxAudio.currentTime=0}catch(e){}fxAudio=null}
  if($("#fxFg"))$("#fxFg").innerHTML="";
}
function fxStop(){$("#festFx").style.display="none";fxClear();fxActive=null;$("#fxText").innerHTML="";$("#fxText").className=""}
function fxSetText(el,text){
  el.innerHTML="";var chars=Array.from(text||"");
  chars.forEach(function(ch,i){
    var s=document.createElement("span");s.className="fx-char";s.textContent=ch===" "?"\u00a0":ch;
    s.style.setProperty("--delay",Math.round(i*46+fxRand(0,90))+"ms");
    s.style.setProperty("--dur",Math.round(fxRand(760,1180))+"ms");
    s.style.setProperty("--rot",fxRand(-5,5).toFixed(2)+"deg");
    el.appendChild(s);
  });
}
function fxFloaters(k){
  var box=$("#fxFg");if(!box)return;box.innerHTML="";
  var chars=k==="xmas"?["❄","✦","♥"]:k==="new"?["✦","♥","·"]:["✦","♥","✺"];
  var n=FX_SMALL?7:14;
  for(var i=0;i<n;i++){
    var d=document.createElement("div");d.className="fx-float";d.textContent=chars[i%chars.length];
    d.style.left=fxRand(4,96).toFixed(1)+"%";d.style.top=fxRand(42,92).toFixed(1)+"%";
    d.style.setProperty("--dx",fxRand(-32,32).toFixed(1)+"px");
    d.style.setProperty("--dy",-fxRand(70,190).toFixed(1)+"px");
    d.style.setProperty("--rot",fxRand(-30,30).toFixed(1)+"deg");
    d.style.setProperty("--delay",Math.round(fxRand(0,2600))+"ms");
    d.style.setProperty("--dur",Math.round(fxRand(3200,6200))+"ms");
    d.style.fontSize=fxRand(11,20).toFixed(1)+"px";
    box.appendChild(d);
  }
}
function fxMountLottie(k){
  var cfg=FEST_MEDIA[k]||{},box=$("#fxLottie");if(!box)return;box.innerHTML="";
  if(!cfg.lottie||!window.lottie)return;
  try{fxLottie=window.lottie.loadAnimation({container:box,renderer:"svg",loop:true,autoplay:true,path:cfg.lottie})}catch(e){}
}
function fxStart(k,opts){
  opts=opts||{};
  if(!fxOn&&!opts.preview){toast("特效总开关已关闭");return}
  fxClear();fxActive=k;var box=$("#festFx"),txt=$("#fxText"),d=FEST_DETAIL[k];
  box.style.display="block";box.style.background="radial-gradient(circle at 50% 45%,"+d.bg[1]+","+d.bg[0]+" 60%,"+d.bg[2]+")";
  txt.innerHTML="";txt.style.color="#fff";txt.style.bottom="9%";txt.style.top="auto";
  fxSizing();fxClock=performance.now();fxFloaters(k);fxMountLottie(k);
  var media=FEST_MEDIA[k]||{};
  if(fxSnd&&media.audio){try{fxAudio=new Audio(media.audio);fxAudio.volume=.7;fxAudio.play().catch(function(){fxTone(k,d.cues)})}catch(e){fxTone(k,d.cues)}}
  else if(fxSnd)fxTone(k,d.cues);
  if(k==="xmas")fxXmas(txt,d,opts);else if(k==="new")fxNewYear(txt,d,opts);else fxSpring(txt,d,opts);
  if(!opts.loop)fxLater(fxStop,opts.duration||15000);
}
function fxTone(k,cues){
  try{
    var c=ac();if(!c)return;
    var notes=k==="xmas"?[523,659,784,1046]:k==="new"?[440,554,659,880]:[392,523,659,784];
    (cues||[]).forEach(function(ms,i){
      var t=c.currentTime+ms/1000,o=c.createOscillator(),g=c.createGain();
      o.type="sine";o.frequency.setValueAtTime(notes[i%notes.length],t);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.06,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+1.15);
      o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+1.2);
    });
  }catch(e){}
}
/* ---------- 粒子文字引擎：自然缓动 + 每颗粒子随机错峰 ---------- */
function fxTextPoints(word,size,cx,cy){
  var off=document.createElement("canvas"),W=innerWidth,H=innerHeight;off.width=W;off.height=H;
  var oc=off.getContext("2d");oc.font="bold "+size+"px 'PingFang SC','Microsoft YaHei',sans-serif";oc.textAlign="center";oc.textBaseline="middle";oc.fillStyle="#fff";oc.fillText(word,cx,cy);
  var data=oc.getImageData(0,0,W,H).data,pts=[],step=Math.max(5,Math.round(size/(FX_SMALL?11:13)));
  for(var y=0;y<H;y+=step)for(var x=0;x<W;x+=step){
    if(data[(y*W+x)*4+3]>100)pts.push({x:x,y:y,sx:cx+(Math.random()-.5)*W*.7,sy:cy+(Math.random()-.5)*H*.5,ph:fxRand(0,6.28),delay:fxRand(0,220),dur:fxRand(720,1180),sz:fxRand(1.6,2.8)});
  }
  return pts;
}
var fxWord=null,fxWordHold=1200,fxWordFade=700;
function fxSetWord(word,size,color){
  fxWord={pts:fxTextPoints(word,size||Math.min(innerWidth*.09,66),innerWidth/2,innerHeight*.44),at:performance.now(),dur:1000,hold:fxWordHold,fade:fxWordFade,color:color||"#fff"};
}
function drawWord(now){
  if(!fxWord)return;var p=fxWord,el=now-p.at,k,fade=1;
  if(el<p.dur)k=fxEaseOut(el/p.dur);
  else if(el<p.dur+p.hold)k=1;
  else{fade=1-fxEaseInOut((el-p.dur-p.hold)/p.fade);k=1}
  if(fade<=0){fxWord=null;return}
  var c=fxCtx,W=innerWidth,H=innerHeight;c.fillStyle=p.color;
  for(var i=0;i<p.pts.length;i++){
    var q=p.pts[i],local=fxEaseOut((el-q.delay)/q.dur),kk=Math.max(0,Math.min(1,k*local))*fade;
    if(kk<=0)continue;
    var x=q.sx+(q.x-q.sx)*kk,y=q.sy+(q.y-q.sy)*kk+Math.sin(now/520+q.ph)*1.8;
    c.globalAlpha=(.25+.75*kk)*fxEdge(x,y,38,W,H);c.fillRect(x,y,q.sz,q.sz);
  }
  c.globalAlpha=1;
}
function fxHeart(x,y,s,alpha,color,rot){
  var c=fxCtx;c.save();c.globalAlpha=alpha;c.translate(x,y);c.rotate(rot||0);c.fillStyle=color||"#ff8fb6";
  c.beginPath();c.moveTo(0,s*.3);c.bezierCurveTo(-s,-s*.6,-s*.5,-s,0,-s*.35);c.bezierCurveTo(s*.5,-s,s,-s*.6,0,s*.3);c.fill();c.restore();
}
function fxStar(x,y,s,alpha,color,rot){
  var c=fxCtx;c.save();c.globalAlpha=alpha;c.translate(x,y);c.rotate(rot||0);c.fillStyle=color||"#ffe08a";
  c.beginPath();for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2,r=i%2?s*.42:s;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.restore();
}
/* ---------- 圣诞：夜空 + 雪山 + 粉色粒子圣诞树 + 飘雪 ---------- */
function fxXmas(txt,d,opts){
  var W=innerWidth,H=innerHeight,horizon=H*.62,shown=false;
  var snow=[];for(var i=0;i<fxN(70);i++)snow.push({x:fxRand(0,W),y:fxRand(0,H),r:fxRand(.8,2.6),sp:fxRand(.22,.72),ph:fxRand(0,6.28),drift:fxRand(.5,1.4)});
  var tree=[],cx=W/2,top=horizon-H*.28,base=horizon-H*.03;
  for(var row=0;row<16;row++){
    var t=row/15,y=top+(base-top)*t,half=6+t*Math.min(W*.16,120);
    for(var dx=-half;dx<=half;dx+=9){if(Math.random()<.85)tree.push({x:cx+dx+fxRand(-3,3),y:y+fxRand(-3,3),ph:fxRand(0,6.28),delay:fxRand(0,700),dur:fxRand(900,1800)})}
  }
  var seq=[{a:0,t:"Merry Christmas"},{a:1900,t:"愿你被温柔包围"},{a:4300,t:"平安喜乐"},{a:6800,t:d.msg}],si=0;
  function mountains(el){
    var c=fxCtx,shift=Math.sin(el/6200)*8;
    c.beginPath();c.moveTo(0,horizon);for(var x=0;x<=W;x+=14){var y=horizon-38-Math.abs(Math.sin(x*.011+1.2+shift*.002))*46-Math.sin(x*.023)*16;c.lineTo(x,y)}c.lineTo(W,horizon);c.closePath();c.fillStyle="#263963";c.globalAlpha=.78;c.fill();
    c.globalAlpha=1;c.beginPath();c.moveTo(0,horizon);for(var x=0;x<=W;x+=14){var y=horizon-16-Math.abs(Math.sin(x*.017+.5-shift*.002))*20;c.lineTo(x,y)}c.lineTo(W,horizon);c.closePath();c.fillStyle="#1a2547";c.fill();
  }
  function frame(ts){
    var el=ts-fxClock;
    var g=fxCtx.createLinearGradient(0,0,0,horizon);g.addColorStop(0,"#0a1426");g.addColorStop(1,"#1b2c4b");fxCtx.fillStyle=g;fxCtx.fillRect(0,0,W,horizon);
    fxCtx.fillStyle="#3a1230";fxCtx.fillRect(0,horizon,W,H-horizon);mountains(el);
    snow.forEach(function(f){
      f.y+=f.sp;if(f.y>H+8){f.y=-8;f.x=fxRand(0,W)}var a=(.28+f.r*.18)*fxEdge(f.x,f.y,36,W,H)*fxEaseOut(Math.max(0,(f.y+8)/70));
      fxCtx.fillStyle="rgba(255,255,255,"+a+")";fxCtx.beginPath();fxCtx.arc(f.x+Math.sin(f.ph+el/1100)*7*f.drift,f.y,f.r,0,6.28);fxCtx.fill();
    });
    var glow=.55+.45*Math.sin(el/900);
    tree.forEach(function(p){var tw=fxEaseOut(Math.min(1,Math.max(0,(el-p.delay)/p.dur)))*(.65+.35*Math.sin(el/760+p.ph));fxStar(p.x,p.y,.55+glow*.4,tw,"#ffd0e8",Math.sin(el/1200+p.ph)*.12)});
    var rise=fxEaseOut(Math.min(1,el/1900));fxStar(cx,top-26+(1-rise)*36,18,.95,"#fff2b0",Math.sin(el/1800)*.08);
    fxCtx.fillStyle="#5c3a2a";fxCtx.fillRect(cx-6,base,12,16);
    while(si<seq.length&&el>=seq[si].a){fxWordHold=1200;fxWordFade=700;fxSetWord(seq[si].t,seq[si].t===d.msg?Math.min(W*.07,46):Math.min(W*.055,36));si++}
    if(!shown&&el>seq[seq.length-1].a+1900){fxSetText(txt,d.msg);shown=true}
    drawWord(ts);fxRAF=requestAnimationFrame(frame);
  }
  fxRAF=requestAnimationFrame(frame);
}
/* ---------- 元旦：数字雨 + 3-2-1 + 粒子文字 + 中央爱心 ---------- */
function fxNewYear(txt,d,opts){
  var W=innerWidth,H=innerHeight,rain=[],shown=false;
  for(var i=0;i<fxN(80);i++)rain.push({x:fxRand(0,W),y:fxRand(0,H),len:fxRand(8,30),sp:fxRand(.45,1.25),a:fxRand(.08,.28),ph:fxRand(0,6.28)});
  var seq=["3","2","1","2026 落幕","愿我们","新的一年","好运 +n","健康 +n","财富 +n","烦恼清零","慢慢发光","皆为过往","皆为序章"];
  var times=[0,700,1400,2400,3600,4700,5800,6900,8000,9100,10200,11300,12400],hearts=[],si=0;
  function frame(ts){
    var el=ts-fxClock;
    fxCtx.fillStyle="rgba(7,6,10,.30)";fxCtx.fillRect(0,0,W,H);
    rain.forEach(function(r){
      r.y+=r.sp;if(r.y-r.len>H+10){r.y=-r.len;r.x=fxRand(0,W)}
      var a=r.a*fxEdge(r.x,r.y,32,W,H)*fxEaseOut(Math.max(0,(r.y+r.len)/90));
      fxCtx.fillStyle="rgba(255,255,255,"+a+")";fxCtx.fillRect(r.x+Math.sin(el/1700+r.ph)*2,r.y,1.4,r.len);
    });
    var pulse=.86+.14*Math.sin(el/1300);fxHeart(W/2,H*.63,36*pulse,.5,"#ff5c93",Math.sin(el/2400)*.04);
    while(si<seq.length&&el>=times[si]){var big=si<3;fxWordHold=si<3?500:800;fxWordFade=si<3?400:600;fxSetWord(seq[si],big?Math.min(W*.16,120):Math.min(W*.075,52),"#ffffff");si++}
    if(!shown&&el>times[times.length-1]+1600){fxSetText(txt,d.msg);shown=true}
    if(shown&&Math.random()<.018)hearts.push({x:W*.5+fxRand(-W*.35,W*.35),y:H*.55,s:fxRand(6,15),sp:fxRand(.35,.85),ph:fxRand(0,6.28)});
    hearts.forEach(function(h){h.y+=h.sp;fxHeart(h.x+Math.sin(el/900+h.ph)*5,h.y,h.s,.42*fxEdge(h.x,h.y,42,W,H),"#ff8fb6",Math.sin(el/1400+h.ph)*.2)});
    hearts=hearts.filter(function(h){return h.y<H+20});
    drawWord(ts);fxRAF=requestAnimationFrame(frame);
  }
  fxRAF=requestAnimationFrame(frame);
}
/* ---------- 春节：黑底彩色烟花 + 粒子文字序列 ---------- */
function fxSpring(txt,d,opts){
  var W=innerWidth,H=innerHeight,cols=["#ff4d6d","#ffd166","#ff7ac8","#7ee0ff","#b388ff"],parts=[],si=0,shown=false;
  var seq=["2","1","烟火向星辰","所愿皆成真","接下来的日子","希望你","万事胜意","平安喜乐","最重要的是","祝你身体健康","烦事不挂","顺顺利利","开开心心","回家过大年"];
  var times=[0,650,1500,2600,3700,4800,5900,7000,8100,9200,10300,11400,12500,13600];
  function burst(x,y){
    var col=cols[Math.floor(Math.random()*cols.length)],n=fxN(70);
    for(var i=0;i<n;i++){var a=fxRand(0,6.28),sp=fxRand(.7,2.5);parts.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,col:col,sz:fxRand(1.8,4),ph:fxRand(0,6.28)})}
  }
  burst(W*.72,H*.3);fxLater(function(){burst(W*.28,H*.36)},fxRand(480,760));
  function frame(ts){
    var el=ts-fxClock;
    fxCtx.fillStyle="rgba(8,7,11,.20)";fxCtx.fillRect(0,0,W,H);
    fxCtx.globalCompositeOperation="lighter";
    parts.forEach(function(p){
      p.vx*=.986;p.vy=p.vy*.986+.012;p.x+=p.vx+Math.sin(el/700+p.ph)*.12;p.y+=p.vy;p.life-=.007;
      if(p.life<=0)return;
      fxCtx.fillStyle=p.col;fxCtx.globalAlpha=fxEaseOut(p.life)*fxEdge(p.x,p.y,34,W,H);
      fxCtx.beginPath();fxCtx.arc(p.x,p.y,p.sz,0,6.28);fxCtx.fill();
    });
    fxCtx.globalAlpha=1;fxCtx.globalCompositeOperation="source-over";parts=parts.filter(function(p){return p.life>0});
    if(Math.random()<.009)burst(W*fxRand(.2,.8),H*fxRand(.18,.55));
    while(si<seq.length&&el>=times[si]){var big=si<2;fxWordHold=si<2?500:750;fxWordFade=si<2?400:600;fxSetWord(seq[si],big?Math.min(W*.16,120):Math.min(W*.07,44),["#fff","#ffd7e8","#d9f0ff"][si%3]);si++}
    if(!shown&&el>times[times.length-1]+1700){fxSetText(txt,d.msg);shown=true}
    drawWord(ts);fxRAF=requestAnimationFrame(frame);
  }
  fxRAF=requestAnimationFrame(frame);
}
/* ---------- 节日状态：未到 / 当天 / 过期 ---------- */
function festStatus(f){var now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),day=new Date(f.y,f.m,f.d);if(day>today)return"future";if(day<today)return"past";return"today"}
function priorityToday(){var arr=FEST.filter(function(f){return festStatus(f)==="today"});return arr.length?arr[0]:null}
function renderCal(){
  var h="",p="";FEST.forEach(function(f){
    var d=new Date(f.y,f.m,f.d),n=new Date(),t=Math.ceil((d-n)/86400000),st=festStatus(f),det=FEST_DETAIL[f.k];
    var tag=st==="today"?'<span class="tag">今天✨专属节日</span>':st==="past"?"<span>已过期</span>":'<span>'+t+" 天后</span>";
    var cls=st==="today"?" today":st==="past"?" past":"";
    h+='<div class="calcard'+cls+'" data-fest="'+f.k+'" style="--glow:'+det.glow+'"><b class="fic">'+f.ic+'</b><strong>'+f.t+'</strong><span>'+f.y+"."+(f.m+1)+"."+f.d+'</span>'+tag+'</div>';
    p+='<div class="cal"><b>'+f.y+"."+(f.m+1)+"."+f.d+'</b><span>'+f.ic+" "+f.t+'</span></div>'});
  $("#calGrid").innerHTML=h;$("#calPreview").innerHTML=p;
}
function clickFest(k){
  var f=FEST.filter(function(x){return x.k===k})[0],st=festStatus(f),det=FEST_DETAIL[k];
  if(st==="past"){dialog("<h3>"+f.ic+" "+f.t+"</h3><p style='font-size:13px;line-height:1.9'>"+det.msg+"</p><p style='font-size:11px;color:var(--muted)'>这个节日已经过去啦，祝福依然有效。</p>");return}
  if(st==="future"){
    dialog("<h3>"+f.ic+" "+f.t+" · 提前预览</h3><p style='font-size:13px;line-height:1.9'>"+det.msg+"</p><button class='btn' id='doPreview'>👀 提前看特效</button>");
    $("#doPreview").onclick=function(){$$('body > div').filter(function(x){return x.style.zIndex==='130'}).forEach(function(x){x.remove()});fxStart(k,{preview:true,fromClick:true,duration:15000})};return;
  }
  fxStart(k,{fromClick:true,big:true,duration:16000});
}
$("#fxSwitch").onclick=function(){fxOn=!fxOn;localStorage.setItem("maomao-fx",fxOn?"on":"off");this.textContent="🎆 特效总开关："+(fxOn?"开":"关");if(!fxOn)fxStop()};
$("#fxSound").onclick=function(){fxSnd=!fxSnd;localStorage.setItem("maomao-fxsnd",fxSnd?"on":"off");this.textContent="🔊 音效："+(fxSnd?"开":"关")};
$("#fxPreview").onclick=function(){dialog("<h3>选择节日特效预览</h3><div class='btns'><button class='btn' data-fxpreview='xmas'>🎄 圣诞</button><button class='btn' data-fxpreview='new'>✨ 元旦</button><button class='btn' data-fxpreview='spring'>🏮 春节</button></div>")};
$("#fxClose").onclick=fxStop;
document.addEventListener("click",function(e){var b=e.target.closest("[data-fxpreview]");if(b){$$('body > div').filter(function(x){return x.style.zIndex==='130'}).forEach(function(x){x.remove()});fxStart(b.dataset.fxpreview,{preview:true,duration:15000})}});
fxLater(function(){var t=priorityToday();if(t&&fxOn)fxStart(t.k,{duration:9000})},1200);
