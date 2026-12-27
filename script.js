(() => {
  'use strict';
  const body = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const agentToggle = document.querySelector('#agent-toggle');
  const agentLabel = agentToggle.querySelector('.agent-label');
  const tourButton = document.querySelector('#play-tour');
  const tourLabel = document.querySelector('#tour-label');
  const playMark = tourButton.querySelector('.play-mark');
  const tourBar = document.querySelector('#tour-bar');
  const tourStatus = document.querySelector('#tour-status');
  const tourProgress = document.querySelector('#tour-progress-fill');
  const menu = document.querySelector('#menu-toggle'), nav = document.querySelector('.nav');
  const sections = [...document.querySelectorAll('main section[id]')];
  const names = {design:'Nova', content:'Atlas', motion:'Pixel', review:'Echo'};
  const builders = Object.fromEntries([...document.querySelectorAll('.builder-agent')].map(el => [el.dataset.agent,{
    el, pointer:el.querySelector('.agent-pointer'), pointerLabel:el.querySelector('.agent-pointer span'),
    select:el.querySelector('.selection'), label:el.querySelector('.selection-label'),
    size:el.querySelector('.selection-size'), target:null, phase:'idle', serial:0
  }]));
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const cinematic = { approach:760, selection:390, complete:1120, stagger:1.28, hold:1550, introHold:1900 };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  let agents = !reduceMotion.matches, serial=0, tourId=0, touring=false, running=false, currentSection='', navSection='', navPending=false, sectionTimer;
  try {if(localStorage.getItem('harsh-build-fx')==='off') agents=false;} catch {}
  const hasMotion = () => agents && !reduceMotion.matches;
  const revealed = new WeakSet();
  const taskPlan = {
    home: [
      ['design','.hero-word','LAYOUT','Setting hero typography',0],['content','.hero-copy','TEXT','Composing introduction',290],
      ['motion','.portrait-wrap','IMAGE','Mounting portrait',580],['review','.hero-info','METRICS','Assembling profile facts',870]
    ],
    about:[
      ['design','.about-layout > div:first-child','LAYOUT','Building story heading',0],['content','.about-content .lead','TEXT','Writing bio',250],
      ['review','.about-facts','METRICS','Rendering education facts',470],['motion','.mini-principles','CARDS','Organizing principles',700]
    ],
    work:[
      ['design','.section-intro','HEADING','Setting project section',0],
      ['content','.project-list .project:nth-child(1)','PROJECT','Rendering InterviewIQ',210],
      ['motion','.project-list .project:nth-child(2)','PROJECT','Rendering Research Agent',400],
      ['review','.project-list .project:nth-child(3)','PROJECT','Rendering AI Website Builder',620],
      ['design','.github-block > div:first-child','CONTENT','Connecting GitHub',460],
      ['review','.github-panel','ACTIVITY','Mounting GitHub activity',740]
    ],
    journey:[
      ['design','.section-intro','HEADING','Building timeline heading',0],
      ['content','.timeline article:nth-child(1)','EDUCATION','Adding graduation',250],
      ['review','.timeline article:nth-child(2)','EXPERIENCE','Adding internship',450],
      ['motion','.timeline article:nth-child(3)','ACHIEVEMENT','Adding hackathon',670],
      ['content','.timeline article:nth-child(4)','ACHIEVEMENT','Adding SIH',330],
      ['design','.certs','CERTIFICATES','Arranging credentials',580]
    ],
    skills:[
      ['design','.section-intro','HEADING','Setting toolkit heading',0],
      ['motion','.network-stage','NETWORK','Connecting technologies',250],['review','.network-details','DETAILS','Building skill insights',590],
      ['content','.skill:nth-child(1)','SKILL','Adding frontend',210],['motion','.skill:nth-child(2)','SKILL','Adding backend',360],
      ['review','.skill:nth-child(3)','SKILL','Adding AI tools',520],['design','.skill:nth-child(4)','SKILL','Adding databases',740],
      ['content','.skill:nth-child(5)','SKILL','Adding programming',920],['motion','.skill:nth-child(6)','SKILL','Adding CS foundations',1080]
    ],
    contact:[
      ['design','.contact-inner h2','HEADING','Composing contact heading',0],['content','.email-link','LINK','Connecting email',280],
      ['motion','.contact-form-panel','FORM','Mounting contact form',430],['review','.socials','LINKS','Connecting social profiles',620]
    ]
  };
  const closeMenu = () => {nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};
  menu.addEventListener('click',()=>{menu.setAttribute('aria-expanded',String(nav.classList.toggle('open')))});
  const showAll = () => {
    document.querySelectorAll('.build-pending,.build-finished').forEach(el=>el.classList.remove('build-pending','build-finished'));
    Object.values(builders).forEach(b=>{b.target=null;b.phase='idle';b.el.classList.remove('agent-visible','is-selecting');});
  };
  const cancelBuild = () => {serial++;running=false;showAll()};
  function setAgents(on,save=true){
    agents=on && !reduceMotion.matches;
    body.classList.toggle('agents-off',!agents);agentToggle.setAttribute('aria-pressed',String(agents));agentLabel.textContent='Build FX: '+(agents?'on':'off');
    if(save){try{localStorage.setItem('harsh-build-fx',agents?'on':'off')}catch{}}
    if(!agents)cancelBuild();
  }
  setAgents(agents,false);
  agentToggle.addEventListener('click',()=>{if(touring)stopTour();setAgents(!agents);if(agents){const sec=document.getElementById(navSection||'home');if(sec)runBuild(sec,true)}});
  reduceMotion.addEventListener?.('change',e=>{if(e.matches){stopTour();setAgents(false,false)}});
  function visibleRect(el){
    const r=el.getBoundingClientRect(), minY=72;
    const l=Math.max(3,r.left),t=Math.max(minY,r.top),right=Math.min(innerWidth-3,r.right),bottom=Math.min(innerHeight-4,r.bottom);
    if(right-l<16||bottom-t<12)return null;
    return {l,t,w:right-l,h:bottom-t,rawW:r.width,rawH:r.height};
  }
  const onScreen = el => !!visibleRect(el);
  function placeSelection(b){
    if(!b.target)return;
    const r=visibleRect(b.target);
    if(!r){b.el.classList.remove('agent-visible','is-selecting');return}
    b.el.classList.add('agent-visible');
    if(b.phase==='select'||b.phase==='finish')b.el.classList.add('is-selecting');
    b.select.style.transform='translate3d('+r.l+'px,'+r.t+'px,0)';
    b.select.style.width=r.w+'px';b.select.style.height=r.h+'px';
    const dimension=Math.round(r.rawW)+' × '+Math.round(r.rawH);
    if(b.size.textContent!==dimension)b.size.textContent=dimension;
    const x=b.phase==='finish'?r.l+r.w-9:r.l+5, y=b.phase==='finish'?r.t+r.h-16:r.t+7;
    // Keep labels in the viewport and off the header.
    const px=Math.max(3,Math.min(innerWidth-125,x)),py=Math.max(75,Math.min(innerHeight-32,y));
    b.pointer.style.transform='translate3d('+px+'px,'+py+'px,0)';
  }
  async function runTask(b, role, el, selectionLabel, workLabel, startDelay, token){
    await delay(Math.round(startDelay*cinematic.stagger));
    if(serial!==token||!hasMotion())return;
    if(!onScreen(el)){el.classList.remove('build-pending');return}
    b.serial=token;b.target=el;b.phase='approach';b.label.textContent=selectionLabel;b.pointerLabel.textContent=names[role]+' · '+workLabel;
    const rect=visibleRect(el);
    b.pointer.style.transition='none';
    b.pointer.style.transform='translate3d('+Math.max(6,Math.min(innerWidth-130,rect.l-52))+'px,'+Math.max(76,rect.t-42)+'px,0)';
    b.el.classList.add('agent-visible');
    await frame();await frame();
    if(serial!==token)return;
    b.pointer.style.transition='';
    placeSelection(b);
    await delay(cinematic.approach);
    if(serial!==token)return;
    b.phase='select';placeSelection(b);
    await delay(cinematic.selection);
    if(serial!==token)return;
    el.classList.remove('build-pending');el.classList.add('build-finished');
    b.phase='finish';b.pointerLabel.textContent=names[role]+' · done';placeSelection(b);
    await delay(cinematic.complete);
    if(serial!==token)return;
    el.classList.remove('build-finished');revealed.add(el);b.el.classList.remove('is-selecting','agent-visible');b.target=null;b.phase='idle';
  }
  async function runBuild(section,force=false,anchor=null){
    if(!hasMotion()||!section)return;
    cancelBuild();
    const token=serial;
    currentSection=section.id; running=true;
    const selected=taskPlan[section.id]||[];
    // Pick visible elements only. Cards below the fold are assembled on arrival,
    // not hidden or held back indefinitely by an animation.
    const visible=selected.map(([role,selector,tag,desc,start])=>({role,el:section.querySelector(selector),tag,desc,start})).filter(t=>t.el&&onScreen(t.el)&&(force||!revealed.has(t.el)));
    const distinct=visible.filter((t,i,a)=>a.findIndex(x=>x.el===t.el)===i);
    const perAgent={};
    for(const task of distinct){
      if(!perAgent[task.role])perAgent[task.role]=[];
      perAgent[task.role].push(task);
      task.el.classList.add('build-pending');
    }
    await Promise.all(Object.entries(perAgent).map(async([role,tasks])=>{
      for(let i=0;i<tasks.length;i++){
        if(serial!==token)return;
        const t=tasks[i];
        await runTask(builders[role],role,t.el,t.tag,t.desc,i===0?t.start:180,token);
      }
    }));
    if(serial===token){running=false;showAll()}
  }
  let scrollFrame=0;
  function scheduleVisibleBuild(){
    if(!hasMotion()||touring)return;
    clearTimeout(sectionTimer);
    sectionTimer=setTimeout(()=>{
      const section=document.getElementById(navSection||'home');
      if(!section)return;
      const unseen=(taskPlan[section.id]||[]).some(([,selector])=>{
        const el=section.querySelector(selector);
        return el&&!revealed.has(el)&&onScreen(el);
      });
      if(unseen){runBuild(section,false)}
    },260);
  }
  function updateNav(){
    let current=sections[0].id;
    for(const s of sections){if(s.getBoundingClientRect().top < innerHeight*.42)current=s.id}
    if(innerHeight+window.scrollY>=document.documentElement.scrollHeight-12)current='contact';
    const changed=navSection!==current;
    navSection=current;
    nav.querySelectorAll('a').forEach(a=>{const active=a.hash==='#'+current;a.classList.toggle('active',active);active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')});
    if(!touring&&changed&&running&&currentSection!==current)cancelBuild();
    if(!running||changed)scheduleVisibleBuild();
    Object.values(builders).forEach(placeSelection);
    navPending=false;
  }
  window.addEventListener('scroll',()=>{
    if(!navPending){navPending=true;scrollFrame=requestAnimationFrame(updateNav)}
  },{passive:true});
  window.addEventListener('resize',()=>{if(scrollFrame)cancelAnimationFrame(scrollFrame);navPending=false;updateNav()});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{closeMenu();if(touring)stopTour();}));
  // The native smooth-scroll duration depends on the browser. A clocked,
  // eased scroll makes this tour feel like the reference on any screen.
  function scrollCinematic(target,id){
    const start=window.scrollY;
    const end=Math.max(0,Math.min(target,document.documentElement.scrollHeight-innerHeight));
    const distance=end-start;
    if(Math.abs(distance)<3)return Promise.resolve();
    const duration=Math.min(2200,Math.max(1300,1150+Math.abs(distance)*.25));
    return new Promise(resolve=>{
      let started=null;
      function step(now){
        if(!touring||id!==tourId){resolve();return}
        if(started===null)started=now;
        const t=Math.min(1,(now-started)/duration);
        const ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
        window.scrollTo({top:start+distance*ease,behavior:'instant'});
        if(t<1)requestAnimationFrame(step);else resolve();
      }
      requestAnimationFrame(step);
    });
  }
  const tourStops=[
    ['home',null,'Hero','Assembling the introduction'],
    ['about',null,'About','Building the developer story'],
    ['work',null,'Projects','Rendering selected projects'],
    ['work','.project-list .project:nth-child(2)','Projects','Exploring more work'],
    ['work','.github-block','GitHub','Connecting contribution activity'],
    ['journey',null,'Journey','Building the experience timeline'],
    ['journey','.timeline article:nth-child(3)','Achievements','Revealing achievements'],
    ['skills',null,'Skills','Arranging the toolkit'],
    ['skills','.skill-network','Skill network','Exploring connected technologies'],
    ['contact',null,'Contact','Connecting the contact section']
  ];
  function stopTour(complete=false){
    if(!touring)return;
    tourId++;touring=false;cancelBuild();
    tourButton.setAttribute('aria-pressed','false');tourLabel.textContent=complete?'Replay build':'Play build';playMark.textContent='▷';tourBar.hidden=true;
    // If the visitor interrupts a native smooth scroll, stop the automatic motion.
    if(!complete)window.scrollTo({top:window.scrollY,behavior:'instant'});
  }
  async function startTour(){
    if(touring){stopTour();return}
    if(reduceMotion.matches)return;
    closeMenu();setAgents(true);
    touring=true;const id=++tourId;cancelBuild();tourBar.hidden=false;
    tourButton.setAttribute('aria-pressed','true');tourLabel.textContent='Stop build';playMark.textContent='■';
    for(let i=0;i<tourStops.length;i++){
      if(!touring||id!==tourId)return;
      const [sectionId,selector,label,description]=tourStops[i],section=document.getElementById(sectionId),anchor=selector?section.querySelector(selector):section;
      tourStatus.textContent=label+' · '+description; tourProgress.style.width=Math.round(i/tourStops.length*100)+'%';
      const targetY=Math.max(0,window.scrollY+anchor.getBoundingClientRect().top-(selector?94:75));
      await scrollCinematic(targetY,id);
      await delay(i===0?420:300);
      if(!touring||tourId!==id)return;
      await runBuild(section,true,anchor);
      await delay(i===0?cinematic.introHold:cinematic.hold);
      if(!touring||id!==tourId)return;
    }
    tourProgress.style.width='100%';tourStatus.textContent='Portfolio assembled';
    await delay(500);
    if(id===tourId)stopTour(true);
  }
  tourButton.addEventListener('click',startTour);
  document.querySelector('#stop-tour').addEventListener('click',()=>stopTour());
  for(const event of ['wheel','touchstart'])window.addEventListener(event,()=>{if(touring)stopTour()},{passive:true});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();stopTour()}if(touring&&['PageDown','PageUp','ArrowDown','ArrowUp','Home','End',' '].includes(e.key)&&!['BUTTON','INPUT'].includes(e.target.tagName))stopTour()});
  updateNav();
  if(hasMotion()){
    clearTimeout(sectionTimer);
    // Start with actual content blocks being assembled as the page loads.
    const top=document.getElementById(navSection||'home');
    runBuild(top,true);
  }
  // Continuous decorative motion pauses when its section leaves the viewport.
  // This reduces unnecessary animations and keeps the scrolling tour focused.
  if('IntersectionObserver' in window){
    const widgets=[document.querySelector('.ticker'),document.querySelector('.contact')].filter(Boolean);
    const motionObserver=new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.classList.toggle('motion-inactive',!entry.isIntersecting);
    },{threshold:0});
    for(const widget of widgets){widget.classList.add('motion-inactive');motionObserver.observe(widget);}
  }
  const copy = document.querySelector('#copy-email'), feedback = document.querySelector('#copy-status');
  copy.addEventListener('click', async ()=>{
    try{await navigator.clipboard.writeText('harsh130444@gmail.com');feedback.textContent='Email copied to clipboard.';}
    catch{feedback.textContent='Select the email above to copy it manually.';}
  });
  document.querySelector('#year').textContent = new Date().getFullYear();
  const city = document.querySelector('#city-image'), cityFallback = document.querySelector('#city-fallback');
  const hideCity=()=>{city.hidden=true;cityFallback.hidden=false};
  city.addEventListener('error',hideCity);
  if(city.complete&&city.naturalWidth===0)hideCity();
  const status=document.querySelector('#github-status');
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),7000);
  fetch('https://api.github.com/users/harshpal130',{signal:controller.signal,headers:{Accept:'application/vnd.github+json'}}).then(res=>{if(!res.ok)throw new Error('GitHub unavailable');return res.json()}).then(data=>{
    if(typeof data.public_repos!=='number'||typeof data.followers!=='number')throw new Error('Invalid public stats');
    document.querySelector('#repo-count').textContent=data.public_repos;
    document.querySelector('#follower-count').textContent=data.followers;
    status.textContent='Live public GitHub data';
  }).catch(()=>{status.textContent='Live data unavailable — visit GitHub'}).finally(()=>clearTimeout(timeout));
})();
