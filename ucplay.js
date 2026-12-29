/* BEGIN UC-MOTION · generated from tools/uc-motion.js */
/* GOVY · UC 场景分镜 / 1.2.5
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
// One projected V on the actual pad. The field lifeline uses the windsock.
function pad(k=1){
 return at(0,0,shade(1,38,274,80)+oval(0,15,243,88,'#a5b6d0')+
  oval(0,7,243,88,'#f4f8ff','stroke="#c5d2e8" stroke-width="2"')+
  oval(0,7,215,77,'#98acc6','stroke="#fff" stroke-width="3"')+
  oval(0,7,184,66,'#7389a7','stroke="#fff" stroke-width="5"')+
  rep(12,i=>group('translate(0 7) scale(1 .36) rotate('+i*30+')',line('M0 -194V-207',i%3===0?'#ffe19a':white,7)))+
  path('M-102 -33H-58L0 34L58 -33H102L20 53H-20Z',white,'none',0,'data-pad="V"'),k);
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
function air(live=false,door='',occupant=''){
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
   line('M602 386Q671 402 729 399','#283649',6)+
   (occupant?group('',at(601,380,person('乘员',occupant==='board'||occupant==='inside'?'stand':'seat'),.86,'data-occupant="1"'),
    occupant==='board'||occupant==='exit'?'data-m="occupant"':''):'');
 const glass=path(windowFrame,'#162135','#0a1529',4,occupant?'fill-opacity=".08"':'fill-opacity=".28"')+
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
 const worker=/地勤|维修员|应急/.test(role), guest=/乘员/.test(role), pilot=/操控员/.test(role), dispatcher=/签派/.test(role);
 const coat=worker?fill('vest'):guest?'#b14883':pilot?fill('uniform'):dispatcher?'#344567':'#4c6689';
 const dark=worker?'#c88621':guest?'#833362':pilot?'#323878':'#273b5e', pants=guest?'#496f91':'#263753';
 const skin=fill('skin'), hair='#24324b',walk=action==='walk', seated=action==='seat'||action==='phone';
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
   if(action==='phone')return '';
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
 return (op||role.includes('遥控站')?'':platform(176,57))+foliage(-123,-19,.79)+shade(15,2,153,48)+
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
 return (fs?'':platform(161,46))+shade(0,-9,129,51)+racks+(cloud?move('float',at(0,-200,path('M-49 12Q-64 9 -62 -10Q-60 -32 -39 -32Q-28 -73 9 -60Q34 -55 36 -34Q66 -29 65 -7Q64 13 43 13Z',fill('ceramic'),'#9cafd5',2)+line('M0 8V-33M-14 -19L0 -33L14 -19',B,5))):'');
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
const guards={alt:'互斥分支',opt:'可选分支',loop:'循环',break:'中断条件',par:'并行',critical:'关键区段',rect:'区段'};
const planCache=new WeakMap();
const passenger=name=>name==='乘员'||name==='乘客';
function interpret(m){
 const t=m.title, own=m.self;
 if(m.kind!=='msg')return m.kind;
 if(own && m.from==='GAC-A6' && !m.tag.startsWith('IF-')){
   if(/^产生(?:所需飞行|飞行所需)推力$/.test(t))return 'thrust';
   if(t==='触地')return 'contact';
   if(t==='执行进近')return 'approach';
   if(t==='执行左管道避让')return 'avoidLeft';
   if(t==='执行右管道避让')return 'avoidRight';
   if(/^按回中指令.*返回中管道$/.test(t))return 'recenter';
   if(/^(?:执行备降|依据切换后的飞行计划引导航空器飞往备降点|跟踪航路点|执行指点飞行)$/.test(t))return 'fly';
   if(t==='动力自检')return 'rotorCheck';
   if(/^(?:悬停等待|保持悬停|减速至悬停)$/.test(t))return 'hover';
   if(/^(?:下降减速至进近|下降至悬停点)$/.test(t))return 'approach';
   if(/^(?:对准着陆点|修正着陆偏差)$/.test(t))return 'align';
 }
 if(own && m.from==='GAC-A6' && !m.tag.startsWith('IF-')&&!/指令|请求|反馈|信息|建议|条件|拒绝|取消|禁止|失败/.test(t)){
   if(/^(执行一键起飞|起飞至|垂直起飞)/.test(t))return 'lift';
   if(/^(?:执行一键降落|垂直降落|降落至.*|执行紧急着陆|实施着陆|执行着陆|下降至着陆点)$/.test(t))return 'land';
   if(/^加速爬升|^继续飞行$|^沿.*飞行/.test(t))return 'fly';
   if(/^舱门机构.*开启/.test(t))return 'unseal';
   if(/^舱门机构.*关闭/.test(t))return 'seal';
 }
 if(own&&passenger(m.from)&&!m.tag.startsWith('IF-')){
   if(/^(?:乘员经正常出入通道登机|通过正常出入通道进入乘员舱)/.test(t))return 'board';
   if(/^(?:乘员经正常出入通道离机|经正常出入通道离机|通过应急撤离通道离开乘员舱|离开乘员舱)/.test(t))return 'exit';
   if(/^发起应急通话请求/.test(t))return 'call';
   if(/就座$/.test(t))return 'sit';
 }
 if((passenger(m.from)||passenger(m.to))&&/语音|通话/.test(t))return 'voice';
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
 if(m.directed&&/耳机/.test(t))return 'headset';
 if(m.directed&&/引导|辅助/.test(t))return 'assist';
 return own||m.directed?'work':'send';
}
// Only a message arrow advances the animation. Keep the surrounding source structure
// as context on the actual message occurrence, including repeated ACT and IF codes.
// A control row owns a range of source messages. Its screen position must
// never become a message index (including for an arm with just a Note).
const fragments=new WeakMap();
const palette={
 alt:['#425477','#eef3fa','#adbed7'],opt:['#42469a','#f0efff','#a4a5db'],
 loop:['#24734b','#ebf8ee','#86c2a3'],par:['#146c85','#e6f6fb','#7cb8cc'],
 break:['#a15412','#fff4e3','#e5ae73'],critical:['#983852','#ffedf2','#c88fa1'],rect:['#425477','#eef3fa','#adbed7']
};
const tagOf=a=>a.type;
const armTitle=a=>a.guard||({else:'其他情况',and:'并行路径'}[a.kind]||guards[a.type]||a.type);
const guardLabel=a=>{
 const name=a.guard||(a.kind==='else'?'else':armTitle(a));
 return name.startsWith('[')&&name.endsWith(']')?name:'['+name+']';
};
const controlTitle=a=>tagOf(a)+' '+guardLabel(a);
const rangeOf=a=>a.stop===a.start?'仅说明':'#'+(a.start+1)+(a.stop===a.start+1?'':' – '+a.stop);
function timeline(raw,source=''){
 const lines=source.split(/\r?\n/);
 const messageLines=lines.flatMap((line,i)=>/^\s*\w+\s*(?:--?>>|--?x|--?\)|--?>)\s*[+-]?\w+\s*:/.test(line)?[i+1]:[]);
 const frames=[],stack=[],notes=[],blocks=[],track=[],offset=[];
 const root={pending:[]};
 const active=()=>stack.map(g=>g.arms.at(-1));
 const scope=()=>active().map(controlTitle).join(' / ');
 let previous=null;
 function startArm(g,guard){
  const index=g.arms.length;
  const a={id:g.id,index,type:g.type,kind:index?g.type==='par'?'and':g.type==='critical'?'option':'else':g.type,
   guard:guard||'',start:frames.length,head:track.length,pending:[],notes:[]};
  g.arms.push(a);
  track.push({arm:a,parents:active().slice(0,-1)});
 }
 function finishArm(g){
  const a=g.arms.at(-1);
  a.stop=frames.length;a.limit=track.length;
  a.notes=a.pending.map(n=>n.text);delete a.pending;
 }
 function finishGroup(){
  const g=stack.pop();finishArm(g);
  g.end=frames.length-1;g.after=track.length;
  // Close before the next header. An empty arm still has its own row.
  (track.at(-1).close??=[]).push(g.id);
 }
 for(const st of raw.steps){
  const owner=stack.at(-1)?.arms.at(-1)||root;
  if(st.kind==='msg'){
   const n=frames.length,parents=active();
   const frame={...st,num:st.num??n+1,sourceRow:messageLines[n]||0,scope:scope(),notes:owner.pending,
    path:parents.map(a=>a.id+'-'+a.index),
    conditions:parents.map(({type,kind,guard,id,index,start})=>({type,kind,guard,id,index,start}))};
   owner.pending=[];frames.push(frame);previous=frame;
   offset.push(track.length);track.push({i:n,parents});
  }else if(st.kind==='note'){
   const note={where:st.over,text:st.text,scope:scope(),after:frames.length};
   notes.push(note);
   if(previous)previous.notes.push(note);else owner.pending.push(note);
  }else if(st.kind==='block'){
   const g={type:st.type,guard:st.guard,id:blocks.length,depth:stack.length,start:frames.length,arms:[]};
   blocks.push(g);stack.push(g);startArm(g,st.guard);previous=null;
  }else if(st.kind==='else'&&stack.length){
   const g=stack.at(-1);finishArm(g);startArm(g,st.guard);previous=null;
  }else if(st.kind==='blockend'&&stack.length){
   finishGroup();previous=null;
  }
 }
 while(stack.length)finishGroup();
 if(root.pending.length&&frames.length)frames.at(-1).notes.push(...root.pending);
 fragments.set(frames,{track,offset,blocks});
 return {...raw,steps:frames,blocks,notes};
}
function structure(state){
 const rows=state.steps;
 if(!fragments.has(rows)){
  const offset=rows.map((_,i)=>i);
  fragments.set(rows,{track:offset.map(i=>({i,parents:[]})),offset,blocks:[]});
 }
 return fragments.get(rows);
}

// Only executed aircraft actions change the physical scene. A request, a route
// selection or an acknowledgement never moves the aircraft to a destination.
function initialFlight(rows){
 const acts=new Set(rows.filter(m=>m.from==='GAC-A6'&&m.self&&!m.tag.startsWith('IF-')).map(m=>m.title));
 const has=x=>acts.has(x);
 // A use case can start mid-flight. The opening loop is part of the
 // sequence diagram, even when there is no take-off message in this UC.
 const airborneCall=rows[0]?.conditions.some(c=>c.type==='loop'&&/^飞行全程|^飞行中/.test(c.guard))&&
   rows.some(m=>m.action==='call');
 let phase=airborneCall?'airborne':'station';
 if(!rows.some(m=>m.action==='lift')){
  if(has('执行紧急着陆')||has('根据迫降导引请求生成紧急着陆导引指令'))phase='urgent';
  else if(has('执行指点飞行'))phase='commanded';
  else if(has('执行备降'))phase='handover';
  else if(has('依据切换后的飞行计划引导航空器飞往备降点'))phase='select';
  else if(has('执行左管道避让')||has('执行右管道避让'))phase='traffic';
  else if(has('按操控员的速度控制输入调节推力大小'))phase='manual';
  else if(has('按链路丢失策略自主保持安全飞行'))phase='link';
  else if(has('启动自主迫降并提供执行状态')||has('启动自主迫降并报告启动状态'))phase='warning';
 }
 return {phase,level:phase==='station'?0:1,contactStep:has('触地'),explicitLift:has('起飞至悬停高度')};
}
function advanceFlight(m,state){
 const t=m.title, prev=state.phase;
 let phase=prev,level=state.level;
 const alternate=prev==='divert'||prev==='alternate'||prev==='alternateFinal';
 switch(m.action){
  case 'lift':
   if(state.explicitLift&&t==='执行一键起飞'){
    phase='spool';m.action='prepareLift';
   }else {phase='takeoff';level=t.startsWith('起飞至')?0.72:0.45}
   break;
  case 'fly':
   if(t.startsWith('加速爬升'))phase='climb';
   else if(t==='执行指点飞行')phase='vector';
   else if(t==='执行备降'||t==='依据切换后的飞行计划引导航空器飞往备降点')phase='divert';
   else if(prev==='hold'||prev==='arrival')phase='arrival';
   else phase=alternate?'divert':'cruise';
   level=1;break;
  case 'avoidLeft':case 'avoidRight':case 'recenter':phase='avoid';level=1;break;
  case 'hover':phase=prev==='arrival'?'hold':prev==='traffic'||prev==='avoid'?'avoidHold':'hover';level=state.level||.72;break;
  case 'approach':phase=alternate?'alternateFinal':'final';level=t==='下降至悬停点'?0.42:0.61;break;
  case 'align':phase=alternate?'alternateFinal':'final';level=t==='对准着陆点'?0.57:0.34;break;
  case 'land':
   if(t==='执行紧急着陆'){phase='emergency';level=0}
   else {phase=alternate?'alternateFinal':'final';level=t==='执行一键降落'?0.82:state.contactStep?0.15:0}
   break;
  case 'contact':phase=alternate?'alternateGround':'landed';level=0;break;
 }
 if(m.self&&m.from==='GAC-A6'&&!m.tag.startsWith('IF-')){
  if(t==='抵达末航路点'&&level)phase='arrival';
  if(t==='切换至备降飞行计划'&&level)phase='alternate';
  if(/^启动自主迫降并(?:提供执行|报告启动)状态$/.test(t)&&level)phase='urgent';
  // With separate guidance, thrust and ground confirmation messages, keep
  // the last descent pose above the field until the contact guard has passed.
  if(level&&t==='按紧急着陆导引指令调节推力大小'){
   phase='emergency';m.action='decelerate';level=Math.min(level,.8);
  }else if(level&&t==='按紧急着陆导引指令调节推力方向'){
   phase='emergency';m.action='decelerate';level=Math.min(level,.62);
  }else if(prev==='emergency'&&m.action==='thrust'){
   level=Math.min(level,.19);
  }else if(t==='依据接地状态报告迫降着陆结果'){
   phase='emergencyGround';state.level=level=0;
  }
 }
 m.phase=phase;m.level=state.level;m.endLevel=level;m.airborne=state.level>0;
 state.level=level;
 state.phase=phase==='climb'?'cruise':phase==='emergency'&&!level?'emergencyGround':phase;
 if(m.action==='land'&&!level&&phase!=='emergency')state.phase=alternate?'alternateGround':'landed';
}
const phaseTitles={
 airborne:'飞行中',spool:'起飞准备',takeoff:'垂直起飞',climb:'爬升至巡航',cruise:'航路巡航',arrival:'末航路点',hold:'末点等待',hover:'悬停',
 final:'进近着陆',landed:'着陆区',select:'备降处置',alternate:'备降计划',divert:'备降航段',
 alternateFinal:'备降进近与着陆',alternateGround:'备降场地',urgent:'迫降处置',emergency:'紧急着陆',emergencyGround:'迫降现场',
 traffic:'空中避让',avoid:'管道避让',avoidHold:'避障悬停',manual:'远程操控',commanded:'远程指挥',vector:'指点飞行',
 link:'链路降级处置',warning:'飞行告警',handover:'操控权限移交'
};
function landscape(phase){
 switch(phase){
  case 'station':case 'spool':case 'takeoff':case 'hover':return 'port';
  case 'arrival':case 'hold':case 'final':case 'landed':return 'arrival';
  case 'alternateFinal':case 'alternateGround':return 'refuge';
  case 'urgent':case 'warning':return 'ridge';
  case 'emergency':case 'emergencyGround':return 'meadow';
  case 'divert':return 'valley';
  case 'avoid':case 'traffic':case 'avoidHold':return 'traffic';
  case 'manual':case 'vector':case 'commanded':case 'handover':case 'link':return 'suburb';
  default:return 'city';
 }
}

function plan(s){
 if(planCache.has(s.steps))return planCache.get(s.steps);
 const names=new Map(s.parts.map(p=>[p.alias,p.name])), ord=new Map(s.parts.map((p,i)=>[p.alias,i]));
 const input=s.steps.every(x=>x.kind==='msg')?s:timeline(s);
 const world=mapCast(input);
 const rows=input.steps.map((st,i)=>{
  const from=names.get(st.frm)||st.frm,to=names.get(st.to)||st.to,self=st.frm===st.to;
  const tag=st.code||(self?'内部动作':'交互');
  const m={world,i,num:st.num??i+1,from,to,actors:from+(self?'':' → '+to),self,kind:'msg',title:st.text,tag,
   arrow:st.arrow||"->>",dash:!!st.dashed,reverse:!self&&ord.get(st.frm)>ord.get(st.to),sourceRow:st.sourceRow||0,
   context:st.scope||'',conditions:st.conditions||[],notes:st.notes||[],fromId:st.frm,toId:st.to,
   color:st.code?.startsWith('ACT')?G:B};
  // These are properties of this occurrence, never of a shared IF identifier.
  m.lost=m.arrow.endsWith('x');
  m.directed=!self&&!m.lost&&tag.startsWith('ACT-');
  m.status=m.lost?(m.dash?'答复未送达':'未送达'):m.directed?'执行动作':
   m.arrow.endsWith(')')?(m.dash?'异步答复':'异步发送'):m.dash?'答复':'';
  m.action=m.lost?'send':interpret(m);
  return m;
 });
 // Never carry a potential outcome from an optional/alternative path into its sibling.
 const boardAt=rows.findIndex(m=>m.action==='board'),exitAt=rows.findIndex(m=>m.action==='exit');
 const initial=initialFlight(rows);
 const hasPassenger=world.cast.some(r=>passenger(r.name));
 const intercom=rows.some(m=>m.action==='call');
 const inCabin=hasPassenger&&boardAt<0&&(initial.level>0||exitAt>=0||rows.some(m=>m.action==='lift'||m.action==='land'));
 const trip={leftAt:-1};
 let states=[{...initial,inCabin,seated:inCabin}],prev=[];
 rows.forEach((m,i)=>{
   const path=input.steps[i].path||[];let k=0;
   while(k<path.length&&prev[k]===path[k])k++;
   states.length=k+1;while(states.length<=path.length)states.push({...states.at(-1)});
   const memory=states.at(-1);
   m.inCabin=memory.inCabin;
   if(hasPassenger){
     m.passengerTrip=trip;m.intercom=intercom;
     m.seated=memory.seated;
     if(m.action==='board'){
       memory.inCabin=true;
       memory.seated=false;
     }
     if(m.action==='sit')memory.seated=true;
     if(m.action==='exit'){
       memory.inCabin=memory.seated=false;
       // The normal disembarkation loop ends with the traveller outside.
       // An optional evacuation changes state only when actually visited.
       if(m.conditions.length&&m.conditions.every(c=>c.type==='loop'&&/下机|离机/.test(c.guard)))
         states[0].inCabin=states[0].seated=false;
     }
   }
   advanceFlight(m,memory);m.openDoor=!!memory.openDoor;
   if(m.action==='unseal')memory.openDoor=true;
   if(m.action==='seal')memory.openDoor=false;
   prev=path;
 });
 bindCorridor(rows,structure(input).blocks);
 rows.forEach(m=>{m.visual=stageAction(m,rows)});
 planCache.set(s.steps,rows);return rows;
}
function caption(m){
 return [m.context,...m.notes.map(n=>(n.scope&&n.scope!==m.context?n.scope+' · ':'')+'注　'+n.text)].filter(Boolean).join('　');
}
function direction(m){
 if(m.lost)return m.from+' ⇢ '+m.to+'（'+m.status+'）';
 if(m.directed)return m.from+' 执行 · 对象 '+m.to;
 return m.self?m.from+' ↺':m.reverse?m.to+' ← '+m.from:m.from+' → '+m.to;
}


// One message list drives the diagram, highlighted arrow, scene and transport.
// The selected arrow can be reached directly even before continuous playback begins.
// Window over condition rows and arrows together. Keep the enclosing
// conditions at the top of the viewport when their original tabs scroll away.
// The same text metrics drive scrolling, pinned headers and the SVG itself.
// Grouping ASCII identifiers avoids breaking a UC reference between lines.
const fragmentMetrics=new WeakMap();
function measureConditions(state,W,widthOf){
 const {track,blocks}=structure(state);
 const saved=fragmentMetrics.get(track);
 if(saved?.width===W)return saved;
 function wrap(text,limit){
  if(!text)return [];
  const lines=[];let line='';
  const add=word=>{
   if(line&&widthOf(line+word)>limit){
    const last=[...line].at(-1);
    const tail=/^[，。；：、）】\]]/.test(word)||/[（【\[]$/.test(line)?last:'';
    lines.push(tail?line.slice(0,-tail.length):line);line=tail;
   }
   line+=word;
  };
  for(const token of text.match(/[A-Za-z0-9_-]+|[\s\S]/gu)||[]){
   if(widthOf(token)>limit){for(const ch of token)add(ch)}
   else add(token);
  }
  if(line)lines.push(line);
  return lines;
 }
 const sizes=new Map();
 for(const g of blocks){
  const inset=3+g.depth*6,tab=Math.max(61,g.type.length*10+23);
  const room=W-2*inset-tab-13;
  for(const arm of g.arms){
   const title=guardLabel(arm),limit=Math.max(48,room-107);
   const z=widthOf(title)*14.6<=limit?Math.min(16,limit/Math.max(1,widthOf(title))):15;
   const guards=wrap(title,limit/z+.001);
   const notes=wrap(arm.notes.join('　'),Math.max(4,(room-27)/13.6));
   const extra=(guards.length-1)*20;
   sizes.set(arm,{guards,notes,z,extra,pin:26+extra,
    height:32+extra+(notes.length?notes.length*18+4:0)});
  }
 }
 const pins=t=>t.parents.reduce((h,a)=>h+sizes.get(a).pin,0);
 let minRoom=0;
 for(const t of track)minRoom=Math.max(minRoom,pins(t)+(t.arm?sizes.get(t.arm).height:0));
 const result={width:W,sizes,pins,minRoom};
 fragmentMetrics.set(track,result);
 return result;
}
function fragmentLayout(state,top,H,row,metrics){
 const {track,offset,blocks}=structure(state),room=H-top-9;
 const count=track.length,at=offset[state.i]??0;
 const height=t=>t.arm?metrics.sizes.get(t.arm).height:row;
 const sizes=track.map(t=>height(t)+3*(t.close?.length||0));
 let max=count-1,sum=0;
 for(let i=count-1;i>=0;i--){
  sum+=sizes[i];if(sum+metrics.pins(track[i])>room&&i<count-1)break;
  max=i;
 }
 max=Math.max(0,max);
 let auto=Math.min(at,max);sum=sizes[at]||0;
 for(let i=at-1;i>=0;i--){
  const need=sum+sizes[i]+metrics.pins(track[i]);
  if(need>room||need>room*.59+row*.5&&i<auto)break;
  sum+=sizes[i];auto=Math.min(i,max);
 }
 // Keep all alternatives in a short focused fragment together when they fit.
 const inner=track[at]?.parents.at(-1);
 if(inner){
  const g=blocks[inner.id],head=g.arms[0].head;
  const earliest=Math.min(auto,head);
  let used=0;
  for(let j=g.after-1;j>=earliest;j--){
   used+=sizes[j];if(used>room)break;
   if(j<=head&&used+metrics.pins(track[j])<=room){
    auto=Math.min(j,max);
    if(g.type==='alt'&&g.arms.length>1)break;
   }
  }
 }
 const first=Math.max(0,Math.min(max,Math.round(state.off??auto)));
 const visible=[];let y=top;
 for(const arm of track[first]?.parents||[]){
  const h=metrics.sizes.get(arm).pin;
  visible.push({arm,y,h,pinned:true});y+=h;
 }
 let stop=first;
 for(;stop<count;stop++){
  if(stop>first&&y+height(track[stop])>H-6)break;
  const t=track[stop];
  visible.push({...t,y,h:height(t)});y+=sizes[stop];
 }
 state.lastOff=first;state.scrollLimit=max;
 state.rowsVisible=visible.filter(t=>t.i!=null).length;
 return {visible,blocks,track,first,stop,auto,max,metrics,capacity:state.rowsVisible};
}
// SysML combined fragments. One operator tab per frame, not per operand.
// The watermark for a continuation is a viewport cue, not a source event.
function drawFragments(view,W,H,cur,widthOf){
 const {visible,blocks,stop}=view;
 const multiline=(lines,x,y,size,dy,color,weight)=>
  '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" text-anchor="start">'+
   lines.map((s,i)=>'<tspan x="'+x+'" dy="'+(i?dy:0)+'">'+safe(s)+'</tspan>').join('')+'</text>';
 const spans=new Map();
 for(const t of visible){
  for(const a of [...(t.parents||[]),...(t.arm?[t.arm]:[])]){
   const span=spans.get(a.id);
   if(!span)spans.set(a.id,{start:t,last:t,inside:a});
   else span.last=t;
  }
 }
 let out='';
 for(const [id,span] of [...spans].sort((a,b)=>blocks[a[0]].depth-blocks[b[0]].depth)){
  const g=blocks[id],inside=cur>=g.start&&cur<=g.end;
  const [ink,pale]=palette[g.type]||palette.rect;
  const frame=inside?ink:'#77849c',sw=inside?1.65:1.25;
  const x=3+g.depth*6,r=W-x,first=span.start,last=span.last;
  const y=first.y,open=g.after>stop;
  const bottom=Math.min(H-3,last.y+last.h+1+Math.max(0,last.close?.indexOf(id)??0)*3);
  const pathD='M'+x+' '+bottom+'V'+y+'H'+r+'V'+bottom+(open?'':'H'+x);
  out+='<g data-fragment="'+g.type+'" data-block="'+id+'" data-depth="'+g.depth+'">'+
   line(pathD,frame,sw)+(open?line('M'+x+' '+bottom+'v3M'+r+' '+bottom+'v3',frame,sw,'stroke-dasharray="1 2"'):'');
  for(const t of visible){
   const a=t.arm;
   if(!a||a.id!==id)continue;
   const hot=cur>=a.start&&cur<a.stop,header=t===first;
   const y=t.y,hh=t.pinned?25:28,base=y+hh/2+5.7;
   const tab=g.type,tw=Math.max(61,tab.length*10+23);
   const info=a.notes.join('　');
   const {guards,notes,z,extra}=view.metrics.sizes.get(a);
   const gx=x+tw+13,gw=Math.max(...guards.map(widthOf))*z+14;
   const range=(t.pinned||header&&a.index?'续　':'')+rangeOf(a);
   const title=controlTitle(a)+'　'+rangeOf(a)+(info?'　'+info:'');
   out+='<g role="button" tabindex="0" style="cursor:pointer" data-condition="'+a.id+'" data-arm="'+a.index+'" data-type="'+a.kind+'" aria-label="'+safe(title)+'"><title>'+safe(title)+'</title>';
   if(header){
    out+=path('M'+x+' '+y+'h'+tw+'v'+(hh-9)+'l-10 9H'+x+'Z',inside?pale:white,frame,sw)+
     label(x+tw/2-2,base-1,tab,16,inside?ink:N,750);
   }else{
    out+=line('M'+x+' '+y+'H'+r,frame,1.45,'stroke-dasharray="8 5"');
   }
   out+=rect(gx-7,base-16,gw,21+extra,4,hot?pale:white,'opacity=".97"')+
    multiline(guards,gx,base,z,20,hot?ink:'#263751',hot?700:600)+
    rect(r-91,base-15,86,18,4,white,fade(.92))+
    label(r-8,base-1,range,12.7,hot?ink:'#657592',550,'end');
   if(info&&!t.pinned){
    const ny=y+28+extra,end=gx+Math.max(...notes.map(widthOf))*13.6+14;
    out+=path('M'+gx+' '+ny+'H'+(end-7)+'l7 7v'+(notes.length*18-3)+'H'+gx+'Z','#fff9e9','#dec894',1)+
      line('M'+(end-7)+' '+ny+'v7h7','#dec894',1)+
      multiline(notes,gx+5,ny+16,13.2,18,'#725527',500);
   }
   out+=rect(x,y,r-x,t.h,0,'transparent')+'</g>';
  }
  out+='</g>';
 }
 return out;
}

function diagram(svg,state,height,onPick,{width=780,row=46,top=93}={}){
 const parts=state.parts,frames=plan(state),N=parts.length;
 const physical=svg.parentElement?.clientWidth||width;
 const W=Math.min(width,Math.max(486,Math.min(722,78*N+72),Math.round(physical*1.19)));
 const widthOf=t=>[...t].reduce((a,c)=>a+(c.charCodeAt(0)<128?.57:1),0);
 const metrics=measureConditions(state,W,widthOf);
 const H=Math.max(top+row+18+metrics.minRoom,height*W/width);
 const cur=state.i,view=fragmentLayout(state,top,H,row,metrics);
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.dataset.current=String(cur);
 svg.setAttribute('aria-label','时序图，消息 '+(frames.length?cur+1:0)+' / '+frames.length);
 const x0=48,slot=(W-x0-18)/Math.max(1,N),X=new Map(parts.map((p,i)=>[p.alias,x0+slot*(i+.5)]));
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
 const decoration=drawFragments(view,W,H,cur,widthOf);
 for(const t of view.visible){
  if(t.i==null)continue;
  const {i,y}=t;
  const f=frames[i],a=X.get(f.fromId),b=X.get(f.toId),cy=y+row*.606;
  const active=i===cur,c=active?M:'#475a77',sw=active?2.6:1.5;
  const txt=f.title+(state.hideCode||!f.tag.includes('-')?'':'（'+f.tag+'）');
  let d=active?rect(3,y+1,W-6,row-2,6,'#f5e8f3','opacity=".91"'):'';
  d+=dot(36,y+row/2,12.5,active?M:'#e4eaf4')+fit(36,y+row/2+4.5,String(f.num),13,active?white:'#425172',700,23);
  if(a!=null&&b!=null){
   let ax=a,bx=b,by=cy,sign=b>a?1:-1;
   if(f.self){
    const sg=a>W-93?-1:1;sign=-sg;by=cy+10;
    d+=line('M'+a+' '+cy+'h'+sg*46+'v10H'+a,c,sw,f.dash?dash:'');
   }else d+=line('M'+a+' '+cy+'H'+b,c,sw,f.dash?dash:'')+dot(a,cy,2.6,c);
   if(f.arrow.endsWith('x')) d+=line('M'+(bx-5)+' '+(by-5)+'l10 10m-10 0l10 -10',c,sw+0.5);
   else if(f.arrow.endsWith(')')) d+=line('M'+(bx-10*sign)+' '+(by-5)+'l'+(10*sign)+' 5l'+(-10*sign)+' 5',c,sw);
   else if(f.arrow.endsWith('>>')) d+=path('M'+bx+' '+by+'l'+(-10*sign)+' -5v10Z',c);
  }
  const z=Math.min(active?15.5:14.5,(W-88)/Math.max(1,widthOf(txt)));
  const w=widthOf(txt)*z,mid=f.self?(a??W/2):((a??0)+(b??W))/2;
  const x=Math.min(W-34-w/2,Math.max(56+w/2,mid));
  d+=rect(x-w/2-4,cy-23,w+8,18,4,active?'#f5e8f3':white,'opacity=".92"')+
     label(x,cy-8,txt,z,c,active?700:500);
  if(f.notes.length)d+=dot(W-31,y+row-9,3.3,'#7087b3');
  out+='<g data-frame="'+i+'" data-msg="'+f.num+'" data-from="'+safe(f.fromId)+'" data-to="'+safe(f.toId)+'" tabindex="0" role="button" aria-current="'+(active?'step':'false')+'" style="cursor:pointer" aria-label="'+safe(f.num+' '+f.actors+' '+f.title)+'"><title>'+safe(f.actors+'　'+f.title+'　'+f.tag+'　'+caption(f))+'</title>'+d+rect(0,y,W,row,0,'transparent')+'</g>';
 }
 svg.innerHTML=out+'<g class="um-frames">'+decoration+'</g>';
 let down;
 const find=e=>e.target.closest('[data-frame],[data-condition]');
 const pick=node=>{
  if(node.dataset.frame!=null)onPick(+node.dataset.frame);
  else chooseBranch(state,+node.dataset.condition,+node.dataset.arm);
 };
 svg.onpointerdown=e=>{down=[e.clientX,e.clientY,find(e)]};
 svg.onclick=e=>{const node=find(e);if(node&&(!down||down[2]===node&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6))pick(node);down=null};
 svg.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&find(e)){e.preventDefault();pick(find(e))}};
 return view;
}


function icon(action,c=B){
 switch(action){
 case 'call':case 'voice':return rep(5,i=>{const h=[8,21,34,17,10][i];return line('M'+(i-2)*8+' '+(-h/2)+'v'+h,c,4)});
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
 case 'headset':return line('M-19 8V-2a19 19 0 0 1 38 0V8',c,4)+
  rect(-23,0,11,20,4,c)+rect(12,0,11,20,4,c);
 case 'assist':return dot(-12,-14,6,c)+line('M-12 -2V7L-19 21M-12 7L-4 20M-21 7L-14 -3L-4 2L2 -4',c,5)+
  line('M4 -10H23M15 -18L23 -10L15 -2',c,4);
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


/* One clock for the caption, action and dwell. p is elapsed time, never a
   message index. The pose interpolator only sees the action interval. */
