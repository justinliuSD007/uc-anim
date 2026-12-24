/* BEGIN UC-MOTION · generated from tools/uc-motion.js */
/* GOVY · UC 场景分镜 / 1.1.0
 * 输入仅为时序解析结果。图形和插值复用同一组定义，不请求网络或写入业务数据。
 * 每个消息箭头对应一个分镜，分支和注释随消息显示。示意图不替代实物或设计定义。
 */
(function(){
'use strict';
const B='#42469A', M='#AB3E90', G='#2E7D32', R='#B54146', N='#202D4B', muted='#586886', white='#fff';
const safe=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const floor=Math.floor, sat=x=>Math.max(0,Math.min(1,x)), smooth=x=>(x=sat(x),x*x*(3-2*x));
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,f='none',c='none',w=1,o='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'" '+o+'/>';
const line=(d,c,w=2,o)=>path(d,'none',c,w,o);
const rect=(x,y,w,h,r,f,o='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+o+'/>';
const oval=(x,y,rx,ry,f,o='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" '+o+'/>';
const dot=(x,y,r,f,o)=>oval(x,y,r,r,f,o);
const group=(t,s,o='')=>'<g transform="'+t+'" '+o+'>'+s+'</g>';
const at=(x,y,s,k=1,o='')=>group('translate('+x+' '+y+') scale('+k+')',s,o);
const move=(key,s)=>'<g data-m="'+key+'">'+s+'</g>';
const label=(x,y,s,z=16,c=N,b=600,a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" font-weight="'+b+'" text-anchor="'+a+'" fill="'+c+'">'+safe(s)+'</text>';
const dash='stroke-dasharray="6 8"', fade=v=>'opacity="'+v+'"';
const grad=(id,colors,dir='x2="0" y2="1"')=>'<linearGradient id="@'+id+'" '+dir+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
const fill=id=>'url(#@'+id+')';
const defs=grad('sky',['#fff','#f5f8fe'])+grad('ceramic',['#fff','#f6faff','#d6dfee','#a6b4cf'],'x1=".15" y1="0" x2=".74" y2="1"')+
 grad('edge',['#eef4ff','#b1c0da','#899cbd'],'x1=".15" y1="0" x2=".75" y2=".7"')+
 grad('glass',['#1b2949','#425c80','#7f9bb4','#283760'],'x1=".2" y1="0" x2=".8" y2="1"')+
 grad('monitor',['#1a2746','#304a71'])+grad('ribbon',[B,M],'x2="1" y2="0"')+
 grad('uniform',['#5361b3','#32387e'])+grad('vest',['#ffda79','#f1a037'])+
 grad('platform',['#fcfdff','#e3eaf7'])+grad('skin',['#ffd4ae','#eaa47f'])+
 '<radialGradient id="@shade"><stop stop-color="#3a5082" stop-opacity=".27"/><stop offset="1" stop-color="#495d85" stop-opacity="0"/></radialGradient>';
const shade=(x,y,w,h)=>oval(x,y,w,h,fill('shade'));
function prism(x,y,w,d,h,top=white,left='#d4def1',right='#aebedc'){
 const a=w*.40,b=d*.40;
 return at(x,y,path('M0 0 l'+w+' '+(-a)+' v'+h+' l-'+w+' '+a+'Z',right)+path('M0 0 l-'+d+' -'+b+' v'+h+' l'+d+' '+b+'Z',left)+path('M0 0 l-'+d+' -'+b+' '+w+' -'+a+' '+d+' '+b+'Z',top));
}
function platform(w=186,y=55){
 return shade(0,y-39,w+30,64)+at(0,y,prism(0,0,w,w,11,fill('platform'),'#d1dbed','#b0c3e0')+line('M-'+w+' -'+w*.4+' L0 0 '+w+' -'+w*.4,white,2));
}
function pad(k=1){
 return at(0,0,shade(1,36,290,78)+oval(0,14,245,82,'#c7d4e9')+oval(0,7,245,82,fill('platform'),'stroke="#c2d1e9" stroke-width="1.8"')+
 oval(0,7,202,66,'none','stroke="#b1c1dd" stroke-width="3"')+oval(0,7,183,60,'none','stroke="#fff" stroke-width="3"')+
 group('translate(0 7) scale(1 .325) rotate(36)',line('M-46 -78V78M46 -78V78M-46 0H46','#becce5',21)+rep(12,i=>group('rotate('+i*30+')',line('M0 -211V-229',i%3===0?B:'#fff',9)))),k);
}
// Geometry in the same three-quarter view as the official AirCab front/side turnaround.
// Each of the two skids is a translation of a single projected footprint.
function undercarriage(far){
 const ink=far?'#343c50':'#131b2a', glint=far?'#717e90':'#566276';
 const rail='M430 530L696 560', heel='M517 382Q493 384 469 431L431 504Q416 528 430 530';
 const rear=far?'M428 383L422 508Q422 529 430 530':heel;
 const nose=far?'M638 476Q677 473 685 501L696 549Q700 560 696 560':'M696 560Q705 560 710 544L737 465Q747 435 771 435';
 const tread='M522 538L566 492Q576 480 599 482L715 495L697 545Q695 553 684 552L522 538Z M557 533L591 500Q595 494 611 495L700 506L689 540Z';
 return group(far?'translate(151 -91)':'translate(0 0)',
  line(rail,ink,far?12:15,'data-skid="'+(far?'far':'near')+'"')+line(rear+' '+nose,ink,far?12:15)+
  line(rail,glint,2.5,'transform="translate(0 -4)"')+line(rear+' '+nose,glint,2.5,'transform="translate(-2 -2)"')+
  path(far?'M502 535L535 488Q542 478 558 479L668 491L683 553Z M531 528L553 495L657 506L663 544Z':tread,far?'#96a3b7':fill('ceramic'),ink,4,'fill-rule="evenodd"')+
  (far?'':line('M527 536L570 492Q579 483 598 486L712 499',white,4)+
   line('M552 520l15 -16','#8e99ad',3)+rect(497,369,34,24,6,ink)+rect(742,422,41,23,6,ink)),
  'data-gear="'+(far?'far':'near')+'"');
}
function motor(x,y,i,live){
 const blade=(y,j)=>group('translate(0 '+y+') scale(1 .168)',
   (live?dot(0,0,137,'#aac2e2','opacity=".32" stroke="#7c92b9" stroke-width="3"'):'')+
   group('rotate('+(i*12-22+j*48)+')',path('M-138 4Q-117 -9 -20 -11L-6 -8L8 -9Q58 -21 138 -4Q116 9 20 11L6 8L-8 9Q-58 21 -138 4Z','#172232')+
   line('M-133 2L-31 -1M133 -2L31 1','#657389',3),live?'data-spin="'+(j?-1:1)+'" data-a="'+(i*12-22+j*48)+'"':''));
 const flip=x<600?-1:1;
 return at(x,y,blade(40,1)+rect(-17,-40,34,80,7,'#1e283a')+rect(-18,-31,36,62,6,'#111829')+
  group('scale('+flip+' 1)',rect(-38,-22,77,46,12,fill('edge'),'stroke="#98a8bf" stroke-width="2"')+
   path('M-34 -17Q-33 -23 4 -21L30 -19L30 15Q28 21 -32 18Z',fill('ceramic'))+
   rect(4,-17,32,34,6,'#202939')+rect(8,-14,24,28,5,'#101927')+line('M-26 12h19','#94a0b4',3)+
   rect(-26,18,53,4,2,flip<0?'#20c992':'#fa625c'))+
  line('M-16 -30H16M-15 30H15','#637186',2)+blade(-40,0)+oval(0,-41,18,4,'#1f2a3c'),1,'data-motor="'+i+'"');
}
function air(live=false,door=''){
 // The near runners, seat pans, glazing and pods are layered separately.
 const legs=undercarriage(true)+undercarriage(false);
 const struts=[
  [401,79,'M565 161Q514 98 401 79'],[704,79,'M600 158Q636 99 704 79'],
  [228,133,'M566 157Q500 136 228 133'],[935,133,'M638 162Q710 142 935 133'],
  [425,173,'M573 167Q528 149 425 173'],[840,173,'M655 169Q718 148 840 173']
 ];
 function arms(chosen){
  return chosen.map(i=>{
   const [x,y,d]=struts[i];
   return line(d,'#8e9bb2',34)+line(d,fill('ceramic'),31)+line(d,white,5,'transform="translate(0 -9)" opacity=".83"')+
   line(d,'#2c3544',33,'stroke-linecap="butt" stroke-dasharray="0 '+[80,71,154,160,43,48][i]+' 7 450"')+
   motor(x,y,i,live);
  }).join('');
 }
 const shell=path('M430 200Q437 173 493 160Q534 131 580 143Q654 129 717 192Q809 268 831 317Q847 371 803 414Q793 436 739 432Q605 427 549 399Q482 365 437 286Q426 243 430 200Z',fill('ceramic'),'#8292ae',3)+
   path('M437 202Q499 180 560 194Q628 182 707 269Q786 348 765 418L734 422Q616 412 561 392Q501 374 446 280Z','#f1f5fc')+
   path('M449 288Q512 367 557 385Q627 413 750 416L789 409L777 429Q623 424 552 399Q494 374 449 298Z','#aab8d0')+
   path('M435 199Q461 161 525 182L543 190Q630 183 695 237L738 287Q668 186 592 176L493 169Z',white)+
   line('M439 203L524 210','#acb8cd',1.5)+
   group('matrix(1 .08 0 1 484 245)',label(0,5,'AIR',25,'#1a2539',650)+label(0,23,'C A B',12,N,500)+line('M-7 -25h26','#7e8ba0',5));
 const windowFrame='M532 217Q533 200 599 213Q675 220 742 321Q763 348 747 399Q744 414 721 412L629 401Q587 397 557 352Q532 320 532 292Z';
 function seat(x,y){
  return at(x,y,path('M0 4Q3 -12 26 -8Q46 -7 48 3L58 65L108 83Q131 89 118 111L80 118Q56 121 28 101L14 81Z','#ae9581','#735d4b',2)+
    path('M2 2Q12 -11 37 -5Q40 45 52 72L111 88Q121 91 112 98L78 105Q34 107 20 70Z','#e7d4bb')+
    path('M11 7Q22 -2 32 7L38 34L18 35Z','#faf2dd')+
    line('M23 41Q40 97 58 96L91 91','#c0a891',4)+
    path('M47 69L103 79L109 86L52 77Z','#998573'));
 }
 const interior=path(windowFrame,'#162134','#111924',5)+path('M548 223Q598 207 652 250Q702 287 731 343L723 391L612 382L553 316Z','#536277')+
   seat(590,245)+seat(548,238)+path('M577 348L657 361Q697 371 729 354L724 392L620 382Z','#4e4c50')+
   line('M602 386Q671 402 729 399','#283649',6);
 const glass=path(windowFrame,'#162135','#0a1529',4,'fill-opacity=".28"')+
   path('M542 224Q598 212 645 238L578 353Q553 331 543 298Z','#a7c6e3','none',0,'fill-opacity=".33"')+
   path('M660 250L680 269L608 376L590 366Z',white,'none',0,'opacity=".16"')+
   path('M563 320L645 328Q659 329 665 349L584 341Q572 339 563 320Z',fill('ceramic'),'#273042',4)+line('M572 324l29 3 5 8 -27 -4Z',white,3)+
   path('M597 367Q654 380 729 369L725 393L626 385Z','#182539','none',0,'opacity=".75"');
 const front=path('M671 206Q695 195 721 201Q797 263 823 315Q830 334 825 345L790 355Q781 358 769 340Q738 287 671 223Q662 213 671 206Z','#142032','#101a2a',4)+
   path('M676 213L712 206Q788 269 816 320L817 339L789 347Q731 262 676 213Z',fill('glass'))+
   path('M686 214L702 210Q781 277 799 324Q743 252 686 214Z','#d2e1f5','none',0,'opacity=".52"')+
   line('M778 311L807 309','#344558',3)+
   group('matrix(.91 -.33 0 1 816 362)',label(0,0,'GOVY',10,'#33445b',750))+
   path('M784 377L831 365Q831 405 784 412Q771 413 784 377Z','#7b8aa6',white,3)+
   line('M789 393l30 -10','#b3d8f6',3.5)+line('M788 399l24 -8','#cfebff',2.2);
 const cowl=path('M432 197Q435 175 469 169Q527 165 531 140Q609 150 641 131Q666 149 693 166L725 196Q656 184 632 205Q566 185 532 202Z',fill('ceramic'))+
  line('M491 175Q551 146 590 158Q658 142 700 180',white,5);
 const hatch=door?group(door==='open'?'matrix(.39 .08 0 1 246 -50)':'',glass,door==='open'?'opacity=".68"':'data-m="'+door+'"'):glass;
 return group('scale(.48) translate(-600 -320)',arms([0,1,2,3])+legs+shell+interior+front+hatch+cowl+arms([4,5]),'data-aircab="1"');
}


// Local origin at the feet; upper and lower limbs have separate pivots.
function person(role,action='stand',flip=false){
 const worker=/地勤|维修|应急/.test(role), guest=/乘员/.test(role), pilot=/操控员/.test(role), dispatcher=/签派/.test(role);
 const coat=worker?fill('vest'):guest?'#b14883':pilot?fill('uniform'):dispatcher?'#344567':'#4c6689';
 const dark=worker?'#c88621':guest?'#833362':pilot?'#323878':'#273b5e', pants=guest?'#496f91':'#263753';
 const skin=fill('skin'), hair='#24324b',walk=action==='walk', seated=action==='seat';
 function leg(side){
  let x=side*9, dy=side*3;
  return at(x,-72+dy,(seated?
    line('M0 0l31 -6 3 42',pants,15)+line('M34 37l14 2',N,9):
    line('M0 0L'+side*2+' 32',pants,16)+at(side*2,32,line('M0 0L0 35',side===1?'#344a69':pants,14)+line('M-2 35l9 1 6 3H-3Z',N,7)+line('M-6 42h22','#8895ad',2),1,walk?'data-m="knee'+side+'"':'')),1,walk?'data-m="leg'+side+'"':'');
 }
 const torso=path('M-16 -76Q-20 -124 -13 -129Q0 -138 17 -126L20 -72Q4 -65 -16 -76',coat)+
 path('M-15 -124L-6 -118L-2 -73L-16 -75Z',dark)+
 (worker?line('M-15 -90l35 4M0 -130l1 40M14 -126l1 37','#fff9cb',5)+line('M-15 -76l34 3',N,6):
  guest?line('M-7 -128L18 -82','#e88eb2',4):path('M1 -131L16 -128L11 -99Z',white)+path('M7 -128l5 1 2 17 -3 5 -4 -6Z',dispatcher?M:'#8bd9db')+rect(1,-107,10,12,1,'#fff')+rect(2,-106,8,3,1,M));
 const head=rect(-4,-145,14,18,4,'#df9879')+path('M-16 -155Q-16 -175 7 -173Q22 -172 21 -151L24 -146L21 -144Q20 -130 9 -133L-4 -136Z',skin)
 +path('M-13 -136Q-26 -149 -17 -166Q-10 -179 8 -175Q27 -173 22 -161Q8 -158 1 -162L-2 -147L-5 -143L-5 -136Z',hair)
 +dot(-4,-146,4.6,'#f1b890')+dot(15,-150,1.65,N)+line('M14 -140l4 -1','#aa604f',1.3)
 +(dispatcher?dot(-17,-166,11,hair)+line('M-2 -151l11 -2m0 1q6 -3 12 -1l-1 6h-9Z',N,1.7):'')
 +(pilot||dispatcher?line('M-10 -148Q-15 -178 8 -176Q16 -175 17 -168','#8493bb',4)+rect(-15,-156,15,20,7,N)+rect(-13,-153,10,14,4,'#95a9ca')+line('M-7 -140Q0 -133 14 -138',N,2.4)+dot(14,-138,2.6,N):'')
 +(worker?path('M-20 -153Q-22 -178 1 -178Q19 -178 22 -162L32 -158L13 -155Z',fill('vest'))+line('M-19 -156L28 -158','#fff5b6',3):'');
 const pointing=action==='reach'||seated;
 function arm(far){
   const dx=far?14:-12, color=worker?'#354968':far?dark:coat;
   return at(dx,-119,line('M0 0L'+(pointing?13:-1)+' 26',color,13)+
     at(pointing?13:-1,26,line('M0 0L'+(pointing?28:8)+' '+(pointing?-11:23),color,11)+
       line(pointing?'M27 -10l9 -3':'M8 23l2 7','#f8c29e',9)+
       (pointing?line('M34 -14l7 -4','#f8c29e',4):''),1,pointing&&!far?'data-m="hand"':''),1,
       walk?'data-m="arm'+(far?1:-1)+'"':pointing&&!far?'data-m="reach"':'');
 }
 return group(flip?'scale(-1 1)':'',leg(1)+leg(-1)+arm(true)+torso+move('head',head)+arm(false));
}
function foliage(x,y,k=1){
 return at(x,y,shade(0,2,31,10)+path('M-13 -30H13L9 0Q0 5 -9 0Z',fill('edge'))+
 oval(0,-30,13,5,'#51688a')+rep(6,i=>group('rotate('+(i*24-60)+' 0 -30)',path('M0 -30Q-14 -55 0 '+(-66-8*(i%3))+' Q13 -57 0 -30',i%2?'#519c96':'#74b7aa'))),k);
}
function chart(purple=false,action=''){
 const fence=action==='fence', route=action==='route';
 return rect(-54,-32,108,64,4,purple?'#484c96':fill('monitor'))+
 rep(5,i=>line('M-48 '+(i*11-23)+'h96M'+(-43+i*21)+' -26v50','#7e94b9',.65,fade(.6)))+
 path('M-49 18L-21 -16L-4 -7L20 -24L41 -5L23 18Z',fence?'#f6a4dd':'#68cccf','#5fcdd4',1.3,fade(.32))+
 (fence?line('M-49 18L-21 -16L-4 -7L20 -24L45 -5L23 22Z','#ffa8d7',2.5,'data-track="236" stroke-dasharray="236"'):'')+
 line('M-42 19L-18 0L-2 10L24 -15L43 -9','#93ffff',2.6,route?'data-track="110" stroke-dasharray="110"':'')+
 [[-42,19],[-18,0],[-2,10],[24,-15],[43,-9]].map(([x,y])=>dot(x,y,3.2,white)).join('')+
 path('M1 -7L11 2L4 1L1 7Z','#ffc457');
}
function consoleUnit(role,action){
 const disp=role.includes('签派'), op=role.includes('操控'),device=/终端/.test(role);
 let screens=group('matrix(.92 .32 0 1 49 -131)',rect(-59,-37,118,74,5,N)+chart(disp,action)+dot(48,34,1.4,'#71e1d7'))+
 group('matrix(.8 -.28 0 1 131 -120)',rect(-36,-36,72,72,5,N)+rect(-32,-31,64,63,3,fill('monitor'))+
  rep(4,i=>rect(-24,-23+i*13,33+(i%2)*13,4,2,i===0?'#f2a0c4':'#b0c9e4')+dot(23,-21+i*13,2.3,'#72e0d9'))+move('blink',rect(-25,24,48,2,1,'#8fe6ff')));
 let chair=prism(-75,0,43,34,5,'#8e9fc2')+line('M-77 0v-36','#6d7c98',8)+rect(-110,-52,66,16,6,'#536381');
 let seat=path('M-121 -98Q-106 -108 -75 -88L-66 -41L-114 -50Z',fill('uniform'))+line('M-110 -85l25 9M-107 -76l23 9','#8999d4',2);
 return platform(176,57)+foliage(-123,-19,.79)+shade(15,2,153,48)+
 prism(9,-50,120,118,60,'#99a5c9','#c4d2e5','#95aace')+prism(18,-68,143,125,13,fill('ceramic'),'#d6e0f0','#9eafd1')+
 line('M19 -55L155 -109',B,3)+rep(3,i=>line('M82 '+(-61+i*7)+'l45 -18','#7185a8',3))+
 line('M45 -87v-32M113 -97v-28','#4c5c7c',7)+screens+
 (op?prism(6,-77,48,31,5,N)+line('M12 -93l-4 -19',N,5)+dot(8,-112,6,white)+dot(-1,-86,4,M)+line('M56 -92l20 -8','#81cad1',4):
 prism(36,-81,39,42,3,white)+line('M32 -92l23 -9M17 -95l22 -9','#9aaaca',2)+rect(60,-117,14,17,3,M)+oval(67,-117,7,3,white))+
 (device?'':chair+at(-68,28,person(role,'seat'),1.1)+seat)+
 (op?at(110,-53,line('M0 -107V0','#6e83a9',4)+dot(0,-108,5,B)+move('beacon',line('M-9 -115q-8 8 0 16M9 -115q8 8 0 16M-15 -121q-14 14 0 28M15 -121q14 14 0 28',M,2.5))):'');
}
function system(role){
 const cloud=role.includes('云'),fs=role.includes('机队服务'),power=role.includes('补能'),cargo=role.includes('仓库');
 let racks=rep(3,i=>at(-42+i*48,8-i*19,prism(0,-114,52,45,114,fill('ceramic'),'#e0e9f9','#abbae0')+
  group('matrix(1 .4 0 1 -41 -125)',rect(0,0,37,102,3,'#334669')+rep(6,j=>rect(3,4+j*16,30,12,1,'#566990')+line('M7 '+(10+j*16)+'h14',white,1.5)+move('blink',dot(28,10+j*16,2,'#7cf0d5'))))));
 if(fs) racks=at(-8,-25,racks,.9)+at(-4,-7,group('matrix(1 .33 0 1 0 -48)',rect(-61,-37,122,74,6,'#1b2e52')+chart()))+prism(-13,20,83,80,8,'#edf1fa');
 if(cargo||power) racks=prism(-8,-87,94,88,111,fill('ceramic'),'#e1e8f6','#a7b8d8')+
  (cargo?rep(3,i=>line('M-87 '+(-87+i*36)+'l65 26',B,7)):group('matrix(.84 .34 0 1 -48 -56)',rect(-24,-35,48,70,4,B)+path('M3 -23L-14 5H-2L-5 23L14 -5H3Z',white)));
 return platform(161,46)+shade(0,-9,129,51)+racks+(cloud?move('float',at(0,-200,path('M-49 12Q-64 9 -62 -10Q-60 -32 -39 -32Q-28 -73 9 -60Q34 -55 36 -34Q66 -29 65 -7Q64 13 43 13Z',fill('ceramic'),'#9cafd5',2)+line('M0 8V-33M-14 -19L0 -33L14 -19',B,5))):'');
}
function building(role){
 if(/起降场/.test(role))return pad(.7)+at(-94,-12,line('M0 0V-120',N,4)+path('M1 -118L66 -105L62 -89L1 -99Z','#da805f')+line('M19 -113L17 -99M42 -108L40 -95',white,9));
 if(/环境/.test(role))return platform(148,52)+foliage(85,0,1.4)+foliage(46,20,1.2)+foliage(-83,-5,.8)+dot(-36,-142,35,'#f8c879')+
 move('float',path('M-44 -77Q-85 -80 -62 -109L-42 -112Q-37 -162 4 -156Q44 -150 45 -123Q90 -138 94 -99Q94 -76 68 -76Z',fill('ceramic'),'#acbedc',2));
 if(role.includes('卫星'))return at(0,-87,group('rotate(-23)',rect(-138,-23,276,46,2,B)+rep(16,i=>line('M'+(i*17-128)+' -21v42','#8ba2dd'))+rect(-34,-37,68,74,9,fill('edge'))+oval(0,28,45,13,white)+line('M0 29v18',N,4)+move('beacon',line('M-21 57Q0 76 21 57 M-34 69Q0 93 34 69',M,3))));
 return platform(154,46)+prism(-2,-100,94,99,116,fill('ceramic'),'#d2dcef','#96accd')+
 rep(4,i=>line('M-95 '+(-122+i*25)+'l92 37 88 -35','#486489',11))+prism(-2,-119,100,105,14,white,'#bacbe3','#95a6cb')+
 prism(8,-149,64,48,34,'#eaf2fe')+foliage(111,0,.9)+foliage(-77,12,.64);
}


// Render intents from the actual action, not from a word in a command, report or guard.
const guards={alt:'异常或扩展分支',opt:'可选分支',loop:'循环',break:'中断条件',par:'并行',critical:'关键区段',rect:'区段'};
const planCache=new WeakMap();
function interpret(m){
 const t=m.title, own=m.self;
 if(m.kind!=='msg')return m.kind;
 if(own && m.from==='GAC-A6' && !m.tag.startsWith('IF-')){
   if(/^产生(?:所需飞行|飞行所需)推力$/.test(t))return 'thrust';
   if(t==='动力自检')return 'rotorCheck';
   if(/^(?:悬停等待|保持悬停|减速至悬停)$/.test(t))return 'hover';
   if(/^(?:下降减速至进近|下降至悬停点)$/.test(t))return 'approach';
   if(/^(?:对准着陆点|修正着陆偏差)$/.test(t))return 'align';
 }
 if(own && m.from==='GAC-A6' && !m.tag.startsWith('IF-')&&!/指令|请求|反馈|信息|建议|条件|拒绝|取消|禁止|失败/.test(t)){
   if(/^(执行一键起飞|起飞至|垂直起飞)/.test(t))return 'lift';
   if(/^执行一键降落|^垂直降落|^降落至|^执行紧急着陆|^实施着陆|^执行着陆$|^下降至着陆点$/.test(t))return 'land';
   if(/^加速爬升|^继续飞行$|^沿.*飞行/.test(t))return 'fly';
   if(/^舱门机构.*开启/.test(t))return 'unseal';
   if(/^舱门机构.*关闭/.test(t))return 'seal';
 }
 if(own&&m.from==='乘员'&&!m.tag.startsWith('IF-')&&/^(乘员经正常出入通道登机|通过正常出入通道进入乘员舱)/.test(t))return 'board';
 if(own&&m.from==='乘员'&&!m.tag.startsWith('IF-')&&/^(乘员经正常出入通道离机|经正常出入通道离机)/.test(t))return 'exit';
 if(own&&m.from==='GAC-A6'){
   if(/^向动力装置分配高压电能/.test(t))return 'distribute';
   if(/^操作界面传递/.test(t))return 'command';
   if(/^提供航空器接地或离地状态/.test(t))return 'liftState';
   if(/^显示起飞与离地状态|^显示.*飞行阶段|^提供航空器姿态/.test(t))return 'flightStatus';
   if(/^提供航空器.*(?:高度|爬升率|下降率)/.test(t))return 'height';
   if(/^提供航空器.*速度/.test(t))return 'speed';
   if(/^提供航空器.*航向/.test(t))return 'heading';
   if(/^通过外部灯光/.test(t))return 'signalLight';
 }
 if(/探测|障碍物|雷达|避障/.test(t)&&!/指令|设置|告警/.test(t))return 'radar';
 if(/告警|报警|超限|告知.*异常|预警/.test(t))return 'alert';
 if(/核对|检查|校核|复核|校验|审核|审批|自检|测试|评估|清点|确认/.test(t))return 'review';
 if(/^(划定电子围栏|划设电子围栏)/.test(t))return 'fence';
 if(/^(编制适用航线|规划航线)/.test(t))return 'route';
 if(/航线|围栏|航路|航点|航迹|位置|区域|导航|航向|航程|飞行计划/.test(t))return 'map';
 if(/电量|电池|补能|充电|供电|高压电能|剩余可飞/.test(t))return 'power';
 if(/安全带|锁定|锁闭|认证|鉴别|登录|权限|密钥/.test(t))return 'lock';
 if(/维修|拆卸|安装|更换|故障|构型|保养/.test(t))return 'repair';
 if(/^(批准|同意|签署|签收)/.test(t)&&!/未|失败|拒绝|不通过|请求/.test(t))return 'confirm';
 if(/链路|同步|网络|通道状态|连接|接入|信号/.test(t))return 'link';
 if(/显示|传递|操作界面|屏幕|指令|解锁|控制|操纵/.test(t))return 'panel';
 if(/记录|存档|上传|数据|日志|登记|任务|申报|报告/.test(t))return 'file';
 return own?'work':'send';
}
// Only a message arrow advances the animation. Keep the surrounding source structure
// as context on the actual message occurrence, including repeated ACT and IF codes.
function timeline(raw,source=''){
 const lines=source.split(/\r?\n/);
 const messageLines=lines.flatMap((line,i)=>/^\s*\w+\s*(?:--?>>|--?x)\s*\w+\s*:/.test(line)?[i+1]:[]);
 const frames=[],stack=[],notes=[],intervals=[];
 let pending=[],previous=null;
 const context=()=>stack.map(b=>b.label).join(' / ');
 for(const st of raw.steps){
  if(st.kind==='msg'){
   const n=frames.length;
   const frame={...st,num:st.num??n+1,sourceRow:messageLines[n]||0,scope:context(),notes:pending,path:stack.map(b=>b.branch)};
   frames.push(frame);pending=[];previous=frame;
  }else if(st.kind==='note'){
   const note={where:st.over,text:st.text,scope:context(),after:frames.length};
   notes.push(note);
   if(previous)previous.notes.push(note);else pending.push(note);
  }else if(st.kind==='block'){
   stack.push({type:st.type,guard:st.guard,start:frames.length,label:(guards[st.type]||st.type)+(st.guard?' · '+st.guard:''),branch:intervals.length+'-'+frames.length+'-'+stack.length});
   previous=null;
  }else if(st.kind==='else'&&stack.length){
   const b=stack[stack.length-1];b.label=(b.type==='par'?'并行路径':'其他分支')+(st.guard?' · '+st.guard:'');b.branch+='e';previous=null;
  }else if(st.kind==='blockend'&&stack.length){
   const b=stack.pop();if(frames.length>b.start)intervals.push({...b,end:frames.length-1});previous=null;
  }
 }
 if(pending.length&&frames.length)frames.at(-1).notes.push(...pending);
 return {...raw,steps:frames,blocks:intervals,notes};
}
function plan(s){
 if(planCache.has(s.steps))return planCache.get(s.steps);
 const names=new Map(s.parts.map(p=>[p.alias,p.name])), ord=new Map(s.parts.map((p,i)=>[p.alias,i]));
 const input=s.steps.every(x=>x.kind==='msg')?s:timeline(s);
 const rows=input.steps.map((st,i)=>{
  const from=names.get(st.frm)||st.frm,to=names.get(st.to)||st.to,self=st.frm===st.to;
  const tag=st.code||(self?'内部动作':'交互');
  const m={i,num:st.num??i+1,from,to,actors:from+(self?'':' → '+to),self,kind:'msg',title:st.text,tag,
   dash:!!st.dashed,reverse:!self&&ord.get(st.frm)>ord.get(st.to),sourceRow:st.sourceRow||0,
   context:st.scope||'',notes:st.notes||[],fromId:st.frm,toId:st.to,
   color:st.code?.startsWith('ACT')?G:B};
  m.action=interpret(m);return m;
 });
 // Never carry a potential outcome from an optional/alternative path into its sibling.
 let states=[{}],prev=[];
 rows.forEach((m,i)=>{
   const path=input.steps[i].path||[];let k=0;
   while(k<path.length&&prev[k]===path[k])k++;
   states.length=k+1;while(states.length<=path.length)states.push({...states.at(-1)});
   const memory=states.at(-1);
   m.airborne=!!memory.airborne;m.openDoor=!!memory.openDoor;
   if(['lift','fly','hover','align','approach'].includes(m.action))memory.airborne=true;
   if(m.action==='land')memory.airborne=m.title==='执行一键降落';
   if(m.action==='unseal')memory.openDoor=true;
   if(m.action==='seal')memory.openDoor=false;
   prev=path;
 });
 planCache.set(s.steps,rows);return rows;
}
function caption(m){
 return [m.context,...m.notes.map(n=>(n.scope&&n.scope!==m.context?n.scope+' · ':'')+'注　'+n.text)].filter(Boolean).join('　');
}
function direction(m){
 return m.self?m.from+' ↺':m.reverse?m.to+' ← '+m.from:m.from+' → '+m.to;
}


// One message list drives the diagram, highlighted arrow, scene and transport.
// The selected arrow can be reached directly even before continuous playback begins.
function diagram(svg,state,height,onPick,{width=780,row=46,top=93}={}){
 const parts=state.parts,frames=plan(state),W=width,H=Math.max(top+row+14,height),N=parts.length;
 const capacity=Math.max(1,floor((H-top-12)/row)),cur=state.i;
 const max=Math.max(0,frames.length-capacity);
 const auto=Math.max(0,Math.min(max,cur-floor(capacity*.44)));
 const first=Math.max(0,Math.min(max,Math.round(state.off??auto))),stop=Math.min(first+capacity,frames.length);
 state.lastOff=first;state.rowsVisible=capacity;
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.dataset.current=String(cur);
 svg.setAttribute('aria-label','时序图，消息 '+(frames.length?cur+1:0)+' / '+frames.length);
 const x0=48,slot=(W-x0-18)/Math.max(1,N),X=new Map(parts.map((p,i)=>[p.alias,x0+slot*(i+.5)]));
 const widthOf=t=>[...t].reduce((a,c)=>a+(c.charCodeAt(0)<128?.57:1),0);
 const fit=(x,y,t,z,c,b,w)=>label(x,y,t,Math.min(z,w/Math.max(1,widthOf(t))),c,b);
 let out=rect(0,0,W,H,0,white),m=frames[cur];
 const colors=[['#f3f5fd','#dee4f9'],['#f7f8fc','#e8ecf6'],['#edf7f6','#d4ece9']];
 (state.boxes||[]).forEach((b,i)=>{
  const a=b.members.filter(x=>X.has(x)).map(x=>X.get(x));if(!a.length)return;
  const l=Math.min(...a)-slot/2+2,w=Math.max(...a)-l+slot/2-2;
  out+=rect(l,8,w,H-15,5,colors[i%3][0])+rect(l,8,w,24,5,colors[i%3][1])+fit(l+w/2,25,b.label,14,'#384765',650,w-6);
 });

 for(const p of parts){
  const x=X.get(p.alias),w=Math.min(156,slot-6),hot=m&&(p.alias===m.fromId||p.alias===m.toId);
  const size=14,split=widthOf(p.name)*size>w-7,mid=Math.ceil(p.name.length/2),col=hot?B:'#364868';
  out+=rect(x-w/2,37,w,40,6,white,'stroke="'+(hot?B:'#a7b3c7')+'" stroke-width="'+(hot?1.8:1)+'"')+
     (split?fit(x,53,p.name.slice(0,mid),size,col,650,w-6)+fit(x,70,p.name.slice(mid),size,col,650,w-6):fit(x,62,p.name,size,col,650,w-6))+
     line('M'+x+' 77V'+(H-8),hot?'#93a2ce':'#c6cede',1.25,'stroke-dasharray="5 5"');
 }
 for(let i=first;i<stop;i++){
  const f=frames[i],a=X.get(f.fromId),b=X.get(f.toId),y=top+(i-first)*row,cy=y+row*.606;
  const active=i===cur,c=active?M:'#475a77',sw=active?2.6:1.5;
  const txt=f.title+(state.hideCode||!f.tag.includes('-')?'':'（'+f.tag+'）');
  let d=active?rect(3,y+1,W-6,row-2,6,'#f5e8f3','opacity=".91"'):'';
  d+=dot(23,y+row/2,14,active?M:'#e4eaf4')+fit(23,y+row/2+4.5,String(f.num),13,active?white:'#425172',700,23);
  if(a!=null&&b!=null){
   let ax=a,bx=b,by=cy,sign=b>a?1:-1;
   if(f.self){
    const sg=a>W-93?-1:1;sign=-sg;by=cy+10;
    d+=line('M'+a+' '+cy+'h'+sg*46+'v10H'+a,c,sw,f.dash?dash:'');
   }else d+=line('M'+a+' '+cy+'H'+b,c,sw,f.dash?dash:'')+dot(a,cy,2.6,c);
   d+=path('M'+bx+' '+by+'l'+(-10*sign)+' -5v10Z',c);
  }
  const z=Math.min(active?15.5:14.5,(W-65)/Math.max(1,widthOf(txt)));
  const w=widthOf(txt)*z,mid=f.self?(a??W/2):((a??0)+(b??W))/2;
  const x=Math.min(W-13-w/2,Math.max(48+w/2,mid));
  d+=rect(x-w/2-4,cy-23,w+8,18,4,active?'#f5e8f3':white,'opacity=".92"')+
     label(x,cy-8,txt,z,c,active?700:500);
  if(f.context||f.notes.length)d+=dot(W-8,y+row-9,3.3,f.context?'#b37230':'#7087b3');
  out+='<g data-frame="'+i+'" data-msg="'+f.num+'" data-from="'+safe(f.fromId)+'" data-to="'+safe(f.toId)+'" tabindex="0" role="button" aria-current="'+(active?'step':'false')+'" style="cursor:pointer" aria-label="'+safe(f.num+' '+f.actors+' '+f.title)+'"><title>'+safe(f.actors+'　'+f.title+'　'+f.tag+'　'+caption(f))+'</title>'+d+rect(0,y,W,row,0,'transparent')+'</g>';
 }
 svg.innerHTML=out;
 let down;
 const find=e=>e.target.closest('[data-frame]');
 svg.onpointerdown=e=>{down=[e.clientX,e.clientY,find(e)]};
 svg.onclick=e=>{const node=find(e);if(node&&(!down||down[2]===node&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6))onPick(+node.dataset.frame);down=null};
 svg.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&find(e)){e.preventDefault();onPick(+find(e).dataset.frame)}};
 return {auto,first,capacity,max};
}


function actor(role,work,act,m){
 if(role==='GAC-A6'){
  return m.airborne?shade(0,14,144,28)+at(0,-137,air(true),.77):pad(.76)+shade(4,-16,136,34)+at(0,-95,air(false,m.openDoor?'open':''),.78);
 }
 if(/操控员|签派员|维护升级终端/.test(role))return consoleUnit(role,act);
 if(/服务站|服务器|仓库|补能/.test(role))return system(role);
 if(/局方|空域属地|起降场|环境|导航系统|运营方|其他空域|^高域$/.test(role))return building(role);
 return platform(137,50)+shade(0,4,72,17)+at(-15,1,person(role,work?'reach':'stand'),1.23)+(work?group('matrix(.88 .26 -.18 .98 37 -140)',rect(0,0,44,51,4,N)+rect(4,4,36,42,3,white)+rep(3,i=>line('M10 '+(13+i*9)+'h23',i===0?M:'#8496ba',2))):'');
}
function icon(action,c=B){
 switch(action){
 case 'fence':return path('M-22 -10L-6 -22L18 -15L22 12L-4 19L-22 12Z','#fae7f5',M,3,'stroke-dasharray="5 4"');
 case 'route':case 'map':return path('M-23 -13L-9 -21L7 -12L23 -20V13L7 21L-9 12L-23 18Z','#e5ebfc',c,2)+line('M-9 -19V12M7 -10V19',c,1.5)+line('M-17 8L-6 -3L7 5L17 -8',M,3)+dot(17,-8,3,M);
 case 'radar':return dot(0,0,21,'none','stroke="'+c+'" stroke-width="2"')+dot(0,0,11,'none','stroke="'+c+'" stroke-width="1.5"')+move('sweep',path('M0 0L-20 -5A21 21 0 0 1 0 -21Z',c))+dot(12,-8,3,M);
 case 'link':return line('M-24 -6Q0 -30 24 -6M-16 3Q0 -13 16 3M-8 12Q0 4 8 12',c,4)+dot(0,19,3,c);
 case 'alert':return path('M0 -23L25 19H-25Z','#fff3e5',R,3)+line('M0 -8V4',R,4)+dot(0,11,2.5,R);
 case 'power':return rect(-23,-13,42,26,3,white,'stroke="'+c+'" stroke-width="3"')+rect(20,-6,5,12,1,c)+rep(3,i=>rect(-18+11*i,-8,8,16,1,G));
 case 'confirm':return dot(0,0,22,'#ecf7f1','stroke="'+G+'" stroke-width="2"')+line('M-11 0l8 8 15 -17',G,4);
 case 'lock':return line('M-12 0v-11a12 12 0 0 1 24 0v11',c,4)+rect(-18,-4,36,26,5,c)+dot(0,6,4,white)+line('M0 7v7',white,2.5);
 case 'repair':return path('M4 -5Q0 -24 20 -22L10 -12L17 -5L26 -15Q28 3 10 1L-11 22Q-19 26 -20 17Z',c)+dot(-13,16,3,white);
 case 'panel':return rect(-24,-19,48,33,4,c)+line('M-9 21H9M0 14V20',c,4)+line('M-17 -2H-8L-4 -10L3 7L7 -2H17','#85efec',2.8);
 case 'review':return dot(-4,-5,15,'#ecf4ff','stroke="'+c+'" stroke-width="4"')+line('M7 7L21 21',c,6)+line('M-12 -5H3',c,2);
 case 'send':return rect(-24,-16,48,32,4,c)+line('M-21 -12L0 3L21 -12',white,3);
 case 'work':return line('M-18 -3A18 18 0 0 1 14 -12L21 -2M18 4A18 18 0 0 1 -15 11L-21 3',c,4)+path('M7 -3L23 0L22 -15ZM-6 4L-23 1L-22 15Z',c);
 default:return rect(-17,-23,34,46,4,white,'stroke="'+c+'" stroke-width="2.5"')+rep(4,i=>line('M-10 '+(-13+8*i)+'h'+(i===3?12:20),i===0?M:c,2.4));
 }
}
// Abstract instrument illustrations. No invented readings or successful outcomes.
function instrument(a){
 const c='#aeece9',slate='#8ca2ca';
 const area=rect(-106,-48,212,113,9,fill('monitor'));
 const sweep=(d,n=170)=>line(d,c,4,'data-track="'+n+'" stroke-dasharray="'+n+'"');
 if(a==='distribute')return area+at(-76,8,icon('power',c),.65)+
  rep(3,i=>{const y=-26+34*i;return line('M-52 10h28V'+y+'H55',slate,2)+sweep('M-52 10h28V'+y+'H55',148)+rect(58,y-11,26,22,4,'#8295bf')+line('M64 '+(y-4)+'h13m-13 8h13','#e7efff',2)});
 if(a==='command')return area+rect(-82,-29,49,76,8,slate)+dot(-57,8,16,'#233c61')+
  line('M-65 9l8 -8 8 8 M-57 1v16',c,3)+line('M-28 8h60',slate,2,dash)+
  move('relay',dot(-26,8,6,c))+rect(35,-27,51,72,4,'#6582a5')+line('M44 -12h32m-32 12h26m-26 12h32',white,3);
 if(a==='signalLight')return area+rep(3,i=>at(55*(i-1),8,move('beacon',dot(0,0,22,['#60e6b2','#fff','#ff756c'][i],fade(.52)))+dot(0,0,11,['#60e6b2','#fff','#ff756c'][i])));
 if(a==='liftState'||a==='height')return area+
   line('M-83 46H82M55 -31V41',slate,2)+rep(7,i=>line('M55 '+(-29+i*11)+'h'+(i%2?10:16),slate,2))+
   line('M-10 34V-6',c,2,dash)+path('M-15 -4l5 -8 5 8Z',c)+
   move('float',line('M-50 -15h80M-46 -23h20m33 0h20M-36 -23v9M17 -23v9',white,3)+rect(-23,-26,26,24,8,'#afd5ea')+line('M-28 4H8',white,3))+
   sweep('M-78 54H78',157);
 if(a==='flightStatus')return area+path('M-102 8H102V56H-102Z','#506581')+line('M-104 8H104M-33 0h66m-55 -10h44m-28 -10h12',slate,2)+
  line('M-51 7h31l20 9 20 -9h31','#f6c470',4)+rep(6,i=>line('M72 '+(-23+i*12)+'h13',white,2))+move('float',path('M64 20L74 26 64 32Z',c));
 if(a==='speed'||a==='heading')return area+rep(13,i=>group('translate(0 29) rotate('+(i*15-90)+')',line('M0 -60v'+(i%3?7:13),slate,3)))+
  move('dial',line('M0 29V-18',c,4)+path('M-6 -14L0 -25 6 -14Z',c))+dot(0,29,6,white)+line('M-72 43H72',slate,2);
 return null;
}


function panel(m){
 let a=m.action,c=a==='alert'?R:B;
 let body=rect(-130,-96,260,192,16,fill('edge'))+rect(-130,-102,260,192,16,'#fff','stroke="#c6d4ea" stroke-width="2"')+
 rect(-119,-90,238,25,8,'#edf1fb')+rep(3,i=>dot(-103+i*11,-78,3.2,i===0?M:'#8e9ec3'));
 const gauge=instrument(a);
 if(gauge){body+=gauge;}else if(a==='radar'){
   body+=rect(-106,-48,212,113,9,fill('monitor'))+at(0,9,icon(a,'#8deadf'),2.3);
 }else if(a==='map'){
   body+=at(0,10,chart(),2)+line('M-83 48L-36 10L-4 30L48 -20L86 -8','#ffd177',4,'data-track="228" stroke-dasharray="228"');
 }else if(a==='panel'||a==='link'||a==='work'){
   body+=rect(-106,-48,212,113,9,fill('monitor'))+at(-44,9,icon(a,'#a6ebf1'),1.46)+
    rep(8,i=>rect(13+i*10,-20,6,52,2,'#8be7e4','data-bar="'+i+'"'))+
    move('scan',line('M-99 -38H98','#97d9fc',2,fade(.8)));
 }else{
   body+=rect(-113,-45,87,108,10,'#f0f4fc')+at(-70,8,icon(a,c),1.26)+
    rep(4,i=>at(-3,-32+i*27,dot(0,0,5,'#d8e1f6')+line('M13 0H'+(91-i%2*21),'#dfe6f4',7)+line('M13 0H'+(91-i%2*21),i===0?c:'#94a5ca',6,'data-track="80" stroke-dasharray="80" data-delay="'+(i*.15)+'"')));
   if(a==='review')body+=move('scan',line('M-12 -43h117',M,2.6));
 }
 return shade(0,141,154,32)+group('matrix(.97 .2 0 1 4 0)',body);
}
const flightActs=new Set(['lift','land','fly','thrust','rotorCheck','hover','align','approach']);
function flight(m){
 const check=m.action==='rotorCheck',spinUp=m.action==='thrust';
 const scan=check?rep(6,i=>{
   return at([-96,50,-179,161,-84,115][i],[-116,-116,-90,-90,-71,-71][i],oval(0,0,45,24,'#d59fed','stroke="'+M+'" stroke-width="4"'),1,'data-m="zone'+i+'"');
 }):'';
 const wash=spinUp?rep(5,i=>at(300+90*i,240,move('wash',line('M0 0v61m-6 -8l6 9 6 -9','#879dce',3,dash)))):'';
 return at(480,333,pad(.82))+
 at(130,336,prism(0,0,73,63,7,fill('platform'))+prism(-8,-73,36,38,69,white,'#e1e8f6','#9fb4d5')+prism(-8,-100,48,48,24,'#d0dced','#52678f','#334b6f')+line('M-8 -132v-14',N,3)+dot(-8,-146,4,M))+
 at(806,337,building('起降场地'),.48)+
 line('M714 123V307','#aab7db',2,dash)+rep(8,i=>line('M714 '+(123+i*26)+'h'+(i%2?7:15),'#8396bf',2))+
 move('gauge',path('M689 -8L708 0L689 8Z',M))+
 move('shadow',shade(0,0,184,40))+wash+move('air',air(!check)+scan)+
 at(158,139,line('M-51 0q1 -18 23 -16q17 -48 51 -10q23 -6 26 26Z','#d6e1f2',3))+
 at(818,68,line('M-51 0q1 -18 23 -16q17 -48 51 -10q23 -6 26 26Z','#d6e1f2',3),.7);
}
function ground(m){
 let board=m.action==='board'||m.action==='exit';
 return at(569,324,pad(.86))+shade(566,331,172,35)+
 line('M150 367L385 347L537 320','#b5c3d9',3,dash)+
 at(166,358,prism(-46,-4,12,12,6,'#b9c8e0')+line('M-46 -9v-56','#899bbc',5)+dot(-46,-65,5,B)+line('M-46 -58q55 30 107 -6',B,5)+line('M61 -73v55','#899bbc',5)+dot(61,-73,5,B))+
 at(570,206,air(false,board?'open':m.action),1.02)+
 (board?move('walker',shade(0,2,50,11)+person('乘员','walk',m.action==='exit')):at(317,338,shade(0,0,48,13)+person('机务地勤','reach'),1.15))+
 at(808,335,building('起降场地'),.31);
}
function scene(m){
 if(flightActs.has(m.action))return flight(m);
 if(['board','exit','unseal','seal'].includes(m.action))return ground(m);
 const locFrom=m.reverse?745:222,locTo=m.reverse?222:745;
 const sender=at(locFrom,310,actor(m.from,true,m.action,m));
 if(m.self)return sender+at(693,211,panel(m),1.14)+line('M420 136C384 94 464 76 464 118',G,3)+path('M455 117L464 130L473 116Z',G)+line('M381 210L554 176','#98a9ca',2,'stroke-dasharray="3 10"');
 // Reflect only the trajectory. Labels and actors keep their original orientation.
 const track=line('M411 175Q478 116 551 175','#d6e0f1',5,m.dash?dash:'')+
  line('M411 175Q478 116 551 175',B,3,m.dash?dash:'')+path('M541 155L554 178L528 172Z',B);
 return sender+at(locTo,310,actor(m.to,false,m.action,m))+
   (m.reverse?group('translate(965 0) scale(-1 1)',track):track)+
   move('packet',dot(0,2,32,'#acbfdd')+dot(0,0,32,white,'stroke="#d4ddf4" stroke-width="2"')+at(0,0,icon(m.action),.75))+
   move('arrive',oval(locTo,308,174,66,'none','stroke="'+M+'" stroke-width="3"'))+
   move('emit',oval(locFrom,308,174,66,'none','stroke="'+B+'" stroke-width="3"'));
}


let serial=0;
const renderCache=new WeakMap();
function setFrame(ref,p){
 p=sat(p);const {m,groups,spin,bars,tracks}=ref, t=smooth((p-.07)/.84), turn=Math.sin(t*Math.PI), step=t*5*Math.PI;
 // A hover changes height slightly without lateral travel. Approach ends above the pad.
 let airP=0,dx=0;
 switch(m.action){
  case 'lift':airP=m.title.startsWith('起飞至')?.75+.25*t:.75*t;break;
  case 'land':airP=m.title==='执行一键降落'?1-.25*t:m.title==='下降至着陆点'?.44*(1-t):1-t;break;
  case 'hover':airP=.64+.035*Math.sin(2*Math.PI*t);break;
  case 'align':dx=(m.title==='对准着陆点'?-68:45)*(1-t);airP=m.title==='对准着陆点'?.58:.36;break;
  case 'approach':airP=m.title==='下降至悬停点'?.58-.14*t:.75-.17*t;dx=m.title==='下降至悬停点'?0:-55*(1-t)**2;break;
  case 'fly':airP=m.title.startsWith('加速爬升')?.51+.49*t:.89+.045*turn;dx=65*(t-.5);break;
 }
 for(let [e,key,base] of groups){
   let tr='',alpha=1;
   switch(key){
    case 'air':tr='translate('+(469+dx)+' '+(231-64*airP)+') scale(.88)';break;
    case 'shadow':tr='translate('+(473+dx)+' 336) scale('+(1.05-airP*.31)+')';alpha=1-airP*.54;break;
    case 'wash':tr='translate(0 '+30*t+')';alpha=turn;break;
    case 'gauge':tr='translate(0 '+(307-182*airP)+')';break;
    case 'walker':{
     let q=m.action==='exit'?1-t:t;
     tr='translate('+(268+307*q)+' '+(359-118*smooth((q-.56)/.43)-3*Math.abs(Math.sin(step)))+') scale('+(1.12-.25*q)+')';alpha=1-smooth((q-.83)/.16);break;
    }
    case 'unseal':case 'seal':{const q=key==='seal'?1-t:t;tr='matrix('+(1-.61*q)+' '+.08*q+' 0 1 '+246*q+' '+(-50*q)+')';alpha=1-.32*q;break;}
    case 'relay':tr='translate('+52*t+' 0)';break;
    case 'dial':tr='rotate('+(-45+72*t)+' 0 29)';break;
    case 'sweep':tr='rotate('+(t*260)+')';break;
    case 'scan':tr='translate(0 '+96*t+')';break;
    case 'blink':alpha=.56+.44*Math.cos(4*Math.PI*t);break;
    case 'head':tr='rotate('+turn*4+' -2 -137)';break;
    case 'reach':tr='rotate('+(-turn*21)+')';break;
    case 'hand':tr='rotate('+(turn*27)+')';break;
    case 'float':tr='translate(0 '+(-7*turn)+')';break;
    case 'beacon':alpha=.25+.75*Math.abs(Math.cos(2*Math.PI*t));break;
    case 'packet':tr='translate('+(m.reverse?557-137*t:408+137*t)+' '+(169-113*t*(1-t))+') scale('+(.6+.26*turn)+')';break;
    case 'emit':case 'arrive':alpha=key==='emit'?Math.max(0,.9-t*1.75):sat(2*t-1);break;
    default:{
     if(key.startsWith('zone'))alpha=.05+.5*Math.max(0,1-Math.abs(Number(key.slice(4))-t*5));
     const phase=Math.sin(step)*(key.endsWith('-1')?-1:1);
     if(key.startsWith('arm'))tr='rotate('+(phase*22)+')';
     if(key.startsWith('leg'))tr='rotate('+(-phase*23)+')';
     if(key.startsWith('knee'))tr='rotate('+(Math.max(0,-phase)*29)+')';
    }
   }
   if(tr)e.setAttribute('transform',base+tr);
   if(alpha!==1||e.hasAttribute('opacity'))e.setAttribute('opacity',alpha);
 }
 for(const e of spin)e.setAttribute('transform','rotate('+(Number(e.dataset.a)+Number(e.dataset.spin)*p*972)+')');
 for(const e of bars){
   const h=17+49*Math.abs(Math.sin(5*t+Number(e.dataset.bar)*.67));
   e.setAttribute('height',h);e.setAttribute('y',10-h/2);
 }
 for(const e of tracks)e.setAttribute('stroke-dashoffset',Number(e.dataset.track)*(1-smooth((p-Number(e.dataset.delay||0))/.52)));
}
function render(svg,m,p,mini=false){
 if(!svg)return;
 if(!m){svg.replaceChildren();renderCache.delete(svg);['msg','from','to'].forEach(k=>delete svg.dataset[k]);return;}
 let ref=renderCache.get(svg);
 if(!ref||ref.m!==m||ref.mini!==mini||!svg.firstChild){
  let id='ucm'+(++serial)+'_';
  svg.setAttribute('viewBox',mini?'0 -12 960 425':'0 0 960 440');
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  svg.dataset.msg=m.num;svg.dataset.from=m.fromId;svg.dataset.to=m.toId;svg.setAttribute('role','img');svg.setAttribute('aria-label',m.tag+' '+m.title+' '+m.actors);
  const desc=(s,x)=>label(x,414,s==='GAC-A6'?'GAC-A6 · AirCab':s,21,N,650);
  let names='';
  if(!mini&&m.kind==='msg'){
   if(flightActs.has(m.action))names=label(480,427,'GAC-A6 · AirCab',20,N,650);
   else if(['board','exit','unseal','seal'].includes(m.action))names=label(480,426,m.actors,20,N,650);
   else names=desc(m.from,m.reverse?745:222)+(m.self?label(699,414,'动作示意',19,muted,500):desc(m.to,m.reverse?222:745));
  }else if(!mini&&m.kind==='note')names=label(480,426,m.actors,20,N,650);
  svg.innerHTML=('<defs>'+defs+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+scene(m)+'</g>').replaceAll('@',id)+names;
  let all=s=>[...svg.querySelectorAll(s)];
  ref={m,mini,groups:all('[data-m]').map(e=>[e,e.dataset.m,(e.getAttribute('transform')||'')+' ']),spin:all('[data-spin]'),bars:all('[data-bar]'),tracks:all('[data-track]')};
  renderCache.set(svg,ref);
 }
 setFrame(ref,p);
}
function style(){
 if(document.getElementById('ucm-style'))return;
 const sheet=document.createElement('style');sheet.id='ucm-style';
 sheet.textContent=`

#app:has(#right .um-deck) #left,.ucp:has(.um-deck) .ucp-seq{display:none}
#app:has(#right .um-deck) #right{flex:1}
.ucp:has(.um-deck) .ucp-scene{height:clamp(470px,72vh,920px)}
.um-shell,.um-deck{font-family:"HarmonyOS Sans SC","Microsoft YaHei",sans-serif;color:#202d4b;box-sizing:border-box}
.um-shell *,.um-deck *{box-sizing:border-box}
.um-shell{width:100%;height:100%;min-height:235px;display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(180deg,#fff 40%,#f5f8fe);text-align:left}
.um-shell .um-view{display:flex;flex:1;flex-direction:column;min-height:0}
.um-shell .um-h{display:flex;align-items:center;gap:7px;padding:12px 16px 0;flex-wrap:wrap;line-height:1.45}
.um-shell .um-kind,.um-deck .um-kind{font-size:12px;letter-spacing:.2px;font-weight:700;white-space:normal}
.um-title{font-weight:700;font-size:clamp(15px,1.32vw,23px);line-height:1.48;padding:7px 16px 0;overflow:auto;max-height:24%;flex-shrink:0}
.um-guard{color:#83672a;font-size:12px;margin:4px 16px 0;line-height:1.42;overflow:auto;max-height:12%;flex-shrink:0}
.um-shell .um-view svg.um-stage{display:block;min-height:0;flex:1;width:100%;height:0}
.um-shell .um-buttons{padding:6px 12px 9px;display:flex;justify-content:center;flex-wrap:wrap;gap:7px}
.um-shell button,.um-deck button{font:inherit;cursor:pointer}
.um-shell button.um-btn,.um-deck button.um-btn{color:#42469A;font-size:13px;font-weight:600;line-height:20px;padding:4px 11px;border-radius:6px;border:1px solid #d0d8ef;background:#fff;white-space:nowrap}
.um-shell button.um-btn:hover,.um-deck button.um-btn:hover{background:#f3f1fa}
.um-shell button:disabled,.um-deck button:disabled{opacity:.4;cursor:default}
.um-deck{container-type:inline-size;overflow:auto;overscroll-behavior:contain;width:100%;height:100%;min-height:0;flex:1;background:white;padding:0 12px 14px}
.um-deck .um-pager{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 0;position:sticky;top:0;z-index:4;background:white;border-bottom:1px solid #e5e9f4}
.um-pager span{color:#586886;font-size:13px;margin-right:auto}
.um-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:0 16px;position:relative}
.um-deck button.um-tile{border:0;outline-offset:-2px;position:relative;display:flex;flex-direction:column;align-items:center;color:inherit;background:transparent;padding:8px 0 16px;min-width:0;overflow:visible;white-space:normal;line-height:1.42;border-radius:9px}
.um-deck button.um-tile:hover,.um-tile:focus-visible{background:#f6f8ff}
.um-deck button.um-tile.um-picked{background:linear-gradient(0deg,#f7f1fa,transparent 88%)}
.um-deck .um-tile svg{display:block;width:100%;height:auto;aspect-ratio:960/425;max-height:182px;position:relative;pointer-events:none}
.um-deck .um-rail{display:grid;place-items:center;position:relative;width:100%;height:32px;margin:1px 0 6px}
.um-rail:before{content:"";position:absolute;left:0;right:0;height:3px;background:#929bcf}
.um-deck .um-tile:first-child .um-rail:before{left:50%}
.um-deck .um-tile:last-of-type .um-rail:before{right:50%}
.um-deck .um-reverse:last-of-type .um-rail:before{left:50%;right:0}
.um-rail i{display:grid;place-items:center;background:#42469a;color:white;border-radius:99px;font-size:14px;font-weight:700;font-style:normal;height:29px;min-width:29px;padding:0 6px;box-shadow:0 0 0 4px white;z-index:2}
.um-picked .um-rail i{background:#ab3e90}
.um-rail b{position:absolute;right:8%;width:9px;height:9px;border:solid #707ab7;border-width:2px 2px 0 0;transform:rotate(45deg)}
.um-reverse .um-rail b{right:auto;left:8%;transform:rotate(225deg)}
.um-tile:last-of-type b{display:none}
.um-tile .um-cap{font-size:clamp(13px,1.5cqw,17px);font-weight:650;max-width:100%;padding:0 10px;overflow-wrap:anywhere;text-align:center}
.um-tile .um-sub{font-size:12px;color:#63708b;padding:6px 8px 0;overflow-wrap:anywhere}
.um-tile .um-kind{margin-top:4px}
.um-turn{position:absolute;pointer-events:none;border:solid #929bcf;border-width:3px 3px 3px 0;border-radius:0 16px 16px 0;width:16px}
.um-turn.left{border-width:3px 0 3px 3px;border-radius:16px 0 0 16px}
.um-shell[hidden],.um-shell [hidden],.um-deck [hidden]{display:none!important}
`;
 document.head.appendChild(sheet);
}
function deck(host,rows,selected,select,close){
 style();
 host.classList.add('um-deck');let page=floor(Math.max(0,selected)/6),observer,raf,active=-1,alive=true;
 let tiles=[];
 host.innerHTML='<div class="um-pager"><span></span><button class="um-btn" data-p="-1">上一组</button><button class="um-btn" data-p="1">下一组</button><button class="um-btn" data-p="0">返回动画</button></div><div class="um-board"></div>';
 const board=host.lastElementChild;
 function layout(){
   if(!alive)return;
   let cols=host.clientWidth<410?1:host.clientWidth<740?2:3;
   board.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';
   tiles.forEach((o,i)=>{
    const r=floor(i/cols),rev=!!(r%2);
    o.btn.style.gridColumn=rev?cols-i%cols:1+i%cols;
    o.btn.style.gridRow=r+1;o.btn.classList.toggle('um-reverse',rev);
   });
   board.querySelectorAll('.um-turn').forEach(n=>n.remove());
   for(let i=cols;i<tiles.length;i+=cols){
     let a=tiles[i-1].rail.getBoundingClientRect(),b=tiles[i].rail.getBoundingClientRect(),y=board.getBoundingClientRect().top;
     const turn=document.createElement('span'),left=(i/cols)%2===0;
     turn.className='um-turn'+(left?' left':'');
     turn.style.cssText=(left?'left':'right')+':0;top:'+(a.top+14.5-y)+'px;height:'+(b.top-a.top+3)+'px';
     board.appendChild(turn);
   }
 }
 function stop(){
   cancelAnimationFrame(raf);
   let o=tiles[active];if(o)render(o.svg,o.m,.58,true);active=-1;
 }
 function preview(i){
   if(i===active)return;stop();
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   active=i;let time=performance.now();
   function tick(t){
    if(!alive||!host.isConnected||active!==i)return;
    let o=tiles[i];render(o.svg,o.m,((t-time)%2600)/2600,true);
    raf=requestAnimationFrame(tick);
   }
   raf=requestAnimationFrame(tick);
 }
 function paint(){
   stop();board.replaceChildren();host.scrollTop=0;
   let start=page*6,end=Math.min(start+6,rows.length);
   host.querySelector('.um-pager span').textContent='时序 '+(start+1)+'–'+end+' / '+rows.length;
   host.querySelector('[data-p="-1"]').disabled=page===0;host.querySelector('[data-p="1"]').disabled=end===rows.length;
   tiles=rows.slice(start,end).map((m,i)=>{
    const btn=document.createElement('button');btn.type='button';btn.className='um-tile'+(m.i===selected?' um-picked':'');
    btn.innerHTML='<svg></svg><span class="um-rail"><i>'+(m.i+1)+'</i><b></b></span><span class="um-cap">'+safe(m.title)+'</span><span class="um-sub">'+safe(direction(m))+'</span><span class="um-kind" style="color:'+m.color+'">'+safe(m.tag)+'</span>';
    board.appendChild(btn);
    let svg=btn.firstElementChild;render(svg,m,.58,true);
    btn.onpointerenter=()=>preview(i);btn.onpointerleave=stop;btn.onfocus=()=>preview(i);btn.onblur=stop;
    btn.title=[m.title,caption(m)].filter(Boolean).join('　');btn.onclick=()=>{stop();select(m.i)};
    btn.dataset.msg=m.num;return {btn,svg,m,rail:btn.querySelector('.um-rail')};
   });layout();
 }
 host.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{let d=Number(b.dataset.p);if(!d)return close();page+=d;paint()});
 paint();observer=new ResizeObserver(layout);observer.observe(host);observer.observe(board);
 return ()=>{alive=false;stop();observer.disconnect();host.replaceChildren();host.classList.remove('um-deck')};
}


// Connect either legacy player. Single-step playback has its own clock and never advances i.
const attached=new WeakMap();
function attach(svg,state,now,api){
 if(!svg)return;
 const host=(svg.closest('.um-shell')||svg).parentElement;
 let r=attached.get(host);
 if(!r){
  style();
  const frame=document.createElement('section');frame.className='um-shell';
  frame.innerHTML='<div class="um-view"><div class="um-h"><span class="um-kind"></span></div><div class="um-title"></div><div class="um-guard"></div><div class="um-buttons"><button type="button" class="um-btn">重播本步</button><button type="button" class="um-btn">分镜矩阵</button></div></div><div hidden></div>';
  host.appendChild(frame);const view=frame.firstElementChild,grid=frame.lastElementChild;
  svg.classList.add('um-stage');view.insertBefore(svg,view.lastElementChild);
  r={frame,view,grid,raf:0}; attached.set(host,r);
  r.close=()=>{if(r.detach)r.detach();r.detach=null;grid.hidden=true;view.hidden=false};
  const [one,map]=view.querySelectorAll('button');
  r.replay=()=>{
    api.pause();r.close();cancelAnimationFrame(r.raf);
    const start=performance.now(),current=r.current;
    function tick(ts){
      if(!svg.isConnected||r.current!==current||state.playing)return;
      let t=sat((ts-start)/Math.max(550,2600/(state.speed||1)));render(svg,current,t);
      if(t<1)r.raf=requestAnimationFrame(tick);
    }
    r.raf=requestAnimationFrame(tick);
  };
  one.onclick=r.replay;
  map.onclick=()=>{
   api.pause();cancelAnimationFrame(r.raf);view.hidden=true;grid.hidden=false;
   r.detach=deck(grid,plan(state),state.i,i=>{r.close();api.go(i);r.replay()},r.close);
  };
 }
 const m=plan(state)[state.i];
 if(r.raf){cancelAnimationFrame(r.raf);r.raf=0}
 if((r.current!==m||state.playing)&&r.detach)r.close();
 if(!m){r.current=null;r.frame.hidden=true;render(svg,null,1);return;}
 r.frame.hidden=false;
 if(r.current!==m){
   r.current=m;
   const kind=r.view.querySelector('.um-kind'),guard=r.view.querySelector('.um-guard');
   kind.textContent='时序 '+m.num+' / '+state.steps.length+'　'+m.tag+'　'+direction(m);kind.style.color=m.color;
   r.view.querySelector('.um-title').textContent=m.title;
   guard.textContent=caption(m);guard.hidden=!guard.textContent;
 }
 render(svg,m,now);
}
function release(svg){if(!svg)return;const el=svg.closest('.um-shell');const r=el&&attached.get(el.parentElement);if(r){cancelAnimationFrame(r.raf);r.close()}}
function replay(svg){
 const el=svg?.closest('.um-shell'),r=el&&attached.get(el.parentElement);
 if(r&&r.current)r.replay();
}
window.UCMotion={timeline,plan,diagram,direction,caption,render,deck,attach,release,replay};
})();
/* END UC-MOTION */
/* ---------- UC 动画播放器：时序图逐步揭示 + 2.5D 场景动画（供 A04 详情页使用） ---------- */
(function(){

  var STEP_MS = 2600;
  var ROW_H = 46;

  var S = { steps: [], parts: [], boxes: [], blocks: [], i: 0, playing: false, speed: 1, off: null, manual: false, lastOff: 0, rowsVisible: 1 };
  var raf = null, stepStart = 0;
  var refs = null;

  function drawSeq(){
    if(!refs)return;
    const v=UCMotion.diagram(refs.seqSvg,S,420,playRow);
    if(refs.followBtn)refs.followBtn.style.display=S.manual&&v.auto!==v.first?'':'none';
  }

  function drawScene(progress){
    if(refs)UCMotion.attach(refs.sceneSvg,S,progress,{pause,go:gotoStep});
  }
  function playRow(i){
    pause();gotoStep(i);UCMotion.replay(refs.sceneSvg);
  }

  /* ---------- 底部步骤条 ---------- */
  function updateFooter(){
    var st = S.steps[S.i];
    var tag = refs.footerTag, detail = refs.footerDetail, prog = refs.footerProg, bar = refs.footerBar;
    if (!tag) return;
    if (!st){ tag.textContent = ""; detail.textContent = ""; prog.textContent = ""; return; }
    if (st.kind === "msg" && st.code){
      var type = st.code.split("-")[0];
      tag.textContent = st.code;
      tag.className = "tag " + type;
      detail.textContent = st.text || "";
      bar.style.background = type === "ACT" ? "#1e6e3c" : "#1450a0";
    } else if (st.kind === "msg"){
      tag.textContent = "消息"; tag.className = "tag"; detail.textContent = st.text || ""; bar.style.background = "#8a919c";
    } else if (st.kind === "note"){
      tag.textContent = "说明"; tag.className = "tag"; detail.textContent = st.text || ""; bar.style.background = "#8a919c";
    } else {
      tag.textContent = "分镜"; tag.className = "tag";
      detail.textContent = st.kind === "blockend" ? ("结束 " + st.type) : ((st.type || "") + " " + (st.guard || "")).trim();
      bar.style.background = "#8a919c";
    }
    prog.textContent = "时序 " + (S.i + 1) + " / " + S.steps.length;
  }

  /* ---------- 播放控制 ---------- */
  var started = false;
  function followNow(){
    S.manual = false; S.off = null;
    drawSeq();
  }
  function bindSeqScroll(){
    var wrap = refs.seqWrap;
    if (!wrap) return;
    wrap.addEventListener("wheel", function(e){
      e.preventDefault();
      var delta = e.deltaY > 0 ? 1 : -1;
      var cur = S.lastOff || 0;
      S.off = cur + delta;
      S.manual = true;
      drawSeq();
    }, { passive: false });
    var drag = null;
    refs.abort=new AbortController();const listenerOpts={signal:refs.abort.signal};
    wrap.addEventListener("mousedown", function(e){
      if (e.button !== 0) return;
      drag = { y: e.clientY, off: S.lastOff || 0 };
      wrap.style.cursor = "grabbing";
    });
    window.addEventListener("mousemove", function(e){
      if (!drag || Math.abs(drag.y-e.clientY)<6 || !wrap.isConnected) return;
      var rows = (drag.y - e.clientY) / ROW_H;
      S.off = drag.off + Math.round(rows);
      S.manual = true;
      drawSeq();
    },listenerOpts);
    window.addEventListener("mouseup", function(){
      if (!drag) return;
      drag = null;
      wrap.style.cursor = "";
    },listenerOpts);
  }
  function setPlayLabel(txt){ if (refs && refs.playBtn) refs.playBtn.textContent = txt; }
  function showEndBtn(on){ if (refs && refs.endBtn) refs.endBtn.style.display = on ? "" : "none"; }
  function reflectPlayState(){
    if (S.playing) setPlayLabel("❚❚ 暂停播放");
    else if (S.i >= S.steps.length - 1 && S.steps.length && S.curP>=1) setPlayLabel("▶ 重新播放");
    else if (S.i > 0) setPlayLabel("▶ 继续播放");
    else setPlayLabel("▶ 开始播放");
  }
  function endPlay(){
    if(refs) UCMotion.release(refs.sceneSvg);
    S.playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    if(refs&&refs.abort)refs.abort.abort();
    if (refs && refs.onEnd) refs.onEnd(S.i, S.speed);
    if (refs && refs.onClose) refs.onClose();
  }
  function tick(ts){
    if (!S.playing) return;
    if (!stepStart) stepStart = ts;
    var dur = STEP_MS / S.speed;
    var p = Math.min(1, (ts - stepStart) / dur);
    S.curP = p;
    drawScene(p);
    if (p >= 1){
      if (S.i >= S.steps.length - 1){ pause(); return; }
      S.i++; stepStart = 0; S.curP = 0; refresh();
    }
    raf = requestAnimationFrame(tick);
  }
  function play(){
    started = true;
    S.manual = false; S.off = null;
    if (!S.steps.length) return;
    drawSeq();
    if (S.i >= S.steps.length - 1 && S.curP>=1){ S.i=0; S.curP=0; refresh(); }
    S.playing = true; stepStart = S.curP>0&&S.curP<1?performance.now()-S.curP*STEP_MS/S.speed:0;
    setPlayLabel("❚❚ 暂停播放");
    showEndBtn(true);
    raf = requestAnimationFrame(tick);
  }
  function pause(){
    S.playing = false;
    if (raf) cancelAnimationFrame(raf);
    reflectPlayState();
    drawScene(S.curP);
  }
  function refresh(){
    if(S.playing)S.manual=false;
    if (!S.manual) S.off = null;
    drawSeq();
    drawScene(S.playing ? S.curP : .54);
    updateFooter();
    if (refs.seek){ refs.seek.max = String(Math.max(1, S.steps.length)); refs.seek.value = String(S.i + 1); }
    if (refs.stepLabel) refs.stepLabel.textContent = (S.steps.length ? S.i + 1 : 0) + " / " + S.steps.length;
  }
  function gotoStep(i){
    if (!S.steps.length) return;
    S.manual = false; S.off = null;
    S.curP=0;
    S.i = Math.max(0, Math.min(S.steps.length - 1, i));
    refresh();
    if (!S.playing) reflectPlayState();
  }

  function esc(t){ return String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" })[c]; }); }

  /* ---------- 挂载 ---------- */
  function mount(box, mermaid, opts){
    opts = opts || {};
    var onClose = opts.onClose || null;
    if (window.__ucPlayStop) { try { window.__ucPlayStop(); } catch (e) {} }
    var parsed = (window.SeqView && window.SeqView.parse) ? window.SeqView.parse(mermaid || "") : { parts: [], steps: [], boxes: [], blocks: [] };
    parsed=UCMotion.timeline(parsed,mermaid||"");
    S.parts = parsed.parts || []; S.steps = parsed.steps || []; S.boxes = parsed.boxes || []; S.blocks = parsed.blocks || [];
    S.i = 0; S.playing = false; S.speed = (opts && opts.speed) || 1; S.off = null; S.manual = false; S.curP = 0;
    box.innerHTML =
      '<div class="ucp">'
      + '<div class="ucp-seq" id="ucpSeqWrap"><svg id="ucpSeq" viewBox="0 0 780 420" preserveAspectRatio="xMidYMid meet"></svg><button class="ucp-follow" id="ucpFollow" style="display:none">⤓ 回到当前步骤</button></div>'
      + '<div class="ucp-ctrl">'
      + '<button id="ucpRestart" title="重播">↺</button>'
      + '<button id="ucpPrev" title="上一步">◀</button>'
      + '<button id="ucpPlay" class="primary">▶ 开始播放</button>'
      + '<button id="ucpNext" title="下一步">▶</button>'
      + '<select id="ucpSpeed" title="播放倍速"><option value="0.5">0.5X</option><option value="1">1X</option><option value="2">2X</option><option value="4">4X</option><option value="8">8X</option><option value="16">16X</option></select>'
      + '<input id="ucpSeek" type="range" min="1" max="1" value="1" step="1" />'
      + '<span id="ucpStepLabel">1 / 1</span>'
      + '<button id="ucpFull" title="切换分屏/动画全屏">⛶ 动画全屏</button>'
      + '<button id="ucpEnd" title="结束播放" style="display:none">✕ 结束播放</button>'
      + '</div>'
      + '<div class="ucp-scene" id="ucpSceneWrap"><svg id="ucpScene" viewBox="0 0 900 460" preserveAspectRatio="xMidYMid meet"></svg></div>'
      + '<div class="ucp-foot"><div class="bar" id="ucpBar"></div><div class="tag" id="ucpTag"></div><div class="detail" id="ucpDetail"></div><div class="prog" id="ucpProg"></div></div>'
      + '</div>';
    refs = {
      box: box,
      seqWrap: document.getElementById("ucpSeqWrap"), seqSvg: document.getElementById("ucpSeq"),
      sceneWrap: document.getElementById("ucpSceneWrap"), sceneSvg: document.getElementById("ucpScene"),
      playBtn: document.getElementById("ucpPlay"), seek: document.getElementById("ucpSeek"),
      stepLabel: document.getElementById("ucpStepLabel"),
      footerTag: document.getElementById("ucpTag"), footerDetail: document.getElementById("ucpDetail"),
      footerProg: document.getElementById("ucpProg"), footerBar: document.getElementById("ucpBar"),
      endBtn: document.getElementById("ucpEnd"), fullBtn: document.getElementById("ucpFull"),
      followBtn: document.getElementById("ucpFollow"),
      speedSel: document.getElementById("ucpSpeed"),
      root: box.querySelector(".ucp"), onEnd: opts.onEnd || null, onClose: onClose
    };
    document.getElementById("ucpPlay").onclick = function(){ if (S.playing) pause(); else play(); };
    document.getElementById("ucpRestart").onclick = function(){ pause(); S.manual = false; S.off = null; S.i = 0; S.curP=0; refresh(); play(); };
    document.getElementById("ucpPrev").onclick = function(){ if(S.i>0)playRow(S.i-1); };
    document.getElementById("ucpNext").onclick = function(){ if(S.i<S.steps.length-1)playRow(S.i+1); };
    document.getElementById("ucpSeek").oninput = function(e){ pause(); gotoStep(parseInt(e.target.value, 10) - 1); };
    document.getElementById("ucpSpeed").onchange = function(e){
      var sp = parseFloat(e.target.value) || 1;
      S.speed = sp;
      if (S.playing){
        // 平滑衔接：保持当前步骤已完成的进度比例
        stepStart = performance.now() - (S.curP || 0) * (STEP_MS / sp);
      }
    };
    document.getElementById("ucpEnd").onclick = endPlay;
    var followBtn = document.getElementById("ucpFollow");
    if (followBtn) followBtn.onclick = followNow;
    bindSeqScroll();
    document.getElementById("ucpFull").onclick = function(){
      if (!refs.root) return;
      var on = refs.root.classList.toggle("anim-only");
      refs.fullBtn.textContent = on ? "⛶ 退出全屏" : "⛶ 动画全屏";
      setTimeout(function(){ drawScene(S.playing ? S.curP : .54); }, 30);
    };

    if (refs.speedSel) refs.speedSel.value = String(S.speed);
    if (typeof opts.resumeAt === "number" && opts.resumeAt >= 0 && opts.resumeAt < S.steps.length){
      S.i = opts.resumeAt;
      started = true;
      showEndBtn(true);
    }
    refresh();
    if(S.steps.length){if(opts.single)playRow(S.i);else play();}
    return { stop: stop };
  }
  function stop(){
    if(refs&&refs.abort)refs.abort.abort();
    if(refs) UCMotion.release(refs.sceneSvg);
    S.playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }
  window.__ucPlayStop = stop;

  window.UcPlay = { mount: mount, stop: stop };
})();
