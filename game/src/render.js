// KALAWA renderer: sea, islands, causeways, landmarks, HUD, minimap with route,
// quest panel, full map. Everything labelled — the screenshot is the pitch.
import { WORLD, ISLANDS, LANDMARKS, NPCS, QUESTS, CAUSEWAYS, BIOME_COLORS } from "./world.js";
import * as E from "./engine.js";

const { ctx } = E;
const KIND_ICON = { market:"🏪",tower:"🗼",dock:"⚓",hall:"🏛",volcano:"🌋",forge:"⚒",bridge:"🌉",
  shrine:"⛩",peak:"🏔",cabin:"🛖",lake:"🧊",lighthouse:"🔦",swamp:"🪷",house:"🏠",well:"🕳",farm:"🌾",
  oasis:"🏝",temple:"🛕",tree:"🌳",falls:"💦",village:"🏘",cave:"🦇",reef:"🪸",pool:"⭐",
  forest:"🌲",monastery:"🔔",garden:"🍄",spring:"♨",stone:"🪨",meadow:"🌸",mill:"🎡",mine:"⛏",
  fort:"🏰",stairs:"🪜",port:"🚢" };

function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function panel(x,y,w,h,title){ctx.fillStyle="rgba(10,24,32,.82)";roundRect(x,y,w,h,12);ctx.fill();
  ctx.strokeStyle="rgba(255,214,120,.55)";ctx.lineWidth=1.5;ctx.stroke();
  if(title){ctx.fillStyle="#ffd678";ctx.font="bold 13px system-ui";ctx.fillText(title,x+12,y+20);}}

