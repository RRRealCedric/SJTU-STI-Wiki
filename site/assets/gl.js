import { steps, stride, capacity } from './curves.js'

const ribbon = `#version 300 es
precision highp float;
uniform highp sampler2D rows;
uniform vec2 viewport;
uniform float segments;
uniform float dpr;
out vec3 energy;
out float edge;

vec4 at(int i) {
  return texelFetch(rows, ivec2(i,gl_InstanceID),0);
}
vec4 curve(float t) {
  float p = clamp(t,0.,1.) * ${steps}.;
  int i = min(int(p), ${steps - 1});
  float u = p - float(i);
  vec4 a = at(max(i-1,0)), b = at(i), c = at(i+1), d = at(min(i+2,${steps}));
  return b + .5*u*(c-a + u*(2.*a-5.*b+4.*c-d+u*(3.*(b-c)+d-a)));
}
void main() {
  vec4 lens = at(${steps + 1}), gate = at(${steps + 2});
  float u = float(gl_VertexID/2) / segments;
  float t = u * gate.x;
  vec4 pos = curve(t);
  vec2 dir = (curve(t+.005).xy - curve(t-.005).xy)*viewport;
  vec2 normal = vec2(dir.y,-dir.x) / max(length(dir), .00001);
  float width = lens.x*dpr*6./pos.z;
  float blurred = max(width + abs(pos.z - lens.y)*lens.z*dpr, 1.1);
  edge = float(gl_VertexID%2)*2.-1.;
  vec2 screen = pos.xy + edge*normal*blurred/viewport;
  gl_Position = vec4((screen*2.-1.)*vec2(1.,-1.),0.,1.);
  float power = pos.w * width / blurred * (1.-smoothstep(.94,1.,u));
  float wall = smoothstep(gate.y-gate.w,gate.y+gate.w,pos.x);
  power *= mix(1.,.3+.7*wall,gate.z);
  vec3 deep = vec3(165.,110.,54.)/255.;
  vec3 gold = vec3(231.,189.,100.)/255.;
  vec3 high = vec3(247.,230.,196.)/255.;
  vec3 body = mix(deep, gold, clamp(.25+lens.w-u*.78,0.,1.));
  body = mix(body,high,.42*lens.w*lens.w);
  energy = body*body*power;
}`

const silk = `#version 300 es
precision highp float;
in vec3 energy;
in float edge;
out vec4 color;
void main() {
  float x = edge*edge;
  color = vec4(energy*(exp(-x*2.4)+.74*exp(-x*14.)),1.);
}`

const sparkle = `#version 300 es
precision highp float;
layout(location=0) in vec4 sprite;
uniform float dpr;
out float light;
out float size;
void main() {
  gl_Position = vec4(sprite.xy*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  gl_PointSize = sprite.z*dpr;
  light = sprite.w;
  size = sprite.z;
}`

const bead = `#version 300 es
precision highp float;
in float light;
in float size;
out vec4 color;
void main() {
  vec2 p = 2.*gl_PointCoord-1.;
  float r = dot(p,p);
  float focus = 1.-smoothstep(14.,40.,size);
  float glint = exp(-r*6.) + 1.85*exp(-r*22.);
  float glow = exp(-r*3.6)*(1.-smoothstep(.45,1.,r));
  vec3 gold = mix(vec3(.95,.61,.21),vec3(.98,.86,.66),focus);
  color = vec4(gold*gold*mix(glow,glint,focus)*light,1.);
}`

const screen = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position = vec4(uv*2.-1.,0.,1.);
}`

const blur = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D source;
uniform vec2 stepUV;
out vec4 color;
void main() {
  vec3 c = texture(source,uv).rgb*.227027;
  for (int i=1; i<=4; i++) {
    float w = i==1 ? .1945946 : i==2 ? .1216216 : i==3 ? .054054 : .016216;
    vec2 offset = stepUV*float(i);
    c += w*(texture(source,uv+offset).rgb + texture(source,uv-offset).rgb);
  }
  color = vec4(c,1.);
}`

