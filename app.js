import{W,H,R,POCKET,holes,step,rack}from'./physics.js?v=2';
import{createPoolView}from'./view3d.js?v=8';
const $=id=>document.getElementById(id),canvas=$('table'),colors=['#fff','#ecc544','#397dcb','#d95a59','#9771b6','#eb944b','#48a77e'];let balls=rack(),shots=0,scratches=0,drag=null,last=0,accumulator=0,wasMoving=false,finished=false;
const view=createPoolView(canvas,()=>draw());let orbitDrag=null;
const moving=()=>balls.some(b=>!b.pocketed&&Math.hypot(b.vx,b.vy)>1);
function status(text){$('message').textContent=text;}
function reset(){balls=rack();shots=0;scratches=0;$('scratches').textContent='0';drag=null;wasMoving=false;finished=false;$('score').textContent='0 / 6';$('shots').textContent='0';$('power').style.width='0%';status('白玉をドラッグして狙いましょう。');draw();}
function point(e){return view.hit(e);}
function aim(p){const cue=balls[0],dx=cue.x-p.x,dy=cue.y-p.y,length=Math.hypot(dx,dy),factor=Math.min(1,180/Math.max(1,length));return{dx:dx*factor,dy:dy*factor,power:Math.min(1,length/180)};}
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;const p=point(e),cue=balls[0];if(!moving()&&!finished&&!cue.pocketed&&p&&view.nearCue(e,cue)){drag={id:e.pointerId,start:p,p:{x:cue.x,y:cue.y}};}else orbitDrag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);e.preventDefault();});
canvas.addEventListener('pointermove',e=>{if(orbitDrag?.id===e.pointerId){view.orbit(e.clientX-orbitDrag.x,e.clientY-orbitDrag.y);orbitDrag.x=e.clientX;orbitDrag.y=e.clientY;draw();e.preventDefault();return;}if(!drag||drag.id!==e.pointerId)return;const p=point(e);if(!p)return;drag.p={x:balls[0].x+p.x-drag.start.x,y:balls[0].y+p.y-drag.start.y};$('power').style.width=(aim(drag.p).power*100)+'%';draw();e.preventDefault();});
canvas.addEventListener('pointerup',e=>{orbitDrag=null;if(!drag||drag.id!==e.pointerId)return;const a=aim(drag.p);drag=null;$('power').style.width='0%';if(a.power<.025){draw();return;}balls[0].vx=a.dx*5;balls[0].vy=a.dy*5;shots++;$('shots').textContent=shots;wasMoving=true;status('玉の動きを見てみましょう。');draw();});
for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{orbitDrag=null;if(drag){drag=null;$('power').style.width='0%';draw();}});
canvas.addEventListener('wheel',e=>{e.preventDefault();view.zoom(e.deltaY);draw();},{passive:false});
$('viewReset').onclick=()=>{view.reset();draw();};$('viewTop').onclick=()=>{view.top();draw();};
function respawn(){const cue=balls[0];for(let x=200;x<800;x+=40)for(let y=80;y<460;y+=40){if(balls.slice(1).every(b=>b.pocketed||Math.hypot(b.x-x,b.y-y)>2*R+3)){Object.assign(cue,{x,y,vx:0,vy:0,pocketed:false});return;}}}
function draw(){view.draw(balls,drag?aim(drag.p):null);canvas.setAttribute('aria-label',`3Dビリヤード台。的玉${balls.slice(1).filter(b=>b.pocketed).length}/6をポケット。${moving()?'移動中':'白玉をドラッグして発射。周囲をドラッグして視点変更。'}`);}
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;accumulator+=dt;if(moving()){while(accumulator>=1/240){step(balls,1/240);accumulator-=1/240;}draw();const score=balls.slice(1).filter(b=>b.pocketed).length;$('score').textContent=score+' / 6';}else{accumulator=0;if(wasMoving){wasMoving=false;for(const b of balls)b.vx=b.vy=0;const scratch=balls[0].pocketed;if(scratch){scratches++;$('scratches').textContent=scratches;respawn();}if(balls.slice(1).every(b=>b.pocketed)){finished=true;status(`クリア！ ${shots}ショットで全ての的玉をポケットに入れました。`);}else status(scratch?'白玉がポケットに落ちたため、台に戻しました。':'止まりました。次のショットを狙いましょう。');draw();}}requestAnimationFrame(frame);}
$('reset').onclick=reset;new ResizeObserver(draw).observe(canvas);document.addEventListener('visibilitychange',()=>{last=performance.now();accumulator=0;if(document.hidden){drag=null;$('power').style.width='0%';}});reset();requestAnimationFrame(frame);
