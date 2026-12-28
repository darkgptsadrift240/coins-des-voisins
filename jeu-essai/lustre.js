/* Le vernis par-dessus la peinture : une couche claire qui reflète presque rien de face pis beaucoup de côté, comme un vrai char ciré.
   Un seul coup d’œil de plus dans l’image du ciel, juste sur la peinture. Le mat, le satin pis le chrome restent comme ils sont. */
import {ShaderChunk} from 'three';
ShaderChunk.lights_fragment_end+=`
#if defined(LUSTRE) && defined(USE_ENVMAP) && defined(ENVMAP_TYPE_CUBE_UV) && defined(RE_IndirectSpecular)
{float nv_=saturate(dot(geometryNormal,geometryViewDir)),fr_=.04+.66*pow(1.-nv_,4.8),ve_=(1.-smoothstep(.38,.62,roughnessFactor))*(1.-smoothstep(.85,.97,metalnessFactor));
reflectedLight.indirectSpecular=reflectedLight.indirectSpecular*(1.-fr_*ve_)+getIBLRadiance(geometryViewDir,geometryNormal,.06)*fr_*ve_;reflectedLight.indirectDiffuse*=1.-fr_*ve_*.8;reflectedLight.directDiffuse*=1.-fr_*ve_*.8;}
#endif
`;
export const lustrer=m=>{if(m?.defines&&!('LUSTRE'in m.defines)){m.defines.LUSTRE='';m.needsUpdate=true}return m};
