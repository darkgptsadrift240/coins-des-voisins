import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,simplify,prune,dequantize,quantize} from '@gltf-transform/functions';import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';await S.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),d='/tmp/b0/',o='/home/claude/persos/maigre/';fs.mkdirSync(o,{recursive:true});
const B={bouffe:3000};
const n=q=>{let t=0;for(const m of q.getRoot().listMeshes())for(const r of m.listPrimitives())t+=(r.getIndices()?.getCount()??r.getAttribute('POSITION').getCount())/3;return t|0};
for(const f in B){const q=await io.read(d+f+'.glb'),a=n(q);await q.transform(dequantize(),weld({}),simplify({simplifier:S,ratio:B[f]/a,error:.02,lockBorder:false}),prune(),quantize({quantizePosition:14,quantizeTexcoord:12,quantizeNormal:10}));await io.write(o+f+'.glb',q);console.log(f,a,'→',n(q),(fs.statSync(d+f+'.glb').size/1024|0)+'k →',(fs.statSync(o+f+'.glb').size/1024|0)+'k')}