const composite = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D source, small, wide;
uniform float shade;
uniform float boundary;
out vec4 color;
void main() {
  vec3 c = texture(source,uv).rgb + .26*texture(small,uv).rgb + .34*texture(wide,uv).rgb;
  vec3 stage = vec3(14.,9.,4.)/255.;
  float mask = boundary > 0. ? smoothstep(boundary-.04,boundary+.18,uv.y) : smoothstep(.26,.50,uv.x);
  c *= mix(1.,mix(.013,1.,mask),shade);
  c = 1.-exp(-.95*c);
  color = vec4(sqrt(stage*stage + (1.-stage*stage)*c),1.);
}`

export function renderer(canvas, gl) {
  const { ARRAY_BUFFER, TEXTURE_2D, FRAMEBUFFER, TRIANGLES } = gl
  const hdr = gl.getExtension('EXT_color_buffer_float')
  const format = hdr ? gl.RGBA16F : gl.RGBA8
  const program = (vert, frag) => {
    const p = gl.createProgram()
    for (const [kind, src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]) {
      const s = gl.createShader(kind)
      gl.shaderSource(s,src)
      gl.compileShader(s)
      gl.attachShader(p,s)
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
      gl.deleteShader(s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
    const locations = {}
    for (let i=0; i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p,i)
      locations[name] = gl.getUniformLocation(p,name)
    }
    return { p, ...locations }
  }
  const silkProgram = program(ribbon,silk)
  const lightProgram = program(sparkle,bead)
  const gaussian = program(screen,blur)
  const final = program(screen,composite)

  function texture(filter) {
    const id = gl.createTexture()
    gl.bindTexture(TEXTURE_2D,id)
    gl.texParameteri(TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter)
    gl.texParameteri(TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter)
    gl.texParameteri(TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    return id
  }
  const rows = texture(gl.NEAREST)
  gl.texStorage2D(TEXTURE_2D,1,gl.RGBA32F,stride,capacity)
  const points = gl.createBuffer()
  gl.bindBuffer(ARRAY_BUFFER,points)
  gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)

  const layers = [1,4,4,8,8].map(scale => ({
    scale, tex:texture(gl.LINEAR), fbo:gl.createFramebuffer(),
  }))
  let w, h, dpr
  function resize(width,height,ratio) {
    dpr = ratio
    w = canvas.width = Math.round(width * ratio)
    h = canvas.height = Math.round(height * ratio)
    gl.activeTexture(gl.TEXTURE0)
    for (const layer of layers) {
      layer.w = Math.max(1,Math.round(w / layer.scale))
      layer.h = Math.max(1,Math.round(h / layer.scale))
      gl.bindTexture(TEXTURE_2D,layer.tex)
      gl.texImage2D(TEXTURE_2D,0,format,layer.w,layer.h,0,gl.RGBA,hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,null)
      gl.bindFramebuffer(FRAMEBUFFER,layer.fbo)
      gl.framebufferTexture2D(FRAMEBUFFER,gl.COLOR_ATTACHMENT0,TEXTURE_2D,layer.tex,0)
      if (gl.checkFramebufferStatus(FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Incomplete bloom target')
    }
  }
  function target(layer) {
    gl.bindFramebuffer(FRAMEBUFFER,layer.fbo)
    gl.viewport(0,0,layer.w,layer.h)
  }
  function draw({ curve, sprites, count, dots, segments }, shade, boundary) {
    const [sharp, tmp4, blur4, tmp8, blur8] = layers
    target(sharp)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE)
    gl.activeTexture(gl.TEXTURE0)
    gl.useProgram(silkProgram.p)
    gl.uniform2f(silkProgram.viewport,w,h)
    gl.uniform1f(silkProgram.segments,segments)
    gl.uniform1f(silkProgram.dpr,dpr)
    gl.bindTexture(TEXTURE_2D,rows)
    gl.texSubImage2D(TEXTURE_2D,0,0,0,stride,count,gl.RGBA,gl.FLOAT,curve)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,2 * (segments + 1),count)
    if (dots) {
      gl.useProgram(lightProgram.p)
      gl.uniform1f(lightProgram.dpr,dpr)
      gl.enableVertexAttribArray(0)
      gl.bufferData(ARRAY_BUFFER,sprites,gl.DYNAMIC_DRAW,0,dots*4)
      gl.drawArrays(gl.POINTS,0,dots)
      gl.disableVertexAttribArray(0)
    }
    gl.disable(gl.BLEND)
    gl.useProgram(gaussian.p)
    function pass(from, to, dx, dy) {
      target(to)
      gl.bindTexture(TEXTURE_2D,from.tex)
      gl.uniform2f(gaussian.stepUV,dx/to.w,dy/to.h)
      gl.drawArrays(TRIANGLES,0,3)
    }
    pass(sharp,tmp4,1,0)
    pass(tmp4,blur4,0,1)
    pass(blur4,tmp8,1,0)
    pass(tmp8,blur8,0,1)
    target({fbo:null,w,h})
    gl.useProgram(final.p)
    gl.uniform1f(final.shade,shade)
    gl.uniform1f(final.boundary,boundary)
    ;[sharp,blur4,blur8].forEach((layer,i) => {
      gl.activeTexture(gl.TEXTURE0+i)
      gl.bindTexture(TEXTURE_2D,layer.tex)
    })
    gl.uniform1i(final.small,1)
    gl.uniform1i(final.wide,2)
    gl.drawArrays(TRIANGLES,0,3)
  }
  return { resize, draw }
}
