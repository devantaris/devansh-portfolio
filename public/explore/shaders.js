/* GLSL for the Explore cosmos. All colours are computed in linear space;
   every fragment shader ends with three's tone-mapping and colour-space
   chunks so it renders the same with or without the post-processing chain. */

const OUT = /* glsl */`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

/* Ashima / Stefan Gustavson 3D simplex noise (MIT), plus fbm and ridged fbm. */
export const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
#ifndef OCT
#define OCT 5
#endif
float fbm(vec3 p){
  float s=0.0,a=0.5;
  for(int i=0;i<OCT;i++){s+=a*snoise(p);p=p*2.03+vec3(13.1,7.7,3.3);a*=0.5;}
  return s;
}
float ridged(vec3 p){
  float s=0.0,a=0.5;
  for(int i=0;i<OCT;i++){float n=1.0-abs(snoise(p));s+=a*n*n;p=p*2.1+vec3(5.2,1.3,8.8);a*=0.5;}
  return s;
}
`;

/* ---------- shared vertex shaders ---------- */

export const BODY_VS = /* glsl */`
varying vec3 vObj;
varying vec3 vW;
varying vec3 vN;
void main(){
  vObj = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const UV_VS = /* glsl */`
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const SKY_VS = /* glsl */`
varying vec3 vW;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

/* ---------- sky: nebula baked once into a cube map ---------- */

export const NEBULA_FS = /* glsl */`
varying vec3 vW;
${NOISE}
void main(){
  vec3 d = normalize(vW);
  vec3 axis = normalize(vec3(0.0, 1.0, -0.38));
  float band = exp(-pow(dot(d, axis) * 2.4, 2.0));
  float n1 = fbm(d * 1.7 + vec3(3.1, 0.0, 1.2));
  float n2 = fbm(d * 3.4 + n1 * 1.7);
  float n3 = ridged(d * 6.5 + n2 * 1.2);
  float dens = smoothstep(-0.15, 0.85, n1 * 0.6 + n2 * 0.75) * (0.18 + 0.82 * band);
  vec3 indigo = vec3(0.020, 0.018, 0.075);
  vec3 violet = vec3(0.075, 0.020, 0.095);
  vec3 teal   = vec3(0.008, 0.050, 0.070);
  vec3 ember  = vec3(0.110, 0.040, 0.016);
  vec3 c = mix(indigo, violet, smoothstep(-0.25, 0.6, n2));
  c = mix(c, teal, smoothstep(0.15, 0.7, n1) * 0.65);
  c += ember * smoothstep(0.5, 0.95, n3) * band * 0.9;
  vec3 col = vec3(0.0012, 0.0014, 0.0040) + c * dens * 0.55 + vec3(0.006, 0.006, 0.014) * band;
  col *= 1.0 - smoothstep(0.45, 0.95, n3) * band * 0.55;   /* dust lanes */
  /* stored perceptually (sqrt) so an 8-bit cube map does not band */
  gl_FragColor = vec4(sqrt(max(col, 0.0)), 1.0);
}`;

export const SKY_FS = /* glsl */`
uniform samplerCube uEnv;
uniform float uGain;
varying vec3 vW;
void main(){
  vec3 s = textureCube(uEnv, normalize(vW)).rgb;
  gl_FragColor = vec4(s * s * uGain, 1.0);
  ${OUT}
}`;

/* ---------- starfield layers ---------- */

export const STARS_VS = /* glsl */`
attribute float aSize;
attribute vec3 aColor;
attribute float aSeed;
uniform float uTime;
uniform float uPR;
uniform float uBright;
varying vec3 vColor;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float tw = 0.72 + 0.28 * sin(uTime * (0.5 + aSeed * 2.4) + aSeed * 61.0);
  gl_PointSize = max(aSize * uPR, 1.0);
  vColor = aColor * mix(1.0, tw, step(0.35, aSeed)) * uBright;
}`;

export const STARS_FS = /* glsl */`
varying vec3 vColor;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a *= a;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor * a, 1.0);
  ${OUT}
}`;

/* ---------- warp streaks: line pairs that ride with the camera ---------- */

export const STREAK_VS = /* glsl */`
attribute float aTail;
attribute float aSeed;
uniform vec3 uDir;
uniform float uWarp;
uniform float uTravel;
uniform float uLen;
uniform float uRad;
varying float vA;
void main(){
  vec3 p = position;
  float along = dot(p, uDir);
  float moved = mod(along - uTravel * (0.55 + aSeed) + uRad, 2.0 * uRad) - uRad;
  p += uDir * (moved - along);
  float len = uLen * uWarp * (0.35 + aSeed * 0.9);
  p += uDir * len * aTail;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float radial = length(p - uDir * dot(p, uDir));
  vA = uWarp * (1.0 - aTail) * smoothstep(uRad, uRad * 0.55, abs(moved)) * smoothstep(0.6, 3.0, radial);
}`;

export const STREAK_FS = /* glsl */`
varying float vA;
void main(){
  gl_FragColor = vec4(vec3(0.72, 0.84, 1.0) * vA * 1.7, 1.0);
  ${OUT}
}`;

/* ---------- the star ---------- */

export const SUN_FS = /* glsl */`
uniform float uTime;
uniform float uHover;
varying vec3 vObj;
varying vec3 vW;
varying vec3 vN;
${NOISE}
void main(){
  vec3 p = normalize(vObj);
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  float mu = max(dot(N, V), 0.0);
  float n = fbm(p * 3.0 + vec3(0.0, uTime * 0.025, 0.0));
  float g = fbm(p * 10.0 + n * 1.6 - vec3(uTime * 0.04));
  float cells = 1.0 - abs(snoise(p * 24.0 + n * 2.2 + uTime * 0.07));
  cells = cells * cells * cells;
  vec3 hot  = vec3(1.0, 0.86, 0.62);
  vec3 warm = vec3(1.0, 0.50, 0.15);
  vec3 deep = vec3(0.70, 0.18, 0.03);
  vec3 c = mix(warm, hot, smoothstep(-0.35, 0.55, n + g * 0.5));
  c = mix(c, deep, smoothstep(0.3, 0.75, -g) * 0.55);
  c += hot * cells * 0.22;
  float limb = pow(mu, 0.4);
  c = mix(c * vec3(1.0, 0.55, 0.32), c, limb);
  c *= mix(0.5, 1.0, limb);
  gl_FragColor = vec4(c * (1.9 + uHover * 0.5), 1.0);
  ${OUT}
}`;

export const CORONA_FS = /* glsl */`
uniform float uTime;
uniform float uScale;
uniform float uIntensity;
varying vec2 vUv;
${NOISE}
void main(){
  vec2 c = (vUv - 0.5) * 2.0 * uScale;
  float r = length(c);
  vec2 dir = c / max(r, 1e-4);
  float x = max(r - 1.0, 0.0);
  float rays = fbm(vec3(dir * 2.4, x * 0.35 - uTime * 0.05)) * 0.5 + 0.5;
  float fine = snoise(vec3(dir * 11.0, uTime * 0.04 + x * 0.1)) * 0.5 + 0.5;
  float streak = fine * fine * fine;
  float halo = exp(-x * 2.6) * 1.15 + exp(-x * 0.8) * 0.3;
  float corona = halo * (0.45 + 1.1 * rays * rays + 0.7 * streak * exp(-x * 0.9));
  corona *= smoothstep(uScale, uScale * 0.55, r);
  vec3 col = mix(vec3(1.0, 0.36, 0.09), vec3(1.0, 0.80, 0.52), exp(-x * 1.7));
  gl_FragColor = vec4(col * corona * uIntensity, 1.0);
  ${OUT}
}`;

export const HALO_FS = /* glsl */`
uniform float uScale;
uniform float uIntensity;
varying vec2 vUv;
void main(){
  vec2 c = (vUv - 0.5) * 2.0 * uScale;
  float r = length(c);
  float x = max(r - 1.0, 0.0);
  float h = exp(-x * 0.6) * 0.11 + exp(-x * 0.22) * 0.018;
  float ana = exp(-abs(c.y) * 9.0) * exp(-abs(c.x) * 0.2) * 0.22;
  vec3 col = vec3(1.0, 0.55, 0.26) * h + vec3(1.0, 0.72, 0.48) * ana;
  col *= smoothstep(uScale, uScale * 0.45, r);
  gl_FragColor = vec4(col * uIntensity, 1.0);
  ${OUT}
}`;

/* ---------- planets ----------
   uType: 0 banded giant, 1 ocean world, 2 molten, 3 ice, 4 rock */

export const PLANET_FS = /* glsl */`
uniform float uTime;
uniform float uType;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uAtmo;
uniform float uSeed;
uniform float uHover;
uniform float uBand;
uniform float uTurb;
uniform float uStorm;
varying vec3 vObj;
varying vec3 vW;
varying vec3 vN;
${NOISE}
void main(){
  vec3 p = normalize(vObj);
  vec3 N = normalize(vN);
  vec3 L = normalize(-vW);
  vec3 V = normalize(cameraPosition - vW);
  float ndl = dot(N, L);
  float day = smoothstep(-0.12, 0.45, ndl);
  vec3 q = p + vec3(uSeed * 1.7, -uSeed * 2.3, uSeed * 0.9);
  vec3 col;
  vec3 emi = vec3(0.0);
  float spec = 0.0;
  float specPow = 40.0;

  if (uType < 0.5) {
    float t = uTime * 0.012;
    float w1 = fbm(vec3(q.x * 1.4 + t, q.y * uBand * 0.35, q.z * 1.4 - t));
    float lat = p.y * uBand + w1 * uTurb;
    float bands = 0.5 + 0.5 * sin(lat * 3.14159);
    float fine = fbm(vec3(q.x * 3.0, (p.y + w1 * 0.05 * uTurb) * uBand * 4.0, q.z * 3.0) + vec3(t * 2.0, 0.0, 0.0));
    col = mix(uC1, uC2, smoothstep(0.12, 0.88, bands));
    col = mix(col, uC3, smoothstep(0.05, 0.7, fine * 0.8 + bands * 0.25) * 0.55);
    if (uStorm > 0.5) {
      vec3 sc = normalize(vec3(0.75, -0.30, 0.58));
      vec3 dv = p - sc;
      float d = length(dv);
      vec3 ax = normalize(cross(sc, vec3(0.0, 1.0, 0.0)));
      float ang = atan(dot(dv, vec3(0.0, 1.0, 0.0)), dot(dv, ax));
      float swirl = snoise(vec3(cos(ang + d * 14.0 - uTime * 0.25) * 1.5, sin(ang + d * 14.0 - uTime * 0.25) * 1.5, d * 6.0));
      float storm = smoothstep(0.24, 0.02, d + swirl * 0.035);
      col = mix(col, uC3 * 1.08, storm * 0.85);
      col = mix(col, uC1 * 0.5, smoothstep(0.05, 0.0, d) * 0.9);
    }
  } else if (uType < 1.5) {
    float h = fbm(q * 1.7);
    float sea = 0.04;
    float land = smoothstep(sea, sea + 0.03, h);
    vec3 ocean = mix(uC1 * 0.32, uC1, smoothstep(-0.55, sea, h));
    vec3 ground = mix(uC2, uC3, smoothstep(sea + 0.05, 0.5, h));
    col = mix(ocean, ground, land);
    float ice = smoothstep(0.78, 0.92, abs(p.y) + h * 0.12);
    col = mix(col, vec3(0.86, 0.92, 0.98), ice);
    spec = (1.0 - land) * (1.0 - ice) * 0.9;
    specPow = 70.0;
    float cl = fbm(q * 2.6 + vec3(uTime * 0.010, 0.0, uTime * 0.006));
    float clouds = smoothstep(0.08, 0.6, cl);
    col = mix(col, vec3(0.95, 0.97, 1.0), clouds * 0.8);
    spec *= 1.0 - clouds;
    float city = smoothstep(0.45, 0.85, snoise(q * 22.0)) * land * (1.0 - ice) * (1.0 - clouds * 0.9);
    emi += vec3(1.0, 0.66, 0.32) * city * 0.9 * (1.0 - smoothstep(-0.25, 0.1, ndl));
  } else if (uType < 2.5) {
    float n = fbm(q * 2.0);
    float cr = pow(1.0 - abs(snoise(q * 3.2 + n * 1.4)), 10.0);
    float cr2 = pow(1.0 - abs(snoise(q * 7.0 - n)), 14.0);
    col = mix(uC1, uC2, smoothstep(-0.5, 0.6, n));
    float pulse = 0.75 + 0.25 * sin(uTime * 0.9 + n * 8.0);
    emi += uC3 * (cr * 1.9 + cr2 * 0.9) * pulse;
    emi += uC3 * 0.05 * (1.0 - day);
  } else if (uType < 3.5) {
    float n = fbm(q * 1.8);
    float r = pow(1.0 - abs(snoise(q * 4.5 + n * 0.9)), 7.0);
    col = mix(uC1, uC2, smoothstep(-0.4, 0.5, n));
    col = mix(col, uC3, r * 0.7);
    spec = 0.45;
    specPow = 24.0;
    emi += uC3 * r * 0.05;
  } else {
    float n = fbm(q * 2.6);
    float cr = smoothstep(0.0, 0.25, abs(snoise(q * 5.5)));
    col = mix(uC1, uC2, smoothstep(-0.5, 0.5, n)) * (0.7 + 0.3 * cr);
  }

  vec3 H = normalize(L + V);
  float s = pow(max(dot(N, H), 0.0), specPow) * spec * day;
  vec3 lit = col * (0.018 + 0.98 * max(ndl, 0.0));
  float tb = smoothstep(0.3, 0.0, abs(ndl + 0.04));
  lit += col * vec3(1.0, 0.5, 0.28) * tb * 0.14;
  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.6);
  vec3 atm = uAtmo * fr * (0.06 + 1.15 * smoothstep(-0.35, 0.7, ndl)) * (1.0 + uHover * 0.9);
  gl_FragColor = vec4(lit + emi + atm + s * vec3(1.0, 0.96, 0.88) * 1.3, 1.0);
  ${OUT}
}`;

/* back-face shell: glow outside the limb, brighter on the day side */
export const ATMO_FS = /* glsl */`
uniform vec3 uAtmo;
uniform vec3 uCenter;
uniform float uHover;
uniform float uStrength;
uniform float uEdge;
varying vec3 vW;
varying vec3 vN;
void main(){
  vec3 V = normalize(cameraPosition - vW);
  vec3 N = normalize(vN);
  float k = -dot(N, V);
  float glow = pow(clamp(k / uEdge, 0.0, 1.0), 2.4);
  vec3 Np = normalize(N + V * k);
  vec3 L = normalize(-uCenter);
  float light = smoothstep(-0.5, 0.7, dot(Np, L));
  vec3 col = uAtmo * glow * (0.04 + light) * uStrength * (1.0 + uHover * 1.2);
  gl_FragColor = vec4(col, 1.0);
  ${OUT}
}`;

export const RING_VS = /* glsl */`
varying vec3 vL;
varying vec3 vW;
void main(){
  vL = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const RING_FS = /* glsl */`
uniform vec3 uColor;
uniform float uInner;
uniform float uOuter;
uniform vec3 uCenter;
uniform float uR;
uniform float uSeed;
uniform float uHover;
varying vec3 vL;
varying vec3 vW;
${NOISE}
void main(){
  float r = length(vL.xy);
  float x = (r - uInner) / (uOuter - uInner);
  float b = snoise(vec3(x * 13.0, uSeed, 0.0)) * 0.5 + 0.5;
  float b2 = snoise(vec3(x * 58.0, uSeed + 3.0, 0.0)) * 0.5 + 0.5;
  float dens = smoothstep(0.0, 0.07, x) * smoothstep(1.0, 0.86, x) * (0.3 + 0.7 * b) * (0.55 + 0.45 * b2);
  dens *= 1.0 - smoothstep(0.55, 0.585, x) * smoothstep(0.66, 0.625, x) * 0.9;
  vec3 L = normalize(-vW);
  vec3 toC = uCenter - vW;
  float t = dot(toC, L);
  float dist = length(toC - L * t);
  float sh = t > 0.0 ? smoothstep(uR * 0.92, uR * 1.06, dist) : 1.0;
  vec3 V = normalize(cameraPosition - vW);
  float fwd = pow(max(dot(-V, L), 0.0), 6.0);
  vec3 col = uColor * (0.12 + 0.95 * sh) + uColor * fwd * 0.9 * sh;
  col *= 1.0 + uHover * 0.5;
  gl_FragColor = vec4(col, dens * 0.92);
  ${OUT}
}`;

/* ---------- moons and asteroids (instanced) ---------- */

export const ROCK_VS = /* glsl */`
varying vec3 vObj;
varying vec3 vW;
varying vec3 vN;
void main(){
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = modelMatrix * instanceMatrix;
  #endif
  vObj = position;
  vec4 w = m * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(m) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const ROCK_FS = /* glsl */`
uniform vec3 uColor;
uniform float uRim;
varying vec3 vObj;
varying vec3 vW;
varying vec3 vN;
${NOISE}
void main(){
  vec3 N = normalize(vN);
  vec3 L = normalize(-vW);
  vec3 V = normalize(cameraPosition - vW);
  float n = snoise(normalize(vObj) * 3.2) * 0.5 + 0.5;
  vec3 c = uColor * (0.6 + 0.4 * n);
  float d = max(dot(N, L), 0.0);
  float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  vec3 col = c * (0.02 + d) + uColor * fr * uRim;
  gl_FragColor = vec4(col, 1.0);
  ${OUT}
}`;

/* ---------- orbits ---------- */

export const ORBIT_VS = /* glsl */`
attribute float aT;
uniform float uPhase;
varying float vB;
void main(){
  vB = fract(uPhase - aT);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const ORBIT_FS = /* glsl */`
uniform vec3 uColor;
uniform float uBase;
uniform float uHover;
uniform float uDim;
varying float vB;
void main(){
  float trail = exp(-vB * 6.5);
  float a = (uBase + trail * 0.85 + uHover * 0.35) * uDim;
  gl_FragColor = vec4(uColor * a, 1.0);
  ${OUT}
}`;

/* ---------- the uncatalogued object ---------- */

export const COMET_HEAD_FS = /* glsl */`
uniform float uHover;
varying vec3 vObj;
varying vec3 vW;
varying vec3 vN;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  float fr = pow(1.0 - max(dot(N, V), 0.0), 1.5);
  vec3 col = mix(vec3(1.4, 1.5, 1.7), vec3(0.6, 0.85, 1.6), fr) * (1.6 + uHover);
  gl_FragColor = vec4(col, 1.0);
  ${OUT}
}`;

export const TAIL_VS = /* glsl */`
attribute float aT;
attribute vec3 aRnd;
uniform vec3 uHead;
uniform vec3 uAway;
uniform vec3 uSide;
uniform float uLen;
uniform float uTime;
uniform float uPR;
varying float vA;
varying float vKind;
void main(){
  float kind = step(0.62, aRnd.z);
  float t = fract(aT + uTime * 0.045 * (0.6 + aRnd.x));
  vec3 up = normalize(cross(uAway, uSide));
  float spread = t * mix(0.5, 0.1, kind) * uLen * 0.22;
  vec3 curve = uSide * t * t * mix(0.4, 0.0, kind) * uLen;
  vec3 p = uHead + uAway * t * uLen + curve + (uSide * (aRnd.x - 0.5) + up * (aRnd.y - 0.5)) * spread * 2.0;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(mix(2.6, 1.7, kind) * uPR * (1.0 - t * 0.5) * (42.0 / -mv.z), 1.0, 9.0);
  vA = (1.0 - t) * (1.0 - t);
  vKind = kind;
}`;

export const TAIL_FS = /* glsl */`
varying float vA;
varying float vKind;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  vec3 col = mix(vec3(1.0, 0.88, 0.72), vec3(0.45, 0.72, 1.0), vKind);
  gl_FragColor = vec4(col * a * vA * 0.55, 1.0);
  ${OUT}
}`;

/* ---------- post: warp blur, chromatic split, vignette ---------- */

export const WARP_PASS = {
  uniforms: {
    tDiffuse: { value: null },
    uWarp: { value: 0 },
    uCenter: { value: null },
    uAspect: { value: 1 },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform float uWarp;
    uniform vec2 uCenter;
    uniform float uAspect;
    varying vec2 vUv;
    void main(){
      vec2 dir = vUv - uCenter;
      float d = length(dir * vec2(uAspect, 1.0));
      vec3 col;
      if (uWarp < 0.002) {
        col = texture2D(tDiffuse, vUv).rgb;
      } else {
        vec3 acc = vec3(0.0);
        float ws = 0.0;
        float strength = uWarp * 0.055;
        float ca = uWarp * 0.006 * d;
        float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        for (int i = 0; i < 16; i++) {
          float t = (float(i) + jit) / 16.0;
          float s = 1.0 - strength * t;
          float w = 1.0 - t * 0.65;
          acc.r += texture2D(tDiffuse, uCenter + dir * (s + ca)).r * w;
          acc.g += texture2D(tDiffuse, uCenter + dir * s).g * w;
          acc.b += texture2D(tDiffuse, uCenter + dir * (s - ca)).b * w;
          ws += w;
        }
        col = acc / ws;
      }
      float v = smoothstep(1.3, 0.3, d);
      col *= mix(0.62, 1.0, v);
      gl_FragColor = vec4(col, 1.0);
    }`,
};
