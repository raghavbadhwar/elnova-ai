// One continuous mesh, from the hero through the page margin to the closing mark.
(() => {
  const mast = document.querySelector('.mast')
  const object = mast?.querySelector('.object')
  const closing = document.querySelector('.p1 .contact')
  const signature=document.querySelector('.footSignature')
  if(!signature)return
  const enabled=matchMedia('(prefers-reduced-motion: no-preference)')
  const toggles=document.querySelectorAll('#stillMotion,.motionToggle')
  let paused=false
  try{paused=sessionStorage.getItem('elnova-paused')==='yes'}catch{}
  for(const button of toggles)button.onclick=()=>{
    paused=!paused
    try{sessionStorage.setItem('elnova-paused',paused?'yes':'no')}catch{}
    match()
  }
  let deactivate
  const conserve = navigator.connection?.saveData || navigator.hardwareConcurrency <= 2 || navigator.deviceMemory <= 2
  function stop() {
    deactivate?.()
    deactivate = null
    document.body.classList.remove('glass-active')
  }
  let unavailable=!window.WebGL2RenderingContext || !window.ResizeObserver
  function fallback(){
    unavailable=true
    stop()
  }
  function match(){
    const still=paused||!enabled.matches||conserve
    document.documentElement.dataset.motion=still?'paused':'running'
    for(const button of toggles){
      button.hidden=!enabled.matches||!!conserve
      button.textContent=paused?'Resume motion':'Pause motion'
    }
    document.dispatchEvent(new Event('elnova-motion'))
    if(still)stop()
    else if(!deactivate&&!unavailable)start()
  }
  function start() {
    try {
      deactivate = activate()
      document.body.classList.add('glass-active')
    } catch (error) {
      console.warn('Using still artwork.', error.message)
      fallback()
    }
  }

  // Periodic spline. Each row gives the centre line and half-width vector in studio space.
  const sections = [
    [50,350,35,4,-53,24], [104,292,96,15,-57,16], [220,281,120,7,-56,12],
    [350,314,38,-2,-57,-18], [497,389,-81,22,-40,-34], [593,466,-116,47,-29,-17],
    [601,545,-85,57,-32,8], [555,596,2,40,-37,24], [449,579,100,17,-49,20],
    [330,494,121,34,-42,-18], [284,373,110,44,-10,-39], [301,259,-115,20,12,-51],
    [351,174,-128,6,48,-30], [460,102,-99,-5,60,6], [562,64,-22,-41,36,36],
    [610,108,43,-35,-29,43], [587,221,122,-41,-58,8], [492,341,138,-45,-38,-14],
    [388,421,130,-27,-28,-44], [316,455,-20,-19,-24,-52], [245,478,-92,-10,-20,-55], [137,486,-131,26,-26,-48],
    [64,446,-91,14,-46,-25], [37,401,-25,2,-52,8]
  ]
  function spline(t) {
    const i = Math.floor(t), u=t-i, v=1-u
    const weights = [v*v*v,4-6*u*u+3*u*u*u,4-6*v*v+3*v*v*v,u*u*u]
    const point = Array(6).fill(0)
    weights.forEach((weight,k) => {
      const section = sections[(i+k+sections.length-1)%sections.length]
      section.forEach((value,j) => point[j]+=value*weight/6)
    })
    return point
  }
  function ribbon() {
    const vertices = []
    const steps = sections.length*20
    for (let band=-1; band<=1; band++) {
      for (let i=0; i<=steps; i++) {
        const t=i*sections.length/steps, point=spline(t), before=spline(t-.01), after=spline(t+.01)
        for (const side of [-1,1]) {
          const offset = (2*band+(.96+.03*band)*side)/3
          const [x,y,z] = point.slice(0,3).map((value,j)=>value+offset*point[j+3])
          const [a,b,c] = before.slice(0,3).map((value,j)=>after[j]-value+offset*(after[j+3]-before[j+3]))
          const [, , ,d,e,f]=point
          vertices.push(x-349,342-y,z, b*f-c*e, a*f-c*d, a*e-b*d, side, i/steps, band)
        }
      }
    }
    return new Float32Array(vertices)
  }

  const vertex = `#version 300 es
    layout(location=0) in vec3 point;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec2 tex;
    layout(location=3) in float band;
    uniform vec2 angle;
    uniform vec2 morph;
    uniform vec3 endWave; // blend, baseline and visible page width
    uniform float clock;
    uniform vec4 viewport; // visible bounds in layout pixels
    uniform vec4 screen; // width, height, gutter and scroll
    uniform vec3 hero;
    uniform vec3 logo;
    uniform vec2 sound;
    uniform vec3 chapter;
    uniform vec4 motif; // voice, infinity, stacked planes, paired strands
    uniform vec4 story; // voice, impact, systems, industries
    uniform float trail;
    out float strand;
    out vec3 n;
    out vec2 uv;
    void main(){
      vec2 s=sin(angle), c=cos(angle);
      mat3 rotation=mat3(c.x,0.,s.x, 0.,1.,0., -s.x,0.,c.x)*
                    mat3(1.,0.,0., 0.,c.y,-s.y, 0.,s.y,c.y);
      vec3 p=rotation*point;
      n=rotation*normalize(normal);
      // Unspool the knot into three tilted glass hoops. Matching longitude
      // and strip coordinates keeps each travelling highlight on its strand.
      float t=tex.y*6.2831853;
      float width=235.+band*19.+tex.x*13.;
      float spin=band*.59+.88*morph.x;
      mat2 orbitTilt=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
      vec3 orbit=vec3(orbitTilt*vec2(-cos(t)*width,-sin(t)*width*.52),-sin(t)*width*.79);
      p=mix(p,orbit,morph.x);
      n=mix(n,normalize(vec3(orbitTilt*vec2(.16*sin(t),-.75),.6+.22*cos(t)+.1*tex.x)),morph.x);

      // Keep every sample on its original band, even through the reversals.
      vec2 knot=hero.xy+vec2(p.x,-p.y)*hero.z/700.;
      float u=tex.y;
      float z=(.5-u)*1.12;
      float envelope=exp(-22.*z*z);
      float theta=band*2.094395+z*9.+screen.w*.005+clock;
      float wave=sin(z*43.+screen.w*.012+clock*2.+sound.x*7.);
      float amplitude=.19+.085*story.w+.06*story.z;
      float swirl=amplitude*sin(theta)+.08*sin(z*13.+screen.w*.004-clock*.7);
      float node=exp(-90.*pow(abs(sin(z*13.)),2.))*story.z;
      swirl+=story.x*(.09+sound.y*.19)*wave*envelope+story.y*.08*sin(14.*z+sin(7.*z));
      // Spread the three bands with each workflow, then gather at the review.
      swirl=mix(swirl,band*.24+.06*sin(18.*z+band),story.w*envelope);
      swirl=mix(swirl,.32*sin(z*10.+theta+band*.56),chapter.x);
      swirl+=chapter.y*.12*sin(18.*z+band*.55)*envelope;
      swirl=mix(swirl,.12*band+.22*sin(z*8.+clock),chapter.z);
      // Service and founder silhouettes stay inside the same narrow gutter.
      float turn=z*17.+.22*sin(clock);
      float fold=asin(sin(turn))*.63662;
      swirl=mix(swirl,.22*wave*envelope+.07*band,motif.x);
      swirl=mix(swirl,.31*sin(turn)*cos(band*3.14159)+band*.034,motif.y);
      swirl=mix(swirl,.19*fold+band*.14,motif.z);
      swirl=mix(swirl,.29*sin(z*13.+clock)*(band<0.?-1.:1.)+.016*band,motif.w);
      float twist=sin(theta*1.52+z*4.);
      float radius=screen.z*(.015+.052*envelope+.035*node)*(.26+.74*abs(twist));
      vec2 stream=vec2(screen.x-screen.z*(.5+swirl*.84)+tex.x*radius,
                       screen.y*(.5+z));
      vec3 tangent=normalize(vec3(.64*twist+.34*tex.x,.16*cos(theta),.72));
      n=mix(n,tangent,trail);
      // Enter the margin before unfurling vertically, clear of card controls.
      vec2 pos=mix(knot,stream,vec2(1.-pow(1.-trail,2.),pow(trail,2.4)));
      float depth=mix(p.z,cos(theta)*84.,trail);

      // Fold the three paths together around the common rising S of signal.svg.
      float h=smoothstep(.20,.75,u);
      float slope=4.*h*(1.-h);
      vec2 mark=logo.xy+logo.z*vec2(u-.5,(.5-h)*.227-band*.239+tex.x*.066);
      // Gather the ends before pulling the mark into the closing panel.
      pos=mix(pos,mark,vec2(morph.y*morph.y,1.-pow(1.-morph.y,3.)));
      n=mix(n,normalize(vec3(.23*sin(t+band),.28*tex.x+.5*slope-.32,1.)),morph.y);
      depth=mix(depth,24.*slope,morph.y);
      // Unfold over the fading baseline of the footer wordmark.
      float arch=sin(t*1.55+.42*band+clock)*(.55+.45*cos(t-clock));
      vec2 waveEnd=vec2(screen.x-endWave.z*(1.-u),
                        endWave.y+min(36.,endWave.z*.04)*(arch+.12*tex.x));
      pos=mix(pos,waveEnd,vec2(endWave.x*endWave.x,1.-pow(1.-endWave.x,3.)));
      strand=band;
      uv=tex;
      gl_Position=vec4((pos-viewport.xy)/viewport.zw*vec2(2.,-2.)+vec2(-1.,1.),-depth/330.,1.);
    }`
  const fragment = `#version 300 es
    precision highp float;
    in float strand;
    uniform float trail;
    uniform vec3 tint;
    uniform vec3 endWave;
    in vec3 n;
    in vec2 uv;
    uniform float phase;
    uniform vec2 morph;
    uniform vec2 light;
    uniform sampler2D back;
    uniform bool rear;
    out vec4 pixel;

    // Strips of light, dark flags and a cobalt reflector in a virtual studio.
    float strip(float x,float width,float feather){
      return 1.-smoothstep(width,width+feather,abs(x));
    }
    vec3 studio(float a,float b){
      vec3 col=mix(vec3(.50,.60,.74),vec3(.94,.95,1.),.5+.5*sin(2.7*a+b));
      col+=strip(sin(a*2.7-b*.4),.06,.33)*.11;
      col=mix(col,vec3(.037,.054,.095),strip(sin(a*1.65+b*.4+.8),.045,.055));
      col=mix(col,vec3(.025,.16,.88),strip(sin(1.65*a+b*.4+.54),.01,.27)*(.62+.36*sin(2.4*b)));
      col+=vec3(.43,.24,.42)*strip(sin(4.7*a+.7*b),.015,.12);
      return col;
    }
    void main(){
      vec3 N=normalize(n);
      if(N.z<0.) N=-N;
      vec3 r=reflect(vec3(0.,0.,-1.),N);
      float x=abs(uv.x);
      // Fade the etched edge when it becomes finer than one screen pixel.
      float detail=1.-smoothstep(.025,.19,fwidth(uv.x));
      float rim=smoothstep(.77,.92,x)*detail;
      float a=r.x*1.6+r.y*.62+r.z*.42+light.x*.32+uv.x*.032;
      float b=r.y*1.3-r.z+light.y*.4;
      // The surface reflects the studio more strongly at glancing angles.
      float fresnel=pow(1.-clamp(N.z,0.,1.),4.);
      vec3 glass=studio(a,b);
      vec3 reflection=studio(a+.31*rim+.2,b-.22);
      glass=mix(glass,reflection*vec3(.93,.97,1.08),.17*fresnel);
      glass+=vec3(.09,.095,.12)*fresnel*detail;
      vec3 edge=studio(a+rim*.6+x,b+.4);
      glass=mix(glass,edge*.29,smoothstep(.76,.87,x)*detail);
      glass+=strip(x-.905,.012,.065)*.80*detail;
      glass+=vec3(.10,.24,.47)*strip(x-.82,.01,.055)*detail;
      if(rear) {
        pixel=vec4(glass,gl_FragCoord.z);
        return;
      }
      vec2 pos=gl_FragCoord.xy/vec2(textureSize(back,0));
      vec2 offset=N.xy*(.004+.002*rim);
      vec4 transmitted=texture(back,pos+offset);
      if (transmitted.a>gl_FragCoord.z+.075){
        transmitted.r=texture(back,pos+offset*1.22).r;
        transmitted.b=texture(back,pos+offset*.8).b;
        glass=mix(glass,transmitted.rgb*vec3(.84,.92,1.),.42*(1.-rim)*smoothstep(.075,.24,transmitted.a-gl_FragCoord.z));
      }
      float glint=strip(sin(3.14159*uv.y-phase),.005,.1);
      glass+=glint*vec3(.24,.42,.66)*(.32+rim);
      glass=mix(glass,glass*vec3(.63,.76,1.)+vec3(.05,.06,.24)*rim,morph.x);
      glass=mix(glass,vec3(.16,.32,.85)*(.68+.41*glass)+glint*.3,
        morph.y*(1.-rim*.85));
      float flight=trail*(1.-morph.y);
      float core=exp(-34.*pow(abs(uv.y-.5),2.));
      float flash=strip(uv.y-.5-.22*sin(phase*.7)-strand*.044,.006,.065);
      vec3 color=mix(tint,vec3(.45,.64,1.),abs(strand)*.52);
      glass=mix(glass,glass*.45+color*(.37+.34*core)+flash*.41,flight);
      float travelling=4.*endWave.x*(1.-endWave.x);
      float alpha=(.88+.12*rim)*(1.-flight*(.64-.40*core))*(1.-.72*endWave.x)*(1.-.74*travelling);
      pixel=vec4(glass*alpha,alpha);
    }`

  function activate() {
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden','true')
    canvas.className='glassJourney'
    const gl = canvas.getContext('webgl2',{antialias:true,powerPreference:'low-power'})
    if (!gl) throw Error('WebGL unavailable')
    const program = gl.createProgram()
    for (const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type)
      gl.shaderSource(shader,src)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const data=ribbon()
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
    for (const [slot,count,start] of [[0,3,0],[1,3,12],[2,2,24],[3,1,32]]) {
      gl.enableVertexAttribArray(slot)
      gl.vertexAttribPointer(slot,count,gl.FLOAT,false,36,start)
    }
    const uniforms={}
    for (const name of ['viewport','clock','endWave','chapter','motif','sound','angle','phase','light','rear','morph','hero','logo','screen','story','trail','tint']) uniforms[name]=gl.getUniformLocation(program,name)
    const frame=gl.createFramebuffer(), texture=gl.createTexture()
    const depth=gl.createRenderbuffer()
    const limit=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE))
    // Render just the visible rectangle during pinch zoom. Keep both passes
    // pixel-aligned, with a memory ceiling for large external displays.
    let allocated=false
    function resizeSurface(width,height){
      const view=window.visualViewport
      const zoom=view?.scale || 1
      const w=zoom>1?view.width:width,h=zoom>1?view.height:height
      if(w<=0 || h<=0)return
      const left=zoom>1?view.offsetLeft:0, top=zoom>1?view.offsetTop:0
      const density=Math.min(Math.max(1.25,devicePixelRatio*zoom),
        Math.sqrt(5500000/(w*h)),limit/Math.max(w,h))
      const pixelsX=Math.max(1,Math.round(w*density)),pixelsY=Math.max(1,Math.round(h*density))
      Object.assign(canvas.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px'})
      gl.uniform4f(uniforms.viewport,left,top,w,h)
      if(canvas.width===pixelsX && canvas.height===pixelsY && allocated)return
      canvas.width=pixelsX
      canvas.height=pixelsY
      gl.viewport(0,0,pixelsX,pixelsY)
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
      gl.bindTexture(gl.TEXTURE_2D,texture)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,pixelsX,pixelsY,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,pixelsX,pixelsY)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Render target unavailable')
      allocated=true
    }
    gl.enable(gl.DEPTH_TEST)
    function pass(rear) {
      gl.bindFramebuffer(gl.FRAMEBUFFER,rear ? frame : null)
      gl.bindTexture(gl.TEXTURE_2D,rear ? null : texture)
      gl.uniform1i(uniforms.rear,rear)
      gl.depthFunc(rear ? gl.GREATER : gl.LESS)
      gl.clearDepth(rear ? 0 : 1)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      const count=data.length/(9*3)
      for (let i=0;i<3;i++) gl.drawArrays(gl.TRIANGLE_STRIP,count*i,count)
    }
    let targetX=0, targetY=0, x=0, y=0, tick, last=-100
    const clamp = t => Math.min(1,Math.max(0,t))
    const ease = t => clamp(t)**2*(3-2*clamp(t))
    const main=document.querySelector('main')
    const rate=document.getElementById('rate')
    const family=Number(document.body.dataset.family)
    const chapters=['#voice,#demo,.exercise','#impact,#calculator,.directory',
      '#connections,.flowSketch,#scope','#industries,.sectorHead,.articleTop',
      '#workflow,#routes,.pathIntro','#free-review,.scenarioReport,#quiz','#delivery,#pilot,.invitation','.people,.founders','#group0','#group1','#group2','.pathCards']
      .map(selector=>main.querySelector(selector))
    const tones={'real-estate':[.34,.4,.82],hospitality:[.04,.52,.53],medical:[.41,.32,.77]}
    const industry=location.pathname.split('/')[2]
    let geometry,scroll=0,dirty=true
    function measure(){
      const width=document.documentElement.clientWidth,height=innerHeight
      const hero=object?.getBoundingClientRect()
      const end=closing?.getBoundingClientRect()
      const foot=signature.getBoundingClientRect()
      const gutter=Math.min(width<=760?17:114,Math.max(12,(width-(main.querySelector('.wrap')?.clientWidth||width*.9))/2))
      const compact=width<=1120
      const markWidth=compact?106:Math.min((end?.height||0)*1.02,width*.184)
      geometry={width,height,gutter,heroX:hero?hero.left+hero.width/2:width-gutter/2,
        heroY:hero?hero.top+scrollY+hero.height/2:height/2,size:hero?.width||0,
        begin:hero&&width<=760?Math.max(0,hero.top+scrollY+hero.height*.5-height*.30):0,
        distance:hero?Math.min(hero.width*.66,height*.65):1,
        markX:width-(compact?width*.5:width*.131),
        markY:end?scrollY+end.top+(compact?end.height-66:end.height*.5):height,
        footY:scrollY+foot.bottom-Math.min(48,foot.height*.2),
        markWidth,chapters:chapters.map(el=>{
          const r=el?.getBoundingClientRect()
          return r?[r.top+scrollY,r.height]:[0,0]
        })}
      resizeSurface(width,height)
      position()
    }
    function pointer(e){
      if(!object||!e.isPrimary)return
      const rect=object.getBoundingClientRect()
      const dx=2*(e.clientX-rect.left)/rect.width-1,dy=2*(e.clientY-rect.top)/rect.height-1
      const inside=Math.abs(dx)<1 && Math.abs(dy)<1
      targetX=inside?dx:0
      targetY=inside?dy:0
    }
    const compactMotion=matchMedia('(max-width:760px)').matches || navigator.hardwareConcurrency<6
    let readingDelay=0
    const termButtons=[...document.querySelectorAll('.termsExplorer .termGrid button')]
    let playing=null, slowFrames=0, lowPower=compactMotion
    function position(){
      scroll=scrollY
      dirty=true
      if(!tick&&!document.hidden)tick=requestAnimationFrame(animate)
    }
    // Carry the last rendered pose across a same-tab navigation. No URLs or visitor data.
    let pose,previous,elapsed,epoch=performance.timeOrigin
    const key='elnova-ribbon-pose'
    function save(){
      if(!pose)return
      try{sessionStorage.setItem(key,JSON.stringify({pose,at:Date.now(),epoch}))}catch{}
    }
    function restore(){
      previous=null
      try{
        const state=JSON.parse(sessionStorage.getItem(key))
        sessionStorage.removeItem(key)
        if(state && Date.now()-state.at<6000 && Array.isArray(state.pose)
          && state.pose.length===30 && state.pose.every(Number.isFinite)){
          previous=state.pose
          epoch=state.epoch
          elapsed=0
        }
      }catch{}
      position()
    }
    function animate(time){
      tick=null
      if(document.hidden)return
      const g=geometry
      const progress=(scroll-g.begin)/Math.max(1,g.distance)
      const open=object?ease(progress*1.62):1
      const trail=object?ease((progress-.29)/.71):1
      const markY=g.markY-scroll
      // Retract to the margin before sweeping beneath the wordmark.
      // Expanding footer accordions must never drag the logo through links.
      const finish=closing?ease((g.height-markY-g.markWidth*.28)/Math.min(g.height*.31,260))
        *ease((markY-g.height*.22)/(g.height*.21)):0
      const footY=g.footY-scroll
      const unfold=ease(1-(footY-g.height+Math.min(40,g.width*.025))/Math.min(g.height*.22,165))
      tick=requestAnimationFrame(animate)
      const interval=document.querySelector("dialog[open]")?100:trail===1&&!playing&&!previous?(lowPower?60:40):(lowPower?32:15)
      if(!dirty && time-last<interval)return
      // A delayed first paint must not spend the entire handoff offscreen.
      if(previous && last>=0)elapsed+=Math.min(72,Math.max(0,time-last))
      if(!dirty && !lowPower){
        slowFrames=time-last>interval+16 ? slowFrames+1 : 0
        if(slowFrames>=12)lowPower=true
      }
      dirty=false
      const reading=!!document.activeElement?.closest('dialog,form,.visualBoard,.termsExplorer,#planner,#calculator,.fieldStory')
      const delta=last<0?0:Math.min(160,time-last)
      readingDelay+=delta*(reading ? .8 : 0)
      const lag=1-Math.exp(-Math.min(72,time-last)/(reading?240:155))
      last=time
      x+=(targetX-x)*lag
      y+=(targetY-y)*lag
      const center=scroll+g.height*.5
      const weights=g.chapters.map(([top,h])=>h?ease((h*.5+150-Math.abs(center-top-h*.5))/280):0)
      if(rate)weights[1]*=.45+.55*Number(rate.value)/100
      const [people,voice,automation,custom,cards]=weights.splice(7)
      const active=main.querySelector('.pathCard:is(:hover,:focus-within)')
      const selected=active?.hash?.slice(-1) || '0'
      const motifs=[voice,automation,custom,people]
      if(family>=0 && family<3)motifs[family]=1-Math.max(weights[5],weights[6])
      if(cards)motifs[selected]=Math.max(motifs[selected],cards)
      if(weights[6]&&termButtons.length){
        const choice=termButtons.findIndex(el=>el.getAttribute('aria-pressed')==='true')
        if(choice>=0)motifs[choice]=Math.max(motifs[choice],weights[6]*.62)
      }
      // Smooth rapid direction changes independently of the anchored scroll position.
      if(pose)motifs.forEach((v,i)=>motifs[i]=pose[26+i]+(v-pose[26+i])*lag)
      const hovered=document.querySelector('.scene:hover, .scene:focus-visible')?.dataset.industry
      const tone=tones[hovered||industry||document.body.dataset.scene]||tones.medical
      const influence=hovered?1:tones[industry] ? .72 : Math.max(weights[3]*.8,document.body.dataset.industry?.length ? .34 : 0)
      const ink=[.18,.31,.91].map((v,i)=>v+(tone[i]-v)*influence)

      const audio=playing?.audio
      if(audio && scroll<g.height*.75)weights[0]=1
      const seconds=audio?.currentTime || 0
      const sample=playing ? Math.floor(seconds/playing.duration*playing.levels.length) : 0
      const glint=playing ? (playing.levels[sample]||0)/96 : 0
      const clock=(performance.timeOrigin+time-epoch-readingDelay)*.00048
      const target=[trail,open,finish,unfold,scroll,g.gutter,
        g.heroX+open*g.size*.15,g.heroY-scroll+open*g.size*.18,g.size*(1+.045*(1-open)-.42*open),
        g.markX,markY,g.markWidth,footY,...weights,...ink,seconds,glint,clock+scroll*.004+seconds*.45,...motifs]
      const blend=previous?ease(elapsed/720):1
      if(blend===1)previous=null
      pose=previous?target.map((v,i)=>previous[i]+(v-previous[i])*blend):target
      const [edge,hoops,logo,wave,offset,margin,hx,hy,hs,lx,ly,ls,fy]=pose
      gl.uniform1f(uniforms.clock,clock)
      gl.uniform3f(uniforms.endWave,wave,fy,g.width)
      gl.uniform3fv(uniforms.tint,pose.slice(20,23))
      gl.uniform2f(uniforms.sound,pose[23],pose[24]*2)
      gl.uniform4fv(uniforms.story,pose.slice(13,17))
      gl.uniform4fv(uniforms.motif,pose.slice(26))
      gl.uniform3fv(uniforms.chapter,pose.slice(17,20))
      gl.uniform4f(uniforms.screen,g.width,g.height,margin,offset)
      gl.uniform3f(uniforms.hero,hx,hy,hs)
      gl.uniform3f(uniforms.logo,lx,ly,ls)
      gl.uniform1f(uniforms.trail,edge)
      gl.uniform2f(uniforms.angle,.08*Math.sin(clock*1.46)+x*.36+hoops*.78,.05*Math.cos(clock*1.25)+y*.26-hoops*.52)
      gl.uniform2f(uniforms.light,(x+pose[24])*(1-edge),y*(1-edge))
      gl.uniform2f(uniforms.morph,hoops,logo)
      gl.uniform1f(uniforms.phase,pose[25])
      if(object)object.style.setProperty('--shade',1-hoops)
      // Only the margin is sampled when all three strands are in flight.
      // Scissor the offscreen glass pass while keeping full display resolution.
      const edgeOnly=edge===1 && !logo && !wave && (window.visualViewport?.scale||1)===1
      if(edgeOnly){
        const strip=Math.min(canvas.width,Math.ceil((margin*1.35/g.width+.018)*canvas.width))
        gl.enable(gl.SCISSOR_TEST)
        gl.scissor(canvas.width-strip,0,strip,canvas.height)
      }
      pass(true)
      if(edgeOnly)gl.disable(gl.SCISSOR_TEST)
      pass(false)
    }
    const events=new AbortController()
    const options={passive:true,signal:events.signal}
    for(const group of document.querySelectorAll('[data-call]')){
      const audio=group.querySelector('audio')
      const track={audio,duration:Number(group.dataset.duration),levels:group.dataset.levels.split(',').map(Number)}
      const sync=()=>{
        if(!audio.paused)playing=track
        else if(playing===track)playing=null
        position()
      }
      for(const event of ['play','pause','ended'])audio.addEventListener(event,sync,options)
      if(!audio.paused)sync()
    }
    canvas.addEventListener('webglcontextlost',fallback,options)
    document.addEventListener('visibilitychange',position,options)
    window.addEventListener('scroll',position,options)
    window.addEventListener('pointermove',pointer,options)
    window.addEventListener('pointerdown',pointer,options)
    for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{
      if(e.pointerType!=='mouse')targetX=targetY=0
    },options)
    window.addEventListener('resize',measure,options)
    window.visualViewport?.addEventListener('resize',measure,options)
    window.visualViewport?.addEventListener('scroll',measure,options)
    function monitorDensity(){
      matchMedia('(resolution: '+devicePixelRatio+'dppx)').addEventListener('change',()=>{
        monitorDensity()
        measure()
      },{...options,once:true})
    }
    monitorDensity()
    document.addEventListener('scenario',position,options)
    for(const card of document.querySelectorAll('.scene[data-industry]')){
      for(const event of ['pointerenter','pointerleave','focus','blur'])card.addEventListener(event,position,options)
    }
    const observer=new ResizeObserver(measure)
    for(const section of [document.body,object,closing,signature,...chapters])if(section)observer.observe(section)
    window.addEventListener('pageswap',save,options)
    window.addEventListener('pagehide',save,options)
    window.addEventListener('pageshow',event=>{
      if(event.persisted){restore();measure()}
    },options)
    document.body.append(canvas)
    restore()
    measure()
    // Draw before the browser captures the incoming page.
    cancelAnimationFrame(tick)
    animate(performance.now())
    return () => {
      observer.disconnect()
      events.abort()
      cancelAnimationFrame(tick)
      canvas.remove()
      object?.style.removeProperty('--shade')
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }
  enabled.addEventListener('change',match)
  window.addEventListener('pageshow',event=>{
    if(!event.persisted)return
    try{paused=sessionStorage.getItem('elnova-paused')==='yes'}catch{}
    match()
  })
  match()
})()
