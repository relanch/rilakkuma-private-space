(function(){
"use strict";
var A=window.__ASSETS__,BEARS=A.bears,NEWFOOD=A.newfood,SFX=A.sfx,DOUYIN=A.douyin,KITCHEN=A.kitchen||"";
var MZC=(window.__PHOTOS100__&&window.__PHOTOS100__.photos)||window.__MZC_PHOTOS__,DIMG=window.__DISH_IMAGES__,A2=window.__ASSETS2__||{dishMap:{},music:[],mzcFaces:[]};var DMAP=A2.dishMap,MUSIC=A2.music,FACES=A2.mzcFaces.length?A2.mzcFaces:MZC;
var AUDIO_PROXY=window.__AUDIO_PROXY__||"/audio-proxy";
/* GitHub Pages 静态版：通过已发布的同源后端 API 实现跨设备同步（分享码随请求带上） */
var API_ORIGIN=(location.hostname==="relanch.github.io")?"https://bearmas-wish.app.workbuddy.host":"";
var SHARE_CODE=(function(){try{return new URLSearchParams(location.search).get("sharecode")||"TQB3KT7G6F"}catch(e){return"TQB3KT7G6F"}})();
function apiUrl(p){if(!API_ORIGIN)return p;return API_ORIGIN+p+(p.indexOf("?")>=0?"&":"?")+"sharecode="+encodeURIComponent(SHARE_CODE)}
function assetUrl(u){if(!u)return u;if(/^(data:|blob:)/i.test(u))return u;if(/^https?:\/\//i.test(u))return u;if(API_ORIGIN)return apiUrl(u);return u}
function songKeyFor(tab,s){return tab+"|"+(s&&s.t||"")+"|"+(s&&s.a||"")}
/* 抖音号 bueshuijuele（昵称：小熊薯饼）对应的官方主页，手机/电脑点击卡片直接打开 */
var DOUYIN_HOME="https://www.douyin.com/user/MS4wLjABAAAAjOYG9hmeVL_ITUqNem-9DBTlMPGmjlNGXs0Znbj8akU";
function openDouyin(){
  var isWeChat=/MicroMessenger/i.test(navigator.userAgent);
  toast("正在打开抖音 · 小熊薯饼");
  if(isWeChat){location.href=DOUYIN_HOME;return}
  try{var w=window.open(DOUYIN_HOME,"_blank","noopener");if(!w)location.href=DOUYIN_HOME}
  catch(e){location.href=DOUYIN_HOME}
}
var IS_MOBILE=/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||innerWidth<768;
/* 轻松熊图库：第一张为碗里的拉面熊封面，其余为用户提供的轻松熊头像文件夹图片 */
var BG=(window.__BEAR_GALLERY__&&window.__BEAR_GALLERY__.gallery)||[{src:BEARS[3],name:"轻松熊"}];
var HERO_IDX=Math.max(0,Math.min(BG.length-1,parseInt(localStorage.getItem("maomao-hero-idx")||"0",10)||0));
var US_BG_IDX=Math.max(0,Math.min(BG.length-1,parseInt(localStorage.getItem("maomao-us-bg-idx")||"0",10)||0));
/* =========================================================
   「我们俩」独立配置区：日期、纪念日、合照路径、地点、故事都在这里，新增经历复制一个对象即可。
   照片统一使用本地路径占位，不自动爬取图片；路径不存在时会显示柔和占位画面。
   ========================================================= */
var US_CONFIG={
  togetherDate:"2026-12-18",
  cover:BEARS[5],
  intro:"从那一天开始，我就想把和你的日子，一天一天好好记下来。",
  anniversaries:[{name:"第一次见面",month:12,day:18},{name:"在一起一周年",month:12,day:18},{name:"恋爱纪念日",month:12,day:18}],
  stories:[
    {date:"2026-12-18",place:"贵州 · 贵阳",title:"故事从这一天开始",photos:["assets/us/01.jpg","assets/us/02.jpg"],story:"那天风很轻，我们把第一句「以后」说得很认真。",detail:"记得走过的那条路、路灯落在你肩上的颜色，还有你笑起来时我忽然觉得，往后的日子都可以慢慢过。那一天之后，我开始认真收藏我们在一起的每一个小瞬间。"},
    {date:"2026-12-25",place:"贵州 · 贵阳",title:"第一份圣诞愿望",photos:["assets/us/03.jpg"],story:"圣诞节的夜里，我们许了一个很长的愿。",detail:"那晚的灯光很软，我们聊了很久很久。你说希望以后每个节日都有人记得，我在心里悄悄回答：那就让我来记得吧。"},
    {date:"2027-01-01",place:"贵州 · 贵阳",title:"新年第一天的约定",photos:["assets/us/04.jpg","assets/us/05.jpg"],story:"新年的第一束光，落在我们并肩的照片里。",detail:"旧的一年在身后慢慢合上，我们没有说太多宏大的话，只约定要一起把平凡的日子过好。那一刻我觉得，新年真正开始了。"}
  ],
  album:[
    {src:"assets/us/01.jpg",note:"第一次见面 · 那天风很轻"},
    {src:"assets/us/02.jpg",note:"你说以后，我说好"},
    {src:"assets/us/03.jpg",note:"第一份圣诞愿望"},
    {src:"assets/us/04.jpg",note:"新年第一天的光"},
    {src:"assets/us/05.jpg",note:"并肩走着的日常"},
    {src:"assets/us/06.jpg",note:"想一直收藏的笑容"}
  ]
};
var $=function(s){return document.querySelector(s)},$$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
var photoPage=0,PHOTO_PER=40;
var ORDER=["photos","music","video","kitchen","pets","fav","manage","calendar","us","diary"],VIEW="photos",STAB="mzc",SI=0,audio=null,toastT,btT,ctx=null;
var TREND_NAMES=["APT.","即刻出发","卡拉永远OK","百忧戒","想见你想见你想见你","晴天","夜曲","七里香","稻香","告白气球","龙卷风","简单爱","青花瓷","双截棍","枫","以父之名","听妈妈的话","七月的风","起风了","孤勇者","逆光","小幸运","演员","换行","后来","平凡之路","夜空中最亮的星","光年之外","seat","氧气的秘密","雪落下的声音","悬溺","可能","晚风","夏天的风","爱在西元前","七里香·现场","告白气球·钢琴版","稻香·轻唱","晴天·吉他版","星河滚烫","月亮代表我的心","小半","成全","红色高跟鞋","普通朋友","情歌","唯一","搁浅","彩虹","安静","稻香·Remix","七里香·Remix","晴天·Remix","Love Story","Shape of You","Blinding Lights","Levitating","As It Was","Bad Habit","Yellow","Viva La Vida","Someone Like You","Perfect","Hello","Rolling in the Deep","Sugar","Uptown Funk","Can't Stop the Feeling","Roar","Counting Stars","Shake It Out","Believer","Thunder","Dream It Possible","See You Again","Faded","Alone","Fade","The Spectre","Wake","Invincible","Unity","Cheap Thrills","Grenade","Just the Way You Are","Locked Out of Heaven","Treasure"," Talk Dirty","Bang Bang","Problem","Boom Boom","Worth It","Lean On","Hey Mama","Good Time","Rather Be","Real Love","Sweet Serenity","Sunflower","Circles","Sunflower·钢琴版","Here We Are","Beautiful World"];
var MZC_NAMES=[["等待一切重来","个人单曲","治愈"],["偷偷做个梦","个人单曲","青春"],["恋人未满","个人单曲","心动"],["阴天也会有烦恼吗","生日单曲","成长"],["Holiday","首支个人单曲","明亮"],["LOVE U SO MUCH","个人单曲","心动"],["Dreamin","个人单曲","梦想"],["夏一次再离开","TF_ING 合唱单曲","夏日"],["等你的回答","TF家族·登陆日主题曲","舞台"],["明天地球要爆炸","TF家族·潮流单曲","潮流"]];
var BLESS=["轻松熊说：今天也要被温柔好好接住呀。","轻松熊说：慢慢来，喜欢的一切都会靠近你。","轻松熊说：累了就趴一会儿，熊熊陪着你。","轻松熊说：你的笑容，是我最喜欢的晴天。","轻松熊说：别着急，好消息正在路上小跑。","轻松熊说：记得吃饭，记得开心，记得想我。"];
var LYRIC_MZC=[
"窗外的风轻轻吹过\n把没说出口的话都带走\n我在原地慢慢等\n等一切重来的时候\n抱抱自己 也抱抱你",
"偷偷做个梦吧\n梦里有柔软的云\n有人把温柔都留给你\n别醒得太快\n让甜多一点",
"差一点点就是永远\n心动藏在沉默里面\n如果再说一遍\n你会不会听见",
"阴天也会有烦恼吗\n云后会藏着答案\n别着急 慢慢来\n成长总会有点慢",
"今天就是小小假日\n把快乐放在第一位\n阳光落在肩膀\n连呼吸都变甜",
"喜欢要大声一点\n温柔也要被听见\nLOVE U SO MUCH\n写在每一天的便利贴",
"Dreamin 一个未来\n有光 有海 有你在\n梦想慢慢长成\n发光的样子",
"夏天的风会记得\n你也值得被记得\n蝉鸣和晚风\n把青春轻轻哼着",
"每一次回答\n都在靠近更好的自己\n等你的回答\n也等你慢慢长大",
"就算世界很热闹\n也要留一点甜给自己\n明天会怎样\n先笑着走下去"
];
var SONGS={mzc:MZC_NAMES.map(function(x,i){return{t:x[0],a:"穆祉丞 · "+x[1],tag:x[2],b:BLESS[i%BLESS.length],lyric:LYRIC_MZC[i],mi:i%5,n:[523,587,659,784,659,587]}}),trend:TREND_NAMES.map(function(t,i){return{t:t,a:"潮流音乐 · 精选",tag:i%3===0?"热门":i%3===1?"治愈":"律动",b:BLESS[i%BLESS.length],lyric:"♪ "+t+" ♪\n"+["把心事交给风，慢慢走别回头","晚风轻轻唱，星星替我记得","这一刻的温柔，留给认真听歌的你","跟着节拍呼吸，把所有烦恼清零","光落在你身上，故事才刚刚开始"][i%5],mi:i%5,n:[440+((i*17)%220),523+((i*11)%180),659+((i*7)%160),587]}}),custom:[]};
var DISHES={"炒菜类":[],"奶茶":[],"饮料":[],"面包":[],"零食":[],"素食":[],"贵州特色":[]};
var STIR=["凤尾炒牛肉","油焖大虾","菜心炒鲮肉","杏鲍菇炒肉","番茄牛腩煲","清蒸鲈鱼","口水鸡","干煸四季豆","山药排骨汤","玉米排骨汤","南瓜小米粥","凉拌黄瓜"];
var MILK=["霸王茶姬·伯牙绝弦","霸王茶姬·花田乌龙","霸王茶姬·万里木兰","霸王茶姬·寻香山茶","蜜雪冰城·柠檬水","蜜雪冰城·摩天脆脆","蜜雪冰城·珍珠奶茶","蜜雪冰城·摇摇奶昔","茶百道·杨枝甘露","茶百道·豆乳玉麒麟","茶百道·茉莉奶绿","茶百道·芋圆奶茶","古茗·芝士葡萄","古茗·超绮芋芋","古茗·云岭茉莉白","古茗·桃桃乌龙","喜茶·多肉葡萄","奈雪·霸气草莓","沪上阿姨·血糯米奶茶","书亦烧仙草·招牌烧仙草"];
var DRINK=["冰镇柠檬茶","气泡水·白桃","气泡水·青提","冰美式","拿铁","焦糖玛奇朵","抹茶拿铁","椰子水","鲜榨橙汁","西瓜汁","酸梅汤","桂花乌龙","玫瑰红茶","蜂蜜柚子茶"];
var BREAD=["奶香吐司","全麦面包","红豆面包","肉松小贝","芝士可颂","菠萝包","甜甜圈","贝果","法棍","铜锣烧","泡芙","蛋挞","老婆饼","桂花糕"];
var SNACK=["薯片","海苔","坚果礼盒","辣条","牛肉干","猪肉脯","巧克力","饼干","棉花糖","果冻","冰淇淋","蛋卷","小麻花","芒果干","鱿鱼丝","爆米花"];
var VEGE=["蒜蓉西兰花","清炒时蔬","凉拌木耳","麻婆豆腐","香菇青菜","番茄炒蛋","素炒三丝","西葫芦炒菌菇","清炒豆苗","南瓜蒸蛋","莲藕排骨汤","玉米沙拉","凉拌豆腐","白灼菜心"];
var GZ=["凯里酸汤鱼","丝娃娃","折耳根炒腊肉","贵州辣子鸡","肠旺面","豆腐圆子","洋芋粑","糯米饭","酸汤牛肉","花溪牛肉粉","遵义羊肉粉","青岩卤猪脚","恋爱豆腐果","玫瑰冰粉","贵州米豆腐","丝娃娃·素卷"];
function seedDishes(){
 function add(cat,arr,base,step){arr.forEach(function(n,i){DISHES[cat].push({name:n,e:"🍽",c:base+(i%6)*step,img:DMAP[n]||null})})}
 add("炒菜类",STIR,18,3);add("奶茶",MILK,12,2);add("饮料",DRINK,8,2);add("面包",BREAD,10,2);add("零食",SNACK,6,2);add("素食",VEGE,12,2);add("贵州特色",GZ,22,3);
}
var FEST=[{k:"xmas",lab:"CHRISTMAS",y:2026,m:11,d:25,ic:"🎄",t:"圣诞节",b:"轻松熊说：圣诞快乐！愿你今晚的梦里，有热可可、软雪花和一整个温柔宇宙。"},{k:"new",lab:"NEW YEAR",y:2027,m:0,d:1,ic:"✨",t:"元旦",b:"轻松熊说：新年第一天的愿望，先替你存进小罐子里，慢慢实现。"},{k:"spring",lab:"SPRING FESTIVAL",y:2027,m:1,d:6,ic:"🏮",t:"春节",b:"轻松熊说：春节快乐！新的一年，愿你团圆、有光、有说不完的好消息。"}];
var QUIZ=[["轻松熊","为什么熊熊从不迷路？","因为它自带‘熊’(address)导航！"],["小黄鸡","什么鸡最懂浪漫？","闲‘鸡’——因为它总有时间陪你。"],["轻松熊","布丁和松饼吵架谁会赢？","松饼，因为布丁太‘软’了。"],["小黄鸡","熊熊最怕什么天气？","下雨天，因为肚子会变成‘容易被’（淋湿的熊）。"],["轻松熊","什么愿望最容易实现？","躺着说的愿望，因为熊熊最擅长‘躺平成真’。"],["小黄鸡","为什么小黄鸡考试总第一？","因为它会‘鸡’极思考。"],["轻松熊","小熊丢了钥匙怎么办？","别急，先‘熊’抱一下，钥匙就在沙发缝里。"],["小黄鸡","什么 drink 最适合轻松熊？","‘熊’蜜柚子茶，甜到不想起床。"]];
var PETS={bear:{name:"轻松熊",img:BEARS[0],e:80,i:70,need:null},chick:{name:"小黄鸡",img:BEARS[6]||BEARS[0],e:75,i:65,need:null}};
function jget(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function jset(k,v){localStorage.setItem(k,JSON.stringify(v))}
function hp(){var v=parseInt(localStorage.getItem("maomao-hp"),10);return isNaN(v)?99:v}
function setHp(v){v=Math.max(0,Math.round(v));localStorage.setItem("maomao-hp",v);$$("[data-hp]").forEach(function(e){e.textContent=v})}
function exp(){return parseInt(localStorage.getItem("maomao-exp"),10)||0}
function setExp(v){localStorage.setItem("maomao-exp",v)}
function level(){return 1+Math.floor(exp()/100)}
function toast(m){$("#toast").textContent=m;$("#toast").classList.add("show");clearTimeout(toastT);toastT=setTimeout(function(){$("#toast").classList.remove("show")},2200)}
function bear(m){$("#bearText").textContent=m;$("#bearToast").classList.add("show");clearTimeout(btT);btT=setTimeout(function(){$("#bearToast").classList.remove("show")},4200);playSfx()}
function playSfx(){get("bear-sfx").then(function(b){var url=b?URL.createObjectURL(b):SFX;var a=new Audio(url);a.volume=.8;a.playbackRate=.92+Math.random()*.22;a.play().catch(function(){});a.onended=function(){if(b)URL.revokeObjectURL(url)}})}
function dbp(){if(!window.__dbp)window.__dbp=new Promise(function(res,rej){if(!indexedDB){rej();return}var r=indexedDB.open("maomao-space2",1);r.onupgradeneeded=function(){r.result.createObjectStore("m")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}});return window.__dbp}
function put(k,b){return dbp().then(function(d){return new Promise(function(res,rej){var t=d.transaction("m","readwrite");t.objectStore("m").put(b,k);t.oncomplete=res;t.onerror=rej})})}
function get(k){return dbp().then(function(d){return new Promise(function(res){var r=d.transaction("m","readonly").objectStore("m").get(k);r.onsuccess=function(){res(r.result||null)};r.onerror=function(){res(null)}})}).catch(function(){return null})}
function del(k){return dbp().then(function(d){return new Promise(function(res){var t=d.transaction("m","readwrite");t.objectStore("m").delete(k);t.oncomplete=res})}).catch(function(){})}
function compress(file){return new Promise(function(res){var r=new FileReader();r.onload=function(e){var im=new Image();im.onload=function(){var c=document.createElement("canvas"),sc=Math.min(1,560/im.width);c.width=im.width*sc;c.height=im.height*sc;c.getContext("2d").drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",.8))};im.src=e.target.result};r.readAsDataURL(file)})}
/* ---------- canvas ---------- */
function cv(c){var d=Math.min(devicePixelRatio||1,IS_MOBILE?1.5:2),w=innerWidth,h=innerHeight;c.width=w*d;c.height=h*d;c.style.width=w+"px";c.style.height=h+"px";var x=c.getContext("2d");x.setTransform(d,0,0,d,0,0);return{x:x,w:w,h:h}}
var snow=cv($("#snow")),fl=[];
function flakes(){fl=[];for(var i=0;i<(IS_MOBILE?18:Math.max(26,Math.min(60,snow.w/20)));i++)fl.push({x:Math.random()*snow.w,y:Math.random()*snow.h,r:1+Math.random()*2,s:.2+Math.random()*.5,w:Math.random()*6.28})}
function drawSnow(){snow.x.clearRect(0,0,snow.w,snow.h);fl.forEach(function(f){f.y+=f.s;f.w+=.008;if(f.y>snow.h){f.y=-5;f.x=Math.random()*snow.w}snow.x.beginPath();snow.x.arc(f.x+Math.sin(f.w)*7,f.y,f.r,0,6.28);snow.x.fillStyle="rgba(255,220,235,.5)";snow.x.fill()});requestAnimationFrame(drawSnow)}
var hc=cv($("#hearts")),hs=[],ht=0;
function rain(){hc=cv($("#hearts"));ht=performance.now();hs=[];for(var i=0;i<(IS_MOBILE?22:Math.max(34,Math.min(68,hc.w/14)));i++)hs.push({x:Math.random()*hc.w,y:-Math.random()*hc.h,s:1.4+Math.random()*2.4,sw:Math.random()*6.28,d:Math.random()*700,sz:8+Math.random()*12})}
function heartAnim(){var e=performance.now()-ht,x=hc.x;x.clearRect(0,0,hc.w,hc.h);hs.forEach(function(h){if(e<h.d)return;h.y+=h.s;h.sw+=.02;if(h.y>hc.h+20)return;var s=h.sz,gradient=x.createLinearGradient(h.x,h.y-s,h.x,h.y+s);gradient.addColorStop(0,"#ffd1e3");gradient.addColorStop(1,"#ff5c93");x.save();x.translate(h.x+Math.sin(h.sw)*24,h.y);x.fillStyle=gradient;x.beginPath();x.moveTo(0,s*.3);x.bezierCurveTo(-s,-s*.6,-s*.5,-s,0,-s*.35);x.bezierCurveTo(s*.5,-s,s,-s*.6,0,s*.3);x.fill();x.restore()});if(hs.some(function(h){return h.y<hc.h+20}))requestAnimationFrame(heartAnim)}
/* ---------- photos ---------- */
var EXTRA_PHOTOS=(function(){try{return JSON.parse(localStorage.getItem("maomao-photos-extra")||"[]")}catch(e){return[]}})();
function photos(){return MZC.concat(EXTRA_PHOTOS)}
function renderPhotos(){
 var all=photos(),pages=Math.max(1,Math.ceil(all.length/PHOTO_PER));if(photoPage>=pages)photoPage=pages-1;
 var arr=all.slice(photoPage*PHOTO_PER,(photoPage+1)*PHOTO_PER),h="";
 arr.forEach(function(src,i){var gi=photoPage*PHOTO_PER+i;h+='<div class="slot" data-viewphoto="'+gi+'"><img src="'+src+'" alt=""></div>'});
 $("#photoGrid").innerHTML=h;$("#photoPage").textContent=(photoPage+1)+" / "+pages;$("#photoCount").textContent=all.length+" 张";
 $("#photoPreview").innerHTML=all.slice(0,6).map(function(s){return'<div class="mini">'+(s?'<img src="'+s+'" alt="">':'')+'</div>'}).join("");
}
function renderClock(){var n=new Date();$("#clock").textContent=n.toLocaleTimeString("zh-CN",{hour12:false})}
/* ---------- calendar ---------- */
/* ---------- music ---------- */
function list(){return SONGS[STAB]}
function songKey(s){return songKeyFor(STAB,s)}
function renderSongs(){$("#songList").innerHTML=list().map(function(s,i){var fav=jget("maomao-fav",[]).some(function(f){return f.k===songKey(s)});return'<button class="song '+(i===SI?"active":"")+'" data-si="'+i+'"><i>'+(i+1<10?"0":"")+(i+1)+'</i><span><strong>'+esc(s.t)+'</strong><small>'+esc(s.a)+'</small></span><em>'+(fav?"♥ ":"")+esc(s.tag)+'</em></button>'}).join("")||'<div style="padding:12px;font-size:11px;color:var(--muted)">还没有歌曲，点「＋ 新增音乐」添加吧</div>'}
function esc(s){return String(s||"").replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function bgFor(s){if(STAB==="mzc")return FACES[SI%FACES.length];if(STAB==="trend")return BEARS[SI%BEARS.length];return BEARS[(SI+3)%BEARS.length]}
function bgForSong(){var s=list()[SI];if(!s)return BEARS[0];if(s.bg)return s.bg;if(s.bgUrl)return s.bgUrl;if(STAB==="mzc")return FACES[SI%FACES.length];return BEARS[SI%BEARS.length]}
/* ---------- 标准 LRC 歌词解析与滚动同步 ---------- */
function pad2(n){return(n<10?"0":"")+n}
function fmtLrcTime(sec){var m=Math.floor(sec/60),s=Math.floor(sec%60),cs=Math.floor((sec-Math.floor(sec))*100);return pad2(m)+":"+pad2(s)+"."+pad2(cs)}
function makeLrc(text){return String(text||"").split(/\r?\n/).filter(function(l){return l.trim()}).map(function(l,i){return"["+fmtLrcTime(i*4.2)+"]"+l.trim()}).join("\n")}
function parseLrc(text){
 var out=[],re=/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
 String(text||"").split(/\r?\n/).forEach(function(line){
  var hits=[],m;re.lastIndex=0;while((m=re.exec(line)))hits.push(m);
  var body=line.replace(re,"").trim();if(!body)return;
  hits.forEach(function(x){var frac=x[3]?parseInt(x[3],10)/Math.pow(10,x[3].length):0;out.push({t:parseInt(x[1],10)*60+parseInt(x[2],10)+frac,text:body})});
 });
 if(!out.length)out=String(text||"").split(/\r?\n/).filter(function(l){return l.trim()}).map(function(l,i){return{t:i*4.2,text:l.trim()}});
 return out.sort(function(a,b){return a.t-b.t});
}
function lyricLines(s){var raw=s.lrc||s.lyric||("♪ "+(s.t||"")+" ♪");return raw.indexOf("[")>=0?parseLrc(raw):parseLrc(makeLrc(raw))}
function renderLyricLines(s){var arr=lyricLines(s);$("#lyricInner").innerHTML=arr.map(function(l,i){return'<div class="line'+(i===0?" active":"")+'">'+esc(l.text)+"</div>"}).join("")||'<div class="line active">♪</div>';$("#lyricInner").style.transform="translateY(0px)";updateLyric(0)}
function updateLyric(t){
 var s=list()[SI];if(!s)return;var arr=lyricLines(s),idx=0;
 for(var i=0;i<arr.length;i++){if(t>=arr[i].t)idx=i;else break}
 var lines=$$("#lyricInner .line");lines.forEach(function(el,i){el.classList.toggle("active",i===idx)});
 var a=lines[idx];if(a){var layer=$("#lyricLayer"),inner=$("#lyricInner"),y=a.offsetTop+a.offsetHeight/2-layer.clientHeight/2;inner.style.transform="translateY("+(-Math.max(0,y))+"px)"}
}
/* ---------- 音源策略：同源/原生 CORS 优先，失败才走自建同源代理 ---------- */
var audioCache={},srcState={},preparing={},loaded={};
function isSameOrigin(u){try{var o=new URL(u,location.href).origin;return o===location.origin||(!!API_ORIGIN&&o===API_ORIGIN)}catch(e){return false}}
function isLocalSource(u){return /^(data:|blob:)/i.test(u||"")}
function proxyUrl(u){var p=apiUrl(AUDIO_PROXY);return p+(p.indexOf("?")>=0?"&":"?")+"url="+encodeURIComponent(u)}
function directCorsCheck(u){
 if(!u)return Promise.resolve(false);
 if(isLocalSource(u)||isSameOrigin(u))return Promise.resolve(true);
 if(location.protocol==="file:"||typeof fetch!=="function")return Promise.resolve(false);
 return new Promise(function(res){
  var done=false,ctl=window.AbortController?new AbortController():null;
  var to=setTimeout(function(){if(done)return;done=true;if(ctl)ctl.abort();res(false)},2200);
  var opt={method:"GET",headers:{Range:"bytes=0-0"},cache:"no-store",mode:"cors"};
  if(ctl)opt.signal=ctl.signal;
  fetch(u,opt).then(function(r){if(done)return;done=true;clearTimeout(to);res(r.ok||r.status===206)}).catch(function(){if(done)return;done=true;clearTimeout(to);res(false)});
 });
}
function prepareSource(s,key){
 if(!s||srcState[key]||preparing[key])return;
 var raw=s.audioUrl||((s.mi!==undefined&&MUSIC[s.mi])||null);
 if(!raw){srcState[key]={url:null,proxy:false,raw:""};return}
 preparing[key]=1;
 directCorsCheck(raw).then(function(ok){srcState[key]={url:ok?raw:proxyUrl(raw),proxy:!ok,raw:raw};preparing[key]=0});
}
function sharedAudioFor(key){var m=SHARED_STATE&&SHARED_STATE.audioByKey;return m&&m[key]?assetUrl(m[key]):null}
function preloadSong(s,key){
 if(!s||loaded[key])return;loaded[key]=1;
 get("audio-"+key).then(function(b){
  if(b){audioCache[key]=URL.createObjectURL(b);srcState[key]={url:audioCache[key],proxy:false,raw:"local"};return}
  var shared=sharedAudioFor(key);if(shared&&!s.audioUrl)s.audioUrl=shared;
  prepareSource(s,key);
 });
}
function sourceFor(s,key){
 if(audioCache[key])return audioCache[key];
 if(srcState[key])return srcState[key].url;
 var raw=s.audioUrl||sharedAudioFor(key)||((s.mi!==undefined&&MUSIC[s.mi])||null);
 if(!raw)return null;
 return isLocalSource(raw)||isSameOrigin(raw)?raw:proxyUrl(raw);
}
function renderStage(){var s=list()[SI];if(!s)return;var key=songKey(s);$("#stage").style.backgroundImage="url('"+bgForSong()+"')";$("#songTitle").textContent=s.t;$("#songArtist").textContent=s.a;$("#panelSong").textContent=s.t;$("#panelArtist").textContent=s.a;renderLyricLines(s);var off=localStorage.getItem("maomao-lyric")==="off";$("#lyricLayer").classList.toggle("off",off);$("#toggleLyric").textContent=off?"显示歌词":"隐藏歌词";$("#favSong").textContent=jget("maomao-fav",[]).some(function(f){return f.k===key})?"♥ 已收藏":"♡ 收藏";preloadSong(s,key)}
function ac(){if(!ctx){var C=window.AudioContext||window.webkitAudioContext;if(C)ctx=new C()}if(ctx&&ctx.state==="suspended")ctx.resume();return ctx}
function melody(s){var c=ac();if(!c)return;(s.n||[523,587,659]).forEach(function(f,i){var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.22;o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.32)})}
function play(){var s=list()[SI];if(!s)return;if(audio){audio.pause();audio=null}var key=songKey(s),u=sourceFor(s,key);if(u){audio=new Audio(u);audio.volume=.75;audio.preload="auto";audio.referrerPolicy="no-referrer";audio.addEventListener("timeupdate",function(){updateLyric(audio.currentTime)});audio.play().then(function(){toast("♪ "+(srcState[key]&&srcState[key].proxy?"代理中转播放":"正在播放")+"："+s.t)}).catch(function(){melody(s);toast("音频播放失败，请检查音源、跨域配置或代理白名单")})}else{melody(s);toast("这首歌还没有音源，可上传音频或填写路径")}bear(s.b);renderSongs()}
function select(i,auto){if(!list().length)return;SI=(i+list().length)%list().length;renderStage();renderSongs();if(auto)play();else bear(list()[SI].b)}
function renderFav(){var f=jget("maomao-fav",[]);$("#favList").innerHTML=f.length?f.map(function(x,i){return'<button class="song" data-favplay="'+i+'"><i>♥</i><span><strong>'+esc(x.t)+'</strong><small>'+esc(x.a)+'</small></span><em>'+esc(x.stab)+'</em></button>'}).join(""):'<div style="padding:14px;font-size:11px;color:var(--muted)">还没有收藏歌曲，去音乐台点 ♡ 收藏吧。</div>'}
function toggleFav(){var s=list()[SI];if(!s)return;var f=jget("maomao-fav",[]),k=songKey(s),i=-1;f.forEach(function(x,j){if(x.k===k)i=j});if(i>=0){f.splice(i,1);toast("已取消收藏")}else{f.push({k:k,t:s.t,a:s.a,tag:s.tag,stab:STAB,title:s.t});toast("已收藏："+s.t)}jset("maomao-fav",f);renderStage();renderFav()}
function loadCustom(){try{SONGS.custom=jget("maomao-songs",[]).map(function(x){x.b=x.b||BLESS[0];return x})}catch(e){SONGS.custom=[]}}
function saveSong(){
 var t=$("#nsTitle").value.trim();if(!t){toast("请填写歌曲名");return}
 var s={t:t,a:$("#nsArtist").value.trim()||"我自己添加的",tag:$("#nsTag").value.trim()||"自定义",b:BLESS[3],n:[523,659,784,659],audioUrl:$("#nsAudioUrl").value.trim(),bgUrl:$("#nsBgUrl").value.trim(),mvUrl:$("#nsMvUrl").value.trim(),lrc:$("#nsLrc").value.trim()};
 var key=songKeyFor("custom",s);SONGS.custom.push(s);jset("maomao-songs",SONGS.custom);
 var jobs=[];
 var af=$("#nsAudio").files[0];
 if(af)jobs.push(uploadAudioFile(af).then(function(u){s.audioUrl=u;jset("maomao-songs",SONGS.custom)}).catch(function(){return put("audio-"+key,af)}));
 if($("#nsBg").files[0])jobs.push(compress($("#nsBg").files[0]).then(function(src){return uploadImage(src)}).then(function(u){s.bg=u;jset("maomao-songs",SONGS.custom)}).catch(function(){}));
 if($("#nsMv").files[0])jobs.push(put("mv-"+key,$("#nsMv").files[0]));
 if($("#nsLrcFile").files[0])jobs.push(new Promise(function(res){var r=new FileReader();r.onload=function(){s.lrc=String(r.result||"");jset("maomao-songs",SONGS.custom);res()};r.onerror=res;r.readAsText($("#nsLrcFile").files[0],"utf-8")}));
 Promise.all(jobs).then(async function(){
  SHARED_STATE.sharedSongs=SHARED_STATE.sharedSongs||{};
  SHARED_STATE.sharedSongs[key]=JSON.parse(JSON.stringify(s));
  await saveSharedState();
  toast("歌曲已保存并同步到其他设备");
  $("#addSongForm").style.display="none";
  ["nsTitle","nsArtist","nsTag","nsAudioUrl","nsBgUrl","nsMvUrl","nsLrc"].forEach(function(id){$("#"+id).value=""});
  ["nsAudio","nsBg","nsMv","nsLrcFile"].forEach(function(id){$("#"+id).value=""});
  STAB="custom";$$("[data-stab]").forEach(function(x){x.classList.toggle("active",x.dataset.stab==="custom")});
  SI=SONGS.custom.length-1;renderSongs();renderStage();preloadSong(s,key);
 });
}
/* ---------- kitchen ---------- */
function seedMenu(){var saved=null;try{saved=jget("maomao-menu",null)}catch(e){}if(saved)Object.keys(saved).forEach(function(c){if(!DISHES[c])return;var arr=saved[c]||[];arr.forEach(function(x,i){if(!x)return;if(!DISHES[c][i])DISHES[c][i]={name:x.name,c:x.c,img:NEWFOOD[i%NEWFOOD.length]};DISHES[c][i].name=x.name;DISHES[c][i].c=x.c})});else saveMenu();Object.keys(DISHES).forEach(function(c){DISHES[c].forEach(function(d,i){get("dishimg-"+c+"|"+i).then(function(src){if(src){d.img=src;if(VIEW==="kitchen")dishes(Object.keys(DISHES)[0]);if(VIEW==="manage")renderEditor()}})})})}
function saveMenu(){var clean={};Object.keys(DISHES).forEach(function(c){clean[c]=DISHES[c].map(function(d){return{name:d.name,c:d.c}})});try{jset("maomao-menu",clean)}catch(e){toast("菜单数据过大，已保留在本地内存中")}}
function cats(active){$("#cats").innerHTML=Object.keys(DISHES).map(function(c){return'<button class="cat '+(c===active?"active":"")+'" data-cat="'+c+'">'+c+'</button>'}).join("")}
function allDishes(){return Object.keys(DISHES).reduce(function(a,c){return a.concat(DISHES[c].map(function(d){d.cat=c;return d}))},[])}
function dishes(cat){var arr=cat==="all"?allDishes():DISHES[cat]||[];$("#dishGrid").innerHTML=arr.map(function(d,i){return'<div class="dish" data-dish="'+(cat+"|"+i)+'">'+(d.img?'<img src="'+d.img+'" alt="">':'<div style="height:82px;display:grid;place-items:center;font-size:32px">🍽</div>')+'<b>'+esc(d.name)+'</b><small>❤ '+d.c+'</small></div>'}).join("")}
function cartList(){return allDishes().filter(function(d){return parseInt(localStorage.getItem("cart-"+d.name),10)>0}).map(function(d){return{d:d,q:parseInt(localStorage.getItem("cart-"+d.name),10)}})}
function renderCart(){var it=cartList(),n=0,c=0;it.forEach(function(x){n+=x.q;c+=x.q*x.d.c});$("#cartCount").textContent=n;$("#cartCost").textContent=c}
function addToDish(name){var d=allDishes().filter(function(x){return x.name===name})[0];if(!d)return;var q=parseInt(localStorage.getItem("cart-"+name),10)||0;localStorage.setItem("cart-"+name,q+1);renderCart();toast("已加入："+name)}
function chinaDesc(d){
 var n=d.name||"";
 if(n.indexOf("霸王茶姬")===0)return "霸王茶姬以原叶鲜奶茶见长，"+n.split("·")[1]+"茶香清雅、奶味柔顺，入口是高山乌龙与鲜奶交织的温柔，是午后最舒服的一口。";
 if(n.indexOf("蜜雪冰城")===0)return "蜜雪冰城的"+n.split("·")[1]+"是性价比之王，冰凉清甜，夏天来一杯，像把快乐直接含在嘴里。";
 if(n.indexOf("茶百道")===0)return "茶百道"+n.split("·")[1]+"料足味浓，鲜果与好茶碰撞，每一口都能嚼到真实果肉，是年轻人最爱的快乐水。";
 if(n.indexOf("古茗")===0)return "古茗"+n.split("·")[1]+"主打新鲜现制，茶底干净、果香明亮，甜度刚刚好，喝完心情也跟着轻快起来。";
 if(/[拿铁美式玛奇朵抹茶咖啡]/.test(n))return n+"是咖啡家族的经典：香气浓郁、口感顺滑，苦与甜在舌尖达到微妙的平衡，适合慢慢品。";
 if(/[汁水茶柠檬气泡椰子橙西瓜]/.test(n))return n+"清透爽口，带着天然果香与一点点酸甜，像一阵山风，瞬间把燥热都吹散。";
 if(/[吐司面包可颂贝果法棍小贝甜甜圈菠萝包铜锣烧泡芙蛋挞老婆饼桂花糕]/.test(n))return n+"刚出炉时最香：外皮酥脆、内里松软，麦香与奶香在热气里铺开，配一杯热茶就是完美的下午。";
 if(/[薯片海苔坚果辣条牛肉干猪肉脯巧克力饼干棉花糖果冻冰淇淋蛋卷麻花芒果鱿鱼爆米花]/.test(n))return n+"是追剧小零食的绝佳选择，咔嚓一口，快乐值立刻拉满，记得和朋友一起分享哦。";
 if(/[酸汤鱼辣子鸡丝娃娃折耳根肠旺面豆腐圆子洋芋粑糯米饭牛肉粉羊肉粉猪脚冰粉米豆腐]/.test(n))return n+"是贵州味道的代表：酸汤开胃、辣子生香、折耳根点睛，一口下去是山里人家的烟火气与好客心。";
 var cmap={"炒菜类":"贵州人爱酸爱辣，"+n+"讲究火候与锅气，配上本地辣椒面，香得让人多扒半碗饭。","饮料":"冰凉清甜的一口，像山风穿过竹林，把燥热都吹散。","素食":"素菜也要有滋有味，吃的是山野时令的本味。","贵州特色":"这是贵州人家的日常味道，酸辣鲜香，热情又实在。"};
 return cmap[d.cat]||cmap["炒菜类"];
}
function showDish(d){var need=d.c;var html='<div style="display:flex;gap:14px;align-items:flex-start">'+(d.img?'<img src="'+d.img+'" style="width:120px;height:120px;object-fit:cover;border-radius:14px">':'')+'<div><h3 style="margin:0">'+esc(d.name)+'</h3><p style="color:var(--pink)">❤ '+need+' 爱心值</p><p style="font-size:11px;line-height:1.8;color:var(--muted)">'+chinaDesc(d)+'</p></div></div>';window.__dialog(html,[{t:"加入购物车 ❤"+need,fn:function(){addToDish(d.name)}},{t:"关闭",fn:function(){}}])}
function checkin(){var today=new Date().toISOString().slice(0,10);if(localStorage.getItem("maomao-checkin")===today){toast("今天已经签到过啦");return}localStorage.setItem("maomao-checkin",today);setHp(hp()+20);setExp(exp()+15);rain();bear("轻松熊说：签到成功！爱心值 +20，等级经验 +15，熊熊给你比心～");renderLevel()}
function renderLevel(){var e=exp()%100;$("#levelBtn").textContent="LV"+level()+" · "+e+"/100"}
function feedPet(k,d){var p=PETS[k];if(!p)return;p.e=Math.min(100,p.e+12);p.i=Math.min(100,p.i+8);setExp(exp()+5);setHp(hp()-d.c);renderPets();renderLevel();bear("轻松熊说："+p.name+"吃完「"+d.name+"」，体力智力都涨啦！");p.need=null;renderWant()}
function wrongPet(){PETS.bear.e=Math.max(0,PETS.bear.e-8);PETS.chick.e=Math.max(0,PETS.chick.e-8);renderPets();bear("轻松熊说：哎呀，它们摇头啦！这个不是现在想吃的，体力 -8。")}
/* ---------- pets ---------- */
function renderPets(){$("#petCards").innerHTML=Object.keys(PETS).map(function(k){var p=PETS[k];return'<div class="pet"><img src="'+p.img+'" alt=""><h3>'+p.name+'</h3><small>体力 '+p.e+'/100</small><div class="bar"><i style="width:'+p.e+'%"></i></div><small>智力 '+p.i+'/100</small><div class="bar"><i style="width:'+p.i+'%"></i></div><div style="text-align:center;font-size:10px;color:var(--muted)">'+(p.e<30?"饿得想躺平":p.i<30?"想玩脑筋急转弯":"状态很好")+'</div></div>'}).join("")}
function renderWant(){var k=Math.random()<.5?"bear":"chick",p=PETS[k],all=allDishes(),pick=all[Math.floor(Math.random()*all.length)],opts=[pick];while(opts.length<3){var o=all[Math.floor(Math.random()*all.length)];if(opts.indexOf(o)<0)opts.push(o)}p.need=pick;$("#petWant").innerHTML="<b>"+p.name+"</b> 冒出一个小愿望：想吃「"+esc(pick.name)+"」！ "+opts.map(function(d){return'<button class="btn" data-feed="'+k+"|"+esc(d.name)+'">'+esc(d.name)+" ❤"+d.c+'</button>'}).join("")}
function quiz(){var q=QUIZ[Math.floor(Math.random()*QUIZ.length)];PETS.bear.i=Math.max(0,PETS.bear.i-3);PETS.chick.i=Math.max(0,PETS.chick.i-3);renderPets();$("#quizBox").style.display="grid";$("#quizBox").innerHTML='<div style="grid-column:span 2;padding:10px;border-radius:12px;background:var(--card2);font-size:12px"><b>'+q[0]+'：</b>'+q[1]+'</div><button class="btn" id="quizAnswer">看答案</button><button class="btn" id="quizClose">关闭</button>';$("#quizAnswer").onclick=function(){$("#quizBox").innerHTML='<div style="grid-column:span 2;padding:12px;border-radius:12px;background:rgba(255,131,171,.16);font-size:13px">😆 '+esc(q[2])+'</div>';bear(q[2])};$("#quizClose").onclick=function(){$("#quizBox").style.display="none"}}
/* ---------- manage ---------- */
var MANAGE=[["菜品编辑","✏️"],["价格调整","💰"],["图片管理","🖼"],["分类管理","🗂"],["订单记录","🧾"],["爱心明细","❤"],["今日推荐","⭐"],["营养搭配","🥗"],["贵州风味","🌶"],["节日特供","🎁"]];
function renderManage(){$("#manageModules").innerHTML=MANAGE.map(function(m,i){return'<div class="mcard" data-manage="'+i+'"><b>'+m[1]+'</b>'+m[0]+'</div>'}).join("");renderEditor()}
function renderEditor(){var h="";Object.keys(DISHES).forEach(function(c){DISHES[c].forEach(function(d,i){h+='<div class="editor-row"><input value="'+esc(d.name)+'" data-edit="name|'+c+"|"+i+'"><input type="number" value="'+d.c+'" data-edit="price|'+c+"|"+i+'"><img src="'+(d.img||BEARS[0])+'" data-editimg="'+c+"|"+i+'" title="点击换图"><button data-del="'+c+"|"+i+'">删</button></div>'})});$("#menuEditor").innerHTML=h}
/* ---------- dialog ---------- */
function dialog(html,btns){var d=document.createElement("div");d.style.cssText="position:fixed;inset:0;z-index:130;display:grid;place-items:center;background:rgba(8,4,14,.72);padding:16px";var box=document.createElement("div");box.style.cssText="width:min(480px,100%);max-height:80vh;overflow:auto;padding:18px;border-radius:20px;background:var(--bg);border:1px solid var(--line)";box.innerHTML=html+'<div class="btns" style="justify-content:flex-end"></div>';var bar=box.querySelector(".btns");(btns||[{t:"关闭",fn:function(){}}]).forEach(function(b){var x=document.createElement("button");x.className="btn";x.textContent=b.t;x.onclick=function(){b.fn();d.remove()};bar.appendChild(x)});d.appendChild(box);d.onclick=function(e){if(e.target===d)d.remove()};document.body.appendChild(d)}
window.__dialog=dialog;
/* ---------- views ---------- */
function open(v){VIEW=v;$("#detail").classList.add("open");document.body.style.overflow="hidden";$$(".view").forEach(function(x){x.classList.toggle("active",x.dataset.view===v)});$$(".tab").forEach(function(x){x.classList.toggle("active",x.dataset.viewBtn===v)});var i=ORDER.indexOf(v);$$(".nav button").forEach(function(b){b.classList.toggle("active",b.dataset.jump===v)});if(v==="music"){renderStage();renderSongs()}if(v==="fav")renderFav();if(v==="pets"){renderPets();renderWant()}if(v==="manage")renderManage();if(v==="kitchen"){renderLevel();renderCart()}if(v==="photos")renderPhotos();if(v==="us"){renderUs();setupUsReveal()}if(v==="diary")renderDiary()}
function close(){$("#detail").classList.remove("open");document.body.style.overflow=""}
/* ---------- events ---------- */
document.addEventListener("click",function(e){var t=e.target;
 if(t.closest("[data-panelbg]"))return;
 if(t.closest("[data-close]")){close();return}
 var vb=t.closest("[data-view-btn]");if(vb){open(vb.dataset.viewBtn);return}
 var j=t.closest("[data-jump]");if(j){var k=j.dataset.jump;if(k==="douyin"){openDouyin()}else open(k);return}
 var p=t.closest("[data-open]");if(p){open(p.dataset.open);return}
 var q=t.closest("[data-quick]");if(q){var a=q.dataset.quick;if(a==="play")play();else select(SI+(a==="next"?1:-1),true);return}
 var vp=t.closest("[data-viewphoto]");if(vp){var all=photos(),src=all[+vp.dataset.viewphoto];if(src){$("#lightboxImg").src=src;$("#lightbox").classList.add("show")}return}
 var pi=t.closest("[data-pi]");if(pi){window.__pi=+pi.dataset.pi;$("#photoInput").click();return}
 var pb=t.closest("[data-photopage]");if(pb){photoPage=Math.max(0,Math.min(Math.ceil(photos().length/PHOTO_PER)-1,photoPage+(pb.dataset.photopage==="next"?1:-1)));renderPhotos();return}
 var st=t.closest("[data-stab]");if(st){STAB=st.dataset.stab;SI=0;$$("[data-stab]").forEach(function(x){x.classList.toggle("active",x===st)});renderSongs();renderStage();return}
 var sr=t.closest("[data-si]");if(sr){select(+sr.dataset.si,true);return}
 var fp=t.closest("[data-favplay]");if(fp){var f=jget("maomao-fav",[])[+fp.dataset.favplay];if(f){STAB=f.stab||f.k.split("|")[0];loadCustom();SI=Math.max(0,list().map(function(s){return s.t}).indexOf(f.t));open("music");select(SI,true)}return}
 var ct=t.closest("[data-cat]");if(ct){cats(ct.dataset.cat);dishes(ct.dataset.cat);return}
 var dt=t.closest("[data-dish]");if(dt){var z=dt.dataset.dish.split("|"),arr=z[0]==="all"?allDishes():DISHES[z[0]];showDish(arr[+z[1]]);return}
 var ff=t.closest("[data-fest]");if(ff){clickFest(ff.dataset.fest);return}
 var mo=t.closest("[data-moment]");if(mo){bear("轻松熊说：这条「"+mo.dataset.moment+"」动态，已经帮你存进小心愿里啦。");if($("#momentVideo").src)$("#momentVideo").play().catch(function(){});return}
 var fd=t.closest("[data-feed]");if(fd){var z=fd.dataset.feed.split("|"),d=allDishes().filter(function(x){return x.name===z[1]})[0];if(d&&PETS[z[0]].need&&d.name===PETS[z[0]].need.name){var cost=d.c;if(hp()<cost){toast("爱心值不够啦");return}feedPet(z[0],d)}else wrongPet();return}
 var mg=t.closest("[data-manage]");if(mg){manageAction(+mg.dataset.manage);return}
 var dl=t.closest("[data-del]");if(dl){var z=dl.dataset.del.split("|");DISHES[z[0]].splice(+z[1],1);saveMenu();cats(Object.keys(DISHES)[0]);dishes(Object.keys(DISHES)[0]);renderEditor();toast("菜品已删除");return}
 var im=t.closest("[data-editimg]");if(im){window.__editimg=im.dataset.editimg;$("#dishImgInput").click();return}
});
function manageAction(i){var s=["打开菜品编辑列表，可直接修改名称。","价格已聚焦，修改后自动保存到本地。","点击菜品行里的图片即可更换实物封面。","分类已展开，可在食谱菜单中浏览全部类别。","今日订单：食材已备好，爱心值结算完成。","当前爱心值 "+hp()+" · 经验 "+exp()+" · LV"+level(),"今日推荐："+allDishes()[Math.floor(Math.random()*allDishes().length)].name,"营养搭配：主食＋青菜＋一杯茶，轻松熊吃了都说好。","贵州风味：酸汤、辣子、折耳根，是山里人家的待客之道。","节日特供：圣诞热可可、元旦年糕、春节汤圆已上架。"][i];$("#menuEditor").scrollIntoView({behavior:"smooth",block:"nearest"});toast(s);if(i===0){$$("[data-edit]").forEach(function(x){if(x.dataset.edit.indexOf("name")===0)x.focus()})}}
$("#backHome").onclick=function(){close();scrollTo({top:0,behavior:"smooth"})};
$("#prevModule").onclick=function(){var i=ORDER.indexOf(VIEW);open(ORDER[(i-1+ORDER.length)%ORDER.length])};
$("#nextModule").onclick=function(){var i=ORDER.indexOf(VIEW);open(ORDER[(i+1)%ORDER.length])};
$("#prevSong").onclick=function(){select(SI-1,true)};$("#nextSong").onclick=function(){select(SI+1,true)};$("#playSong").onclick=play;
$("#favSong").onclick=toggleFav;
$("#openAddSong").onclick=function(){var f=$("#addSongForm");f.style.display=f.style.display==="none"?"grid":"none"};$("#saveSong").onclick=saveSong;
$("#openMv").onclick=function(){var s=list()[SI];if(!s)return;get("mv-"+songKey(s)).then(function(b){var u=b?URL.createObjectURL(b):(s.mvUrl||null);if(!u){dialog("<h3>🎬 MV 播放</h3><p style='font-size:12px;color:var(--muted)'>这首歌还没有绑定 MV。点「＋ 新增音乐」上传或填写 MV 视频路径。</p>");return}var v=$("#mvPlayer");v.src=u;v.style.display="block";v.play().catch(function(){});v.onended=function(){v.style.display="none";if(b)URL.revokeObjectURL(u)}})};
$("#mvPlayer").onclick=function(){if(this.paused)this.play();else{this.pause();this.style.display="none"}};
$("#toggleLyric").onclick=function(){var off=$("#lyricLayer").classList.toggle("off");localStorage.setItem("maomao-lyric",off?"off":"on");this.textContent=off?"显示歌词":"隐藏歌词"};
$("#removeLyric").onclick=function(){$("#lyricLayer").classList.add("off");localStorage.setItem("maomao-lyric","off");toast("歌词已移除，点「显示歌词」可恢复")};
(function(){var l=$("#lyricLayer"),drag=false,ox=0,oy=0;var pos=jget("maomao-lyric-pos",null);if(pos){l.style.left=pos.x+"px";l.style.top=pos.y+"px"}l.addEventListener("pointerdown",function(e){drag=true;ox=e.clientX-l.offsetLeft;oy=e.clientY-l.offsetTop;l.setPointerCapture(e.pointerId)});l.addEventListener("pointermove",function(e){if(!drag)return;var r=$("#stage").getBoundingClientRect();l.style.left=Math.max(0,Math.min(r.width-l.offsetWidth,e.clientX-ox-r.left))+"px";l.style.top=Math.max(0,Math.min(r.height-l.offsetHeight,e.clientY-oy-r.top))+"px"});l.addEventListener("pointerup",function(){drag=false;jset("maomao-lyric-pos",{x:parseInt(l.style.left)||16,y:parseInt(l.style.top)||22})})})();
$("#addPhoto").onclick=function(){window.__pi=-1;$("#photoInput").click()};
$("#clearPhotos").onclick=async function(){EXTRA_PHOTOS.length=0;SHARED_STATE.extraPhotos=[];localStorage.removeItem("maomao-photos-extra");await saveSharedState();photoPage=0;renderPhotos();toast("已恢复默认100张照片")};
$("#photoPrev").onclick=function(){photoPage=Math.max(0,photoPage-1);renderPhotos()};
$("#photoNext").onclick=function(){photoPage=Math.min(Math.ceil(photos().length/PHOTO_PER)-1,photoPage+1);renderPhotos()};
$("#lightboxClose").onclick=function(){$("#lightbox").classList.remove("show")};
$("#lightbox").onclick=function(e){if(e.target===this)this.classList.remove("show")};
$("#photoInput").onchange=async function(){var fs=Array.prototype.slice.call(this.files||[]);if(!fs.length)return;try{var added=0;for(var i=0;i<fs.length&&EXTRA_PHOTOS.length<40;i++){var src=await compress(fs[i]);var path=await uploadImage(src);EXTRA_PHOTOS.push(path);added++}SHARED_STATE.extraPhotos=EXTRA_PHOTOS.slice();await saveSharedState();renderPhotos();toast("已添加 "+added+" 张照片，已同步到同站设备")}catch(e){toast("添加失败，请重试")}this.value=""};
if($("#uploadAudio"))$("#uploadAudio").onclick=function(){$("#audioInput").click()};if($("#uploadSfx"))$("#uploadSfx").onclick=function(){$("#sfxInput").click()};
$("#audioInput").onchange=async function(){var f=this.files[0];if(!f)return;var s=list()[SI];if(!s){this.value="";return}var key=songKey(s);try{var u=await uploadAudioFile(f);s.audioUrl=u;loaded[key]=0;audioCache[key]=null;srcState[key]=null;SHARED_STATE.audioByKey=SHARED_STATE.audioByKey||{};SHARED_STATE.audioByKey[key]=u;if(STAB==="custom"){var c=SONGS.custom.filter(function(x){return songKeyFor("custom",x)===key})[0];if(c)c.audioUrl=u;jset("maomao-songs",SONGS.custom)}await saveSharedState();renderStage();toast("音源已上传并同步，其他设备也能听到")}catch(e){await put("audio-"+key,f);toast("已存到本机；未连接同步服务")}this.value=""};
$("#sfxInput").onchange=function(){var f=this.files[0];if(!f)return;put("bear-sfx",f).then(function(){toast("原版音效已替换")});this.value=""};
var MOMENTS=jget("maomao-moments",[]).filter(function(m){return m&&m.id}),momentCur="",momentIdx=0,momentTimer=null;
function saveMoments(){jset("maomao-moments",MOMENTS)}
function captureMoment(file){
 return new Promise(function(res){
  var v=document.createElement("video"),u=URL.createObjectURL(file),done=false;
  function grab(){if(done)return;done=true;try{var c=document.createElement("canvas");c.width=320;c.height=180;c.getContext("2d").drawImage(v,0,0,320,180);res(c.toDataURL("image/jpeg",.62))}catch(e){res(null)}URL.revokeObjectURL(u)}
  v.muted=true;v.preload="auto";v.src=u;
  v.onloadedmetadata=function(){try{v.currentTime=Math.min(.2,(v.duration||1)/4)}catch(e){grab()}};
  v.onseeked=grab;v.onerror=function(){done=true;URL.revokeObjectURL(u);res(null)};
  setTimeout(grab,3200);
 });
}
function renderMomentPanel(){
 var img=$("#momentCover"),txt=$("#videoPreviewText");if(!img||!txt)return;
 if(!MOMENTS.length){img.style.opacity=0;txt.textContent="暂无视频 · 点击上传";return}
 if(momentIdx>=MOMENTS.length)momentIdx=0;var m=MOMENTS[momentIdx];
 img.src=m.cover||"";img.style.opacity=m.cover?1:0;txt.textContent="朋友圈动态 · "+MOMENTS.length+" 段视频";
}
function rotateMomentCover(){
 if(momentTimer)clearInterval(momentTimer);
 momentTimer=setInterval(function(){if(MOMENTS.length<2)return;momentIdx=(momentIdx+1)%MOMENTS.length;var img=$("#momentCover");img.style.opacity=0;setTimeout(function(){img.src=MOMENTS[momentIdx].cover||"";img.style.opacity=MOMENTS[momentIdx].cover?1:0},280)},3800);
}
function renderMomentList(){
 var box=$("#momentList");if(!box)return;
 box.innerHTML=MOMENTS.length?MOMENTS.map(function(m,i){return'<div class="moment-thumb" data-mload="'+esc(m.id)+'"><img src="'+esc(m.cover||BEARS[0])+'" alt="朋友圈封面"><b>朋友圈 '+(i+1)+'</b><button data-mdel="'+esc(m.id)+'">×</button></div>'}).join(""):"";
}
function loadMoment(id){
 var m=MOMENTS.filter(function(x){return x.id===id})[0]||MOMENTS[0];var v=$("#momentVideo");
 if(!m){if(v.src)URL.revokeObjectURL(v.src);v.removeAttribute("src");momentCur="";return}
 momentCur=m.id;get("moments-video-"+m.id).then(function(b){if(v.src&&v.src.indexOf("blob:")===0)URL.revokeObjectURL(v.src);if(b){v.src=URL.createObjectURL(b)}else if(m.src){v.src=m.src}else{v.removeAttribute("src")}});
}
$("#uploadVideo").onclick=function(){$("#videoInput").click()};
$("#videoInput").onchange=async function(){
 var fs=Array.prototype.slice.call(this.files||[]);if(!fs.length)return;
 var added=0;
 for(var i=0;i<fs.length&&MOMENTS.length<12;i++){
  var id=uid(),cover=await captureMoment(fs[i]);await put("moments-video-"+id,fs[i]);
  var item={id:id,name:fs[i].name,cover:cover,createdAt:Date.now()};
  try{item.cover=await uploadImage(cover);item.src=await uploadVideoFile(fs[i])}catch(e){}
  MOMENTS.push(item);added++;
 }
 SHARED_STATE.moments=MOMENTS.slice();
 saveMoments();await saveSharedState();
 momentIdx=0;renderMomentPanel();renderMomentList();loadMoment(MOMENTS[0]&&MOMENTS[0].id);
 toast("已上传 "+added+" 段视频，其他设备也会同步显示");this.value="";
};
$("#playVideo").onclick=function(){var v=$("#momentVideo");if(!v.src){toast("请先上传视频");return}if(v.paused)v.play().catch(function(){});else v.pause()};
$("#deleteVideo").onclick=function(){if(!momentCur){toast("请先选择视频");return}var id=momentCur;del("moments-video-"+id).then(async function(){MOMENTS=MOMENTS.filter(function(x){return x.id!==id});SHARED_STATE.moments=MOMENTS.slice();saveMoments();await saveSharedState();renderMomentPanel();renderMomentList();loadMoment(MOMENTS[0]&&MOMENTS[0].id);toast("视频已删除，其他设备也会同步")})};
document.addEventListener("click",function(e){
 var d=e.target.closest("[data-mdel]");if(d){var did=d.dataset.mdel;del("moments-video-"+did).then(async function(){MOMENTS=MOMENTS.filter(function(x){return x.id!==did});SHARED_STATE.moments=MOMENTS.slice();saveMoments();await saveSharedState();renderMomentPanel();renderMomentList();if(momentCur===did)loadMoment(MOMENTS[0]&&MOMENTS[0].id);toast("视频已删除，其他设备也会同步")});return}
 var l=e.target.closest("[data-mload]");if(l){loadMoment(l.dataset.mload);toast("已切换朋友圈视频")}
});
function loadMoments(){renderMomentPanel();renderMomentList();rotateMomentCover();loadMoment(MOMENTS[0]&&MOMENTS[0].id)}
/* 把本机 IndexedDB 里已有的朋友圈视频自动补传到共享后端，旧设备无需重新上传 */
async function syncLocalMomentsToCloud(){
 if(!API_READY||!MOMENTS.length)return;
 var changed=false;
 for(var i=0;i<MOMENTS.length;i++){
  var m=MOMENTS[i];if(!m||!m.id)continue;
  var remote=(SHARED_STATE.moments||[]).filter(function(x){return x&&x.id===m.id})[0];
  if(m.src&&remote&&remote.src)continue;
  var b=await get("moments-video-"+m.id);
  if(!b)continue;
  try{
   var cover=/^(data:image|https?:)/i.test(String(m.cover||""))?m.cover:(await uploadImage(m.cover||BEARS[0]));
   var src=await uploadVideoFile(b);
   m.cover=cover;m.src=src;changed=true;
  }catch(e){}
 }
 if(changed){
  SHARED_STATE.moments=MOMENTS.slice();
  saveMoments();await saveSharedState();
  renderMomentPanel();renderMomentList();loadMoment(momentCur||(MOMENTS[0]&&MOMENTS[0].id));
  toast("本地视频已同步到云端，其他设备可见");
 }
}
$("#openManage").onclick=function(){open("manage")};$("#openRecipes").onclick=function(){dialog("<h3>📖 食谱菜单 · 贵州味道</h3><p style='font-size:12px;line-height:1.9;color:var(--muted)'>贵州菜讲究「酸、辣、鲜、香」：凯里酸汤鱼以红酸汤打底，酸得明亮；辣子鸡用本地子弹头辣椒爆香；折耳根是桌桌离不开的灵魂配角。丝娃娃把十几种素菜卷进薄饼，再浇一勺酸辣汁——这是贵阳人最日常也最讲究的一口。轻松熊御膳房把这些风味收进菜单，希望你吃得开心。</p>")};
$("#openPets").onclick=function(){open("pets")};
$("#checkinBtn").onclick=checkin;$("#refill").onclick=function(){setHp(hp()+50);rain();bear("轻松熊说：爱心值补给成功！今天也要好好吃饭呀。")};
$("#levelBtn").onclick=function(){var e=exp()%100;dialog("<h3>LV"+level()+" 经验进度</h3><div class='bar' style='height:14px'><i style='width:"+e+"%'></i></div><p style='font-size:12px;color:var(--muted)'>"+e+" / 100 · 签到、点菜、喂小宠都能涨经验，爱心值也会加速升级。</p>")};
$("#submitOrder").onclick=function(){var it=cartList();if(!it.length){toast("先选几道菜吧～");return}var c=it.reduce(function(s,x){return s+x.q*x.d.c},0);if(hp()<c){toast("爱心值不够，先签到或补给吧");return}setHp(hp()-c);setExp(exp()+Math.ceil(c/2));it.forEach(function(x){localStorage.removeItem("cart-"+x.d.name)});renderCart();renderLevel();rain();bear("轻松熊说：支付成功！用掉 "+c+" 颗爱心值，经验也涨啦～")};
$("#clearCart").onclick=function(){allDishes().forEach(function(d){localStorage.removeItem("cart-"+d.name)});renderCart()};
$("#askQuestion").onclick=quiz;$("#petPlay").onclick=function(){PETS.bear.e=Math.max(0,PETS.bear.e-5);PETS.chick.e=Math.max(0,PETS.chick.e-5);renderPets();play()};
$("#petFeed").onclick=function(){renderWant();toast("小宠说出想吃的啦，点对应菜品购买")};
$("#addDishBtn").onclick=function(){var n=prompt("新菜品名称","毛毛熊特制小甜点");if(!n)return;var c=+prompt("价格（爱心值）","12")||12;DISHES["贵州特色"].push({name:n,e:"🍽",c:c,img:NEWFOOD[Math.floor(Math.random()*NEWFOOD.length)]});saveMenu();cats("贵州特色");dishes("贵州特色");renderEditor();toast("已添加："+n)};
$("#backupData").onclick=function(){var blob=new Blob([JSON.stringify({hp:hp(),exp:exp(),photos:photos(),fav:jget("maomao-fav",[]),songs:SONGS.custom,menu:DISHES})],{type:"application/json"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="maomao-space-backup.json";a.click();URL.revokeObjectURL(u);toast("备份已下载")};
$("#menuEditor").addEventListener("change",function(e){var ed=e.target.closest("[data-edit]");if(!ed)return;var z=ed.dataset.edit.split("|"),v=ed.value;DISHES[z[1]][+z[2]][z[0]==="price"?"c":"name"]=z[0]==="price"?(+v||1):v;saveMenu();dishes(Object.keys(DISHES)[0]);toast("已保存")});
$("#menuEditor").addEventListener("click",function(e){if(e.target.id==="addDishBtn")return});
$("#dishImgInput").onchange=function(){var f=this.files[0];if(!f||!window.__editimg)return;var z=window.__editimg.split("|");compress(f).then(function(src){DISHES[z[0]][+z[1]].img=src;put("dishimg-"+z[0]+"|"+z[1],src);saveMenu();renderEditor();dishes(Object.keys(DISHES)[0]);toast("菜品图片已更新")});this.value=""};
/* topbar / theme / mascot */
var themes=["night","light","github"],names=["柔粉夜色","简约白","高级黑"],ti=Math.max(0,themes.indexOf(localStorage.getItem("maomao-theme")||"night"));
function applyTheme(){document.body.dataset.theme=themes[ti];$("#themeBtn").textContent=names[ti];localStorage.setItem("maomao-theme",themes[ti])}
$("#themeBtn").onclick=function(){ti=(ti+1)%3;applyTheme();toast("已切换："+names[ti])};
var mascotOn=localStorage.getItem("maomao-mascot")!=="off",mt=null;
function popMascot(){if(!mascotOn)return;$("#mascot").innerHTML='<img src="'+(Math.random()<.5?BEARS[3]:BEARS[6])+'" alt="">';$("#mascot").classList.add("show");setTimeout(function(){$("#mascot").classList.remove("show")},2600);mt=setTimeout(popMascot,7000+Math.random()*5000)}
function applyMascot(){$("#mascotBtn").textContent="音效："+(mascotOn?"开":"关");if(mascotOn){if(!mt)mt=setTimeout(popMascot,5000)}else{if(mt)clearTimeout(mt);mt=null;$("#mascot").classList.remove("show")}}
$("#mascotBtn").onclick=function(){mascotOn=!mascotOn;localStorage.setItem("maomao-mascot",mascotOn?"on":"off");applyMascot()};
function avatarSrc(){return localStorage.getItem("maomao-avatar")||""}
function applyAvatar(){var a=avatarSrc();$("#siteAvatar").innerHTML='<img src="'+(a||BEARS[5])+'" alt="轻松熊">';$("#bearToastImg").src=a||BEARS[3]}
function openAvatarPicker(){
  var cur=avatarSrc();
  var h='<h3 style="margin:0 0 6px">🐻 选择轻松熊头像</h3><p style="font-size:11px;color:var(--muted);line-height:1.8;margin:0 0 12px">从图库里点一张直接切换，也可以上传自己的图片。</p><div class="av-grid">';
  BG.forEach(function(g,i){h+='<img src="'+g.src+'" alt="'+esc(g.name)+'" data-av="'+i+'" class="'+(cur===g.src?"on":"")+'">'});
  h+='</div>';
  dialog(h,[
    {t:"📷 上传我的图片",fn:function(){window.__av="site";setTimeout(function(){$("#avatarInput").click()},60)}},
    {t:"🎲 随机换一个",fn:function(){var pick=BG[Math.floor(Math.random()*BG.length)];localStorage.setItem("maomao-avatar",pick.src);applyAvatar();toast("头像已随机更换")}},
    {t:"关闭",fn:function(){}}
  ]);
  $$("[data-av]").forEach(function(im){im.onclick=function(){var g=BG[+im.dataset.av];localStorage.setItem("maomao-avatar",g.src);applyAvatar();toast("头像已切换");var d=im.closest("div[style*=fixed]");if(d)d.remove()}});
}
$("#siteAvatar").onclick=openAvatarPicker;
$("#avatarInput").onchange=function(){if(window.__av==="bg")return;var f=this.files[0];if(!f)return;compress(f).then(function(src){localStorage.setItem("maomao-avatar",src);applyAvatar();toast("头像已更新")});this.value=""};
function applyNick(){var n=localStorage.getItem("maomao-nick")||"毛毛熊的私人空间";$("#nick").value=n;document.title=n;$("#footer").innerHTML=n+" · VERSION 3.1.0 · 迭代编号 2026.12.18-04 · 轻松熊陪你慢慢长大"}
$("#nick").onchange=function(){var n=this.value.trim()||"毛毛熊的私人空间";localStorage.setItem("maomao-nick",n);applyNick();toast("昵称已同步到顶部和底部")};
/* 首页中间封面：轻松熊图库轮换（首张为碗里的拉面熊），可换一张、保存到电脑，点击图片弹出菜单 */
function renderHero(){var g=BG[HERO_IDX];if(!g)return;$("#heroImg").src=g.src;$("#heroImg").alt=g.name||"轻松熊";var c=$("#heroCount");if(c)c.textContent=(HERO_IDX+1)+" / "+BG.length}
function stepHero(dir){HERO_IDX=(HERO_IDX+(dir||1)+BG.length)%BG.length;localStorage.setItem("maomao-hero-idx",String(HERO_IDX));renderHero()}
function saveHero(){
  var g=BG[HERO_IDX];if(!g)return;
  var a=document.createElement("a");a.href=g.src;a.download="轻松熊-"+(HERO_IDX+1)+".jpg";
  document.body.appendChild(a);a.click();document.body.removeChild(a);toast("图片已保存到电脑");
}
function navHero(dir){stepHero(dir);rain();bear("轻松熊说：换一张新照片，希望你今天也开心。")}
$("#heroPrev").onclick=function(e){e.stopPropagation();navHero(-1)};
$("#heroNext").onclick=function(e){e.stopPropagation();navHero(1)};
$("#heroSave").onclick=function(e){e.stopPropagation();saveHero()};
$("#heroBear").onclick=function(e){
  if(e.target.closest(".hero-tools")||e.target.closest(".hero-nav"))return;
  rain();bear("轻松熊说：欢迎回来！今天也要被温柔好好接住。");
  dialog("<h3 style='margin:0 0 6px'>🐻 封面："+esc(BG[HERO_IDX].name||"轻松熊")+"</h3><p style='font-size:11px;color:var(--muted);line-height:1.8;margin:0 0 10px'>共 "+BG.length+" 张轻松熊图片，点图片左右两侧的箭头切换；喜欢的可以保存到电脑。</p>",[
    {t:"💾 保存到电脑",fn:function(){saveHero()}},
    {t:"关闭",fn:function(){}}
  ]);
};
function clock(){var n=new Date();$("#clock").textContent=n.toLocaleTimeString("zh-CN",{hour12:false})}
document.addEventListener("keydown",function(e){if(e.key==="Escape"){if($("#mvPlayer").style.display==="block"){$("#mvPlayer").pause();$("#mvPlayer").style.display="none"}else close()}});
window.addEventListener("resize",function(){snow=cv($("#snow"));flakes();hc=cv($("#hearts"))});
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
function fxN(n){return Math.max(4,Math.round(n*(IS_MOBILE?.32:(FX_SMALL?.46:1))))}
function fxRand(a,b){return a+Math.random()*(b-a)}
function fxEaseOut(t){t=Math.max(0,Math.min(1,t));return 1-Math.pow(1-t,3)}
function fxEaseInOut(t){t=Math.max(0,Math.min(1,t));return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function fxEdge(x,y,m,W,H){var k=Math.min(1,x/m,(W-x)/m,y/m,(H-y)/m);return fxEaseOut(Math.max(0,k))}
function fxSizing(){var d=Math.min(devicePixelRatio||1,IS_MOBILE?1.5:2);fxCanvas.width=innerWidth*d;fxCanvas.height=innerHeight*d;fxCtx.setTransform(d,0,0,d,0,0)}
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
  var media=FEST_MEDIA[k]||{},userFx=!!(opts.fromClick||opts.preview||opts.user);
  if(fxSnd&&userFx&&media.audio){try{fxAudio=new Audio(media.audio);fxAudio.volume=.7;fxAudio.play().catch(function(){fxTone(k,d.cues)})}catch(e){fxTone(k,d.cues)}}
  else if(fxSnd&&userFx)fxTone(k,d.cues);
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
/* ===== 我们俩 · 温柔时间线 ===== */
var US_PLACEHOLDER="data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3b2438"/><stop offset="1" stop-color="#22162d"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="300" cy="260" r="86" fill="#ff8fb6" opacity=".28"/><text x="300" y="280" text-anchor="middle" font-size="34" fill="#ffd9e7" font-family="PingFang SC,Microsoft YaHei,sans-serif">我们的合照</text><text x="300" y="330" text-anchor="middle" font-size="18" fill="#d6b8c6" font-family="PingFang SC,Microsoft YaHei,sans-serif">替换 assets/us 目录下的照片即可</text></svg>');
document.addEventListener("error",function(e){var t=e.target;if(t&&t.dataset&&t.dataset.usfallback){t.dataset.usfallback="";t.src=US_PLACEHOLDER}},true);
function usImg(src,note){return '<img src="'+esc(src||US_PLACEHOLDER)+'" data-usfallback="1" alt="'+esc(note||"我们的合照")+'">'}
function storyKey(s){return s.id||(s.date+"|"+s.title)}
function storyPhotosFor(s){var key=storyKey(s),st=(SHARED_STATE.storyPhotos||{})[key];return st?st:(s.photos||[]).map(function(p){return{src:p,note:s.title,own:false}})}
function setStoryPhotos(s,arr){SHARED_STATE.storyPhotos=SHARED_STATE.storyPhotos||{};SHARED_STATE.storyPhotos[storyKey(s)]=arr}
function localISO(d){return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())}
function parseDate(s){var p=String(s||"").split("-");return new Date(+p[0],(+p[1]||1)-1,+p[2]||1)}
function daysTogether(){var a=parseDate(US_CONFIG.togetherDate),b=new Date();a=new Date(a.getFullYear(),a.getMonth(),a.getDate());b=new Date(b.getFullYear(),b.getMonth(),b.getDate());return Math.max(1,Math.round((b-a)/86400000)+1)}
function nextAnniv(){var now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),best=null;US_CONFIG.anniversaries.forEach(function(x){var d=new Date(now.getFullYear(),x.month-1,x.day);if(d<today)d=new Date(now.getFullYear()+1,x.month-1,x.day);if(!best||d<best.date)best={name:x.name,date:d}});return best}
function animateDays(target){var el=$("#usDays"),start=performance.now(),dur=1200;function step(ts){var k=Math.min(1,(ts-start)/dur),v=Math.round(target*(1-Math.pow(1-k,3)));el.textContent=v;if(k<1)requestAnimationFrame(step)}requestAnimationFrame(step)}
function renderUs(){
 var days=daysTogether();
 $("#usDays").textContent=days;$("#usQuote").textContent=US_CONFIG.intro;if($("#usDateInput"))$("#usDateInput").value=US_CONFIG.togetherDate;
 $("#usMeta").innerHTML='<span class="us-pill">在一起 '+days+' 天</span>';
 var hero=$("#usHero"),bgSrc=SHARED_STATE.cover||BG[US_BG_IDX].src,defBg=!SHARED_STATE.cover;
 hero.style.backgroundImage="linear-gradient(90deg,rgba(12,7,18,.82),rgba(28,15,38,.18) 58%,rgba(12,7,18,.42)),url('"+bgSrc+"')";
 hero.style.backgroundSize="cover, cover";
 hero.style.backgroundPosition="center, center";
 hero.style.backgroundRepeat="no-repeat";
 hero.title=defBg?"点击切换轻松熊背景（共 "+BG.length+" 张）":"自定义背景 · 点击可切换回轻松熊图库";
 var stories=US_CONFIG.stories.slice().sort(function(a,b){return parseDate(a.date)-parseDate(b.date)});
 $("#usTimeline").innerHTML=stories.map(function(s){var key=storyKey(s),ph=storyPhotosFor(s);return '<div class="tl-item"><div class="tl-dot"></div><div class="tl-card"><div class="tl-date">'+esc(s.date)+'</div><h3>'+esc(s.title)+'</h3><div class="tl-place">📍 '+esc(s.place)+'</div><p class="tl-story">'+esc(s.story)+'</p><button class="tl-more" data-usmore>展开这段故事 ↓</button><div class="tl-detail">'+esc(s.detail||s.story)+'</div></div><div class="tl-photos">'+ph.map(function(p,i){return '<div class="tl-photo-wrap" data-ustkey="'+esc(key)+'" data-ustidx="'+i+'">'+usImg(p.src,p.note||s.title)+'<button class="tl-del" data-stdel="'+esc(key)+'" data-stidx="'+i+'">×</button></div>'}).join("")+'<button class="btn tl-up" data-stup="'+esc(key)+'">＋ 上传合照</button></div></div>'}).join("");
 $("#usAlbum").innerHTML=US_CONFIG.album.map(function(p,i){return '<div class="polaroid'+(p.own?" own":"")+'" data-usli="'+i+'"><button class="us-del" data-usdel2="'+esc(p.src)+'" title="删除这张照片">×</button>'+usImg(p.src,p.note)+'<span>'+esc(p.note||"我们的合照")+'</span></div>'}).join("");
 $("#usDaysPreview").textContent="一起的第 "+days+" 天";
}
var usSeen=false;
function setupUsReveal(){if(usSeen||!window.IntersectionObserver)return;var v=$('[data-view="us"]');var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){usSeen=true;v.classList.add("us-revealed");animateDays(daysTogether());io.disconnect()}},{threshold:.08});io.observe(v)}
var usLi=0,US_LI_SET=[],storyUploadKey="";
function showUsLi(i){var a=US_LI_SET.length?US_LI_SET:US_CONFIG.album;if(!a.length)return;usLi=(i+a.length)%a.length;var p=a[usLi];$("#usLiImg").onerror=function(){this.onerror=null;this.src=US_PLACEHOLDER};$("#usLiImg").src=p.src||US_PLACEHOLDER;$("#usLiCap").textContent=p.note||"我们的合照";$("#usSparkles").innerHTML="";for(var k=0;k<6;k++){var h=document.createElement("i");h.textContent=k%2?"♥":"✦";h.style.left=(12+k*13)+"%";h.style.top=(18+(k%3)*22)+"%";h.style.animationDelay=(k*.18)+"s";$("#usSparkles").appendChild(h)}}
document.addEventListener("click",function(e){
 if(e.target.closest("[data-usdel2]"))return;
 var stDel=e.target.closest("[data-stdel]");if(stDel){var dk=stDel.dataset.stdel,di=+stDel.dataset.stidx,ds=US_CONFIG.stories.filter(function(x){return storyKey(x)===dk})[0];if(ds){var darr=storyPhotosFor(ds).slice();darr.splice(di,1);setStoryPhotos(ds,darr);saveSharedState().then(function(){renderUs();toast("照片已移除，可重新上传")})}return}
 var up=e.target.closest("[data-stup]");if(up){storyUploadKey=up.dataset.stup;$("#usStoryPhotoInput").click();return}
 var tl=e.target.closest("[data-ustkey]");if(tl){var tk=tl.dataset.ustkey,ts=US_CONFIG.stories.filter(function(x){return storyKey(x)===tk})[0];if(ts){US_LI_SET=storyPhotosFor(ts);$("#usLightbox").classList.add("show");showUsLi(+tl.dataset.ustidx)}return}
 var m=e.target.closest("[data-usmore]");if(m){var it=m.closest(".tl-item");it.classList.toggle("expanded");m.textContent=it.classList.contains("expanded")?"收起这段故事 ↑":"展开这段故事 ↓";return}
 var a=e.target.closest("[data-usli]");if(a){US_LI_SET=US_CONFIG.album;$("#usLightbox").classList.add("show");showUsLi(+a.dataset.usli);return}
});
$("#usLiPrev").onclick=function(){showUsLi(usLi-1)};$("#usLiNext").onclick=function(){showUsLi(usLi+1)};$("#usLiClose").onclick=function(){$("#usLightbox").classList.remove("show")};$("#usLightbox").onclick=function(e){if(e.target===this)this.classList.remove("show")};
$("#usDateSave").onclick=async function(){var v=this.previousElementSibling&&this.previousElementSibling.value;if(!/^\d{4}-\d{2}-\d{2}$/.test(v||"")){toast("请选择正确的在一起日期");return}SHARED_STATE.togetherDate=v;await saveSharedState();renderUs();toast("纪念日已保存，天数已重新计算")};
$("#usBgUpload").onclick=async function(){var f=$("#usBgInput").files[0];if(!f){toast("请先选择背景图片");return}var src=await compress(f);SHARED_STATE.cover=await uploadImage(src);if(await saveSharedState()){renderUs();toast("背景已更换并保存")}$("#usBgInput").value=""};
$("#usBgReset").onclick=async function(){SHARED_STATE.cover="";if(await saveSharedState()){renderUs();toast("已恢复轻松熊背景")}};
$("#usHero").onclick=function(e){
  if(e.target.closest("button,input,a"))return;
  if(SHARED_STATE.cover){SHARED_STATE.cover="";saveSharedState().then(function(){renderUs();toast("已切回轻松熊图库背景")});return}
  US_BG_IDX=(US_BG_IDX+1)%BG.length;localStorage.setItem("maomao-us-bg-idx",String(US_BG_IDX));
  renderUs();toast("背景已切换 "+(US_BG_IDX+1)+" / "+BG.length);
};
async function addUsPhotos(files,note){
 if(!files||!files.length){toast("请先选择照片");return false}
 for(var i=0;i<files.length;i++){var src=await compress(files[i]),path=await uploadImage(src);SHARED_STATE.usPhotos.push({src:path,note:note||"我们的合照",own:true})}
 if(await saveSharedState()){renderUs();toast("合照已保存")}
 return true;
}
$("#usPhotoAdd").onclick=async function(){var ok=await addUsPhotos(Array.prototype.slice.call($("#usPhotoInput").files||[]),$("#usPhotoNote").value.trim());if(ok){$("#usPhotoInput").value="";$("#usPhotoNote").value=""}};
$("#usAlbumAdd").onclick=function(){$("#usAlbumPhotoInput").click()};
$("#usAlbumPhotoInput").onchange=async function(){var ok=await addUsPhotos(Array.prototype.slice.call(this.files||[]),$("#usPhotoNote").value.trim());if(ok){this.value="";$("#usPhotoNote").value=""}};
$("#usStoryPhotoInput").onchange=async function(){
 var s=US_CONFIG.stories.filter(function(x){return storyKey(x)===storyUploadKey})[0];if(!s)return;
 var files=Array.prototype.slice.call(this.files||[]);if(!files.length)return;
 var arr=storyPhotosFor(s).slice(),note=$("#usPhotoNote").value.trim()||s.title;
 for(var i=0;i<files.length;i++){var src=await compress(files[i]),path=await uploadImage(src);arr.push({src:path,note:note,own:true})}
 setStoryPhotos(s,arr);if(await saveSharedState()){renderUs();toast("时间线照片已保存")}this.value="";$("#usPhotoNote").value="";
};
document.addEventListener("click",async function(e){
 var b=e.target.closest("[data-usdel2]");if(!b)return;
 e.stopPropagation();
 var src=b.dataset.usdel2;
 SHARED_STATE.deletedAlbum=SHARED_STATE.deletedAlbum||[];
 if(SHARED_STATE.deletedAlbum.indexOf(src)<0)SHARED_STATE.deletedAlbum.push(src);
 SHARED_STATE.usPhotos=(SHARED_STATE.usPhotos||[]).filter(function(p){return p.src!==src});
 await saveSharedState();renderUs();toast("照片已移除，其他设备也会同步删除");
});

/* ===== 同站共享数据 + QQ 式动态说说（无需登录 / 云服务） ===== */
var API_READY=location.protocol!=="file:",apiWarned=false,lastSyncSig="",syncing=false;
var SHARED_STATE={togetherDate:US_CONFIG.togetherDate,cover:"",panelCovers:{},usPhotos:[],storyPhotos:{},posts:[],extraPhotos:[],sharedSongs:{},audioByKey:{},deletedAlbum:[],moments:[]};
var US_BUILTIN_ALBUM=US_CONFIG.album.slice();
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function fmtTime(ts){var d=new Date(ts);return d.toLocaleString("zh-CN",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false})}
function normAsset(u){if(!u)return u;if(typeof u==="object"){if(u.src)u.src=normAsset(u.src);return u}return assetUrl(u)}
function normArr(a){return Array.isArray(a)?a.map(normAsset):[]}
function normalizeState(s){
  s=s||{};
  var pcs=s.panelCovers&&typeof s.panelCovers==="object"?s.panelCovers:{};
  Object.keys(pcs).forEach(function(k){pcs[k]=normAsset(pcs[k])});
  var usp=Array.isArray(s.usPhotos)?s.usPhotos:[];
  usp.forEach(function(p){if(p&&p.src)p.src=normAsset(p.src)});
  var sp=s.storyPhotos&&typeof s.storyPhotos==="object"?s.storyPhotos:{};
  Object.keys(sp).forEach(function(k){sp[k]=normArr(sp[k]).map(function(p){if(p&&typeof p==="object"&&p.src){p.src=normAsset(p.src);return p}return{src:p,note:"",own:false}})});
  var posts=Array.isArray(s.posts)?s.posts:[];
  posts.forEach(function(p){if(p&&Array.isArray(p.images))p.images=normArr(p.images)});
  return {
    togetherDate:s.togetherDate||US_CONFIG.togetherDate,cover:normAsset(s.cover),
    panelCovers:pcs,usPhotos:usp,storyPhotos:sp,posts:posts,extraPhotos:normArr(s.extraPhotos),
    sharedSongs:s.sharedSongs&&typeof s.sharedSongs==="object"?s.sharedSongs:{},
    audioByKey:s.audioByKey&&typeof s.audioByKey==="object"?s.audioByKey:{},
    deletedAlbum:Array.isArray(s.deletedAlbum)?s.deletedAlbum:[],
    moments:Array.isArray(s.moments)?s.moments.map(function(m){if(!m)return m;var o=Object.assign({},m);o.cover=normAsset(o.cover);o.src=normAsset(o.src);return o}):[]
  };
}
function applySharedState(){
  US_CONFIG.togetherDate=SHARED_STATE.togetherDate||US_CONFIG.togetherDate;
  US_CONFIG.cover=SHARED_STATE.cover||BEARS[5];
  var gone=SHARED_STATE.deletedAlbum||[];
  US_CONFIG.album=US_BUILTIN_ALBUM.concat(SHARED_STATE.usPhotos||[]).filter(function(p){return p&&gone.indexOf(p.src)<0});
  var mm={};
  MOMENTS.forEach(function(m){if(m&&m.id)mm[m.id]=m});
  (SHARED_STATE.moments||[]).forEach(function(m){if(m&&m.id){var old=mm[m.id];if(old){m.src=m.src||old.src;m.cover=m.cover||old.cover}mm[m.id]=m}});
  var merged=Object.keys(mm).map(function(k){return mm[k]}).slice(0,12);
  if(merged.length!==MOMENTS.length||merged.some(function(m,i){return JSON.stringify(m)!==JSON.stringify(MOMENTS[i])})){
    MOMENTS=merged;saveMoments();renderMomentPanel();renderMomentList();
    if(VIEW==="video")loadMoment(MOMENTS[0]&&MOMENTS[0].id);
  }
  if(Array.isArray(SHARED_STATE.extraPhotos)){EXTRA_PHOTOS.length=0;SHARED_STATE.extraPhotos.forEach(function(p){EXTRA_PHOTOS.push(p)});if(VIEW==="photos")renderPhotos()}
  var map={};
  jget("maomao-songs",[]).forEach(function(x){if(x&&x.t)map[x.t+"|"+(x.a||"")]=x});
  var remote=SHARED_STATE.sharedSongs||{};
  Object.keys(remote).forEach(function(k){var x=remote[k];if(x&&x.t)map[x.t+"|"+(x.a||"")]=x});
  SONGS.custom=Object.keys(map).map(function(k){return map[k]});
  if(VIEW==="music"){renderSongs();renderStage()}
}
function applyPanelCovers(){
  var pcs=SHARED_STATE.panelCovers||{};
  [["us",".panel.p7",FACES[0]],["diary",".panel.p8",FACES[1]||FACES[0]],["calendar",".panel.p5",FACES[2]||FACES[0]]].forEach(function(x){
    var el=$(x[1]);if(!el)return;var src=pcs[x[0]]||x[2];
    el.style.backgroundImage=src?"linear-gradient(90deg,rgba(12,7,18,.88),rgba(12,7,18,.36) 60%,rgba(12,7,18,.55)),url('"+src+"')":"";
    el.style.backgroundSize="cover";el.style.backgroundPosition=x[0]==="us"?"center 30%":(x[0]==="calendar"?"center 35%":"center 42%");
  });
}
var mzcCoverIdx=0,panelBgKey="";
function openPanelBgDialog(k){
 var name=k==="us"?"我们俩":(k==="calendar"?"专属节日日历":"动态说说");
 dialog("<h3>🎞 更换「"+name+"」封面</h3><p style='font-size:11px;color:var(--muted);line-height:1.8'>默认使用穆祉丞照片；也可以换一张内置照片，或上传你自己的背景。</p>",[
  {t:"换一张穆祉丞照片",fn:async function(){mzcCoverIdx=(mzcCoverIdx+1)%FACES.length;SHARED_STATE.panelCovers[k]=FACES[mzcCoverIdx];await saveSharedState();toast("封面已切换")}},
  {t:"上传自定义背景",fn:function(){panelBgKey=k;$("#panelBgInput").click()}},
  {t:"恢复默认",fn:async function(){delete SHARED_STATE.panelCovers[k];await saveSharedState();toast("已恢复默认照片")}},
  {t:"关闭",fn:function(){}}
 ]);
}
document.addEventListener("click",function(e){var b=e.target.closest("[data-panelbg]");if(b){openPanelBgDialog(b.dataset.panelbg);return}});
$("#panelBgInput").onchange=async function(){var f=this.files[0];if(!f||!panelBgKey)return;var src=await compress(f);SHARED_STATE.panelCovers[panelBgKey]=await uploadImage(src);await saveSharedState();toast("封面已上传并保存");this.value=""};
function stateUrl(){var u=apiUrl("/api/state");return u+(u.indexOf("?")>=0?"&":"?")+"_t="+Date.now()}
async function loadSharedState(){
  var got=false;
  if(API_READY){try{var r=await fetch(stateUrl(),{cache:"no-store"});if(r.ok){var raw=await r.json();SHARED_STATE=normalizeState(raw);lastSyncSig=JSON.stringify(raw);got=true}}catch(e){}}
  if(!got){try{var raw=localStorage.getItem("maomao-shared-state");if(raw){var parsed=JSON.parse(raw);SHARED_STATE=normalizeState(parsed);lastSyncSig=JSON.stringify(parsed)}}catch(e){}}
  applySharedState();applyPanelCovers();
}
async function saveSharedState(){
  applySharedState();applyPanelCovers();
  if(API_READY){try{var r=await fetch(apiUrl("/api/state"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(SHARED_STATE)});if(r.ok){lastSyncSig=JSON.stringify(SHARED_STATE);return true}}catch(e){}}
  try{localStorage.setItem("maomao-shared-state",JSON.stringify(SHARED_STATE));if(!apiWarned){apiWarned=true;toast("未连接同站服务，已先存到本机；通过站点地址打开可跨设备同步")}return true}catch(e){toast("保存失败：存储空间不足");return false}
}
async function uploadImage(src){
  if(API_READY){try{var r=await fetch(apiUrl("/api/upload"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({dataUrl:src})});var j=await r.json();if(j.ok&&j.path)return assetUrl(j.path)}catch(e){}}
  return src;
}
function uploadVideoFile(file){
  return new Promise(function(res,rej){
    var r=new FileReader();
    r.onload=function(){
      fetch(apiUrl("/api/upload"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({dataUrl:String(r.result||"")})})
        .then(function(x){return x.json()})
        .then(function(j){if(j&&j.ok&&j.path)res(assetUrl(j.path));else rej(new Error("upload failed"))})
        .catch(rej);
    };
    r.onerror=rej;r.readAsDataURL(file);
  });
}
function uploadAudioFile(file){
  return new Promise(function(res,rej){
    var r=new FileReader();
    r.onload=function(){
      fetch(apiUrl("/api/upload"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({dataUrl:String(r.result||"")})})
        .then(function(x){return x.json()})
        .then(function(j){if(j&&j.ok&&j.path)res(assetUrl(j.path));else rej(new Error("upload failed"))})
        .catch(rej);
    };
    r.onerror=rej;r.readAsDataURL(file);
  });
}
/* 定时轮询：其他设备上传的照片/歌曲/音源会自动出现在当前设备上 */
var syncFail=0;
async function pollSharedState(){
  if(document.hidden||syncing||!API_READY||syncFail>=4)return;
  syncing=true;
  var ctl=window.AbortController?new AbortController():null;
  var to=ctl?setTimeout(function(){ctl.abort()},6000):0;
  try{
    var r=await fetch(stateUrl(),{cache:"no-store",signal:ctl?ctl.signal:undefined});
    if(r.ok){
      var raw=await r.json(),sig=JSON.stringify(raw);
      if(sig!==lastSyncSig){
        lastSyncSig=sig;SHARED_STATE=normalizeState(raw);
        applySharedState();applyPanelCovers();
        if(VIEW==="us"&&typeof renderUs==="function")renderUs();
        if(VIEW==="diary"&&typeof renderPosts==="function")renderPosts();
      }
      syncFail=0;
    }else syncFail++;
  }catch(e){syncFail++}
  if(to)clearTimeout(to);
  syncing=false;
}
document.addEventListener("visibilitychange",function(){if(!document.hidden){syncFail=0;pollSharedState()}});
setInterval(pollSharedState,5000);
var qqDraftImages=[],qqDraftText="",qqEditing=null;
/* 动态说说详情页背景：穆祉丞照片，可点击换背景按钮自由切换 */
var DIARY_BG_IDX=Math.max(0,Math.min(FACES.length-1,parseInt(localStorage.getItem("maomao-diary-bg-idx")||"0",10)||0));
function renderDiaryBg(){var el=$("#diaryBg");if(!el||!FACES.length)return;el.style.backgroundImage="url('"+FACES[DIARY_BG_IDX]+"')"}
function stepDiaryBg(){if(!FACES.length)return;DIARY_BG_IDX=(DIARY_BG_IDX+1)%FACES.length;localStorage.setItem("maomao-diary-bg-idx",String(DIARY_BG_IDX));renderDiaryBg();toast("背景已切换 "+(DIARY_BG_IDX+1)+" / "+FACES.length)}
$("#diaryBgNext").onclick=function(e){e.stopPropagation();stepDiaryBg()};
function renderDiary(){renderPosts();renderDiaryBg()}
function renderPosts(){
  var list=(SHARED_STATE.posts||[]).slice().sort(function(a,b){return (b.createdAt||0)-(a.createdAt||0)});
  var editing=qqEditing?list.filter(function(p){return p.id===qqEditing})[0]:null;
  var text=qqDraftText||(editing?editing.text||"":"");
  var h='<div class="qq-compose diary-card"><div class="qq-user"><img src="'+BEARS[0]+'" alt="轻松熊"><b>毛毛熊</b><span>'+(editing?"正在编辑说说":"今天想说点什么？")+'</span></div>';
  h+='<textarea id="qqText" placeholder="写一条说说，记录今天的小心情…">'+esc(text)+'</textarea>';
  h+='<div class="qq-imgs" id="qqImgs">'+qqDraftImages.map(function(p){return'<div style="position:relative"><img src="'+esc(p)+'" alt="说说配图"><button class="btn" data-qqimgdel="'+esc(p)+'" style="position:absolute;right:4px;top:4px;padding:2px 7px">×</button></div>'}).join("")+'</div>';
  h+='<input type="file" id="qqFile" accept="image/*" multiple hidden><div class="btns"><button class="btn" id="qqPick">＋ 图片</button><button class="btn" id="qqPublish">'+(editing?"保存修改":"发布说说")+'</button>'+(editing?'<button class="btn" id="qqCancel">取消编辑</button>':"")+'</div></div>';
  h+='<div id="qqFeed">';
  if(!list.length)h+='<div class="diary-card" style="text-align:center;color:var(--muted);font-size:11px">还没有说说，发布第一条吧。</div>';
  list.forEach(function(p){
    h+='<article class="qq-post"><header><img src="'+(BEARS[1]||BEARS[0])+'" alt="轻松熊"><b>毛毛熊</b><time>'+fmtTime(p.createdAt)+'</time></header>';
    h+='<div class="qq-text">'+esc(p.text||"")+'</div>';
    if((p.images||[]).length)h+='<div class="qq-imgs">'+p.images.map(function(src){return'<img src="'+esc(src)+'" alt="说说图片">' }).join("")+'</div>';
    h+='<div class="qq-actions"><button class="btn" data-qedit="'+p.id+'">编辑</button><button class="btn" data-qdel="'+p.id+'">删除</button></div>';
    h+='<div class="qq-comments">'+(p.comments||[]).map(function(c){return'<div class="qq-comment"><b>我</b> '+esc(c.text)+'<small>'+fmtTime(c.createdAt)+'</small> <button class="btn" data-qcdel="'+p.id+'|'+c.id+'" style="padding:1px 6px">×</button></div>'}).join("")+'</div>';
    h+='<div class="qq-cbox"><input data-qinput="'+p.id+'" placeholder="写评论…"><button class="btn" data-qsend="'+p.id+'">评论</button></div></article>';
  });
  h+='</div>';
  $("#diaryRoot").innerHTML=h;
  $("#qqPick").onclick=function(){$("#qqFile").click()};
  $("#qqFile").onchange=async function(){
    qqDraftText=$("#qqText").value;
    var fs=Array.prototype.slice.call(this.files||[]);
    for(var i=0;i<fs.length&&qqDraftImages.length<6;i++){var src=await compress(fs[i]);qqDraftImages.push(await uploadImage(src))}
    renderPosts();this.value="";
  };
  $$("[data-qqimgdel]").forEach(function(b){b.onclick=function(){qqDraftText=$("#qqText").value;qqDraftImages=qqDraftImages.filter(function(x){return x!==b.dataset.qqimgdel});renderPosts()}});
  $("#qqPublish").onclick=async function(){
    qqDraftText=$("#qqText").value.trim();
    if(!qqDraftText&&!qqDraftImages.length){toast("写点什么或加张图片吧");return}
    if(qqEditing){
      SHARED_STATE.posts.forEach(function(p){if(p.id===qqEditing){p.text=qqDraftText;p.images=qqDraftImages.slice();p.updatedAt=Date.now()}});
      toast("说说已更新");
    }else{
      SHARED_STATE.posts.unshift({id:uid(),text:qqDraftText,images:qqDraftImages.slice(),createdAt:Date.now(),updatedAt:Date.now(),comments:[]});
      toast("说说已发布");
    }
    await saveSharedState();qqDraftText="";qqDraftImages=[];qqEditing=null;renderPosts();
  };
  if($("#qqCancel"))$("#qqCancel").onclick=function(){qqDraftText="";qqDraftImages=[];qqEditing=null;renderPosts()};
  $$("[data-qedit]").forEach(function(b){b.onclick=function(){var p=SHARED_STATE.posts.filter(function(x){return x.id===b.dataset.qedit})[0];if(!p)return;qqEditing=p.id;qqDraftText=p.text||"";qqDraftImages=(p.images||[]).slice();renderPosts();$("#qqText").scrollIntoView({behavior:"smooth",block:"center"})}});
  $$("[data-qdel]").forEach(function(b){b.onclick=function(){var p=SHARED_STATE.posts.filter(function(x){return x.id===b.dataset.qdel})[0];if(!p)return;dialog("<h3>删除这条说说？</h3><p style='font-size:12px;color:var(--muted)'>删除后无法恢复，评论也会一起消失。</p>",[{t:"确认删除",fn:async function(){SHARED_STATE.posts=SHARED_STATE.posts.filter(function(x){return x.id!==p.id});await saveSharedState();toast("说说已删除");renderPosts()}},{t:"取消",fn:function(){}}])}});
  $$("[data-qsend]").forEach(function(b){b.onclick=async function(){var input=$('[data-qinput="'+b.dataset.qsend+'"]'),val=input&&input.value.trim();if(!val){toast("评论不能为空");return}var p=SHARED_STATE.posts.filter(function(x){return x.id===b.dataset.qsend})[0];if(!p)return;p.comments=p.comments||[];p.comments.push({id:uid(),text:val,createdAt:Date.now()});await saveSharedState();renderPosts()}});
  $$("[data-qcdel]").forEach(function(b){b.onclick=async function(){var parts=b.dataset.qcdel.split("|"),p=SHARED_STATE.posts.filter(function(x){return x.id===parts[0]})[0];if(!p)return;p.comments=(p.comments||[]).filter(function(c){return c.id!==parts[1]});await saveSharedState();renderPosts()}});
}

/* init */
seedDishes();seedMenu();loadCustom();
if(!localStorage.getItem("maomao-avatar")&&BG.length){var _pick=BG[Math.floor(Math.random()*BG.length)];localStorage.setItem("maomao-avatar",_pick.src)}
renderHero();$("#panelBear").src=BEARS[5];$("#douyinBear").src=BEARS[5];$("#bubbleBear").src=BEARS[3];
$("#douyinCard").style.backgroundImage="url('"+DOUYIN+"')";
var kb=localStorage.getItem("maomao-kitchen-bg")||KITCHEN;if(kb){$("#panelKitchen").style.backgroundImage="url('"+kb+"')";$("#kitchenHero").style.backgroundImage="url('"+kb+"')"}
$("#kitchenHero").onclick=function(){window.__av="bg";$("#avatarInput").click()};
$("#avatarInput").addEventListener("change",function(){if(window.__av!=="bg")return;var f=this.files[0];if(!f)return;compress(f).then(function(src){localStorage.setItem("maomao-kitchen-bg",src);$("#panelKitchen").style.backgroundImage="url('"+src+"')";$("#kitchenHero").style.backgroundImage="url('"+src+"')";toast("厨房背景已更新")})});
applyTheme();applyMascot();applyAvatar();applyNick();setHp(hp());renderPhotos();renderCal();renderLevel();cats("炒菜类");dishes("炒菜类");renderCart();renderSongs();renderStage();renderFav();renderPets();renderUs();clock();setInterval(clock,1000);flakes();requestAnimationFrame(drawSnow);loadSharedState().then(function(){renderUs();if(VIEW==="diary")renderPosts();syncLocalMomentsToCloud()});loadMoments();

})();