export function draw(){
  const { W,H } = E.view(), p = E.player;
  const camX = Math.max(0, Math.min(WORLD.w-W, p.x-W/2)), camY = Math.max(0, Math.min(WORLD.h-H, p.y-H/2));
  const X = x => x-camX, Y = y => y-camY;
  const day = 0.5+0.5*Math.sin((E.clock()-0.25)*Math.PI*2); // 0 night .. 1 noon
  // sea with depth bands + moving sparkle
  const sea = ctx.createLinearGradient(0,0,0,H);
  sea.addColorStop(0, day>0.4?"#1b6f8e":"#0b2c44"); sea.addColorStop(1, day>0.4?"#0f4d6e":"#071e30");
  ctx.fillStyle=sea; ctx.fillRect(0,0,W,H);
  ctx.fillStyle="rgba(255,255,255,.18)";
  for(let i=0;i<70;i++){const sx=(i*733)%W, sy=(i*389+((performance.now()/40+i*37)%60))%H;ctx.fillRect(sx,sy,14,2);}
  // causeways (tide-redrawn routes)
  CAUSEWAYS.forEach(([a,b])=>{const A=ISLANDS.find(i=>i.id===a),B=ISLANDS.find(i=>i.id===b);
    ctx.strokeStyle=E.causewayOpen()?"rgba(232,213,163,.95)":"rgba(160,190,205,.35)";
    ctx.lineWidth=E.causewayOpen()?34:20;ctx.setLineDash(E.causewayOpen()?[]:[10,14]);
    ctx.beginPath();ctx.moveTo(X(A.x),Y(A.y));ctx.lineTo(X(B.x),Y(B.y));ctx.stroke();ctx.setLineDash([]);});
  // islands: sand rim, biome body, name
  ISLANDS.forEach(isl=>{ if(X(isl.x)+isl.rx<0||X(isl.x)-isl.rx>W||Y(isl.y)+isl.ry<0||Y(isl.y)-isl.ry>H)return;
    ctx.fillStyle="#e8d5a3";ctx.beginPath();ctx.ellipse(X(isl.x),Y(isl.y),isl.rx+26,isl.ry+22,0,0,7);ctx.fill();
    ctx.fillStyle=BIOME_COLORS[isl.biome];ctx.beginPath();ctx.ellipse(X(isl.x),Y(isl.y),isl.rx,isl.ry,0,0,7);ctx.fill();
    ctx.fillStyle="rgba(0,0,0,.16)";ctx.beginPath();ctx.ellipse(X(isl.x),Y(isl.y)+isl.ry*0.35,isl.rx*0.8,isl.ry*0.5,0,0,7);ctx.fill();
    ctx.fillStyle="#fff";ctx.font="bold 21px system-ui";ctx.textAlign="center";
    ctx.shadowColor="rgba(0,0,0,.6)";ctx.shadowBlur=5;ctx.fillText(isl.name.toUpperCase(),X(isl.x),Y(isl.y)-isl.ry*0.62);
    ctx.shadowBlur=0;ctx.textAlign="left";});
  // houses, trees, rocks
  E.houses.forEach(h=>{if(Math.abs(X(h.x))>W+60||Math.abs(Y(h.y))>H+60)return;
    ctx.fillStyle="#8a5a3b";ctx.fillRect(X(h.x)-16,Y(h.y)-10,32,22);
    ctx.fillStyle="#b03a2e";ctx.beginPath();ctx.moveTo(X(h.x)-20,Y(h.y)-10);ctx.lineTo(X(h.x),Y(h.y)-28);
    ctx.lineTo(X(h.x)+20,Y(h.y)-10);ctx.fill();});
  E.trees.forEach(t=>{if(Math.abs(X(t.x))>W+40||Math.abs(Y(t.y))>H+40)return;
    ctx.fillStyle="#5b3a22";ctx.fillRect(X(t.x)-2,Y(t.y),4,10*t.s);
    ctx.fillStyle=t.v>0.85?"#e8873a":t.v>0.6?"#2e7d46":"#3f9e4d";
    ctx.beginPath();ctx.arc(X(t.x),Y(t.y)-8*t.s,13*t.s,0,7);ctx.fill();});
  E.rocks.forEach(r=>{ctx.fillStyle="#8d9299";ctx.beginPath();
    ctx.arc(X(r.x),Y(r.y),7*r.s,0,7);ctx.fill();});
  // dawn shards
  E.shards.forEach(s=>{if(s.got)return;const pu=1+0.25*Math.sin(performance.now()/300+s.x);
    ctx.fillStyle="#ffd678";ctx.save();ctx.translate(X(s.x),Y(s.y));ctx.rotate(0.78);
    ctx.fillRect(-6*pu,-6*pu,12*pu,12*pu);ctx.restore();});
  // route to quest target (dashed gold, world + minimap share it)
  const q=QUESTS[E.questIdx()%QUESTS.length], tgt=E.lmByName[q.to];
  ctx.strokeStyle="rgba(255,214,120,.9)";ctx.lineWidth=4;ctx.setLineDash([14,10]);
  ctx.lineDashOffset=-performance.now()/60;ctx.beginPath();ctx.moveTo(X(p.x),Y(p.y));
  ctx.lineTo(X(tgt.x),Y(tgt.y));ctx.stroke();ctx.setLineDash([]);
  // landmarks with icon + name plate
  LANDMARKS.forEach(l=>{if(Math.abs(X(l.x))>W+120||Math.abs(Y(l.y))>H+80)return;
    ctx.fillStyle=l.visited?"#ffd678":"#ffffff";ctx.beginPath();ctx.arc(X(l.x),Y(l.y),17,0,7);ctx.fill();
    ctx.strokeStyle="#7a4a21";ctx.lineWidth=2.5;ctx.stroke();
    ctx.font="19px system-ui";ctx.textAlign="center";ctx.fillText(KIND_ICON[l.kind]||"📍",X(l.x),Y(l.y)+7);
    ctx.font="bold 13px system-ui";const w=ctx.measureText(l.name).width+14;
    ctx.fillStyle="rgba(10,24,32,.78)";roundRect(X(l.x)-w/2,Y(l.y)+22,w,19,8);ctx.fill();
    ctx.fillStyle="#ffe9b0";ctx.fillText(l.name,X(l.x),Y(l.y)+36);ctx.textAlign="left";});
  // quest target beacon
  ctx.strokeStyle="#ffd678";ctx.lineWidth=3;ctx.beginPath();
  ctx.arc(X(tgt.x),Y(tgt.y),30+6*Math.sin(performance.now()/250),0,7);ctx.stroke();
  ctx.fillStyle="#ffd678";ctx.font="bold 15px system-ui";ctx.textAlign="center";
  ctx.fillText("▼ QUEST",X(tgt.x),Y(tgt.y)-42);ctx.textAlign="left";
  // boars, NPCs, vehicles, player
  E.boars.forEach(b=>{ctx.font="22px system-ui";ctx.fillText("🐗",X(b.x)-11,Y(b.y)+8);});
  NPCS.forEach(n=>{ctx.fillStyle="#f2c14e";ctx.beginPath();ctx.arc(X(n.x),Y(n.y),11,0,7);ctx.fill();
    ctx.strokeStyle="#7a4a21";ctx.stroke();ctx.font="bold 11px system-ui";ctx.textAlign="center";
    ctx.fillStyle="#fff";ctx.shadowColor="#000";ctx.shadowBlur=4;ctx.fillText(n.name,X(n.x),Y(n.y)-16);
    ctx.shadowBlur=0;ctx.textAlign="left";});
  E.vehicles.forEach(v=>{ctx.save();ctx.translate(X(v.x),Y(v.y));ctx.rotate(v.angle);
    ctx.font="34px system-ui";ctx.textAlign="center";
    ctx.fillText(v.id==="boat"?"⛵":v.id==="kite"?"🪁":"🛒",0,12);ctx.restore();ctx.textAlign="left";
    ctx.font="bold 11px system-ui";ctx.fillStyle="#cfe8ff";ctx.fillText(v.name,X(v.x)-30,Y(v.y)+30);});
  const bob=Math.sin(p.walk)*3;
  ctx.fillStyle="rgba(0,0,0,.3)";ctx.beginPath();ctx.ellipse(X(p.x),Y(p.y)+16,15,6,0,0,7);ctx.fill();
  ctx.font="40px system-ui";ctx.textAlign="center";
  ctx.fillText(p.vehicle?"🧭":"🧍",X(p.x),Y(p.y)+12+bob);ctx.textAlign="left";
  ctx.fillStyle="#ffd678";ctx.font="bold 13px system-ui";ctx.fillText("KAMU",X(p.x)-17,Y(p.y)-30+bob);
  // night + weather overlays
  if(day<0.45){ctx.fillStyle=`rgba(6,12,40,${(0.45-day)*0.9})`;ctx.fillRect(0,0,W,H);}
  if(E.weather().includes("hujan")||E.weather().includes("badai")){
    ctx.strokeStyle="rgba(190,220,255,.55)";ctx.lineWidth=1.4;ctx.beginPath();
    for(let i=0;i<130;i++){const rx=(i*613+performance.now()/6)%W, ry=(i*271+performance.now()/2.4)%H;
      ctx.moveTo(rx,ry);ctx.lineTo(rx-5,ry+15);}ctx.stroke();}
  hud(W,H,day,q,tgt);
  if(E.showMap()) fullMap(W,H,q,tgt);
  if(!E.started()) titleScreen(W,H);
}
function hud(W,H,day,q,tgt){
  const p=E.player;
  panel(14,14,330,118,"🌅 KALAWA — kepulauan pasang-surut");
  ctx.fillStyle="#fff";ctx.font="13px system-ui";
  ctx.fillText("❤ "+Math.round(p.hp)+"   ⚡ "+Math.round(p.stamina)+"   🪙 "+p.gold+" emas   ◆ serpih "+p.shards+"/120",26,58);
  ctx.fillText("🕐 "+(day>0.6?"siang":day>0.35?"senja":"malam")+"  🌦 "+E.weather()+
    "  🌊 pasang "+Math.round(E.tide()*100)+"% "+(E.causewayOpen()?"(jalan batu TERBUKA)":"(jalan batu tenggelam)"),26,80);
  ctx.fillText("📍 "+LANDMARKS.filter(l=>l.visited).length+"/48 landmark  🏆 quest "+E.questsDone()+"/36",26,102);
  ctx.fillStyle="#ffd678";ctx.fillText(p.vehicle?"🚗 "+p.vehicle.name+" (E turun)":"🚶 jalan kaki — E naik kendaraan/bicara",26,122);
  // quest panel
  panel(14,H-132,360,118,"📜 QUEST "+(E.questIdx()%36+1)+"/36 — "+q.type);
  ctx.fillStyle="#fff";ctx.font="bold 15px system-ui";ctx.fillText(q.title,26,H-84);
  ctx.font="13px system-ui";ctx.fillText("dari "+q.from+" → "+q.to+"  •  hadiah "+q.reward+" emas",26,H-62);
  ctx.fillText("jarak "+Math.round(Math.hypot(tgt.x-p.x,tgt.y-p.y))+" m — ikuti garis emas, tekan E di tujuan",26,H-40);
  // controls
  panel(W-332,H-132,318,118,"🎮 KONTROL");
  ctx.fillStyle="#fff";ctx.font="13px system-ui";
  ctx.fillText("WASD / panah / tahan mouse — bergerak",W-320,H-84);
  ctx.fillText("Shift lari • E interaksi • M peta besar",W-320,H-62);
  ctx.fillText("12 pulau • 48 landmark • 24 NPC bernama",W-320,H-40);
  minimap(W,q,tgt);
  if(E.toast()){ctx.font="bold 16px system-ui";const w=ctx.measureText(E.toast()).width+36;
    panel(W/2-w/2,18,w,40);ctx.fillStyle="#ffe9b0";ctx.textAlign="center";
    ctx.fillText(E.toast(),W/2,44);ctx.textAlign="left";}
}
function minimap(W,q,tgt){
  const mw=300,mh=196,mx=W-mw-14,my=14,sx=mw/WORLD.w,sy=mh/WORLD.h,p=E.player;
  panel(mx-6,my-6,mw+12,mh+34,"🗺 PETA — rute emas ke quest");
  ctx.fillStyle="#0f4d6e";ctx.fillRect(mx,my+22,mw,mh);
  CAUSEWAYS.forEach(([a,b])=>{const A=ISLANDS.find(i=>i.id===a),B=ISLANDS.find(i=>i.id===b);
    ctx.strokeStyle=E.causewayOpen()?"#e8d5a3":"rgba(255,255,255,.3)";ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(mx+A.x*sx,my+22+A.y*sy);ctx.lineTo(mx+B.x*sx,my+22+B.y*sy);ctx.stroke();});
  ISLANDS.forEach(i=>{ctx.fillStyle=BIOME_COLORS[i.biome];ctx.beginPath();
    ctx.ellipse(mx+i.x*sx,my+22+i.y*sy,i.rx*sx,i.ry*sy,0,0,7);ctx.fill();
    ctx.fillStyle="#fff";ctx.font="bold 8px system-ui";ctx.textAlign="center";
    ctx.fillText(i.name.replace("Pulau ",""),mx+i.x*sx,my+22+i.y*sy+3);ctx.textAlign="left";});
  ctx.strokeStyle="#ffd678";ctx.lineWidth=2.5;ctx.setLineDash([6,4]);ctx.beginPath();
  ctx.moveTo(mx+p.x*sx,my+22+p.y*sy);ctx.lineTo(mx+tgt.x*sx,my+22+tgt.y*sy);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle="#ffd678";ctx.beginPath();ctx.arc(mx+tgt.x*sx,my+22+tgt.y*sy,5,0,7);ctx.fill();
  ctx.fillStyle="#ff5252";ctx.beginPath();ctx.arc(mx+p.x*sx,my+22+p.y*sy,5,0,7);ctx.fill();
  ctx.strokeStyle="#fff";ctx.stroke();
}
function fullMap(W,H,q,tgt){
  ctx.fillStyle="rgba(6,18,26,.94)";ctx.fillRect(0,0,W,H);
  const s=Math.min((W-80)/WORLD.w,(H-130)/WORLD.h),ox=(W-WORLD.w*s)/2,oy=70,p=E.player;
  ctx.fillStyle="#ffd678";ctx.font="bold 26px system-ui";ctx.textAlign="center";
  ctx.fillText("🗺 PETA KALAWA — 12 pulau, 48 landmark, 9 jalan batu pasang-surut",W/2,44);ctx.textAlign="left";
  ctx.fillStyle="#0f4d6e";ctx.fillRect(ox,oy,WORLD.w*s,WORLD.h*s);
  CAUSEWAYS.forEach(([a,b])=>{const A=ISLANDS.find(i=>i.id===a),B=ISLANDS.find(i=>i.id===b);
    ctx.strokeStyle=E.causewayOpen()?"#e8d5a3":"rgba(255,255,255,.35)";ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(ox+A.x*s,oy+A.y*s);ctx.lineTo(ox+B.x*s,oy+B.y*s);ctx.stroke();});
  ISLANDS.forEach(i=>{ctx.fillStyle=BIOME_COLORS[i.biome];ctx.beginPath();
    ctx.ellipse(ox+i.x*s,oy+i.y*s,i.rx*s,i.ry*s,0,0,7);ctx.fill();
    ctx.fillStyle="#fff";ctx.font="bold 14px system-ui";ctx.textAlign="center";
    ctx.fillText(i.name,ox+i.x*s,oy+i.y*s-8);ctx.textAlign="left";});
  LANDMARKS.forEach(l=>{ctx.fillStyle=l.visited?"#ffd678":"#fff";ctx.beginPath();
    ctx.arc(ox+l.x*s,oy+l.y*s,4,0,7);ctx.fill();
    ctx.font="10px system-ui";ctx.fillStyle="#ffe9b0";ctx.fillText(l.name,ox+l.x*s+6,oy+l.y*s+3);});
  ctx.strokeStyle="#ffd678";ctx.lineWidth=3;ctx.setLineDash([10,7]);ctx.beginPath();
  ctx.moveTo(ox+p.x*s,oy+p.y*s);ctx.lineTo(ox+tgt.x*s,oy+tgt.y*s);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle="#ff5252";ctx.beginPath();ctx.arc(ox+p.x*s,oy+p.y*s,8,0,7);ctx.fill();
  ctx.fillStyle="#fff";ctx.font="bold 13px system-ui";ctx.fillText("KAMU",ox+p.x*s+11,oy+p.y*s+4);
  ctx.fillStyle="#ffd678";ctx.fillText("▼ "+q.to,ox+tgt.x*s+10,oy+tgt.y*s+4);
}
function titleScreen(W,H){
  ctx.fillStyle="rgba(6,18,26,.55)";ctx.fillRect(0,0,W,H);
  panel(W/2-360,H/2-170,720,340);
  ctx.textAlign="center";ctx.fillStyle="#ffd678";ctx.font="bold 54px system-ui";
  ctx.fillText("🌅 KALAWA",W/2,H/2-100);
  ctx.fillStyle="#fff";ctx.font="19px system-ui";
  ctx.fillText("Kepulauan yang rutenya digambar ulang pasang-surut.",W/2,H/2-62);
  ctx.font="16px system-ui";
  ctx.fillText("12 pulau • 48 landmark bernama • 36 quest • 24 NPC • 120 serpih fajar",W/2,H/2-24);
  ctx.fillText("9 jalan batu terbuka saat surut, tenggelam saat pasang — rencanakan rutenya.",W/2,H/2+4);
  ctx.fillText("Jalan kaki, gerobak, perahu layar, layangan angin. Siang-malam + 6 cuaca.",W/2,H/2+32);
  ctx.fillStyle="#ffd678";ctx.font="bold 20px system-ui";
  ctx.fillText("Klik / Enter untuk mulai — WASD bergerak, E interaksi, M peta",W/2,H/2+84);
  ctx.textAlign="left";
}