const timings=new WeakMap();
function timing(m){
 let v=timings.get(m);
 if(v)return v;
 const units=text=>[...text].reduce((a,c)=>a+(/[ -~]/.test(c)?.55:1),0);
 const words=units(m.title)+(m.self?0:3);
 // Charge for new guards once, not on every arrow inside a long fragment.
 const guard=(m.conditions||[]).filter(a=>a.start===m.i).reduce((n,a)=>n+units(a.guard||''),0);
 const extra=Math.min(1800,Math.round(65*(guard+units((m.notes||[]).map(n=>n.text).join('')))));
 const lead=850+Math.min(1950,Math.round(words*74))+Math.round(extra*.5);
 const act=m.self?(flightActs.has(m.action)||['board','exit'].includes(m.action)?2650:2100):2350;
 const hold=1100+Math.min(1450,Math.round(words*48))+Math.floor(extra*.5);
 v={lead,act,hold,total:lead+act+hold};timings.set(m,v);return v;
}
function pose(m,p){
 const t=timing(m);
 return sat((p*t.total-t.lead)/t.act);
}
function stepMS(state){
 return timing(plan(state)[state.i]).total/(state.speed||1);
}
function holdControl(parent,state){
 const box=document.createElement('label');
 box.className='um-hold';
 box.title='播完当前动作后停留。点击播放下一步时，按已选分支继续。';
 box.innerHTML='<input type="checkbox"><span>每步暂停</span>';
 const check=box.firstChild;
 check.checked=!!state.hold;
 check.onchange=()=>{state.hold=check.checked};
 parent.append(box);
}
const lowerThirds=new WeakMap();
function present(svg,m,p){
 // Keep the reading position fixed across steps, outside the SVG artwork.
 // Time, badge, and text always reference the same parsed message.
 let ui=lowerThirds.get(svg);
 if(!ui){
  style();
  const box=document.createElement('div');
  box.className='um-cue';
  box.innerHTML='<div class="um-copy" role="status" aria-atomic="true"><b class="um-number"></b><div class="um-line"><div class="um-speakers"><div class="um-who"><span></span><i aria-hidden="true"></i><span></span></div><strong class="um-status"></strong><span class="um-beat"></span></div><div class="um-say"></div></div></div><div class="um-meter"><i></i></div>';
  svg.after(box);
  const [src,dst]=box.querySelectorAll('.um-who span');
  ui={box,src,dst,arrow:box.querySelector('.um-who i'),num:box.querySelector('.um-number'),title:box.querySelector('.um-say'),bar:box.querySelector('.um-meter i')};
  ui.status=box.querySelector('.um-status');
  lowerThirds.set(svg,ui);
 }
 if(ui.m!==m){
  ui.m=m;ui.box.dataset.message=m.num;
  ui.box.classList.toggle('um-own',m.self);
  ui.box.classList.toggle('um-back',!m.self&&m.reverse);
  ui.num.textContent=m.num;ui.num.setAttribute('aria-label','第 '+m.num+' 步');
  ui.title.textContent=m.title;ui.src.textContent=m.from;
  ui.dst.textContent=m.self?'':m.to;
  ui.arrow.classList.toggle('um-dash',m.dash);
  ui.box.dataset.arrow=m.arrow;
  ui.box.classList.toggle('um-lost',m.lost);
  ui.box.classList.toggle('um-directed',m.directed);
  ui.status.textContent=m.status||m.visual?.caption||'';
  ui.box.dataset.operation=m.visual?.kind||m.action;
  ui.box.scrollTop=0;
 }
 if(m.corridor){
  const leg=legFor(m),names=['左管道','中管道','右管道'];
  const text=leg.unknown?'起始侧未指定':leg.from===leg.to?m.status:
   names[leg.from+1]+' → '+names[leg.to+1];
  if(ui.status.textContent!==text)ui.status.textContent=text;
 }
 const q=pose(m,p);
 const phase=q===0?'read':q===1?'hold':'act';
 if(phase!==ui.phase||ui.beatMsg!==m){
   ui.beatMsg=m;ui.phase=phase;ui.box.dataset.phase=phase;
   const act=m.lost?'传输中':m.self||m.directed?'动作演示':m.dash?'正在回复':'正在传递';
   ui.box.querySelector('.um-beat').textContent=phase==='read'?'本步内容':phase==='act'?act:'本步回看';
 }
 ui.bar.style.transform='scaleX('+sat(p)+')';
 render(svg,m,q);
}

