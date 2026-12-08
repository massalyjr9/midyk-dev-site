"use client";

// Fond liquide bordeaux et jaune derrière l'accueil : il s'écarte autour du pointeur,
// s'agite quand on défile vite et change de teinte au fil de la page.
// Avec « réduire les animations », une seule image fixe est dessinée.

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { animationsReduites } from "@/lib/capacites";

const SHADER = `precision highp float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;uniform float v;
vec3 perm(vec3 x){return mod(((x*34.)+1.)*x,289.);}
float sn(vec2 v){const vec4 C=vec4(.211324865,.366025404,-.577350269,.024390244);
  vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=x0.x>x0.y?vec2(1,0):vec2(0,1);
  vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod(i,289.);
  vec3 p=perm(perm(i.y+vec3(0,i1.y,1))+i.x+vec3(0,i1.x,1));
  vec3 mm=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);mm*=mm;mm*=mm;
  vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 a0=x-floor(x+.5);
  mm*=1.79284291-.85373472*(a0*a0+h*h);
  vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(mm,g);}
void main(){
  vec2 uv=gl_FragCoord.xy/r;vec2 p=uv;p.x*=r.x/r.y;
  vec2 mp=m;mp.x*=r.x/r.y;
  p+=(p-mp)*.25*exp(-distance(p,mp)*4.);
  float tt=t*.08+s*1.5;
  float n=sn(p*1.3+vec2(tt,-tt*.7));
  n+=.5*sn(p*2.6-vec2(tt*1.3,tt)+n);
  n+=v*.6*sn(p*6.+t);
  vec3 col=mix(vec3(.05,.024,.03),vec3(.5,0.,.125),smoothstep(-.4,.6,n));
  col=mix(col,vec3(1.,.72,.01),smoothstep(.75,1.25,n+.25*sin(s*6.2831))*.85);
  col*=1.-.55*length(uv-.5);
  gl_FragColor=vec4(col,1.);
}`;

export default function FondLiquide() {
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const gl = toile.current?.getContext("webgl");
    if (!gl) return;
    const shader = (type: number, src: string) => {
      const o = gl.createShader(type)!;
      gl.shaderSource(o, src);
      gl.compileShader(o);
      return o;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}"));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, SHADER));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const [uR, uT, uM, uS, uV] = ["r", "t", "m", "s", "v"].map(u);

    const souris = { x: 0.5, y: 0.5, cx: 0.5, cy: 0.5 };
    let vitesse = 0;
    let dernierY = window.scrollY;
    const fixe = animationsReduites();

    const dessiner = (temps: number) => {
      souris.x += (souris.cx - souris.x) * 0.06;
      souris.y += (souris.cy - souris.y) * 0.06;
      const dy = Math.abs(window.scrollY - dernierY);
      dernierY = window.scrollY;
      vitesse += (Math.min(dy / 60, 1) - vitesse) * 0.08;
      gl.uniform2f(uR, gl.canvas.width, gl.canvas.height);
      gl.uniform1f(uT, fixe ? 0 : temps);
      gl.uniform2f(uM, souris.x, souris.y);
      gl.uniform1f(uS, window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight));
      gl.uniform1f(uV, vitesse);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const taille = () => {
      const d = Math.min(window.devicePixelRatio, 1.25);
      gl.canvas.width = window.innerWidth * d;
      gl.canvas.height = window.innerHeight * d;
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      if (fixe) dessiner(0);
    };
    const pointeur = (e: PointerEvent) => {
      souris.cx = e.clientX / window.innerWidth;
      souris.cy = 1 - e.clientY / window.innerHeight;
    };
    taille();
    window.addEventListener("resize", taille);
    if (!fixe) {
      window.addEventListener("pointermove", pointeur);
      gsap.ticker.add(dessiner);
    }
    return () => {
      window.removeEventListener("resize", taille);
      window.removeEventListener("pointermove", pointeur);
      gsap.ticker.remove(dessiner);
    };
  }, []);

  return <canvas ref={toile} className="im-fond" aria-hidden="true" />;
}
