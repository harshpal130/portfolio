(() => {
  'use strict';
  const github='https://github.com/harshpal130?tab=repositories';
  const interview='https://github.com/harshpal130/AI-interview-AGENT';
  const website='https://github.com/harshpal130/AI-Webs';
  const research='https://github.com/harshpal130/Research-Agent';
  const skills={
    react:{name:'React',category:'Frontend',icon:'⚛',color:'#66d9ed',description:'Build responsive, reusable component-based interfaces for web applications.',use:'InterviewIQ and AI Website Builder use React for their frontend experiences.',url:website},
    js:{name:'JavaScript',category:'Frontend / full stack',icon:'JS',color:'#ffd365',description:'Add interaction, state and logic to web applications using JavaScript.',use:'JavaScript is part of my React, Node.js and Express application stack.',url:website},
    node:{name:'Node.js',category:'Backend',icon:'N',color:'#7ee787',description:'Run JavaScript on the server and build application services and APIs.',use:'The InterviewIQ and AI Website Builder backends use Node.js and Express.',url:interview},
    express:{name:'Express.js',category:'Backend / APIs',icon:'EX',color:'#7ee787',description:'Develop REST API routes, application middleware and backend request handling.',use:'InterviewIQ uses protected REST APIs, authentication and backend application logic.',url:interview},
    htmlcss:{name:'HTML / CSS',category:'Frontend',icon:'</>',color:'#ff805f',description:'Structure accessible web pages and create responsive visual layouts.',use:'HTML, CSS and JavaScript are the foundations of this portfolio and my web development work.',url:github},
    genai:{name:'Generative AI',category:'Applied AI',icon:'✳',color:'#d2a5ff',description:'Build applications that integrate large language models and AI-generated responses.',use:'Research Agent automates research; InterviewIQ generates interview questions and AI feedback.',url:research},
    mongo:{name:'MongoDB',category:'Databases',icon:'M',color:'#90e099',description:'Work with document-oriented data storage for full-stack applications.',use:'InterviewIQ persists user and interview data using MongoDB.',url:interview},
    sql:{name:'SQL',category:'Databases',icon:'SQL',color:'#77b6ff',description:'Query and organize relational data as part of database and DBMS foundations.',use:'I strengthen relational database concepts through computer science study and practical learning.',url:github},
    python:{name:'Python',category:'Programming / AI',icon:'PY',color:'#80baff',description:'Develop scripts, AI integrations and practical research workflows.',use:'Research Agent uses Python, LangChain and Streamlit to support multi-step research.',url:research},
    java:{name:'Java',category:'Programming',icon:'J',color:'#ff9c63',description:'Practice object-oriented programming and core problem-solving concepts.',use:'Java is part of my programming and computer science skill set.',url:github},
    langchain:{name:'LangChain',category:'Generative AI',icon:'LC',color:'#9bdfc4',description:'Connect language-model capabilities with structured multi-step application workflows.',use:'Research Agent uses LangChain for research, analysis and summarization workflows.',url:research},
    git:{name:'Git & GitHub',category:'Developer workflow',icon:'GIT',color:'#f99079',description:'Track changes, manage repositories and share project source code.',use:'My GitHub profile hosts my projects and contribution history.',url:github},
    c:{name:'C',category:'Programming',icon:'C',color:'#9cb6ff',description:'Strengthen programming foundations, problem solving and an understanding of how software works.',use:'C is part of my core programming and computer science skills.',url:github}
  };
  const stage=document.getElementById('network-stage'), canvas=document.getElementById('network-lines');
  if(stage&&canvas){
    const ctx=canvas.getContext('2d');
    const detail=document.getElementById('network-details'), title=document.getElementById('network-skill-name'), category=document.getElementById('network-category'), icon=document.getElementById('network-icon'), description=document.getElementById('network-description'), use=document.getElementById('network-use'), project=document.getElementById('network-project');
    const pauseButton=document.getElementById('network-motion'), pauseLabel=document.getElementById('network-motion-label'), pauseIcon=pauseButton.querySelector('span');
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    const nodes=[...stage.querySelectorAll('.skill-node')].map((el,index)=>{
      const id=el.dataset.skill;
      return {id,el,index,x:0,y:0,bx:0,by:0,dx:0,dy:0,r:27,margin:40,phase:1.7*index+.5,hold:false,color:skills[id].color};
    });
    const map=new Map(nodes.map(n=>[n.id,n]));
    const edges=[
      ['react','js'],['react','htmlcss'],['react','node'],['react','genai'],
      ['js','node'],['js','express'],['js','htmlcss'],['js','git'],
      ['node','express'],['node','mongo'],['node','genai'],['express','mongo'],['express','sql'],
      ['mongo','sql'],['mongo','genai'],['genai','langchain'],['genai','python'],['langchain','python'],
      ['python','java'],['java','c'],['c','git'],['git','langchain'],['git','node']
    ];
    const desktop=[
      [.13,.16],[.38,.12],[.62,.19],[.85,.13],
      [.18,.43],[.43,.39],[.66,.45],[.87,.37],
      [.12,.73],[.32,.79],[.52,.71],[.73,.81],[.89,.65]
    ];
    let w=0,h=0,ratio=1,frame=0,visible=!('IntersectionObserver' in window),paused=reduce.matches,previousTime=0,elapsed=0,pointer=null,drag=null,selected='react',hover=null,focus=null,shown='',suppressClick=false;
    let pendingRender=false;
    const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
    function active(){return drag?.node.id||focus||hover||selected;}
    function setDetail(id){
      const info=skills[id];if(!info)return;
      nodes.forEach(n=>{n.el.classList.toggle('is-active',n.id===id);n.el.setAttribute('aria-pressed',String(n.id===selected));});
      if(shown===id)return;
      shown=id;detail.style.setProperty('--detail-color',info.color);category.textContent=info.category;icon.textContent=info.icon;title.textContent=info.name;description.textContent=info.description;use.textContent=info.use;project.href=info.url;project.textContent=info.url===github?'Explore GitHub repositories':'Explore related project';
    }
    function position(compact){
      const rect=stage.getBoundingClientRect();w=rect.width;h=rect.height;
      if(w<=0||h<=0)return;
      ratio=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      if(ctx)ctx.setTransform(ratio,0,0,ratio,0,0);
      for(const n of nodes){
        const ball=n.el.querySelector('.node-ball');
        n.r=ball.offsetWidth*.5||27;
        const base=compact?[(n.index%3+.5)/3,(Math.floor(n.index/3)+.52)/5]:desktop[n.index];
        n.bx=base[0]*w;n.by=base[1]*h;
        // Keep labels fully in view even on the narrowest screen.
        const margin=Math.min(n.el.offsetWidth*.5+4,w*.23);n.margin=margin;
        n.bx=clamp(n.bx,margin,w-margin);
        n.by=clamp(n.by,n.r+12,h-n.r-36);
        n.x=clamp(n.bx+n.dx,margin,w-margin);n.y=clamp(n.by+n.dy,n.r+10,h-n.r-36);
      }
      stage.classList.add('network-ready');
      draw(0,true);
    }
    function resize(){const compact=stage.getBoundingClientRect().width<620;stage.classList.toggle('network-compact',compact);position(compact);}
    function draw(t,staticOnly=false){
      if(w<=0||h<=0)return;
      const activeId=active();
      if(!staticOnly&&!paused)elapsed+=Math.min(45,previousTime?Math.max(0,t-previousTime):16);
      previousTime=t;
      const compact=w<620;
      const wave=elapsed/1000;
      for(const n of nodes){
        if(drag?.node===n){
          n.x=drag.x;n.y=drag.y;
        }else{
          const amp=compact?4.5:9;
          let ax=paused?0:Math.sin(wave*.38+n.phase)*amp,ay=paused?0:Math.cos(wave*.31+n.phase*.73)*amp*.85;
          if(pointer&&!paused){
            const dx=pointer.x-(n.bx+n.dx),dy=pointer.y-(n.by+n.dy),distance=Math.hypot(dx,dy);
            if(distance>0&&distance<135){const force=(1-distance/135)*11;ax+=dx/distance*force;ay+=dy/distance*force;}
          }
          const margin=n.margin;
          let targetX=clamp(n.bx+n.dx+ax,margin,w-margin),targetY=clamp(n.by+n.dy+ay,n.r+10,h-n.r-36);
          if(staticOnly||paused){n.x=targetX;n.y=targetY}
          else{n.x+=(targetX-n.x)*.045;n.y+=(targetY-n.y)*.045}
        }
        n.el.style.transform='translate3d('+n.x.toFixed(2)+'px,'+n.y.toFixed(2)+'px,0) translate(-50%,-'+n.r+'px)';
      }
      if(ctx){
        ctx.clearRect(0,0,w,h);
        for(const pair of edges){
          const a=map.get(pair[0]),b=map.get(pair[1]);
          const highlighted=a.id===activeId||b.id===activeId;
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
          ctx.strokeStyle=highlighted?a.id===activeId?a.color:b.color:'#645b83';
          ctx.globalAlpha=highlighted?.66:.23;
          ctx.lineWidth=highlighted?1.65:1;
          ctx.stroke();
        }
        ctx.globalAlpha=1;
      }
    }
    function loop(t){
      frame=0;
      if(!visible||document.hidden||paused)return;
      draw(t);frame=requestAnimationFrame(loop);
    }
    function schedule(){
      if(!visible||document.hidden||paused){if(frame){cancelAnimationFrame(frame);frame=0;}return;}
      if(!frame){previousTime=0;frame=requestAnimationFrame(loop)}
    }
    function redraw(){
      if(pendingRender||(!paused&&frame))return;
      pendingRender=true;
      requestAnimationFrame(t=>{pendingRender=false;if(paused||!frame)draw(t,true);});
    }
    function setPaused(value){
      paused=value;pauseButton.setAttribute('aria-pressed',String(value));
      pauseLabel.textContent=value?'Resume motion':'Pause motion';pauseIcon.textContent=value?'▷':'Ⅱ';
      if(value){pointer=null;if(frame){cancelAnimationFrame(frame);frame=0;}draw(0,true)}
      else schedule();
    }
    function localPoint(event){const rect=stage.getBoundingClientRect();return {x:event.clientX-rect.left,y:event.clientY-rect.top};}
    for(const n of nodes){
      n.el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=n.id;focus=null;setDetail(active());redraw()}});
      n.el.addEventListener('pointerleave',()=>{if(hover===n.id){hover=null;setDetail(active());redraw()}});
      n.el.addEventListener('focus',()=>{focus=n.el.matches(':focus-visible')?n.id:null;if(focus)hover=null;setDetail(active());redraw()});
      n.el.addEventListener('blur',()=>{if(focus===n.id)focus=null;setDetail(active());redraw()});
      n.el.addEventListener('click',event=>{
        if(suppressClick){suppressClick=false;event.preventDefault();return}
        selected=n.id;setDetail(active());redraw();
      });
      n.el.addEventListener('pointerdown',event=>{
        if(event.pointerType==='touch'||event.button!==0)return;
        const p=localPoint(event);
        drag={node:n,id:event.pointerId,startX:p.x,startY:p.y,x:n.x,y:n.y,offsetX:n.x-p.x,offsetY:n.y-p.y,moved:false};
        n.el.setPointerCapture?.(event.pointerId);selected=n.id;setDetail(active());redraw();
      });
      n.el.addEventListener('lostpointercapture',()=>{if(drag?.node===n)finishDrag()});
    }
    stage.addEventListener('pointermove',e=>{
      const p=localPoint(e);pointer=p;
      if(drag&&drag.id===e.pointerId){
        if(Math.hypot(p.x-drag.startX,p.y-drag.startY)>4)drag.moved=true;
        if(drag.moved){
          const n=drag.node,margin=n.margin;
          n.el.classList.add('is-dragging');
          drag.x=clamp(p.x+drag.offsetX,margin,w-margin);drag.y=clamp(p.y+drag.offsetY,n.r+10,h-n.r-36);
        }
      }
      redraw();
    },{passive:true});
    stage.addEventListener('pointerleave',()=>{if(!drag){pointer=null;hover=null;setDetail(active());redraw();}});
    function finishDrag(){
      if(!drag)return;
      const {node,moved,x,y,id}=drag;drag=null;
      node.el.classList.remove('is-dragging');
      if(moved){node.dx=x-node.bx;node.dy=y-node.by;suppressClick=true;setTimeout(()=>suppressClick=false,250);}
      if(node.el.hasPointerCapture?.(id))node.el.releasePointerCapture?.(id);
      setDetail(active());redraw();
    }
    stage.addEventListener('pointerup',finishDrag);stage.addEventListener('pointercancel',finishDrag);
    pauseButton.addEventListener('click',()=>setPaused(!paused));
    reduce.addEventListener?.('change',e=>setPaused(e.matches));
    document.addEventListener('visibilitychange',schedule);
    if('ResizeObserver' in window){new ResizeObserver(resize).observe(stage)}else{window.addEventListener('resize',resize,{passive:true})}
    if('IntersectionObserver' in window){new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);schedule()},{threshold:0,rootMargin:'80px'}).observe(stage)}
    resize();setDetail('react');setPaused(paused);schedule();
  }
  // Plain email draft: no service credentials, no sending from the browser.
  const form=document.getElementById('portfolio-contact');
  if(form){
    const status=document.getElementById('contact-form-status'),copy=document.getElementById('copy-contact');
    const recipient='harsh130444@gmail.com';
    function draft(){
      const data=new FormData(form);
      const name=String(data.get('name')||'').trim(),email=String(data.get('email')||'').trim(),subject=String(data.get('subject')||'').trim(),message=String(data.get('message')||'').trim();
      return {subject,body:'Hello Harsh,\n\n'+message+'\n\nFrom: '+name+'\nEmail: '+email};
    }
    form.addEventListener('submit',event=>{
      event.preventDefault();if(!form.reportValidity())return;
      const {subject,body}=draft();
      const mail='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
      status.textContent='Your email draft is ready. Review and send it in your mail app. If it does not open, use Copy message.';
      window.location.href=mail;
    });
    copy.addEventListener('click',async()=>{
      if(!form.reportValidity())return;
      const {subject,body}=draft();
      try{await navigator.clipboard.writeText('To: '+recipient+'\nSubject: '+subject+'\n\n'+body);status.textContent='Message copied. Paste it into your email app and send it.'}
      catch{status.textContent='Clipboard unavailable. Select your message or use Open email draft instead.'}
    });
  }
})();