const flightActs=new Set(['lift','prepareLift','decelerate','land','contact','avoidLeft','avoidRight','recenter','fly','thrust','rotorCheck','hover','align','approach']);
// One floor plan per UC, independent of the current message and of play order.
// A fixed camera lets an observer track a person even when the sender changes.
// Scale the illustrations around their anchors. Step pins, captions,
 // transfer arrows and route geometry keep their original coordinate system.
const artScale=.87;
const slots={
 west:[122,390,.78], east:[958,390,.76],
 nw:[174,135,.67], ne:[906,135,.67],
 sw:[210,649,.72], se:[870,649,.72], gate:[540,709,.69],
 apron:[540,412,1]
};
const lanes=['east','sw','ne','se','nw','gate','west'];
function mapCast(s){
 const primary=new Set((s.boxes||[]).filter(b=>/主执行者|主角|主参与/.test(b.label)).flatMap(b=>b.members));
 const cast=[],ids=new Set();
 function add(id,name){
  if(!id||ids.has(id))return;
  ids.add(id);
  cast.push({id,name,lead:primary.has(id),craft:/^GAC[- ]?A6$/i.test(name)});
 }
 for(const p of s.parts)add(p.alias,p.name||p.alias);
 for(const st of s.steps)if(st.kind==='msg'){add(st.frm,st.frm);add(st.to,st.to)}
 if(!cast.some(r=>r.craft))cast.push({id:null,name:'GAC-A6',craft:true,reference:true});
 // The operator and remote console are one workstation. Co-locate the
 // fleet service system without merging any lifelines or creating messages.
 const indoors=cast.filter(r=>/操控员|遥控站|机队服务站/.test(r.name))
   .sort((a,b)=>Number(b.lead)-Number(a.lead)||Number(/机队/.test(a.name))-Number(/机队/.test(b.name)));
 const desks=new Map(indoors.map((r,i)=>[r,['west','sw','nw'][i]]));
 function prefs(r){
  if(desks.get(r))return [desks.get(r)];
  if(r.lead&&indoors.length)return ['east','se','gate'];
  if(r.craft)return ['apron'];
  if(r.lead)return ['west','sw','nw'];
  if(passenger(r.name))return ['sw','gate'];
  if(/其他空域|卫星/.test(r.name))return ['nw','ne'];
  if(/环境|服务器/.test(r.name))return ['ne','nw'];
  if(/场地/.test(r.name))return ['east','ne'];
  if(/地勤|应急/.test(r.name))return ['se','gate'];
  if(/操控/.test(r.name))return ['east','sw','se'];
  if(/机队服务/.test(r.name))return ['east','gate','ne'];
  if(/局方|管理方|主管|运营方/.test(r.name))return ['nw','ne','se'];
  return [];
 }
 const taken=new Set();
 const priority=r=>r.craft?0:desks.get(r)?0.5:r.lead?1:/乘员|场地|环境|其他空域|卫星/.test(r.name)?2:/操控|地勤/.test(r.name)?3:4;
 let extra=0;
 for(const r of [...cast].sort((a,b)=>priority(a)-priority(b))){
  r.slot=[...prefs(r),...lanes].find(k=>!taken.has(k));
  if(!r.slot){
   // Future diagrams with more actors extend the forecourt instead of dropping people.
   r.slot='extra'+extra;r.x=140+(extra%4)*267;r.y=906+floor(extra/4)*223;r.scale=.78;extra++;
  }else [r.x,r.y,r.scale]=slots[r.slot];
  if(desks.get(r)){
   r.indoor=true;r.x=145;
   r.y=r.slot==='west'?(indoors.length===2?366:390):r.slot==='sw'?651:143;
  }else if(r.slot==='nw'&&indoors.length){
   if(/其他空域/.test(r.name)){
    const hasCorridor=s.steps.some(st=>st.kind==='msg'&&/^执行[左右]管道避让$/.test(st.text));
    r.x=hasCorridor?266:335;r.y=hasCorridor?78:108;r.scale=.605;
   }
   else r.x=/维修主管/.test(r.name)&&indoors.length===1?300:396;
  }
  taken.add(r.slot);
  if(!r.craft)r.scale*=artScale;
  r.cy=r.y-(r.craft?69:54*r.scale);
  r.ly=r.y+(r.craft?82:66*r.scale/artScale);
  r.width=Math.max(106,Math.min(257,Math.ceil(25*[...r.name].reduce((n,ch)=>n+(/[ -~]/.test(ch)?.61:1),0))+34))+(r.reference?64:0);
 }
 // Reserve room for the busiest exchange without moving anyone during replay.
 const plane=cast.find(r=>r.slot==='apron');
 const byId=new Map(cast.map(r=>[r.id,r]));
 let balance=0,total=0;
 for(const st of s.steps){
  if(st.kind!=='msg'||st.frm===st.to)continue;
  const first=byId.get(st.frm),last=byId.get(st.to);
  if(!first||!last)continue;
  const other=first===plane?last:last===plane?first:null;
  if(other){
   balance+=Math.sign(plane.x-other.x);
   total++;
  }
 }
 const limit=taken.has('east')?48:cast.length<=3?106:76;
 if(total)plane.x+=Math.round(limit*balance/total);
 if(indoors.length)plane.x=Math.max(532,plane.x);
 // Keep the main actor clear of the neighbouring upper station when they exchange messages.
 const nw=cast.find(r=>r.slot==='nw'),west=cast.find(r=>r.slot==='west');
 if(nw&&!nw.indoor&&west&&!taken.has('ne')&&s.steps.some(st=>st.kind==='msg'&&
    ((st.frm===nw.id&&st.to===west.id)||(st.frm===west.id&&st.to===nw.id)))){
  nw.slot='ne';nw.x=slots.ne[0];
 }
 // Wide badges, including the send/receive suffix, stay inside the stage.
 for(const r of cast)r.x=Math.max(r.width/2+27,Math.min(1080-r.width/2-27,r.x));
 return {cast,height:790+Math.ceil(extra/4)*223};
}
const cobalt='#526bc5',teal='#237F83';
function fir(x,y,z=1){
 return at(x,y,oval(3,1,19,6,'#9fb6c9',fade(.45))+line('M0 0V-26','#7793aa',4)+
  path('M0 -60L-16 -17Q-1 -9 16 -17Z','#84c4bc')+path('M0 -60L16 -17Q9 -13 0 -13Z','#4a9d9f')+
  path('M0 -60L-11 -26L0 -24Z','#b0dcd1'),z);
}
function cones(x,y){
 return at(x,y,rep(3,i=>at(27*i,-10.8*i,prism(0,5,9,9,3,'#ee8857','#df6745','#bf604a')+path('M-6 0L-1 -20H1L6 0Z','#f18a57')+path('M-5 -5L-3 -10H3L5 -5Z',white))));
}
function hall(x,y,z,levels=3){
 const h=levels*13;
 return at(x,y,shade(0,-17,137,48)+prism(0,-h,105,68,h,white,'#d8e5f4','#b1c9e8')+
 rep(levels,i=>line('M-65 '+(-h-19+i*13)+'l65 26 101 -40.4',i===0?cobalt:'#7094c9',7)+
 rep(9,j=>line('M'+(7+j*11)+' '+(-h+j*-4.4+1+i*13)+'v8','#b6caed',1.8)))+
 prism(0,-h-6,105,68,7,white,'#d5e1f3','#91abd7')+prism(15,-h-55,37,30,9,'#eef5ff','#cbdaef','#a2b7da')+
 rep(3,i=>line('M'+(6+i*6)+' '+(-h-64+i*2.4)+'l20 -8','#a2b5cf',2)),z);
}
function tower(){
 return shade(0,-6,80,26)+prism(0,0,38,36,7,'#e4edf9')+
 path('M-15 -8L-11 -90H13L19 -8L0 -1Z','#f9fbff')+path('M0 -1V-90H13L19 -8Z','#a9bcde')+
 rep(3,i=>line('M-13 '+(-62+i*7)+'l13 5 15 -6','#7088bb',2))+
 prism(0,-75,33,33,7,white,cobalt,'#334e9f')+prism(0,-101,30,30,23,'#a7bfdd','#627cb1','#365581')+
 rep(5,i=>line('M'+(i*10-20)+' '+(-99-Math.abs(i-2)*4)+'v20','#afdcf6',2))+
 prism(0,-107,34,34,6,white,'#d5e5f8','#97afd6')+line('M1 -119v-26M17 -119v-14',muted,3)+dot(1,-145,3.2,M);
}
function gardens(x,y,z=1){
 return at(x,y,prism(0,0,68,28,6,'#c0e3dc','#b6d2de','#a7bed4')+fir(-4,-9,.66)+fir(16,-17,.97)+fir(38,-26,.74),z);
}
function apronLight(x,y){
 return at(x,y,prism(0,2,9,9,3)+line('M0 -3v-35','#9cacc5',3)+path('M-8 -42H8L5 -32H-5Z','#7891b2')+line('M-6 -39H6','#ffdf86',4));
}
// Open-front terminal. The common walls, floor and fascia enclose both
// workspaces, with a clear corridor between their independently routed ports.
function terminal(roles){
 if(!roles.length)return '';
 const high=Math.min(...roles.map(r=>r.y))-211;
 const low=Math.max(...roles.map(r=>r.y+(r.lead?115:97)));
 const y=Math.max(14,high),h=low-y;
 const desk=roles.some(r=>/操控员/.test(r.name))&&!roles.some(r=>/遥控站/.test(r.name));
 const inside=path('M14 40L74 16H238V'+(h-31)+'L210 '+h+'H14Z','#e4eafa','#c4d1e8',2)+
  rep(floor((h-121)/37),i=>line('M19 '+(115+i*37)+'l238 -95','#d3dfef',1))+
  rect(74,24,164,83,1,'#afc9ec')+
  rep(5,i=>rect(80+31*i,33,27,65,0,i%2?'#d5e9fd':'#c6e0f7'))+
  line('M77 77H238M77 106H238',white,4)+
  path('M14 39L74 15V107L14 131Z','#9db7dc')+
  path('M14 39H22V'+h+'H14Z','#839fc8')+
  path('M14 '+h+'H209L272 '+(h-31)+'v14L209 '+(h+14)+'H14Z','#bbcee6')+
  line('M14 '+h+'H209L272 '+(h-31),white,4)+
  rep(floor((h-65)/66),i=>line('M25 '+(88+i*66)+'v32','#fff',3));
 const sign=path('M8 20L73 -6H275L211 20Z',white,'#b8cde5',2)+
  path('M211 20L275 -6V25L211 51Z','#303c82')+rect(8,20,203,31,1,B)+
  rep(3,i=>rect(21+i*6,38-i*4,3,6+i*4,1,'#a6e4e4'))+
  label(116,44,'航站点',23,white,650)+line('M20 54H203','#76cdc5',3);
 const equipment=desk?roles.filter(r=>/操控员/.test(r.name)).map(r=>
  at(106,r.y-y-122,rect(-48,-15,96,30,7,white,'stroke="#b0c5e4" stroke-width="1.5"')+
   label(0,7,'遥控站',21,B,650))).join(''):'';
 const rail=roles.length>1?at(0,roles.at(-1).y-y-167,
  path('M25 9H202L253 -12V-1L202 20H25Z','#aec4e1')+
  path('M25 -8H202L253 -29V-12L202 9H25Z','#f7fbfe')+
  line('M30 5H202L253 -16','#6c9cd4',3)+foliage(51,-4,.56)):'';
 return at(13,y,group('scale(.9 1)',inside+rail)+group('scale(.87 1)',sign)+equipment,1,'data-terminal="1"');
}
function sceneTitle(m,mini){
 const text=m.action==='recenter'?'返回中管道':phaseTitles[m.phase];
 if(!text||mini)return '';
 const w=58+23*text.length;
 const heading=m.corridor?at(858,37,label(-23,7,'航向',22,muted,600)+
  group('rotate('+(Math.atan(slope)*180/Math.PI)+')',line('M5 0H57',B,4)+path('M43 -9L64 0L43 9Z',B))):'';
 return heading+at(598,36,rect(-w/2,-21,w,42,21,white,'stroke="#c1d2ea" stroke-width="1.8"')+
  dot(20-w/2,0,5.6,/迫降|紧急|告警/.test(text)?'#dd8054':teal)+label(9,8,text,23,N,650));
}
function peak(x,y,k){
 return at(x,y,shade(0,-14,123,40)+path('M-112 -18L-19 -140L98 -27L12 6Z','#a2d2cc')+
 path('M-19 -140L98 -27L12 6Z','#66a9ad')+path('M-112 -18L-50 -54L-19 -140L-5 -64L12 6Z','#85bdb7')+
 path('M-19 -140L23 -99L-5 -108L-12 -90L-30 -104L-51 -97Z','#e9f5f3'),k);
}
// Keep the moving ground legible behind the fixed message endpoints.
function avenue(d){
 return line(d,white,25)+line(d,'#cbd2db',18)+line(d,white,1.8,'stroke-dasharray="9 11"');
}
function park(x,y,k=1){
 return at(x,y,prism(0,35,112,94,4,'#d6eacb','#c4dabb','#bbd1b0')+
  line('M-73 -1H95M0 29L1 -41','#fffdf5',4)+
  rep(5,i=>fir(-59+i*29,-8+Math.abs(i-2)*2,.42+(i%3)*.095)),k);
}
function cropFields(x,y,k){
 const plot=(a,b,c)=>at(a,b,path('M0 0L-85 -34L0 -68L85 -34Z',c)+
  rep(5,i=>line('M'+(-66+13*i)+' '+(-33+5.2*i)+'l65 -26','#fff',2,fade(.6))));
 return at(x,y,plot(0,-74,'#d5e3b8')+plot(-94,-37,'#eddfb5')+
  plot(94,-37,'#e2eac9')+plot(0,0,'#c4dbb3')+
  rep(4,i=>fir(-98+23*i,-29+i*9.2,.45+i%2*.15)),k);
}
function city(x,y,k){
 return at(x,y,hall(3,-22,.55,10)+hall(77,-40,.51,6)+hall(147,-16,.51,12)+hall(-38,-11,.42,5)+
  hall(43,21,.66,7)+hall(122,39,.54,4)+gardens(195,2,.56)+gardens(-32,15,.45),k);
}
function rollingHills(){
 return path('M0 396L395 198L585 274L1145 50V0H0Z','#deebd5')+
   path('M63 849L821 545L1068 645L1290 555V900H77Z','#d7e9ce')+
   rep(5,i=>peak(330+135*i,177-i%2*13,.35+.125*(i%3)))+
   rep(11,i=>fir(225+i*67,212-i*11+21*(i%2),.48+.19*(i%3)))+
   rep(12,i=>fir(485+i*47,695-i*13+17*(i%3),.52+.17*(i%3)));
}
function outskirts(){
 return cropFields(667,698,.93)+cropFields(906,599,.84)+
  park(371,555,.64)+hall(404,586,.41,2)+hall(453,563,.36,3)+
  rep(5,i=>fir(733+i*31,572-i*12.4,.51+i%2*.15));
}
function district(world,land){
 const has=k=>world.cast.some(r=>r.slot===k);
 const apron=world.cast.find(r=>r.slot==='apron');
 const rooms=world.cast.filter(r=>r.indoor).sort((a,b)=>a.y-b.y);
 const port=['port','arrival','refuge'].includes(land), meadow=land==='meadow';
 const edge='M16 275L155 114L540 73L925 114L1064 275V511L920 669L540 744L160 669L16 511Z';
 const frame=shade(540,501,535,281)+
 path('M16 511L160 669L540 744L920 669L1064 511V531L920 689L540 764L160 689L16 531Z','#c7d4e9')+
 path('M540 744L920 669L1064 511V531L920 689L540 764Z','#a7b9d9')+path(edge,'#e9eff8','#cfdbec',2);
 const grid=rep(15,i=>line('M'+(i*91-530)+' 150l1230 632M'+(i*91-325)+' 790l1250 -647','#c9d6e9',1.25));
 const forest=['valley','refuge','ridge','meadow'].includes(land);
 let floor=rect(-128,-60,1370,980,0,forest?'#f2f7ea':'#f1f5fb')+group('',grid,fade(.24));
 let vista='',detail='';
 if(port){
  floor+=line('M31 468L540 672L1090 452M25 366L539 160L1110 388',white,21)+
   line('M31 468L540 672L1090 452M25 366L539 160L1110 388','#dee6f3',14);
  if(land==='refuge')floor+=rollingHills();
  else if(land==='arrival'){floor+=park(337,561,.67)+park(716,620,.69)+hall(789,604,.43,3);vista+=city(691,169,.6)}
  else{
   if(!has('ne'))vista+=gardens(860,175,.83);
   if(!has('se')&&has('east'))vista+=hangar(852,584,.61);
   if(!has('east'))vista+=hangar(952,401,.65);
  }
  vista+=at(546,162,hall(-31,9,.55,3)+at(43,4,tower(),.63),artScale);
  if(!has('gate'))vista+=gardens(527,671,.56);
  detail+=apronLight(apron.x-145,apron.y+60)+apronLight(apron.x+145,apron.y+60)+at(apron.x,apron.y+3,pad(.74*artScale));
 }else if(forest){
  floor+=rollingHills();
  if(land==='valley')floor+=cropFields(437,635,.82)+cropFields(704,632,.81)+hall(783,548,.39,2);
  else if(land==='ridge')floor+=peak(708,672,.88)+peak(630,671,.56)+park(394,567,.64);
  else floor+=path('M217 416L603 262L948 400L562 555Z','#d8ecd5')+
   rep(7,i=>fir(312+i*36,594+i*14,.64+(i%2)*.25))+rep(6,i=>fir(856+i*22,299+i*9,.56+(i%2)*.21));
 }else if(land==='suburb'){floor+=outskirts()+gardens(493,149,.88);vista+=move('groundScroll',city(691,170,.6))}
 else{
  if(land!=='traffic')vista+=move('groundScroll',city(568,161,.50));
  floor+=avenue('M122 789L1097 399M-6 366L1094 806')+
   park(732,603,.48)+city(342,609,.53)+gardens(712,673,.54);
  if(land!=='traffic')floor+=hall(891,560,.53,7);
 }
 if(!port&&!meadow){
  const cloud=(x,y,k)=>at(x,y,oval(0,7,78,15,white)+oval(-25,0,36,22,white)+oval(10,-6,36,29,white)+oval(46,4,26,18,white),k,fade(.84));
  detail+=move('mist',land==='traffic'?cloud(852,183,.65)+cloud(363,522,.51):
   cloud(757,219,.72)+cloud(383,476,.62)+cloud(812,567,.63));
 }
 const top='<clipPath id="@terrain">'+path(edge,white)+'</clipPath>'+
 '<g clip-path="url(#@terrain)">'+move('groundScroll',floor)+'</g>'+line(edge,'#cad7e8',1.7)+
 line('M16 511L160 669L540 744L920 669L1064 511',white,4);
 return frame+top+vista+detail+terminal(rooms)+
 rep(Math.round((world.height-790)/223),i=>at(540,931+223*i,rect(-519,-163,1038,205,32,'#e9eff7')+line('M-518 -8H518','#b8c7dc',25)+line('M-518 -8H518',white,2,dash)));
}

