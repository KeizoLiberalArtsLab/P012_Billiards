import * as THREE from './vendor/three.module.js';
import{GLTFLoader}from'./vendor/GLTFLoader.js';
import{W,H,R,POCKET,holes}from'./physics.js?v=2';
const SCALE=2.34/W,SURFACE=.768;
export function createPoolView(canvas,onChange){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setClearColor(0x29231f,1);const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.01,40);let yaw=0,pitch=.95,zoom=1;
 scene.add(new THREE.HemisphereLight(0xffffff,0x9caaa4,2.5));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(2,5,3);scene.add(light);
 // Deterministic walnut plank texture, generated locally without external assets.
 const woodCanvas=document.createElement('canvas');woodCanvas.width=woodCanvas.height=1024;const wood=woodCanvas.getContext('2d');let seed=42;const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 for(let row=0;row<8;row++){const y=row*128;for(let col=-1;col<3;col++){const x=col*512+(row%2)*256,tone=Math.floor(random()*15);wood.fillStyle=`rgb(${63+tone},${38+tone*.65},${24+tone*.4})`;wood.fillRect(x,y,511,127);wood.strokeStyle='#211713';wood.lineWidth=2;wood.strokeRect(x,y,512,128);wood.save();wood.beginPath();wood.rect(x+2,y+2,508,124);wood.clip();for(let i=0;i<65;i++){const yy=y+random()*128;wood.strokeStyle=random()>.5?'rgba(175,120,72,.12)':'rgba(18,11,7,.18)';wood.lineWidth=.5+random()*1.5;wood.beginPath();wood.moveTo(x,yy);wood.bezierCurveTo(x+170,yy+(random()-.5)*18,x+340,yy+(random()-.5)*18,x+512,yy+(random()-.5)*9);wood.stroke();}wood.restore();}}
 const texture=new THREE.CanvasTexture(woodCanvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(4,4);texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(15,15),new THREE.MeshStandardMaterial({map:texture,roughness:.38,metalness:.06}));floor.rotation.x=-Math.PI/2;floor.position.y=-.01;scene.add(floor);
 const meshes=[],labels=[],colors=[0xffffff,0xf3ca43,0x397dcb,0xd95a59,0x9771b6,0xeb944b,0x48a77e];
 const world=b=>new THREE.Vector3((b.x-W/2)*SCALE,SURFACE+R*SCALE,(b.y-H/2)*1.2/H);
 // Numbers are baked into each sphere's surface texture, not floating labels.
 for(let i=0;i<7;i++){
  const material=new THREE.MeshStandardMaterial({color:i?0xffffff:colors[0],roughness:.23});
  if(i){const textureCanvas=document.createElement('canvas');textureCanvas.width=1024;textureCanvas.height=512;const paint=textureCanvas.getContext('2d');paint.fillStyle='#'+colors[i].toString(16).padStart(6,'0');paint.fillRect(0,0,1024,512);
   // Two opposite number patches, part of the same UV texture as the ball color.
   for(const x of [256,768]){paint.fillStyle='#fffdf7';paint.beginPath();paint.ellipse(x,256,78,78,0,0,Math.PI*2);paint.fill();paint.fillStyle='#17232b';paint.font='bold 116px Arial';paint.textAlign='center';paint.textBaseline='middle';paint.fillText(String(i),x,260);}
   const texture=new THREE.CanvasTexture(textureCanvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());material.map=texture;
  }
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(R*SCALE,48,32),material);mesh.rotation.x=-Math.PI/2;scene.add(mesh);meshes.push(mesh);
 }
 const cue=new THREE.Group();scene.add(cue);cue.visible=false;
 let loaded=false;new GLTFLoader().load('./assets/pool-table.glb',gltf=>{gltf.scene.traverse(o=>{if(o.isMesh&&/Billiard.*cue/i.test(o.name)){const geometry=o.geometry.clone();geometry.computeBoundingBox();geometry.translate(0,-geometry.boundingBox.max.y,0);const shaft=new THREE.Mesh(geometry,o.material);shaft.scale.x=shaft.scale.z=1.6;cue.add(shaft);const grip=new THREE.Mesh(new THREE.CylinderGeometry(.014,.017,.42,16),new THREE.MeshStandardMaterial({color:0x37241b,roughness:.5}));grip.position.y=-1.23;cue.add(grip);const tip=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.018,16),new THREE.MeshStandardMaterial({color:0x3c96c4,roughness:.8}));tip.position.y=.006;cue.add(tip);}if(/Unbranded.*billiard.*ball|Billiard.*cue/i.test(o.name))o.visible=false;if(/pocket.*liner|pocket.*leather.*lip/i.test(o.name)){o.geometry=o.geometry.clone();o.geometry.computeBoundingBox();const center=o.geometry.boundingBox.getCenter(new THREE.Vector3());o.geometry.translate(-center.x,0,-center.z);o.geometry.scale(1.5,1,1.5);o.geometry.translate(center.x,0,center.z);}});gltf.scene.rotation.y=Math.PI/2;scene.add(gltf.scene);loaded=true;onChange();},undefined,()=>{$('modelStatus').textContent='台のモデルを読み込めませんでした。再読み込みしてください。';});
 const guide=new THREE.Group();scene.add(guide);for(let i=0;i<12;i++){const dash=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.033,8),new THREE.MeshBasicMaterial({color:0xf7ffff,transparent:true,opacity:.9}));dash.position.y=R*SCALE+.03+i*.055;guide.add(dash);}
 for(const[x,y]of holes){const opening=new THREE.Mesh(new THREE.CircleGeometry(POCKET*SCALE,40),new THREE.MeshBasicMaterial({color:0x071714}));opening.rotation.x=-Math.PI/2;opening.position.set((x-W/2)*SCALE,SURFACE+.006,(y-H/2)*1.2/H);scene.add(opening);}
 const raycaster=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-SURFACE),target=new THREE.Vector3(0,.62,0);
 function size(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const dist=(camera.aspect<1?5.4:3.7)*zoom;camera.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,target.y+Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);camera.lookAt(target);camera.updateMatrixWorld();}
 function hit(e){size();const rect=canvas.getBoundingClientRect();raycaster.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);const p=new THREE.Vector3();if(!raycaster.ray.intersectPlane(plane,p))return null;return{x:p.x/SCALE+W/2,y:p.z/1.2*H+H/2};}
 const $=id=>document.getElementById(id);
 return{hit,nearCue(e,b){size();const p=world(b).project(camera),r=canvas.getBoundingClientRect();return Math.hypot(e.clientX-r.left-(p.x+1)*r.width/2,e.clientY-r.top-(1-p.y)*r.height/2)<Math.max(22,R*SCALE*r.width/3);},orbit(dx,dy){yaw-=dx*.008;pitch=Math.max(.3,Math.min(1.53,pitch+dy*.006));},reset(){yaw=0;pitch=.95;zoom=1;},top(){yaw=0;pitch=1.53;},zoom(delta){zoom=Math.max(.75,Math.min(1.6,zoom+delta*.001));},draw(balls,aim){size();for(const b of balls){meshes[b.id].visible=!b.pocketed;meshes[b.id].position.copy(world(b));}
 guide.visible=cue.visible=!!aim&&Math.hypot(aim.dx,aim.dy)>1;
 if(guide.visible){const p=world(balls[0]),direction=new THREE.Vector3(aim.dx,0,aim.dy).normalize(),orientation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction);guide.position.copy(p);guide.quaternion.copy(orientation);cue.quaternion.copy(orientation);cue.position.copy(p).addScaledVector(direction,-R*SCALE-.025-aim.power*.25);}
 if(loaded)$('modelStatus').textContent='3Dモデル：Innerscene（CC0）';renderer.render(scene,camera);}};
}
