export const W=1000,H=520,R=21,POCKET=43.5;
export const holes=[[0,0],[W/2,0],[W,0],[0,H],[W/2,H],[W,H]];
export function collision(a,b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=2*R)return;const nx=d?dx/d:1,ny=d?dy/d:0,overlap=2*R-d;a.x-=nx*overlap/2;a.y-=ny*overlap/2;b.x+=nx*overlap/2;b.y+=ny*overlap/2;const relative=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(relative<=0)return;const impulse=2*relative/(a.m+b.m);a.vx-=impulse*b.m*nx;a.vy-=impulse*b.m*ny;b.vx+=impulse*a.m*nx;b.vy+=impulse*a.m*ny;}
export function step(balls,dt){
 for(const b of balls){if(b.pocketed)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;if(holes.some(([x,y])=>Math.hypot(b.x-x,b.y-y)<POCKET)){b.pocketed=true;b.vx=b.vy=0;continue;}if(b.x<R){b.x=R;b.vx=Math.abs(b.vx)*.88;}if(b.x>W-R){b.x=W-R;b.vx=-Math.abs(b.vx)*.88;}if(b.y<R){b.y=R;b.vy=Math.abs(b.vy)*.88;}if(b.y>H-R){b.y=H-R;b.vy=-Math.abs(b.vy)*.88;}}
 for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++)if(!balls[i].pocketed&&!balls[j].pocketed)collision(balls[i],balls[j]);
 for(const b of balls){const v=Math.hypot(b.vx,b.vy),next=Math.max(0,v-70*dt);if(v){b.vx*=next/v;b.vy*=next/v;}}
}
export function rack(){return[{id:0,x:250,y:260,vx:0,vy:0,m:1,pocketed:false},...[[670,260],[708,238],[708,282],[746,216],[746,260],[746,304]].map(([x,y],i)=>({id:i+1,x,y,vx:0,vy:0,m:1,pocketed:false}))];}