function hangar(x,y,k){
 return at(x,y,shade(0,-6,139,45)+prism(0,-50,100,90,56,white,'#d5e2f5','#a5bfdd')+
  group('matrix(1 .40 0 1 -84 -79)',rect(0,0,74,47,2,'#8ca7d3')+rep(5,i=>line('M2 '+(3+i*9)+'H72','#bcd0e7',4)))+
  prism(0,-57,102,94,9,white,cobalt,'#455d9e')+rep(5,i=>line('M'+(-76+i*16)+' '+(-88+i*6.4)+'l82 -33','#d8e4f7',4))+
  rep(5,i=>line('M'+(10+i*17)+' '+(-38-i*6.8)+'v16','#6087bd',10))+cones(-88,4),k);
}
function otherAircraft(){
 return shade(6,15,104,23)+move('float',at(0,-75,
 path('M-108 -41L-84 -40L-46 -17L64 13Q107 31 86 40Q74 48 44 38L-67 -5Z','#6b8dbf')+
 path('M-97 -38L-71 -27L-48 -20L72 12Q120 31 87 36Q65 39 39 27L-59 -7Z',white,'#829ccc',2)+
 path('M-43 -14L-84 -62L-104 -69L-91 -31Z',cobalt)+path('M-12 -4L53 -55L79 -54L26 3L7 14L-62 42L-86 37Z','#bbcde9','#6383b1',2)+
 path('M62 11L84 18L75 23L57 17Z',N)+rep(4,i=>dot(-33+i*10,-8+i*3,2.6,N)),1.14));
}
function cabinView(r,m,active){
 const tone=active?(m.self||m.directed?teal:r.id===m.fromId?B:M):'#879ec8';
 const inCall=m.action==='call', voice=m.action==='voice'&&active&&!m.lost&&/发话|语音|舱内需求通话/.test(m.title);
 const receiving=m.toId===r.id;
 const seated=m.seated||m.action==='sit';
 const wall=path('M-121 -47L-38 -169L113 -129L119 -8L14 24L-119 -10Z','#d9e6fa')+
   group('matrix(.98 .27 0 1 45 -108)',rect(-32,-41,69,83,24,white)+rect(-26,-35,57,71,20,'#8cb4df')+
    path('M-25 -5Q-15 -20 0 -9Q20 -10 30 4V20H-25Z','#f6fbff')+path('M-25 9L12 2L30 11V28H-25Z','#9fbbdc'))+
   path('M-114 -7L13 -44L130 -15L69 57L-98 57Z','#aebfdc')+
   path('M-119 -48L-91 -164L-48 -169L-75 -12L-109 13Z','#eef4ff');
 const chair=prism(-26,-19,47,40,17,'#acbada','#6476a3','#536692')+
   line('M-48 -48L-61 -111','#52618d',31)+line('M-42 -53L-55 -111','#8292bd',23);
 const occupant=seated?at(-20,31,person('乘员',m.intercom?'phone':'seat'),1.06)+
   path('M-63 -46L-10 -33L-9 -20L-59 -32Z','#36466d')+line('M-59 -47L-9 -34','#aec4de',6):
   at(0,13,person('乘员'),.95);
 const device=group('matrix(.95 .24 0 1 26 -71)',
    rect(-16,-12,47,48,7,'#556588')+rect(-15,-15,46,47,7,white)+
    rect(-10,-10,36,35,5,'#24375b')+dot(8,7,10,inCall?M:'#7393c0')+
    line('M5 2q-4 6 7 10',white,2.5)+
    (inCall?move('request',dot(8,7,15,'none','stroke="'+M+'" stroke-width="3"')):''));
 const arm=m.intercom?at(-32,-95,group(inCall?'':'rotate(17)',
   line('M0 0L19 26','#b14883',14)+at(19,26,group(inCall?'':'rotate(36)',
   line('M0 0H30','#a73c79',12)+line('M30 0h10','#f6b58f',9)+line('M39 0h8','#ffcca8',5),inCall?'data-m="finger"':'')),
   inCall?'data-m="dialArm"':'')):'';
 const wave=voice?at(31,-110,group(receiving?'translate(20 0) scale(-1 1)':'',move('voice',rep(3,i=>line('M'+i*8+' '+(-6-i*5)+'q'+(8+i*4)+' '+(6+i*5)+' 0 '+(12+i*10),teal,4))))):'';
 const border=dot(0,0,112,'#d7e4fa','stroke="white" stroke-width="12"')+
   dot(0,0,111,'none','stroke="'+tone+'" stroke-width="'+(active?6:3)+'"');
 const scene='<clipPath id="@inside"><circle r="107"/></clipPath>'+
   '<g clip-path="url(#@inside)">'+at(0,75,wall+chair+occupant+(m.intercom?device:'')+arm+wave)+'</g>';
 const head=rect(-53,-127,106,37,16,tone)+label(0,-101,'舱内',25,white,650);
 return at(0,-91,border+scene+head,1,'data-cabin="'+(seated?'seated':'inside')+'"');
}
function cabinDetail(m){
 if(!m.inCabin||m.action==='exit')return m;
 const cast=m.world.cast.map(r=>{
  if(!passenger(r.name))return r;
  const big=r.slot==='east'&&m.world.cast.length<=3;
  const x=big?898:r.x,y=big?445:r.y,scale=big?1.42*artScale:r.scale*1.12;
  return {...r,cabin:true,x,y,scale,cy:y-91*scale,ly:y+34*scale+27,radius:112*scale};
 });
 return {...m,world:{...m.world,cast}};
}
function magnifier(m){
 const guest=m.world.cast.find(r=>r.cabin);
 if(!guest)return '';
 const plane=m.world.cast.find(r=>r.craft);
 const x=guest.x,y=guest.cy,R=guest.radius-2;
 // The two edges are tangents to the enlarged view, never message arrows.
 const a=plane.x+6*artScale,b=plane.y-69-10*artScale-72*m.level;
 return '<path data-m="lens" data-detail="'+[a,b,x,y,R].join(' ')+'" fill="#c4d2f0" fill-opacity=".52" stroke="#97add2" stroke-width="2"/>';
}
function fieldStation(m){
 const remote=!['arrival','refuge','port'].includes(landscape(m.phase));
 return shade(4,2,123,42)+prism(0,37,127,125,10,'#edf4fa')+
  (remote?at(-12,-20,pad(.35)):prism(-25,-6,54,62,6,'#c7dedc')+rep(3,i=>apronLight(-76+i*34,-18+i*13)))+
  line('M39 -10V-142',muted,4)+move('windsock',path('M40 -141L111 -129V-112L40 -119Z','#ed865f')+
  line('M59 -136V-120M86 -133V-117',white,9))+cones(28,28);
}

function crew(role,busy){
 let worker=/地勤|维修|应急/.test(role),guest=/乘员/.test(role);
 let props=role.includes('主管')?at(-49,-16,foliage(0,0,1.3)):guest?line('M40 -45v-18h13v19',muted,4)+rect(31,-46,31,44,6,'#5974c6')+line('M40 -35v25m8 -24v25','#93ade8',3)+dot(38,0,3.7,N)+dot(57,0,3.7,N):
 worker?prism(-46,-36,42,46,44,'#fff','#94aed6','#657fb6')+prism(-46,-39,44,48,7,white,cobalt,N)+rep(2,i=>line('M-82 '+(-36+13*i)+'l28 11',white,3)):
 at(-52,-11,foliage(0,0,1.14));
 if(role==='应急保障团队')props=at(-54,-19,person(role),.84)+at(50,-9,person(role),.89);
 return shade(0,0,99,21)+props+at(0,0,person(role,busy?'reach':'stand'),1.02);
}

