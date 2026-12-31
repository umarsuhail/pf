// Drop-in, transparent WebGL 2 component for the included GLBs.
class LiveFish extends HTMLElement {
 static get observedAttributes(){return ['paused','fish','speed']}
 connectedCallback(){
  if(this.shadowRoot){this.attributeChangedCallback();return}
  const root=this.attachShadow({mode:'open'})
  root.innerHTML='<style>:host{display:block;width:100%;height:100%}canvas{display:block;width:100%;height:100%}</style><canvas aria-label="Swimming fish"></canvas>'
  const canvas=root.querySelector('canvas'), gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl){root.innerHTML='WebGL 2 is required to display the fish.';return}
  const program=gl.createProgram()
  function shader(type,src){
   const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(program,s)
  }
  shader(gl.VERTEX_SHADER,`
  layout(location=0) in vec3 p;
  layout(location=1) in vec3 n;
  layout(location=2) in vec2 uv;
  layout(location=3) in vec3 a;
  layout(location=4) in vec3 b;
  layout(location=5) in vec3 c;
  layout(location=6) in vec3 d;
  uniform vec4 pose,place;
  out vec2 st;out vec3 normal;
  vec3 rotateFish(vec3 v){
    v.xz=mat2(cos(pose.y),sin(pose.y),-sin(pose.y),cos(pose.y))*v.xz;
    v.xy=mat2(cos(pose.z),sin(pose.z),-sin(pose.z),cos(pose.z))*v.xy;
    return v;
  }
  void main(){
   float u=cos(pose.x),v=sin(pose.x);
   vec3 q=rotateFish(p+u*a+v*b);
   normal=rotateFish(n+u*c+v*d);st=uv;
   gl_Position=vec4(place.xy+q.xy*place.zw,-q.z*.16-pose.w,1.);
  }`)
  shader(gl.FRAGMENT_SHADER,`
  precision highp float;
  uniform sampler2D skin;
  in vec2 st; in vec3 normal;out vec4 frag;
  void main(){
   vec3 N=normalize(normal),col=texture(skin,st).rgb;
   float key=dot(N,normalize(vec3(.35,.89,.54)));
   float rim=pow(1.-max(0.,N.z),3.);
   float gloss=clamp((.17-max(max(col.r,col.g),col.b))*17.,0.,1.);
   float h=max(0.,dot(N,normalize(vec3(-.25,.52,1.))));
   float h2=max(0.,dot(N,normalize(vec3(.61,.45,1.))));
   vec3 lit=col*(vec3(.83,.78,.76)+.265*key+.073*N.z)+vec3(.10,.17,.21)*rim;
   lit+=.105*pow(h,9.)+.12*pow(h2,19.)+gloss*(.50*pow(h,43.)+.26*pow(h2,65.));
   frag=vec4(lit,1.);
  }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE)
  const pose=gl.getUniformLocation(program,'pose'),place=gl.getUniformLocation(program,'place')
  async function load(name,i){
   const bytes=window.FISH_DATA?Uint8Array.from(atob(window.FISH_DATA[i]),c=>c.charCodeAt(0)).buffer:await (await fetch(new URL(name+'.glb',fishBase))).arrayBuffer()
   const len=new DataView(bytes).getUint32(12,true)
   const g=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len))),pr=g.meshes[0].primitives[0]
   const view=id=>{let v=g.bufferViews[id];return new Uint8Array(bytes,28+len+v.byteOffset,v.byteLength)}
   const tex=await createImageBitmap(new Blob([view(g.images[0].bufferView)],{type:'image/png'}))
   const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tex);gl.generateMipmap(gl.TEXTURE_2D);tex.close()
   const vao=gl.createVertexArray();gl.bindVertexArray(vao)
   function bind(id,target){gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,view(g.accessors[id].bufferView),gl.STATIC_DRAW)}
   const [s,t]=pr.targets
   ;[pr.attributes.POSITION,pr.attributes.NORMAL,pr.attributes.TEXCOORD_0,s.POSITION,t.POSITION,s.NORMAL,t.NORMAL].forEach((id,j)=>{
    bind(id,gl.ARRAY_BUFFER);gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?2:3,gl.FLOAT,false,0,0)
   })
   bind(pr.indices,gl.ELEMENT_ARRAY_BUFFER)
   return {name,texture,vao,count:g.accessors[pr.indices].count,period:g.accessors[g.animations[0].samplers[0].input].max[0]}
  }
  Promise.all(['Goldfish','BlueTang','Clownfish'].map(load)).then(models=>{
   let time=0,last=0
   const draw=now=>{
    if(!this.isConnected)return
    let paused=this.hasAttribute('paused')
    if(!paused&&last)time+=Math.min(.05,(now-last)/1000)*(Number(this.getAttribute('speed')??1)||0)
    last=now
    const ratio=Math.min(2,devicePixelRatio),W=Math.round(canvas.clientWidth*ratio),H=Math.round(canvas.clientHeight*ratio)
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    const selected=this.getAttribute('fish'),solo=models.some(m=>m.name===selected)
    models.forEach(({name,texture,vao,count,period},i)=>{
     if(solo&&selected!==name)return
     let u=time*[.326,.39,.29][i]+[-.75,2.45,.23][i]
     let size=solo?Math.min(W*.31,H*.365):Math.min(W*.234,H*[.171,.202,.168][i])
     let x=(.94-2*size/W)*Math.sin(u),y=(solo?0:[.49,-.015,-.545][i])+.058*Math.sin(2*u+i)
     let yaw=Math.atan2(.42*Math.sin(-u),Math.cos(u))
     if(solo){yaw=.49+.44*Math.sin(time*.75);x=.09*Math.sin(u)}
     size*=1+.067*Math.cos(u)
     gl.uniform4f(place,x,y,2*size/W,2*size/H)
     gl.uniform4f(pose,time*2*Math.PI/period+i+.19*Math.sin(3*u),yaw+.057*Math.sin(time*2*Math.PI/period+i),.07*Math.cos(2*u+i)*Math.cos(yaw),.34*Math.sin(-u))
     gl.bindTexture(gl.TEXTURE_2D,texture);gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
    })
    if(!paused)this.frame=requestAnimationFrame(draw)
   }
   this.draw=draw;this.attributeChangedCallback()
  }).catch(err=>{console.error(err);root.innerHTML='Could not load fish. Check the GLB file paths.'})
 }
 attributeChangedCallback(){cancelAnimationFrame(this.frame);if(this.draw&&this.isConnected)this.frame=requestAnimationFrame(this.draw)}
 disconnectedCallback(){cancelAnimationFrame(this.frame)}
}
const fishBase=document.currentScript.src||location.href
customElements.define('live-fish',LiveFish)
