import assert from'node:assert/strict';import{collision,step,R}from'./physics.js';
for(const theta of [0,.3,1,2]){const a={x:100,y:100,vx:120,vy:60,m:1},b={x:100+(2*R-1)*Math.cos(theta),y:100+(2*R-1)*Math.sin(theta),vx:-40,vy:20,m:1};const px=a.vx+b.vx,py=a.vy+b.vy,ke=a.vx*a.vx+a.vy*a.vy+b.vx*b.vx+b.vy*b.vy;collision(a,b);assert.ok(Math.abs(a.vx+b.vx-px)<1e-9);assert.ok(Math.abs(a.vy+b.vy-py)<1e-9);assert.ok(Math.abs(a.vx*a.vx+a.vy*a.vy+b.vx*b.vx+b.vy*b.vy-ke)<1e-8);}
const a={x:100,y:100,vx:100,vy:0,m:1},b={x:100+2*R-1,y:100,vx:0,vy:0,m:1};collision(a,b);assert.equal(a.vx,0);assert.equal(b.vx,100);
const p={x:1,y:1,vx:0,vy:0,m:1};step([p],1/240);assert.equal(p.pocketed,true);
const stop={x:200,y:200,vx:10,vy:0,m:1};for(let i=0;i<100;i++)step([stop],1/240);assert.equal(stop.vx,0);console.log('2D momentum, elastic energy, head-on velocity transfer, pocket capture and friction passed.');