function locationArt(r,m){
 const active=r.id===m.fromId||(!m.lost&&r.id===m.toId);
 const act=active?m.action:'', role=r.name;
 if(r.craft){
  const flying=flightActs.has(act)?act!=='rotorCheck':m.airborne;
  const board=['board','exit'].includes(m.action);
  const hatch=board?'open':act==='unseal'||act==='seal'?act:m.openDoor?'open':'';
  const scan=act==='rotorCheck'?rep(6,i=>at([-96,50,-179,161,-84,115][i],[-116,-116,-90,-90,-71,-71][i],
    oval(0,0,55,27,'#d59fed','stroke="'+M+'" stroke-width="4"'),1,'data-m="zone'+i+'"')):'';
  const wash=act==='thrust'?rep(4,i=>at(-139+90*i,-63,move('wash',line('M0 0v50m-6 -8l6 9 6 -9','#7692c3',4,dash)))):'';
  return move('shadow',shade(0,0,175,39))+wash+move('air',air(flying,hatch,board?m.action:m.inCabin?(m.seated||m.action==='sit'?'seat':'inside'):'')+scan);
 }
 if(/操控员|签派员|维护升级终端|遥控站/.test(role))return at(0,-3,consoleUnit(role,act),.78);
 if(/服务站|服务器|仓库|补能/.test(role))return at(0,-2,system(role),role.includes('云')?.66:.77);
 if(/其他空域/.test(role))return otherAircraft();
 if(r.cabin)return cabinView(r,m,active);
 if(/起降场/.test(role))return fieldStation(m);
 if(/局方|空域属地|环境|导航系统|运营方|^高域$/.test(role))return at(0,-2,building(role),.81);
 if(passenger(role)&&['board','exit'].includes(act))return move('walker',shade(0,2,50,11)+person(role,'walk',act==='exit'));
 const left=r.x>540;
 return group(left?'scale(-1 1)':'',crew(role,active));
}
function roleCaption(r,m,mini){
 const src=r.id===m.fromId,dst=r.id===m.toId,active=src||dst;
 const tone=active?(m.directed||m.self?teal:src?B:m.lost?'#a03a46':M):N;
 const w=r.width,h=43;
 if(mini)return '';
 const tag=r.reference?'参照':!active||m.self?'':m.directed?(src?'执行':'对象'):
  m.lost?(src?'发':'目标'):src?'发':'收';
 const pin=src?54:0;
 const l=tag?tag.length*23+12:0;
 const total=w+(r.reference?0:l);
 const half=(total+pin)/2;
 const x=Math.min(1074-half,Math.max(half+6,r.x)),y=r.ly;
 const pt=Math.min(25,(w-24-(r.reference?64:0))/[...r.name].reduce((k,c)=>k+(/[ -~]/.test(c)?.61:1),0));
 const plate=rect(-total/2,-h/2+3,total,h,10,'#6c85ac',fade(.2))+
 rect(-total/2,-h/2,total,h,10,active?tone:white,'stroke="'+(active?tone:'#c5d3eb')+'" stroke-width="2"')+
 label(-l/2,8.5,r.name,pt,active?white:tone,650).replaceAll('@','&#64;')+
 (tag?line('M'+(total/2-l-5)+' -12v24',active?'#ffffff88':'#ced8e9',1.8)+label(total/2-l/2-2,7.5,tag,20,active?white:muted,600):'');
 const lead=r.lead?rect(-56,20,112,32,7,'#e6e7ff','stroke="#c4cbfa" stroke-width="1.5"')+label(0,43,'主执行者',21,B,650):'';
 const badge=!src?'':at(-total/2-1,0,dot(0,0,25,M,'stroke="white" stroke-width="3"')+
   label(0,m.num>=100?7:9,m.num,m.num>=100?21:26,white,700),1,'data-step-pin="'+m.num+'"');
 return at(x,y,lead+at(pin/2,0,plate)+badge,1,'data-caption="'+safe(r.id||'reference').replaceAll('@','&#64;')+'"');
}
function halo(r,m){
 const src=r.id===m.fromId,dst=r.id===m.toId;
 if(!src&&!dst)return '';
 if(r.cabin||r.craft&&m.corridor)return '';
 if(dst&&m.lost)return '';
 const tone=m.self||m.directed?teal:src?B:M,rx=r.craft?155:122*r.scale, ry=r.craft?54:44*r.scale;
 const pulse=shape=>dst&&m.directed?'':move(src?'emit':'arrive',shape);
 if(r.craft&&!['port','arrival','refuge'].includes(landscape(m.phase))){
  const arc='M-106 -8Q-110 18 0 18T106 -8';
  return at(r.x,r.y+6,line(arc,white,8)+line(arc,tone,4)+
    pulse(at(0,7,line(arc,tone,3),1.15)),artScale);
 }
 return at(r.x,r.y+8,oval(0,0,rx+7,ry+4,tone,'fill-opacity=".09" stroke="#fff" stroke-width="8"')+
 oval(0,0,rx+7,ry+4,'none','stroke="'+tone+'" stroke-width="5"')+
 pulse(oval(0,0,rx+17,ry+11,'none','stroke="'+tone+'" stroke-width="5"')));
}
// Route only the current exchange. Inflate the printed labels as obstacles and
// use a visibility graph so a transfer never looks like a stop at a third actor.
function connects(a,b,box){
 const [x,y,X,Y]=box;
 let min=0,max=1;
 for(const [u,d,lo,hi] of [[a[0],b[0]-a[0],x,X],[a[1],b[1]-a[1],y,Y]]){
   if(!d){if(u<=lo||u>=hi)return false;continue;}
   const q=(lo-u)/d,t=(hi-u)/d;
   min=Math.max(min,Math.min(q,t));max=Math.min(max,Math.max(q,t));
   if(max-min<.00001)return false;
 }
 return true;
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function signalRoute(m){
 const cast=m.world.cast;
 const A=cast.find(r=>r.id===m.fromId),Z=cast.find(r=>r.id===m.toId);
 const middle=r=>[r.x,r.cy-(r.craft?72*m.level:0)];
 const a=middle(A),z=middle(Z),blocks=[];
 for(const r of cast){
  if(r.indoor&&/操控员/.test(r.name))blocks.push([r.x-60,r.y-162,r.x+86,r.y-88]);
  const w=r.width/2+(r===A?69:r===Z?46:28)+((m.directed||m.lost)&&(r===A||r===Z)?12:0);
  blocks.push([r.x-w,r.ly-51,r.x+w,r.ly+(r.lead?81:51)]);
  // A path that approaches a person from behind must go around the face as well.
  if(!r.cabin&&/乘员|地勤|维修员|维修主管|飞行主管|应急/.test(r.name)){
   const h=r.y-154*r.scale;
   blocks.push([r.x-43,h-40,r.x+43,h+40]);
  }
  if(/操控员|签派员/.test(r.name)){
   const x=r.x-58*r.scale,y=r.y-113*r.scale;
   blocks.push([x-38,y-36,x+38,y+36]);
  }
  if(r!==A&&r!==Z){
   const d=r.cabin?r.radius:r.craft?163*artScale:/乘员|地勤|主管|维修员/.test(r.name)?59*artScale:106*r.scale;
   blocks.push([r.x-d,r.y-(r.craft?(m.airborne?298:227):167*r.scale),r.x+d,r.y+11]);
  }
 }
 const stationTop=Math.min(...cast.filter(r=>r.indoor).map(r=>r.y));
 if(isFinite(stationTop))blocks.push([31,stationTop-219,195,stationTop-137]);
 const clear=(u,v)=>!blocks.some(box=>connects(u,v,box));
 let points=[a,z];
 if(!clear(a,z)){
  const verts=[a,z];
  for(const [l,t,r,b] of blocks)for(const x of [l,r])for(const y of [t,b]){
   if(x>17&&x<1063&&y>=18&&y<m.world.height-18&&clear([x,y],[x,y]))verts.push([x,y]);
  }
  const cost=verts.map(()=>Infinity),done=new Set(),prev=[];cost[0]=0;
  while(done.size<verts.length){
   let i=-1;
   for(let j=0;j<verts.length;j++)if(!done.has(j)&&cost[j]<(i<0?Infinity:cost[i]))i=j;
   if(i<0||i===1)break;
   done.add(i);
   verts.forEach((v,j)=>{
    if(done.has(j))return;
    const c=cost[i]+dist(verts[i],v)+19;
    if(c<cost[j]&&clear(verts[i],v)){prev[j]=i;cost[j]=c}
   });
  }
  if(prev[1]!=null){
   points=[];for(let j=1;j!=null;j=prev[j])points.unshift(verts[j]);
  }
 }
 function trim(i,j,r){
  const p=points[i],q=points[j],d=dist(p,q)||1;
  // End the shaft at the visible object, not at the outside of its halo.
  const inset=r.cabin?r.radius+6:r.craft?53*artScale:/乘员|地勤|维修员|主管/.test(r.name)?28*artScale:54*r.scale;
  const cut=m.lost&&r===Z?Math.min(d*.43,inset+38):Math.min(d*(r.cabin?.48:.23),inset);
  return [p[0]+(q[0]-p[0])*cut/d,p[1]+(q[1]-p[1])*cut/d];
 }
 points[0]=trim(0,1,A);
 points[points.length-1]=trim(points.length-1,points.length-2,Z);
 const a0=points[0],b=points.at(-1),v=points.at(-2);
 const angle=Math.atan2(b[1]-v[1],b[0]-v[0])*180/Math.PI;
 let d='M'+a0.join(' ');
 for(let i=1;i<points.length-1;i++){
  const k=points[i];
  const toward=p=>p.map((c,j)=>k[j]+(c-k[j])*Math.min(.3,18/(dist(k,p)||1))).join(' ');
  d+=' L'+toward(points[i-1])+' Q'+k.join(' ')+' '+toward(points[i+1]);
 }
 d+=' L'+b.join(' ');
 return {d,start:a0,end:b,angle};
}
const routes=new WeakMap(),terrain=new WeakMap();

// One continuous shot. Speech direction depends on the actual neighbouring
// messages in this operand, not the reused action ID or an assumed layout.
function stageAction(m,rows){
 const s=m.title||'',prev=rows[m.i-1],next=rows[m.i+1];
 const role=id=>m.world.cast.find(r=>r.id===id);
 const speech=/舱内需求通话|乘员需求通报|回应乘员需求|操控员回应语音|传递通话语音|判读乘员需求/.test(s);
 if(m.lost)return {kind:'lost',caption:'未送达'};
 if(speech){
   let a=role(m.fromId),b=role(m.toId),kind='voice';
   if(m.self&&/传递通话语音/.test(s)){
     if(!prev||!next||prev.self||next.self||prev.toId!==m.fromId||next.fromId!==m.fromId||
        prev.context!==m.context||next.context!==m.context||prev.lost||next.lost||
        !/通话|回应乘员/.test(prev.title)||!/通报|回应语音/.test(next.title))return null;
     a=role(prev.fromId);b=role(next.toId);kind='relaySpeech';
   }else if(m.self)kind=/判读/.test(s)?'listen':'speak';
   if(a&&b)return {kind,back:kind==='speak'||(!m.self&&/回应/.test(s))||(kind==='relaySpeech'&&passenger(b.name)),
     sign:a.x>b.x?-1:1,caption:({listen:'听取需求',speak:'语音回应',relaySpeech:'机内转送',voice:m.dash?'回传语音':'传送语音'})[kind]};
 }
 if(!m.self)return {kind:'transfer',caption:m.directed?'执行动作':m.status||(/指令/.test(s)?'发出指令':/请求/.test(s)?'发出请求':'传递信息')};
 if(flightActs.has(m.action)||['board','exit','unseal','seal','sit','call'].includes(m.action))return null;
 const types=[
   [/^切换至备降飞行计划/,'reroute','切换计划'],
   [/^指定备降点|^选择.*(?:着陆|备降)点/,'point','选定位置'],
   [/^显示.*待选备降点/,'options','显示候选点'],
   [/^建立应急通话通道/,'connect','建立通道'],
   [/^回收应急通话状态/,'disconnect','回收状态'],
   [/^(?:接收|收到|受理)/,'receive','接收处理'],
   [/^(?:向.*发出|发起|提交|发出|发送|经.*传送)/,'issue','发出'],
   [/^(?:记录|存储|保存|归档|写入)/,'store','记录'],
   [/^(?:采集|读取|获取)/,'read','采集信息'],
   [/^(?:核对|校验|检查|判断|判读|评估|复核|校核|比对|确认)/,'review','核查'],
   [/^(?:停止|中止|终止).*计划/,'stopPlan','停止计划'],
   [/^暂停.*任务/,'pausePlan','暂停任务']
 ];
 const type=types.find(([re])=>re.test(s));
 if(type)return {kind:type[1],caption:type[2]};
 if(m.action==='review')return {kind:'review',caption:'核查'};
 return null;
}
function soundShape(v){
 const heights=v.back?[8,17,30,17,10,20,8,11,5]:[6,10,16,9,19,32,21,11,6];
 return at(0,0,rep(heights.length,i=>rect(i*5-22,-heights[i]/2,3.6,heights[i],1.8,v.back?M:B)),1,'data-speech="'+(v.back?'reply':'request')+'"');
}
function inlineAction(r,m){
 const v=m.visual;
 if(!v||r.cabin)return '';
 // Local aircraft relay: the same packet enters from the last sender's
 // side and exits toward the next receiver. No external message is added.
 if(v.kind==='relaySpeech'){
   const c=v.back?M:B;
   const background=rect(-135,-26,270,55,27,white,'stroke="#bdc9e2" stroke-width="2"')+
      line('M-103 1H103','#d8e5f3',6)+rep(3,i=>line('M'+(64+15*i)+' -8l9 9 -9 9',c,4));
   const packet=move('voiceRoute',rect(-35,-23,70,46,19,v.back?'#f9e4f1':'#e1e7ff')+group('scale('+v.sign+' 1)',soundShape(v)));
   return at(r.x,r.cy+62,group('scale('+v.sign+' 1)',background+packet),.95,'data-operation="relaySpeech"');
 }
 const c=teal,light='#dce9f6',blue='#555bbc';
 let shape='',note=v.caption;
 const sheet=(x,y,w=40)=>rect(x,y,w,44,4,'#edf3ff','stroke="#6578a6" stroke-width="2"')+
   rep(3,i=>rect(x+6,y+9+i*10,w-(i===2?19:12),4,2,i===1?blue:'#8197be'));
 const packet=rect(-17,-12,34,24,4,blue)+line('M-14 -8L0 3 14 -8',white,2.8);
 const tray=line('M-25 8V20H25V8',c,5);
 const plan=line('M-39 16L-13 -4L14 10L39 -14','#889cb9',3.4,dash)+dot(-39,16,5,blue)+dot(39,-14,5,blue);
 switch(v.kind){

 case 'listen':case 'speak':{
   const listen=v.kind==='listen';
   const gear=listen?line('M-41 0a15 16 0 0 1 30 0M-40 -2V12M-12 -2V12',blue,5):
     rect(-31,-18,12,25,6,M)+line('M-37 -5v3a12 12 0 1 0 24 0v-3M-25 10v8M-33 18h16',M,3);
   shape=gear+move(listen?'heard':'spoken',at(17,0,soundShape(v),.87));break;
 }
 case 'connect':case 'disconnect':{
   const close=v.kind==='connect';
   shape=move(close?'joinA':'partA',rect(-33,-12,29,24,5,blue)+rect(-6,-6,10,12,2,blue))+
     move(close?'joinB':'partB',rect(4,-12,29,24,5,c));break;
 }
 case 'read':
   shape=rep(6,i=>rect(-40+i*14,16-[13,22,14,35,22,31][i],9,[13,22,14,35,22,31][i],2,i%2?blue:'#94b8da'))+
     move('probe',rect(-6,-25,12,48,3,'#66c8bd',fade(.42))+line('M0 -24V23',c,3));break;
 case 'review':
   shape=sheet(-43,-22)+sheet(3,-22)+move('compare',rect(-47,-4,94,9,3,'#96e1d2',fade(.72))+line('M-46 0H46',c,3));break;
 case 'store':
   shape=sheet(-13,-20,37)+move('fileDrop',sheet(-25,-21,37))+path('M-38 1H35L29 24H-32Z',blue)+rect(-19,8,36,5,2,white);break;
 case 'issue':case 'receive':
   shape=tray+move(v.kind==='issue'?'launch':'collect',at(0,-3,packet,.88));break;
 case 'point':case 'options':case 'reroute':
   shape=plan+dot(23,19,5,c)+dot(-10,-18,5,c);
   if(v.kind==='reroute')shape+=move('newPlan',line('M-39 16L-13 -4L23 19',c,4,'stroke-dasharray="80 90"'))+move('pinpoint',dot(23,19,10,'none','stroke="'+c+'" stroke-width="3"'));
   else if(v.kind==='point')shape+=move('selectSite',dot(0,0,12,'none','stroke="'+c+'" stroke-width="3"')+line('M-18 0h9M9 0H18M0 -18v9M0 9v9',c,3));
   else shape+=move('pinpoint',dot(-10,-18,10,'none','stroke="'+c+'" stroke-width="3"')+dot(23,19,10,'none','stroke="'+c+'" stroke-width="3"'));break;
 case 'stopPlan':case 'pausePlan':
   shape=plan+move('pinpoint',dot(0,0,21,blue)+(v.kind==='stopPlan'?rect(-9,-9,18,18,2,white):rect(-9,-10,6,20,1,white)+rect(3,-10,6,20,1,white)));break;
 default:return '';
 }
 // Score nearby spaces in world coordinates. Prefer the same side for a
 // whole action sequence, keeping the actor and the contact label free.
 const y=r.cy,x=r.x,k=r.craft?.98:Math.min(1,r.scale+.2);
 const sign=x>540?-1:1;
 const sites=[[sign*147,32],[-sign*147,32],[sign*131,-75],[-sign*131,-75],[0,-149],[sign*185,75]].map(([dx,dy],i)=>{
   const X=Math.max(72,Math.min(1008,x+dx)),Y=Math.max(75,Math.min(m.world.height-72,y+dy));
   let score=i;
   for(const a of m.world.cast){
     const width=a.radius||a.width/2||93;
     if(Math.abs(X-a.x)<width+60*k&&Math.abs(Y-a.cy)<(a.radius||73)+46*k)score+=a===r?8:24;
     if(Math.abs(X-a.x)<145&&Math.abs(Y-a.y-36)<56)score+=15;
   }
   return {X,Y,score};
 }).sort((a,b)=>a.score-b.score);
 const {X,Y}=sites[0],ax=x+(X-x)*.56,ay=y+(Y-y)*.56;
 return line('M'+ax+' '+ay+'L'+X+' '+Y,'#859ac3',2.4)+dot(ax,ay,4,blue)+
   at(X,Y,rect(-60,-44,120,100,14,'#45618b',fade(.13))+rect(-60,-48,120,99,14,white,'stroke="#8ca4cd" stroke-width="2"')+
   at(0,-12,shape)+rect(-59,18,118,32,12,'#e5eefb')+label(0,41,note,20,'#263f72',650),k,'data-operation="'+v.kind+'"');
}

function exchange(m,mini){
 let route=routes.get(m);
 if(!route){route=signalRoute(m);routes.set(m,route)}
 const speech=m.visual?.kind==='voice';
 const {d,start,end,angle}=route, c=speech?(m.visual.back?M:B):m.lost?'#b84050':m.color===G?teal:B;
 return line(d,white,mini?17:11,'opacity=".95"')+
  line(d,c,mini?10:5.4,'data-trace="1" '+(m.dash?'stroke-dasharray="12 13"':''))+
  at(...start,dot(0,0,7.5,c,'stroke="#fff" stroke-width="3"'))+
  (m.directed?'':move('courier',speech?rect(-30,-22,60,44,13,white,'stroke="'+c+'" stroke-width="3"')+soundShape(m.visual):dot(0,0,mini?18:17,white,'stroke="'+c+'" stroke-width="3.2"')+(mini?dot(0,0,12,M):at(0,0,icon(m.action,c),.49))))+
  group('translate('+end.join(' ')+') rotate('+angle+')',m.arrow.endsWith('x')?line('M-10 -10L10 10M-10 10L10 -10',c,6):
   m.arrow.endsWith(')')?line('M-18 -10L4 0L-18 10',c,5):m.arrow.endsWith('>>')?path('M4 0L-18 -10L-14 0L-18 10Z',c,'white',3):'');
}
function selfAction(r,m){
 if(r.cabin||flightActs.has(m.action)||['board','exit','unseal','seal'].includes(m.action))return '';
 const prop=inlineAction(r,m);if(prop)return prop;
 if(r.craft && instrument(m.action)){
  return at(r.x+112,r.cy+86,move('float',instrument(m.action)),.73*artScale);
 }
 const x=r.craft?r.x+127:r.indoor?r.x+126:r.x+(r.x>540?-1:1)*109*r.scale,y=r.craft?r.cy+34:r.cy-61*r.scale;
 return at(x,y,move('float',dot(0,4,35,'#8393ad',fade(.22))+dot(0,0,35,white,'stroke="'+teal+'" stroke-width="3"')+
  icon(m.action,teal)+move('cycle',line('M-41 0A41 41 0 0 1 30 -28',teal,4)+path('M25 -36L38 -20L18 -25Z',teal))),artScale);
}
// A branch choice belongs to the playing timeline, not to previews of its
// siblings in the matrix. Keep only the traversed side past the join.
function bindCorridor(rows,blocks){
 const first=rows.find(m=>m.action==='avoidLeft'||m.action==='avoidRight');
 if(!first)return;
 const fork=first.conditions.findLast(c=>c.type==='alt');
 const join=fork?blocks[fork.id].end+1:first.i+1;
 const back=rows.find(m=>m.action==='recenter')?.i??rows.length;
 const trip={side:0,returned:false};
 for(const m of rows){
  if(landscape(m.phase)!=='traffic')continue;
  const side=m.action==='avoidLeft'?-1:m.action==='avoidRight'?1:0;
  const part=side?'out':m.action==='recenter'?'back':m.i<join?'before':m.i<back?'follow':'after';
  m.corridor={part,side,trip};
 }
}
// Committing the actual step, unlike drawing a matrix tile, remembers an
// evacuation across the optional fragment's join. Seeking back clears it.
function selectPassenger(m){
 const p=m?.passengerTrip;
 if(!p)return;
 if(m.i<=p.leftAt||m.action==='board')p.leftAt=-1;
 if(m.action==='exit')p.leftAt=m.i;
}
function selectCorridor(m){
 if(!m?.corridor)return;
 const {part,side,trip}=m.corridor;
 if(part==='before'||part==='out')trip.side=side;
 if(part!=='after')trip.returned=part==='back';
}
// Axonometric basis. Forward follows the AirCab nose towards the lower
// right. Positive cross-track means aircraft-right, not screen-right.
const slope=.42,lanePitch=130,advance=72,flightGap=41;
function project(along,side){
 return [along-side*lanePitch,slope*(along+side*lanePitch)];
}
function legFor(m){
 const {part,side,trip}=m.corridor;
 if(part==='out')return {from:0,to:side,start:0};
 if(part==='before')return {from:0,to:0,start:0};
 if(part==='back')return {from:trip.side,to:0,start:trip.side?advance:2*advance,unknown:!trip.side};
 if(part==='after'&&trip.returned)return {from:0,to:0,start:2*advance};
 return {from:trip.side,to:trip.side,start:trip.side?advance:0};
}
function lanePoint(leg,t){
 // Continuous forward progress, zero lateral speed on entry and exit.
 const u=leg.from===leg.to?0:t;
 return project(leg.start+advance*u,leg.from+(leg.to-leg.from)*smooth(u));
}
function corridorMap(x,y,leg,mini){
 const body=[],signs=[];
 for(const side of [-1,0,1]){
  const chosen=leg.to===side,ink=chosen?teal:'#596e9d';
  const level=X=>y+slope*(X-x+2*lanePitch*side);
  const X=944,Y=level(X);
  const d='M271 '+level(271)+'L1016 '+level(1016);
  body.push(line(d,white,56,fade(.94)),line(d,chosen?'#c8ede9':'#e1e8f6',50),
   line(d,ink,chosen?3:2,'stroke-dasharray="15 11" opacity=".65" data-lane="'+side+'"'));
  for(const a of [310,455,833]){
   body.push(at(a,level(a),group('rotate('+(Math.atan(slope)*180/Math.PI)+')',
    path('M-12 -10L10 0L-12 10L-6 0Z',ink)),chosen?1.16:.94));
  }
  if(!mini)signs.push(at(X,Y,rect(-57,-20,114,40,11,chosen?teal:white,'stroke="'+ink+'" stroke-width="2"')+
   label(0,8,['左管道','中管道','右管道'][side+1],23,chosen?white:ink,700),1,'data-lane-sign="'+side+'"'));
 }
 function trace(curve){
  // Cubic control points advance in thirds. This is exactly lanePoint(t).
  const knot=(n,side)=>project(curve.start+advance*n/3,side).join(' ');
  const d='M'+knot(0,curve.from)+'C'+knot(1,curve.from)+' '+knot(2,curve.to)+' '+knot(3,curve.to);
  const [sx,sy]=lanePoint(curve,0),[ex,ey]=lanePoint(curve,1);
  return at(x,y,line(d,white,15)+line(d,B,8,'data-course="1"'+(leg.unknown?' stroke-dasharray="10 10"':''))+
   dot(sx,sy,7,white,'stroke="'+B+'" stroke-width="4"')+dot(ex,ey,10,B,'stroke="white" stroke-width="4"'));
 }
 const route=leg.unknown?trace({...leg,start:advance,from:-1})+trace({...leg,start:advance,from:1}):
  leg.from!==leg.to?trace(leg):'';
 return '<g clip-path="url(#@terrain)">'+body.join('')+'</g>'+route+signs.join('');
}
function scene(m,mini,leg){
 const world=m.world;
 if(!terrain.has(world))terrain.set(world,new Map());
 const maps=terrain.get(world),land=landscape(m.phase);
 if(!maps.has(land))maps.set(land,district(world,land));
 let output=maps.get(land)+sceneTitle(m,mini);
 if(leg){
  const craft=world.cast.find(r=>r.craft);
  const x=craft.x-54,y=craft.y-30,[sx,sy]=lanePoint(leg,0);
  output+=corridorMap(x,y,leg,mini);
  // Route any following message to the actual aircraft position.
  const shifted={...craft,x:x+sx,y:y+sy,cy:y+sy-69-flightGap,ly:y+sy+82};
  m={...m,world:{...world,cast:world.cast.map(r=>r===craft?shifted:r)}};
 }
 m=cabinDetail(m);
 output+=magnifier(m);
 const roles=[...m.world.cast].sort((a,b)=>a.y-b.y);
 output+=roles.map(r=>halo(r,m)).join('');
 const translate=(r,content)=>leg&&r.craft?move('traverse',content):content;
 for(const r of roles){
  const active=r.id===m.fromId||(!m.lost&&r.id===m.toId);
  const art=locationArt(r,m);
  const state=active?(m.self?'self':r.id===m.fromId?'from':m.directed?'object':'to'):'idle';
  const frozen=(!active||state==='object')&&!r.craft?art.replace(/data-m="[^"]+"/g,''):art;
  const marker=leg&&r.craft?line('M0 -'+(66+flightGap)+'V0',white,6)+line('M0 -'+(66+flightGap)+'V0',B,2.8,dash)+
   dot(0,0,13,white,'stroke="'+B+'" stroke-width="3" data-projection="1"')+dot(0,0,7,B):'';
  output+=translate(r,at(r.x,r.y,frozen+marker,r.scale,'data-role="'+safe(r.id||'reference').replaceAll('@','&#64;')+'" data-state="'+state+'" opacity="'+(r.reference?.48:active||r.craft?1:.85)+'"'));
 }
 const actor=roles.find(r=>r.id===m.fromId);
 if(!m.self)output+=exchange(m,mini);
 if(m.self||m.directed)output+=selfAction(actor,m);
 return output+roles.map(r=>translate(r,roleCaption(r,m,mini))).join('');
}


let serial=0;
const renderCache=new WeakMap();
function setFrame(ref,p){
 p=sat(p);const {m,groups,spin,bars,tracks}=ref, t=smooth((p-.07)/.84), turn=Math.sin(t*Math.PI), step=t*5*Math.PI;
 // Interpolate between the two recorded poses, including on direct seek.
 // The view tracks the fuselage along a route. Only a manoeuvre moves the ground.
 let airP=m.level+(m.endLevel-m.level)*t,dx=0,scroll=0;
 switch(m.action){
  case 'hover':airP+=.032*Math.sin(2*Math.PI*t);break;
  case 'align':dx=(m.title==='对准着陆点'?-56:42)*(1-t);break;
  case 'approach':dx=m.title==='下降至悬停点'?0:-50*(1-t)**2;break;
  case 'fly':{
   const ramp=m.phase==='climb'?t*t:t;
   scroll=m.phase==='arrival'?0:148*(ramp-.5);
   dx=-94*(ramp-.5);
   airP+=.036*turn;
   break;
  }
  case 'land':if(m.phase==='emergency')dx=109*(1-t)**2;break;
 }

 for(let [e,key,base] of groups){
   let tr='',alpha=1;
   switch(key){
    case 'probe':tr='translate('+(-36+72*t)+' 0)';break;
    case 'compare':tr='translate(0 '+(-17+35*t)+')';break;
    case 'joinA':case 'joinB':case 'partA':case 'partB':tr='translate('+((key.endsWith('A')?-1:1)*12*(key.startsWith('join')?1-t:t))+' 0)';break;
    case 'fileDrop':tr='translate('+(12*(1-t))+' '+(26*t-6)+')';break;
    case 'launch':case 'collect':tr='translate(0 '+(9-25*(key==='launch'?t:1-t))+')';break;
    case 'newPlan':e.setAttribute('stroke-dashoffset',80*(1-t));break;
    case 'selectSite':tr='translate('+(-10+33*t)+' '+(-18+37*t)+')';break;
    case 'pinpoint':alpha=smooth((t-.45)*2);break;
    case 'voiceRoute':tr='translate('+(-92+184*t)+' 0) scale(1 '+(.84+.28*Math.abs(Math.sin(step)))+')';break;
    case 'spoken':case 'heard':tr='translate('+(14*((key==='heard'?1-t:t)-.5))+' 0) scale(1 '+(.85+.28*Math.abs(Math.sin(step)))+')';break;
    case 'groundScroll':tr='translate('+scroll+' '+(-scroll*.4)+')';break;
    case 'traverse':{
     const [x,y]=lanePoint(ref.leg,t),[x0,y0]=lanePoint(ref.leg,0);
     tr='translate('+(x-x0)+' '+(y-y0)+')';break;
    }
    case 'mist':tr='translate('+scroll*.48+' '+(-scroll*.19)+')';break;
    case 'air':tr='translate('+(dx*.53)+' '+(-69-72*airP-(ref.leg?flightGap:0))+') scale('+(.69*artScale)+')';break;
    case 'shadow':tr='translate('+(4+dx*.53)+' 8) scale('+((.82-airP*.26)*artScale)+')';alpha=1-airP*.54;break;
    case 'wash':tr='translate(0 '+24*t+')';alpha=turn;break;
    case 'windsock':tr='rotate('+(7*Math.sin(t*9))+' 40 -133)';break;
    case 'cycle':tr='rotate('+(t*315)+')';break;
    case 'courier':{
     const pt=ref.trace.getPointAtLength(ref.distance*(.06+.85*t));
     tr='translate('+pt.x+' '+pt.y+') scale('+(.56+.44*turn)+')';
     alpha=m.lost?sat((.9-t)*6):.09+.91*Math.min(1,turn*3);break;
    }
    case 'lens':{
     const [a,b,x,y,R]=ref.detail,ax=a+dx*.53,ay=b-72*(airP-m.level);
     const angle=Math.atan2(ay-y,ax-x),arc=Math.acos(Math.min(1,R/Math.hypot(ax-x,ay-y)));
     const edge=u=>[x+R*Math.cos(u),y+R*Math.sin(u)].join(' ');
     e.setAttribute('d','M'+ax+' '+ay+'L'+edge(angle-arc)+'L'+edge(angle+arc)+'Z');break;
    }
    case 'dialArm':tr='rotate('+(17*(1-smooth(t/.48)))+')';break;
    case 'finger':{
     const u=smooth(t/.48);
     tr='rotate('+(36-29*u)+')';break;
    }
    case 'request':tr='translate(8 7) scale('+(1+.43*smooth((t-.46)/.54))+') translate(-8 -7)';alpha=smooth((t-.4)/.16)*(1-.67*smooth((t-.72)/.28));break;
    case 'voice':alpha=.45+.55*Math.abs(Math.sin(3*Math.PI*t));break;
    case 'occupant':alpha=smooth(((m.action==='exit'?1-t:t)-.8)/.16);break;
    case 'walker':{
     const r=m.world.cast.find(r=>r.id===m.fromId);
     const q=m.action==='exit'?1-t:t;
     const apron=m.world.cast.find(r=>r.slot==='apron');
     const x=(apron.x-30-r.x)*q/r.scale,y=((apron.y+17-r.y)*q-21*smooth((q-.74)/.26)-2*Math.abs(Math.sin(step)))/r.scale;
     tr='translate('+x+' '+y+') scale('+(1-.38*q)+')';alpha=1-smooth((q-.78)/.16);break;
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
    case 'emit':case 'arrive':alpha=m.self?.18+.76*turn:key==='emit'?Math.max(0,.95-t*1.75):sat(2*t-1);break;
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
 if(!m){svg.replaceChildren();renderCache.delete(svg);['msg','from','to','phase'].forEach(k=>delete svg.dataset[k]);return;}
 let ref=renderCache.get(svg);
 const trip=m.corridor?.trip;
 const exited=m.passengerTrip?.leftAt>=0&&m.i>m.passengerTrip.leftAt;
 if(!ref||ref.exited!==exited||ref.m!==m||ref.mini!==mini||ref.side!==trip?.side||ref.returned!==trip?.returned||!svg.firstChild){
  let id='ucm'+(++serial)+'_';
  svg.setAttribute('viewBox','0 0 1080 '+m.world.height);
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  svg.dataset.phase=m.phase;svg.dataset.msg=m.num;svg.dataset.from=m.fromId;svg.dataset.to=m.toId;svg.setAttribute('role','img');svg.setAttribute('aria-label',m.tag+' '+m.title+' '+m.actors);
  const leg=trip?legFor(m):null;
  svg.innerHTML=('<defs>'+defs+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+scene(exited?{...m,inCabin:false}:m,mini,leg)+'</g>').replaceAll('@',id);
  let all=s=>[...svg.querySelectorAll(s)];
  ref={m,mini,groups:all('[data-m]').map(e=>[e,e.dataset.m,(e.getAttribute('transform')||'')+' ']),spin:all('[data-spin]'),bars:all('[data-bar]'),tracks:all('[data-track]')};
  ref.exited=exited;ref.leg=leg;ref.side=trip?.side;ref.returned=trip?.returned;
  ref.detail=ref.groups.find(([,key])=>key==='lens')?.[0].dataset.detail.split(' ').map(Number);
  ref.trace=svg.querySelector('[data-trace]');
  if(ref.trace)ref.distance=ref.trace.getTotalLength();
  renderCache.set(svg,ref);
 }
 setFrame(ref,p);
}
// Follow source structure without renumbering messages. Browse/seek still
// exposes every arrow. Continuous play chooses one arm, then joins its parent.
function route(state,from,choice){
 const {track,offset,blocks}=structure(state);
 let k=from<0?0:offset[from]+1;
 // Closing marks at a join can belong to an unvisited sibling. Only
 // interrupt for a break on the path we left (including a note-only arm).
 let entered=track[k-1]?.parents||[];
 if(choice){
  const g=blocks[choice.id];
  const arm=g.arms[choice.skip?0:choice.index];
  entered=track[arm.head].parents;
  if(choice.skip)k=g.after;
  else {entered=entered.concat(arm);k=arm.head+1}
 }
 while(true){
  const closing=track[k-1]?.close||[];
  for(const id of closing){
   const g=blocks[id];
   if(g.type==='break'&&entered.some(a=>a.id===id))return {halt:id};
  }
  const t=track[k];
  if(!t)return {end:true};
  if(t.i!=null)return {i:t.i};
  const a=t.arm,g=blocks[a.id];
  if(a.index&&['alt','critical'].includes(a.type)){k=g.after;continue}
  if(!a.index&&(['alt','opt','break'].includes(a.type)||a.type==='critical'&&g.arms.length>1))return {ask:g.id};
  k++;
 }
}
const navigation=new WeakMap();
function armLabels(el,a){
 const colors=palette[a.type]||palette.rect;
 el.style.setProperty('--arm',colors[0]);el.style.setProperty('--pale',colors[1]);
}
function closeFlow(state){
 const n=navigation.get(state.steps);
 if(n?.dialog){n.dialog.close();n.dialog.remove();n.dialog=null}
}
// The last numbered arrow can still be followed by a note-only decision.
function atEnd(state){
 return navigation.get(state.steps)?.finished===state.i||route(state,state.i).end===true;
}
function forward(state,from,choice){
 const action=route(state,from,choice),n=navigation.get(state.steps);
 if(n)n.finished=action.end||action.halt!=null?state.i:null;
 if(action.i!=null)return action.i;
 if(n){
  n.api.pause();
  if(action.ask!=null)chooseBranch(state,action.ask,null,true);
  else if(action.halt!=null)chooseBranch(state,action.halt,null,false,true);
  else if(choice)chooseBranch(state,choice.id,choice.index,false,true,true);
 }
 return -1;
}
function chooseBranch(state,id,index,deciding=false,finished=false,complete=false){
 const n=navigation.get(state.steps);if(!n)return;
 const steps=state.steps,{blocks}=structure(state);
 const g=blocks[id];if(!g)return;
 if(!deciding&&!finished)n.api.pause();
 closeFlow(state);
 const box=document.createElement('dialog');n.dialog=box;
 box.className='um-choice';armLabels(box,g);
 const title=complete?'本路径已结束':finished?'已到中断条件，停止本次演示':({
  alt:'选择一条互斥路径',opt:'是否演示这段可选活动？',break:'是否满足中断条件？',
  par:'并行活动',loop:'循环活动'
 }[g.type]||'分支活动');
 box.setAttribute('aria-label',title);
 box.innerHTML='<div class="um-choice-top"><b>'+safe(g.type)+'</b><strong>'+title+'</strong><button type="button" aria-label="关闭" class="um-close">×</button></div>'+
 '<div class="um-choice-body"></div>';
 document.body.append(box);
 const body=box.lastElementChild;
 function tag(name,text,css,parent=body){
  const el=document.createElement(name);el.textContent=text;el.className=css;parent.append(el);return el;
 }
 function close(){if(n.dialog===box)n.dialog=null;box.remove()}
 box.querySelector('.um-close').onclick=()=>box.close();
 box.onclose=close;
 box.onclick=e=>{if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}};
 function proceed(option){
  if(state.steps!==steps){box.close();return}
  box.close();close();
  const i=forward(state,-1,option);
  if(i>=0)n.api.run(i);
 }
 if(finished){
  const a=complete?g.arms[index]:g.arms[0];
  tag('strong',a?armTitle(a):'已跳过此段，无后续步骤。','um-result');
  for(const text of a?.notes||[])tag('p',text,'um-note');
  const b=tag('button','返回时序图','um-option');b.onclick=()=>box.close();
 }else{
  if(!deciding&&blocks.length>1){
   const selector=tag('select','','um-select');selector.setAttribute('aria-label','定位分支');
   for(const b of blocks){
    const first=b.arms[0];
    selector.add(new Option((b.id+1)+'　'+controlTitle(first)+'　'+rangeOf({start:b.start,stop:b.end+1}),b.id));
   }
   selector.value=String(g.id);
   selector.onchange=()=>chooseBranch(state,+selector.value);
  }
  const help={
   alt:'选择后只播放这条路径，随后回到汇合点。',
   opt:'执行或跳过整段活动，之后回到主流程。',
   break:'满足条件时结束本次演示，否则继续后续步骤。',
   loop:'按时序图演示一轮。可再次选择重播本轮。',
   par:'各路并行发生，播放器按图中顺序依次讲解。'
  }[g.type];
  if(help)tag('p',help,'um-note');
  for(const a of g.arms){
   const live=(n.m.conditions||[]).some(c=>c.id===id&&a.index===c.index);
   const btn=tag('button','','um-option'+((live&&!deciding||index===a.index)?' is-current':''));
   btn.type='button';btn.dataset.selectArm=a.index;
   tag('b',a.kind,'um-symbol',btn);
   tag('span',guardLabel(a),'um-name',btn);
   tag('small',rangeOf(a)+(live&&!deciding?' · 当前':'')+'　›','',btn);
   if(a.notes.length)tag('span',a.notes.join('　'),'um-explain',btn);
   btn.onclick=()=>proceed({id,index:a.index});
  }
  if(g.type==='opt'||g.type==='break'||g.type==='alt'&&g.arms.length===1){
   const btn=tag('button',g.type==='break'?'未触发，继续播放':'跳过此段，继续播放','um-option um-skip');
   btn.dataset.skip='1';btn.onclick=()=>proceed({id,skip:true});
  }
 }
 box.showModal();
}
function branchBar(el,state,m,api){
 style();
 selectCorridor(m);selectPassenger(m);
 const {blocks}=structure(state);
 let n=navigation.get(state.steps);
 if(!n){n={};navigation.set(state.steps,n)}
 if(n.m!==m)n.finished=null;
 n.api=api;n.m=m;
 el.replaceChildren();el.classList.add('um-conditions');
 const conditions=m.conditions||[];
 for(const a of conditions){
  const button=document.createElement('button');button.type='button';
  button.className='um-crumb';armLabels(button,a);button.title=controlTitle(a)+'　切换分支';
  const t=document.createElement('b');t.textContent=tagOf(a);
  const text=document.createElement('span');text.textContent=guardLabel(a);
  button.append(t,text);button.onclick=()=>chooseBranch(state,a.id,a.index);el.append(button);
 }
 if(blocks.length){
  const target=conditions.at(-1)?.id??blocks.find(g=>g.start>=m.i)?.id??0;
  const link=document.createElement('button');link.className='um-open';link.type='button';
  link.textContent=conditions.length?'切换分支 ▾':'分支总览 · '+blocks.length+' ▾';
  link.onclick=()=>chooseBranch(state,target);el.append(link);
 }
 if(m.notes.length){
  const notes=document.createElement('span');notes.className='um-annotations';
  notes.textContent=m.notes.map(n=>'注　'+n.text).join('　');el.append(notes);
 }
 el.hidden=!el.childElementCount;
}

function style(){
 if(document.getElementById('ucm-style'))return;
 const sheet=document.createElement('style');sheet.id='ucm-style';
 sheet.textContent=`

.um-conditions:not([hidden]){display:flex;align-items:center;flex-wrap:wrap;gap:5px;line-height:1.4;text-align:left}
.um-conditions .um-crumb,.um-conditions .um-open{display:inline-flex;align-items:center;max-width:100%;gap:5px;cursor:pointer;border:none;background:var(--pale);color:var(--arm);font:500 13px/1.45 "Microsoft YaHei",sans-serif;padding:3px 8px;border-radius:5px;text-align:left;white-space:normal;overflow-wrap:anywhere}
.um-conditions .um-crumb b{font:700 12px/1.45 Arial;letter-spacing:.4px}
.um-conditions .um-crumb:hover,.um-conditions .um-open:hover{box-shadow:inset 0 0 0 1px currentColor}
.um-conditions button.um-open{font-size:12px;background:#f2f4fb;color:#42469a;font-weight:600;white-space:nowrap}
.um-conditions .um-annotations{font-size:12px;color:#79531e;line-height:1.6}
.um-shell .um-info:has(.um-crumb),#stage #intro:has(.um-crumb){height:auto;min-height:100px;max-height:36%;padding-bottom:5px}
.um-choice{font:14px/1.55 "Microsoft YaHei",sans-serif;width:min(520px,94vw);max-width:94vw;max-height:86vh;box-sizing:border-box;position:fixed;margin:auto;border:1px solid #d6deeb;padding:0;background:white;color:#243455;border-radius:15px;box-shadow:0 20px 78px #20345336;text-align:left}
.um-choice::backdrop{background:rgba(23,35,65,.30)}
.um-choice-top{display:flex;align-items:center;gap:10px;padding:16px 18px 12px;border-bottom:1px solid #e7ecf3;font-size:17px}
.um-choice-top>b,.um-symbol{font:bold 13px/1.55 Arial;color:var(--arm);background:var(--pale);padding:4px 7px;border-radius:5px}
.um-choice-body{padding:16px 18px 18px;display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
.um-choice button{cursor:pointer;font:inherit}
.um-choice .um-close{margin-left:auto;line-height:24px;font-size:23px;color:#566887;background:transparent;border:0;padding:0 6px}
.um-choice .um-select{background:white;color:#36517c;max-width:100%;font-size:14px;padding:8px 10px;border:1px solid #ced7e7;border-radius:7px}
.um-choice .um-note{font-size:13px;color:#5a6c88;line-height:1.6;margin:0}
.um-choice button.um-option{display:grid;align-items:center;grid-template-columns:auto 1fr auto;gap:6px 10px;padding:13px 12px;text-align:left;border:1px solid #d8dfed;background:white;border-radius:8px;color:#21314d;white-space:normal;line-height:1.55}
.um-choice .um-option.is-current,.um-choice .um-option:hover{border-color:var(--arm);background:var(--pale)}
.um-choice .um-option:hover b,.um-choice .um-option.is-current b{color:white;background:var(--arm)}
.um-choice .um-name{font-weight:650;overflow-wrap:anywhere}
.um-choice small{color:var(--arm);font-size:12px;text-align:right}
.um-choice .um-explain{grid-column:2/-1;font-size:13px;color:#556782}
.um-choice .um-option.um-skip{display:block;text-align:center;color:#42469a;font-weight:650}
.um-tile .um-path{display:block;max-width:100%;font-size:12px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:2px 6px;background:var(--pale);color:var(--arm);border-radius:4px}


#app:has(#right .um-deck) #left,.ucp:has(.um-deck) .ucp-seq{display:none}
#app:has(#right .um-deck) #right{flex:1}
.ucp:not(.anim-only) .ucp-scene:has(.um-shell){height:clamp(445px,59vh,760px)}
.ucp:has(.um-deck) .ucp-scene{height:clamp(470px,72vh,920px)}

.ucp:has(.um-shell){container:ucview / inline-size;display:grid;grid-auto-columns:minmax(0,1fr)}
@container ucview (min-width:1050px){
 .ucp:not(.anim-only):not(:has(.um-deck))>.ucp-seq{grid-area:1/1;height:clamp(530px,69vh,860px);margin-right:4px}
 .ucp:not(.anim-only):not(:has(.um-deck))>.ucp-scene:has(.um-shell){grid-area:1/2;height:clamp(530px,69vh,860px);margin:0 0 0 4px}
 .ucp:not(.anim-only):not(:has(.um-deck))>.ucp-ctrl{grid-area:2/1/3/3}
 .ucp:not(.anim-only):not(:has(.um-deck))>.ucp-foot{grid-area:3/1/4/3}
}
.um-shell,.um-deck{font-family:"HarmonyOS Sans SC","Microsoft YaHei",sans-serif;color:#202d4b;box-sizing:border-box}
.um-shell *,.um-deck *{box-sizing:border-box}
.um-shell{width:100%;height:100%;min-height:235px;display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(180deg,#fff 40%,#f5f8fe);text-align:left}
.um-shell .um-view{display:flex;flex:1;flex-direction:column;min-height:0}
.um-shell .um-info{height:clamp(86px,12vh,128px);flex-shrink:0;max-height:34%;overflow:auto;scrollbar-width:thin}
.um-shell .um-info .um-title,.um-shell .um-info .um-guard{max-height:none}
.um-shell .um-h{display:flex;align-items:center;gap:7px;padding:12px 16px 0;flex-wrap:wrap;line-height:1.45}
.um-shell .um-kind,.um-deck .um-kind{font-size:12px;letter-spacing:.2px;font-weight:700;white-space:normal}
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
.um-deck .um-tile svg{display:block;width:100%;height:auto;aspect-ratio:1080/790;max-height:214px;position:relative;pointer-events:none}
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
/* Dedicated subtitle space keeps names, paths and branch buttons unobscured. */
.um-shell .um-view,#stage{container:ucscene / inline-size}
.um-shell .um-info,#stage #intro,.um-shell .um-info:has(.um-crumb),#stage #intro:has(.um-crumb){height:auto;min-height:0;max-height:25%;padding:10px 14px 4px;overflow:auto}
.um-shell .um-h,#stage .meta{display:flex;align-items:center;flex-wrap:wrap;gap:5px 12px;padding:0;margin:0;line-height:1.4}
.um-h .um-index,#stage #pos{color:#586886;font:600 13px/1.5 "HarmonyOS Sans SC","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}
.um-h .um-kind,#stage #kind{padding:2px 7px;border-radius:5px;font-size:12px;font-weight:650}
.um-shell .um-guard,#stage #cond{margin:5px 0 0;padding:0;max-height:none;overflow:visible}
.um-hold{display:inline-flex;align-items:center;gap:6px;margin-left:auto;color:#434f70;font:600 13px/1.5 "HarmonyOS Sans SC","Microsoft YaHei",sans-serif;cursor:pointer;white-space:nowrap;user-select:none}
.um-hold input[type=checkbox]{margin:0;width:15px;height:15px;flex:none;cursor:pointer;accent-color:#42469a}
.um-hold:has(:checked){color:#42469a}
.um-cue{position:relative;box-sizing:border-box;flex:none;margin:5px 2.5% 6px;background:#202d4b;border-radius:12px;color:white;overflow:hidden;box-shadow:0 3px 9px #15284a1c}
.um-copy{display:flex;align-items:center;justify-content:flex-start;gap:clamp(10px,2.2cqw,20px);padding:11px clamp(12px,3cqw,26px) 14px}
.um-number{flex:none;display:grid;place-items:center;border-radius:50%;width:clamp(36px,7.4cqw,56px);aspect-ratio:1;background:#ab3e90;color:white;font:700 clamp(16px,3.45cqw,26px)/1 Arial;letter-spacing:-.35px;font-variant-numeric:tabular-nums;box-shadow:0 0 0 2px #ffffff30}
.um-line{min-width:0;overflow-wrap:anywhere}
.um-speakers{display:flex;align-items:center;gap:3px 10px;flex-wrap:wrap;margin-bottom:3px}
.um-status{font:600 clamp(11px,1.9cqw,15px)/1.55 "Microsoft YaHei",sans-serif;padding:0 7px;border-radius:5px;background:#dce7ff1f;color:#d2dfff}
.um-status:empty{display:none}
.um-line{flex:1}
.ucp.anim-only .um-copy{padding:9px 20px 12px}
.ucp.anim-only .um-cue{width:min(1060px,95%);margin:2px auto 6px}
.ucp.anim-only .um-say{font-size:clamp(16px,2.1cqw,25px)}
.ucp.anim-only .um-view{position:relative}
@container ucview (min-width:1000px){
 @media (min-aspect-ratio: 7/5) {
   .ucp.anim-only .um-view .um-info{position:absolute;left:5px;top:8px;z-index:1;width:20%;max-height:68%;padding:10px 12px}
   .ucp.anim-only .um-view .um-guard{margin-top:12px}
   .ucp.anim-only .um-view .um-buttons{position:absolute;top:9px;right:6px;max-width:20%}
   .ucp.anim-only .um-view .um-hold{margin:6px 3px}
   .ucp.anim-only .um-view .um-annotations{width:100%}
   .ucp.anim-only .um-view svg.um-stage{max-width:60%;margin:0 auto}
 }
}
.um-beat{font-size:13px;color:#c5d2f0;margin-left:auto;white-space:nowrap}
.um-cue[data-phase=act] .um-beat{color:#91eada}
.ucp.anim-only:has(.um-shell)>.ucp-ctrl{grid-area:2/1;margin-top:8px}
.ucp.anim-only:has(.um-shell)>.ucp-scene{grid-area:1/1;height:clamp(370px,74vh,950px)}
.ucp:has(.um-shell)>.ucp-foot{display:none}
.ucp #ucpFull[aria-pressed=true]{background:#eaefff;border-color:#aab9ed;color:#363e8c}
.ucp .ucp-ctrl{flex-wrap:wrap}
.ucp .ucp-ctrl input[type=range]{min-width:75px}
.ucp:has(.um-deck) #ucpFull{display:none}
@media(max-height:660px){.ucp.anim-only:has(.um-shell)>.ucp-scene{height:68vh}}

.um-lost .um-status{background:#833344;color:#fff2ee}
.um-directed .um-status{background:#185258;color:#b1fff5}
.um-directed .um-who span:last-child{color:#8be0d7}
.um-say{font:700 clamp(17px,3.45cqw,29px)/1.34 "HarmonyOS Sans SC","Microsoft YaHei",sans-serif;color:white;letter-spacing:.25px;text-wrap:pretty}
.um-who{font:600 clamp(13px,2.35cqw,18px)/1.4 "HarmonyOS Sans SC","Microsoft YaHei",sans-serif;margin:0 0 2px;display:flex;align-items:center;gap:10px;color:#c1d1ff}
.um-who i{flex:none;width:clamp(20px,5cqw,44px);height:0;border-top:2px solid #b2c1e0;position:relative}
.um-who i.um-dash{border-top-style:dashed}
.um-back .um-who{flex-direction:row-reverse;justify-content:flex-end}
.um-back .um-who i{transform:rotate(180deg)}
.um-who i:after{content:'';position:absolute;right:0;top:-5px;width:7px;height:7px;border-right:2px solid #c9d7fa;border-top:2px solid #c9d7fa;transform:rotate(45deg)}
.um-cue[data-arrow$=">>"] .um-who i:after{width:0;height:0;top:-6px;right:-1px;border:5px solid transparent;border-left:9px solid #c9d7fa;border-right:0;transform:none}
.um-cue[data-arrow$=">"]:not([data-arrow$=">>"]) .um-who i:after{display:none}
.um-lost .um-who i:after{width:14px;height:14px;top:-8px;right:-4px;border:0;background:linear-gradient(#ffabba,#ffabba) center/100% 2px no-repeat,linear-gradient(#ffabba,#ffabba) center/2px 100% no-repeat,#202d4b}
.um-who span:last-child{color:#f6afdf}
.um-own .um-who{color:#8be0d7}
.um-own .um-who i,.um-own .um-who span:last-child{display:none}
.um-meter{position:absolute;bottom:0;height:4px;left:0;right:0;background:#ffffff21}
.um-meter i{display:block;width:100%;height:100%;transform-origin:left center;background:linear-gradient(90deg,#9da6ff,#f38bd5)}
.um-cue[data-phase=hold] .um-meter i{background:#f3a0df}
#stage #film{margin-bottom:0}
@container ucscene (max-width:480px){
 .um-shell .um-info,#stage #intro,.um-shell .um-info:has(.um-crumb),#stage #intro:has(.um-crumb){padding:6px 8px 2px}
 .um-shell .um-h,#stage .meta{gap:3px 7px}
 .um-hold,.um-h .um-index,#stage #pos{font-size:12px}
 .um-copy{gap:10px;padding:8px 12px 11px}
 .um-cue{margin:4px 7px;border-radius:9px}
 .um-shell .um-buttons{padding:4px 8px 6px}
}
@container ucview (max-width:1049px){
 .ucp:has(.um-shell)>.ucp-scene{order:-2;margin-top:0}
 .ucp:has(.um-shell)>.ucp-ctrl{order:-1}
}
@media(max-width:980px){
 #solo #leftside{height:clamp(510px,72svh,650px)}
}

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
    let o=tiles[i],ms=timing(o.m).total;render(o.svg,o.m,pose(o.m,((t-time)%ms)/ms),true);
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
    const a=m.conditions?.at(-1);
    if(a){
     const chip=document.createElement('span');chip.className='um-path';armLabels(chip,a);
     chip.textContent=controlTitle(a);btn.querySelector('.um-kind').before(chip);
    }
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


// Connect either legacy player. Single steps and continuous playback use the same clock.
const attached=new WeakMap();
function attach(svg,state,now,api){
 if(!svg)return;
 const host=(svg.closest('.um-shell')||svg).parentElement;
 let r=attached.get(host);
 if(!r){
  style();
  const frame=document.createElement('section');frame.className='um-shell';
  frame.innerHTML='<div class="um-view"><div class="um-info"><div class="um-h"><span class="um-index"></span><span class="um-kind"></span></div><div class="um-guard"></div></div><div class="um-buttons"><button type="button" class="um-btn">重播本步</button><button type="button" class="um-btn">分镜矩阵</button></div></div><div hidden></div>';
  host.appendChild(frame);const view=frame.firstElementChild,grid=frame.lastElementChild;
  svg.classList.add('um-stage');view.insertBefore(svg,view.lastElementChild);
  r={frame,view,grid}; attached.set(host,r);
  r.close=()=>{if(r.detach)r.detach();r.detach=null;grid.hidden=true;view.hidden=false};
  const [one,map]=view.querySelectorAll('button');
  holdControl(view.querySelector('.um-h'),state);
  r.replay=()=>{api.pause();r.close();api.single()};
  one.onclick=r.replay;
  map.onclick=()=>{
   api.pause();view.hidden=true;grid.hidden=false;
   r.detach=deck(grid,plan(state),state.i,i=>{r.close();api.go(i);r.replay()},r.close);
  };
 }
 if(r.steps!==state.steps){
  if(r.steps)closeFlow({steps:r.steps});
  r.steps=state.steps;
 }
 const m=plan(state)[state.i];
 if((r.current!==m||state.playing)&&r.detach)r.close();
 if(!m){r.current=null;r.frame.hidden=true;render(svg,null,1);return;}
 r.frame.hidden=false;
 if(r.current!==m){
   r.current=m;
   r.view.querySelector('.um-info').scrollTop=0;
   const kind=r.view.querySelector('.um-kind'),guard=r.view.querySelector('.um-guard');
   r.view.querySelector('.um-index').textContent='时序 '+m.num+' / '+state.steps.length;
   kind.textContent=m.tag;kind.style.color=m.color;kind.style.background=m.color+'0e';
   branchBar(guard,state,m,{pause:api.pause,run:api.run});
 }
 present(svg,m,now);
}
function release(svg){if(!svg)return;const el=svg.closest('.um-shell');const r=el&&attached.get(el.parentElement);if(r){closeFlow({steps:r.steps});r.close()}}
function replay(svg){
 const el=svg?.closest('.um-shell'),r=el&&attached.get(el.parentElement);
 if(r&&r.current)r.replay();
}
function position(state){
 const m=plan(state)[state.i],track=m?.corridor?.trip,pax=m?.passengerTrip;
 return {step:state.i,progress:sat(state.curP||0),hold:!!state.hold,single:!!state.stopAfter,side:track?.side,returned:track?.returned,leftAt:pax?.leftAt};
}
function restorePosition(state,saved){
 if(!saved||saved.step!==state.i)return;
 state.curP=sat(saved.progress||0);
 state.stopAfter=!!saved.single;
 state.hold=!!saved.hold;
 const m=plan(state)[state.i],track=m?.corridor?.trip,pax=m?.passengerTrip;
 if(track&&[-1,0,1].includes(saved.side)){
   track.side=saved.side;track.returned=!!saved.returned;
 }
 if(pax&&Number.isInteger(saved.leftAt)&&saved.leftAt>=0&&saved.leftAt<state.i&&plan(state)[saved.leftAt]?.action==='exit')
   pax.leftAt=saved.leftAt;
}
window.UCMotion={position,restorePosition,timing,pose,stepMS,present,holdControl,branchBar,route,atEnd,forward,closeFlow,timeline,plan,diagram,direction,caption,render,deck,attach,release,replay};
})();
/* END UC-MOTION */
/* ---------- UC 动画播放器：时序图逐步揭示 + 2.5D 场景动画（供 A04 详情页使用） ---------- */
(function(){

  var ROW_H = 46;
  var sceneOnly=true;

  var S = { steps: [], parts: [], boxes: [], blocks: [], i: 0, playing: false, speed: 1, off: null, manual: false, lastOff: 0, rowsVisible: 1 };
  var raf = null, stepStart = 0;
  var refs = null;

  function drawSeq(){
    if(!refs)return;
    const {clientWidth:w,clientHeight:h}=refs.seqWrap;
    const height=w&&h?Math.max(310,Math.min(1300,Math.round(780*h/w))):420;
    const v=UCMotion.diagram(refs.seqSvg,S,height,playRow);
    if(refs.followBtn)refs.followBtn.style.display=S.manual&&v.auto!==v.first?'':'none';
  }

  function drawScene(progress){
    if(refs)UCMotion.attach(refs.sceneSvg,S,progress,{pause,single(){S.curP=0;play(true,true)},go:gotoStep,run(i){gotoStep(i);play(true)}});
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
    else if (S.curP>=1 && UCMotion.atEnd(S)) setPlayLabel("▶ 重新播放");
    else if (S.curP>=1) setPlayLabel("▶ 播放下一步");
    else if (S.i > 0||S.curP>0) setPlayLabel("▶ 继续播放");
    else setPlayLabel("▶ 开始播放");
  }
  function endPlay(){
    if(refs) UCMotion.release(refs.sceneSvg);
    S.playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    if(refs&&refs.layout)refs.layout.disconnect();
    if(refs&&refs.abort)refs.abort.abort();
    if (refs && refs.onEnd) refs.onEnd(S.i, S.speed, UCMotion.position(S));
    const close=refs?.onClose;refs=null;
    if(close)close();
  }
  function tick(ts){
    if (!S.playing) return;
    if (!stepStart) stepStart = ts;
    var dur = UCMotion.stepMS(S);
    var p = Math.min(1, (ts - stepStart) / dur);
    S.curP = p;
    drawScene(p);
    if (p >= 1){
      if(S.hold||S.stopAfter){pause();return}
      const target=UCMotion.forward(S,S.i);if(target<0)return;
      S.i=target; stepStart = 0; S.curP = 0; refresh();
    }
    raf = requestAnimationFrame(tick);
  }
  function play(chosen=false,single=false){
    started = true;
    S.manual = false; S.off = null;
    if (!S.steps.length) return;
    drawSeq();
    if (!chosen && S.curP>=1 && UCMotion.atEnd(S)){ S.i=0; S.curP=0; refresh(); }
    if(!chosen&&((!S.i&&!S.curP)||S.curP>=1)){
      const target=UCMotion.forward(S,S.curP>=1?S.i:-1);if(target<0)return;
      gotoStep(target);
    }
    S.stopAfter=single||(S.curP>0&&S.curP<1&&S.stopAfter);
    S.playing = true; stepStart = S.curP>0&&S.curP<1?performance.now()-S.curP*UCMotion.stepMS(S):0;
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
    drawScene(S.playing||S.curP>0 ? S.curP : .54);
    updateFooter();
    if (refs.seek){ refs.seek.max = String(Math.max(1, S.steps.length)); refs.seek.value = String(S.i + 1); }
    if (refs.stepLabel) refs.stepLabel.textContent = (S.steps.length ? S.i + 1 : 0) + " / " + S.steps.length;
  }
  function gotoStep(i){
    if (!S.steps.length) return;
    S.manual = false; S.off = null;
    S.curP=0;S.stopAfter=false;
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
    S.stopAfter=false;S.hold=false;stepStart=0;
    S.i = 0; S.playing = false; S.speed = (opts && opts.speed) || 1; S.off = null; S.manual = false; S.curP = 0;
    box.innerHTML =
      '<div class="ucp">'
      + '<div class="ucp-seq" id="ucpSeqWrap"><svg id="ucpSeq" viewBox="0 0 780 420" preserveAspectRatio="xMidYMid meet"></svg><button class="ucp-follow" id="ucpFollow" style="display:none">⤓ 回到当前步骤</button></div>'
      + '<div class="ucp-ctrl">'
      + '<button id="ucpRestart" title="重播">↺</button>'
      + '<button id="ucpPrev" title="浏览原图上一条消息">◀</button>'
      + '<button id="ucpPlay" class="primary">▶ 开始播放</button>'
      + '<button id="ucpNext" title="浏览原图下一条消息">▶</button>'
      + '<select id="ucpSpeed" title="播放倍速"><option value="0.5">0.5X</option><option value="1">1X</option><option value="2">2X</option><option value="4">4X</option><option value="8">8X</option><option value="16">16X</option></select>'
      + '<input id="ucpSeek" type="range" min="1" max="1" value="1" step="1" />'
      + '<span id="ucpStepLabel">1 / 1</span>'
      + '<button id="ucpFull" title="保留进度和分支，切换时序图">显示时序图</button>'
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
        stepStart = performance.now() - (S.curP || 0) * UCMotion.stepMS(S);
      }
    };
    document.getElementById("ucpEnd").onclick = endPlay;
    var followBtn = document.getElementById("ucpFollow");
    if (followBtn) followBtn.onclick = followNow;
    bindSeqScroll();
    refs.layout = new ResizeObserver(()=>{if(refs?.seqWrap.clientWidth)drawSeq()});
    refs.layout.observe(refs.seqWrap);
    function layout(){
      refs.root.classList.toggle("anim-only",sceneOnly);
      refs.fullBtn.setAttribute("aria-pressed",String(!sceneOnly));
      refs.fullBtn.textContent=sceneOnly?"显示时序图":"隐藏时序图";
      if(!sceneOnly)drawSeq();
    }
    refs.fullBtn.onclick=()=>{sceneOnly=!sceneOnly;layout()};
    layout();
    if (refs.speedSel) refs.speedSel.value = String(S.speed);
    if (typeof opts.resumeAt === "number" && opts.resumeAt >= 0 && opts.resumeAt < S.steps.length){
      S.i = opts.resumeAt;
      UCMotion.restorePosition(S,opts.position);
      started = true;
      showEndBtn(true);
    }
    refresh();
    if(S.steps.length){
      if(opts.single)playRow(S.i);
      else if(S.curP>=1)reflectPlayState();
      else play();
    }
    return { stop: stop };
  }
  function stop(){
    if(refs&&refs.layout)refs.layout.disconnect();
    if(refs&&refs.abort)refs.abort.abort();
    if(refs) UCMotion.release(refs.sceneSvg);
    S.playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;refs=null;
  }
  window.__ucPlayStop = stop;

  window.UcPlay = { mount: mount, stop: stop, finish:endPlay };
})();
