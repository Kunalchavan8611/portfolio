// The first screen's photo reacts to the cursor: moving across it drags the
// picture along, with a slight colour split, and it settles back when you stop.
// The normal photo stays underneath, so without WebGL nothing is missing.
{
const photo = document.querySelector(".me"), hero = document.getElementById("home");
const TRAIL = 128;      // resolution of the motion map
const REACH = .13;     // cursor radius, as a share of the photo's height
const PULL = 3.4;       // how far the picture is dragged
const FADE = .05;       // share of the motion left after one second

const QUAD = `#version 300 es
out vec2 uv;
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;

// Motion map: last frame's motion drifts and fades, and the cursor adds its own.
const MOVE = `#version 300 es
precision highp float;
in vec2 uv;out vec4 o;
uniform sampler2D last;uniform vec2 at,push;uniform float aspect,keep,reach;
void main(){
  vec2 m=texture(last,uv).xy;
  m=texture(last,uv-m*.12).xy*keep;
  vec2 d=(uv-at)*vec2(aspect,1);
  float near=exp(-dot(d,d)/(reach*reach));
  o=vec4(mix(m,push,near*min(1.,length(push)*40.)),0,1);
}`;

// Picture: average it along the motion, red first and blue last.
const DRAW = `#version 300 es
precision highp float;
in vec2 uv;out vec4 o;
uniform sampler2D motion,image;uniform vec4 crop;uniform float pull;
float noise(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
void main(){
  vec2 m=texture(motion,uv).xy*pull;
  float force=length(m);
  if(force<.0008){o=vec4(0);return;}
  vec3 sum=vec3(0),total=vec3(0);
  float shift=noise(gl_FragCoord.xy);
  for(int i=0;i<16;i++){
    float k=(float(i)+shift)/16.;
    vec3 w=vec3(1.2-k,1.-abs(k-.5),.2+k);
    vec2 p=clamp(uv-m*k,0.,1.);
    sum+=texture(image,crop.xy+vec2(p.x,1.-p.y)*crop.zw).rgb*w;
    total+=w;
  }
  float a=smoothstep(.0008,.006,force);
  o=vec4(sum/total*a,a);
}`;

async function start() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  await photo.decode();
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) return;

  const program = frag => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return { p, at: name => gl.getUniformLocation(p, name) };
  };
  const texture = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return t;
  };
  const move = program(MOVE), draw = program(DRAW);
  const image = texture();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  let [from, to] = [0, 1].map(() => {
    const t = texture(), f = gl.createFramebuffer();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, TRAIL, TRAIL, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f };
  });
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return;
  gl.bindVertexArray(gl.createVertexArray());

  canvas.className = "me smear";
  canvas.setAttribute("aria-hidden", "true");
  photo.after(canvas);
  canvas.addEventListener("webglcontextlost", () => canvas.remove());

  // The part of the photo that shows, matching object-fit and object-position.
  let crop, aspect;
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, sharp = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp);
    aspect = w / h;
    const own = photo.naturalWidth / photo.naturalHeight;
    const cw = Math.min(1, aspect / own), ch = Math.min(1, own / aspect);
    const [px, py] = getComputedStyle(photo).objectPosition.split(" ").map(v => parseFloat(v) / 100);
    crop = [(1 - cw) * px, (1 - ch) * py, cw, ch];
  };
  fit();
  new ResizeObserver(fit).observe(canvas);

  let at = null, moved = [0, 0], push = [0, 0], before = 0, quiet = 0, running = false;
  const point = (x, y) => {
    const r = canvas.getBoundingClientRect();
    const now = [(x - r.left) / r.width, 1 - (y - r.top) / r.height];
    if (at) { moved[0] += now[0] - at[0]; moved[1] += now[1] - at[1]; }
    at = now;
    quiet = 0;
    if (!running) { running = true; before = performance.now(); requestAnimationFrame(frame); }
  };
  function frame(time) {
    const dt = Math.min(.05, Math.max(.001, (time - before) / 1000));
    before = time; quiet += dt;
    // Cursor speed per 1/60 s, eased and capped so a flick doesn't tear the picture.
    const ease = 1 - Math.pow(.001, dt * 4);
    push = push.map((v, i) => v + (moved[i] / (dt * 60) - v) * ease);
    moved = [0, 0];
    const cap = Math.min(1, .09 / (Math.hypot(...push) || 1));

    gl.disable(gl.BLEND);
    gl.useProgram(move.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.f);
    gl.viewport(0, 0, TRAIL, TRAIL);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.t);
    gl.uniform1i(move.at("last"), 0);
    gl.uniform2f(move.at("at"), ...at);
    gl.uniform2f(move.at("push"), push[0] * cap, push[1] * cap);
    gl.uniform1f(move.at("aspect"), aspect);
    gl.uniform1f(move.at("keep"), Math.pow(FADE, dt));
    gl.uniform1f(move.at("reach"), REACH);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    [from, to] = [to, from];

    gl.useProgram(draw.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindTexture(gl.TEXTURE_2D, from.t);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, image);
    gl.uniform1i(draw.at("motion"), 0);
    gl.uniform1i(draw.at("image"), 1);
    gl.uniform4f(draw.at("crop"), ...crop);
    gl.uniform1f(draw.at("pull"), PULL);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // Everything has settled after two still seconds, so stop using the GPU.
    if (quiet < 2) requestAnimationFrame(frame);
    else { running = false; at = null; push = [0, 0]; }
  }
  hero.addEventListener("pointermove", e => { if (e.pointerType === "mouse") point(e.clientX, e.clientY); });
  hero.addEventListener("pointerleave", () => { at && (moved = [0, 0]); });
  hero.addEventListener("touchstart", () => { at = running ? at : null; }, { passive: true });
  hero.addEventListener("touchmove", e => point(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
}
start().catch(() => {});
}
