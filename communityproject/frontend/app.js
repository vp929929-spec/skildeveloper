const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const main=$('#main-content');

const categoryTemplates=[
  {name:'Programming',icon:'⌨️',video:'rfscVS0vtbw',titles:['Python Programming','C Programming','C++ Fundamentals','Java Programming','JavaScript Essentials','Go Programming','Rust Fundamentals','Kotlin for Android','Swift Programming','PHP Development']},
  {name:'Web Development',icon:'🌐',video:'UB1O30fR-EE',titles:['HTML Fundamentals','CSS Mastery','React Development','Angular Development','Vue Development','Node.js Backend','Express.js APIs','Next.js Applications','TypeScript Essentials','Web Accessibility']},
  {name:'Artificial Intelligence',icon:'🤖',video:'JMUxmLyrhSk',titles:['AI Foundations','Natural Language Processing','Computer Vision','Generative AI','Responsible AI','AI Product Design','Prompt Engineering','AI Agents','Knowledge Systems','AI Applications']},
  {name:'Machine Learning',icon:'🧠',video:'JMUxmLyrhSk',titles:['Machine Learning','Deep Learning','Model Evaluation','Feature Engineering','Model Deployment','Reinforcement Learning','Data Preparation','Computer Vision Models','Natural Language Models','MLOps Fundamentals']},
  {name:'Data Science',icon:'📊',video:'ua-CiDNNj30',titles:['Data Analytics','SQL for Data','Excel Analytics','Power BI','Tableau Dashboards','Statistics Essentials','R Programming','Python for Data','Big Data Concepts','Data Visualization']},
  {name:'Cybersecurity',icon:'🔐',video:'inWWhr5tnEA',titles:['Cybersecurity Basics','Network Security','Ethical Hacking','Linux Security','Web Application Security','Cloud Security','Incident Response','Digital Forensics','Security+ Preparation','Threat Intelligence']},
  {name:'Communication Skills',icon:'💬',video:'HAnw168huqA',titles:['Business Communication','Public Speaking','Professional Writing','Active Listening','Presentation Skills','Negotiation Skills','Email Etiquette','Team Communication','Interview Communication','Cross-cultural Communication']},
  {name:'Digital Marketing',icon:'📣',video:'nU-IIXBWlS4',titles:['SEO Fundamentals','Social Media Marketing','Content Marketing','Email Marketing','PPC Advertising','Marketing Analytics','Affiliate Marketing','E-commerce Marketing','Brand Building','Marketing Strategy']},
  {name:'Soft Skills',icon:'🚀',video:'R-4VxRDb5pQ',titles:['Leadership Foundations','Time Management','Teamwork Essentials','Problem Solving','Critical Thinking','Emotional Intelligence','Adaptability','Conflict Resolution','Work Ethic','Creative Thinking']},
  {name:'Interview Preparation',icon:'🎯',video:'R7yM4R3B0Xo',titles:['Resume Writing','Aptitude Preparation','Data Structures Practice','System Design Basics','Behavioral Interviews','HR Interview Skills','Technical Interviews','Mock Interviews','Salary Negotiation','Career Planning']},
  {name:'Entrepreneurship',icon:'💡',video:'0QXQmNf8u7Q',titles:['Startup Fundamentals','Idea Validation','Business Model Design','Pitching Ideas','Startup Finance','Growth Marketing','Sales Fundamentals','Operations Basics','Startup Legal Basics','Business Growth']},
  {name:'Cloud & DevOps',icon:'☁️',video:'X6tWbUET58Y',titles:['AWS Fundamentals','Microsoft Azure','Google Cloud','Docker Essentials','Kubernetes','CI/CD Pipelines','Terraform Basics','Linux Administration','Git & GitHub','Cloud Monitoring']},
  {name:'Career Skills',icon:'⭐',video:'ZlH9nW4k5A4',titles:['Portfolio Development','LinkedIn Optimization','Freelancing Basics','Remote Work Skills','Personal Branding','Project Management','Agile Fundamentals','Scrum Essentials','Workplace Etiquette','Career Switching']}
];

let courseCatalog=categoryTemplates.flatMap((cat,c)=>cat.titles.map((title,i)=>({
  id:`${cat.name.toLowerCase().replace(/[^a-z]+/g,'-')}-${i+1}`,
  title,category:cat.name,icon:cat.icon,video:cat.video,
  level:['Beginner','Intermediate','Advanced'][i%3],
  duration:`${4+(i%8)} weeks`,
  description:`Build practical ${title.toLowerCase()} skills through guided lessons, hands-on exercises and a portfolio-ready project.`,
  image:`linear-gradient(135deg,hsl(${(c*31+i*8)%360} 75% 88%),hsl(${(c*31+i*8+45)%360} 75% 95%))`
})));

let internshipCatalog=[];
let hasLiveCourseCatalog=false;
let hasLiveInternshipCatalog=false;
const internshipBranchOptions=[['AIML','AI & Machine Learning'],['CSE','Computer Science'],['IT','Information Technology'],['ECE','Electronics & Communication'],['EEE','Electrical & Electronics'],['Mechanical','Mechanical'],['Civil','Civil'],['Chemical','Chemical'],['Biotechnology','Biotechnology'],['Aerospace','Aerospace'],['Other','Other']];
const internshipBranchTerms={
  AIML:['artificial intelligence','machine learning','deep learning','data science','python'],
  CSE:['software','web','developer','programming','cybersecurity','cloud','backend','frontend','data'],
  IT:['software','web','developer','programming','cybersecurity','cloud','backend','frontend','data'],
  ECE:['embedded','iot','electronics','firmware','hardware','signal'],
  EEE:['electrical','electronics','power','energy','hardware','embedded'],
  Mechanical:['mechanical','cad','manufacturing','robotics','product design'],
  Civil:['civil','structural','construction','architecture','geotechnical'],
  Chemical:['chemical','process engineering','materials','manufacturing'],
  Biotechnology:['biotechnology','biomedical','bioinformatics','laboratory'],
  Aerospace:['aerospace','aeronautical','avionics','propulsion']
};
const internshipYearOptions=['First year','Second year','Third year','Fourth year','Final year'];

const quizBank={
  'Programming':[['What is Python primarily known for?',['Complex hardware syntax','Readable general-purpose syntax','Only mobile apps','Only database queries'],1,'Python emphasizes readable, general-purpose syntax.'],['Which command displays output?',['print()','show()','write()','display()'],0,'print() writes to standard output.'],['Which is a Python list?',['{1,2}','(1,2)','[1,2]','<1,2>'],2,'Square brackets create a list.'],['What does a function help with?',['Reuse logic','Delete files','Change colors','Run hardware'],0,'Functions organize reusable logic.']],
  'Web Development':[['Which language defines page structure?',['CSS','HTML','SQL','Python'],1,'HTML provides semantic structure.'],['What does CSS control?',['Server storage','Visual presentation','Database queries','Network packets'],1,'CSS controls visual presentation.'],['Which language adds interaction?',['HTML','CSS','JavaScript','SQL'],2,'JavaScript adds dynamic behavior.'],['What is React?',['A database','A JavaScript UI library','A browser','A CSS framework'],1,'React builds user interfaces with components.']],
  'Artificial Intelligence':[['What is machine learning?',['Manual rules only','Systems learning patterns from data','A database type','A browser extension'],1,'Machine learning learns patterns from examples.'],['What should happen before training?',['Delete all data','Prepare and examine data','Buy a GPU','Publish the model'],1,'Data preparation is essential.'],['What is training data?',['Data used to learn patterns','An API key','A CSS file','A test report'],0,'Training data fits a model.'],['Why evaluate a model?',['Check performance','Make it colorful','Reduce HTML','Install Python'],0,'Evaluation checks performance on unseen data.']],
  'Machine Learning':[['What is machine learning?',['Manual rules only','Systems learning patterns from data','A database type','A browser extension'],1,'Machine learning learns patterns from examples.'],['What should happen before training?',['Delete all data','Prepare and examine data','Buy a GPU','Publish the model'],1,'Data preparation is essential.'],['What is training data?',['Data used to learn patterns','An API key','A CSS file','A test report'],0,'Training data fits a model.'],['Why evaluate a model?',['Check performance','Make it colorful','Reduce HTML','Install Python'],0,'Evaluation checks performance on unseen data.']],
  'Data Science':[['Which tool is commonly used for tabular analysis?',['Excel','FTP','DNS','SVG'],0,'Excel is widely used for tabular analysis.'],['What does SQL retrieve?',['Images','Database records','Fonts','Videos'],1,'SQL queries records in relational databases.'],['What is a dashboard?',['A visual summary','A database server','A programming language','A file format'],0,'A dashboard presents key metrics visually.'],['Why clean data?',['Remove errors and inconsistencies','Change the color','Delete all rows','Make a PDF'],0,'Cleaning improves reliability.']],
  'Cybersecurity':[['What is phishing?',['A deceptive attempt to steal information','A network cable','A backup method','A browser theme'],0,'Phishing uses deceptive messages to steal information.'],['What is MFA?',['Multiple authentication factors','A file format','A firewall rule','A database'],0,'MFA requires multiple proof factors.'],['Why update software?',['Patch known vulnerabilities','Change the logo','Increase screen size','Remove passwords'],0,'Updates patch security vulnerabilities.'],['What is a firewall?',['Traffic filtering control','An antivirus file','A router password','A cloud provider'],0,'A firewall filters network traffic.']],
  'Communication Skills':[['What improves active listening?',['Interrupting','Summarizing and asking questions','Looking away','Planning your reply'],1,'Summarizing confirms understanding.'],['What makes a message clear?',['Ambiguous jargon','Specific purpose and structure','Long paragraphs','No audience awareness'],1,'Clear messages have purpose and structure.'],['What is non-verbal communication?',['Body language and tone','Only email','Only written reports','Database queries'],0,'Gestures, posture and tone communicate meaning.'],['What should you do after a presentation?',['Ignore feedback','Invite and use feedback','Delete slides','Leave immediately'],1,'Feedback helps improve future presentations.']],
  'Digital Marketing':[['What does SEO improve?',['Search visibility','Server cooling','Email encryption','File compression'],0,'SEO improves organic search visibility.'],['What is a conversion?',['A desired user action','A server request','A CSS rule','A domain name'],0,'A conversion is a desired action such as signup.'],['Why measure analytics?',['Understand performance','Change fonts','Remove links','Create passwords'],0,'Analytics reveal campaign performance.'],['What is content marketing?',['Useful content that attracts audiences','Only paid ads','A database backup','Hardware sales'],0,'Content marketing provides useful audience content.']],
  'Soft Skills':[['What is emotional intelligence?',['Understanding emotions and responses','A software language','A test score','A data model'],0,'It includes recognizing and managing emotions.'],['What helps teamwork?',['Clear roles and respect','Hidden goals','Avoiding feedback','Working alone'],1,'Clear roles and respectful communication support teams.'],['What is conflict resolution?',['Addressing disagreement constructively','Avoiding all discussion','Blaming others','Ignoring deadlines'],0,'It addresses disagreement constructively.'],['Why manage time?',['Prioritize work and meet commitments','Increase screen brightness','Delete tasks','Avoid planning'],0,'Time management supports priorities and commitments.']],
  'Interview Preparation':[['What is STAR?',['Situation, Task, Action, Result','Skill, Test, Answer, Result','Study, Try, Ask, Reply','None'],0,'STAR structures behavioral answers.'],['Why research a company?',['Understand role and culture','Memorize a logo','Avoid questions','Create a fake resume'],0,'Research helps tailor answers and questions.'],['What should a resume emphasize?',['Relevant measurable outcomes','Every activity ever done','Unverified claims','Only hobbies'],0,'Relevant outcomes demonstrate impact.'],['What helps interview preparation?',['Mock interviews and review','No practice','Guessing answers','Ignoring the role'],0,'Mock interviews build confidence and feedback.']],
  'Entrepreneurship':[['What is idea validation?',['Testing assumptions with users','Buying a domain','Writing a slogan','Hiring a team'],0,'Validation tests assumptions with real users.'],['What is a business model?',['How value is created and captured','A logo','A bank account','A marketing post'],0,'A business model explains value creation and capture.'],['What is a minimum viable product?',['A basic testable solution','A finished enterprise system','A marketing flyer','A legal contract'],0,'An MVP tests the core solution with minimum scope.'],['Why pitch?',['Communicate value and gain support','Hide the idea','Avoid feedback','Increase code size'],0,'A pitch communicates value and asks for support.']],
  'Cloud & DevOps':[['What does Docker package?',['Application and dependencies','A database query','A CSS file','A phone app'],0,'Docker packages an application with dependencies.'],['What is CI/CD?',['Automated build, test and delivery','A cloud region','A network protocol','A database engine'],0,'CI/CD automates integration and delivery.'],['What is Kubernetes for?',['Orchestrating containers','Creating spreadsheets','Editing videos','Managing email'],0,'Kubernetes orchestrates containerized workloads.'],['Why use infrastructure as code?',['Repeatable infrastructure setup','Make files colorful','Avoid all automation','Delete servers'],0,'Infrastructure as code makes setup repeatable.']],
  'Career Skills':[['What should a portfolio show?',['Relevant projects and outcomes','Only a profile photo','Every course certificate','No explanations'],0,'A portfolio demonstrates relevant projects and outcomes.'],['Why optimize LinkedIn?',['Improve professional discoverability','Hide experience','Avoid connections','Use random titles'],0,'A complete profile improves discoverability.'],['What is personal branding?',['A consistent professional reputation','A logo only','A fake title','A private email'],0,'Personal branding communicates a consistent professional reputation.'],['What helps a career switch?',['Transferable skills and a project plan','Unrelated applications','No learning','Hiding past experience'],0,'Transferable skills and a plan make a switch credible.']]
};

function readStoredJson(key,fallback){
  try{const value=localStorage.getItem(key);return value===null?fallback:JSON.parse(value)}
  catch{return fallback}
}
const state={
  route:'home',token:localStorage.getItem('skillbridge_token')||'',
  user:localStorage.getItem('skillbridge_token')?readStoredJson('skillbridge_user',null):null,
  saved:readStoredJson('skillbridge_saved',[]),
  applications:readStoredJson('skillbridge_apps',[]),
  enrolled:readStoredJson('skillbridge_enrolled',[]),
  progress:readStoredJson('skillbridge_progress',{}),
  quizResults:readStoredJson('skillbridge_quiz_results',{}),
  chat:readStoredJson('skillbridge_chat',[]),
  internshipProfile:readStoredJson('skillbridge_internship_profile',{}),
  internshipRecommendations:[],
  internshipTracker:[],
  selectedCourse:localStorage.getItem('skillbridge_selected_course')||'programming-1',
  hubTab:'paths',
  hub:{projects:[],materials:[],community:[],resume:{},activity:[]},
  assessment:{step:0,answers:{}}
};
state.saved=state.saved.filter(item=>!String(item).startsWith('sample-'));
localStorage.setItem('skillbridge_saved',JSON.stringify(state.saved));

function escapeHtml(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function readProfileList(value){
  if(Array.isArray(value))return value.map(String);
  if(typeof value!=='string'||!value.trim())return [];
  try{const parsed=JSON.parse(value);return Array.isArray(parsed)?parsed.map(String):value.split(',').map(item=>item.trim()).filter(Boolean)}
  catch{return value.split(',').map(item=>item.trim()).filter(Boolean)}
}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600)}
async function apiRequest(url,options={}){
  const headers={...(options.headers||{})};
  if(options.body&&!headers['Content-Type'])headers['Content-Type']='application/json';
  if(state.token)headers.Authorization=`Bearer ${state.token}`;
  const response=await fetch(url,{...options,headers});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||`Request failed (${response.status})`);
  return data;
}
function videoId(url=''){
  const match=String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return match?match[1]:String(url).match(/^[\w-]{11}$/)?String(url):'';
}
function mapCourse(row,index){
  const category=String(row.category||'Programming');
  const template=categoryTemplates.find(item=>item.name===category);
  return {id:String(row.id),title:String(row.title||'Untitled course'),category,icon:template?.icon||'✦',video:videoId(row.video_url)||template?.video||'',level:String(row.level||'Beginner'),duration:String(row.duration||'Self-paced'),description:String(row.description||''),image:`linear-gradient(135deg,hsl(${(index*37)%360} 75% 88%),hsl(${(index*37+45)%360} 75% 95%))`};
}
function mapInternship(row){
  const skills=Array.isArray(row.skills)?row.skills:typeof row.skills==='string'?JSON.parse(row.skills||'[]'):[];
  const company=String(row.company_name||'Organization');
  const title=String(row.title||'Internship'),categoryText=[title,row.description,...skills].join(' ').toLowerCase();
  const inferredDomain=categoryTemplates.find(category=>category.titles.some(courseTitle=>categoryText.includes(courseTitle.toLowerCase()))||categoryText.includes(category.name.toLowerCase())||skills.some(skill=>category.titles.some(courseTitle=>courseTitle.toLowerCase().includes(String(skill).toLowerCase()))))?.name||'Other';
  return {id:String(row.id),company,logo:company.split(/\s+/).map(part=>part[0]).join('').slice(0,2).toUpperCase(),logoUrl:String(row.company_logo_url||''),title,domain:String(row.domain||inferredDomain),skills:skills.map(String),location:String(row.location||[row.city,row.state].filter(Boolean).join(', ')||'Location not specified'),state:String(row.state||''),qualification:String(row.qualification||'Eligibility not specified'),duration:String(row.duration||'Not specified'),paid:row.paid===true||Number(row.paid)===1,stipend:String(row.stipend||'Stipend not listed'),deadline:String(row.deadline||'Not specified').slice(0,10),type:String(row.work_type||'Office'),description:String(row.description||''),link:String(row.application_url||''),updated:String(row.last_updated||'').slice(0,10),verified:row.verified===true||Number(row.verified)===1,approvalStatus:String(row.approval_status||''),sample:false};
}
function companyLogoMarkup(internship){
  const image=/^https:\/\//i.test(internship.logoUrl)?`<img data-company-logo src="${escapeHtml(internship.logoUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'';
  return `<span class="company-logo" aria-hidden="true"><span class="company-logo-initials">${escapeHtml(internship.logo)}</span>${image}</span>`;
}
function normalizedInternshipText(value){return String(value||'').toLowerCase().replace(/[^a-z0-9+#.]+/g,' ').trim()}
function internshipMatchesBranch(internship,branch){
  if(!branch||branch==='Other')return true;
  const text=normalizedInternshipText([internship.title,internship.domain,internship.description,...internship.skills].join(' '));
  return (internshipBranchTerms[branch]||[branch]).some(term=>text.includes(normalizedInternshipText(term)));
}
function matchesInternshipType(listingType,filterType){
  if(!filterType)return true;
  if(filterType==='Online')return listingType.toLowerCase()==='remote';
  if(filterType==='On-site')return listingType.toLowerCase()==='office';
  return listingType.toLowerCase()===filterType.toLowerCase();
}
function commaSeparated(value){return String(value||'').split(',').map(item=>item.trim()).filter(Boolean)}
async function hydrateCatalogs(){
  const errors=[];
  try{
    const rows=await apiRequest('/api/courses');
    if(Array.isArray(rows)){courseCatalog=rows.map(mapCourse);hasLiveCourseCatalog=true}
  }catch(error){errors.push(error.message)}
  try{
    const rows=await apiRequest('/api/internships');
    if(Array.isArray(rows)){internshipCatalog=rows.map(mapInternship);hasLiveInternshipCatalog=true}
  }catch(error){errors.push(error.message)}
  if(['home','courses','internships','video-learning','quiz','dashboard'].includes(state.route))render(state.route);
  if(errors.length&&location.protocol!=='file:')console.warn('Using local course outlines because the catalog API is unavailable:',errors.join('; '));
}
function route(name){location.hash=name;render(name)}
function setRoute(){render(location.hash.slice(1)||'home')}
function render(name){
  state.route=name;
  const adminLogin=name==='admin'&&(!state.user||state.user.role!=='admin');
  document.body.classList.toggle('admin-login-page',adminLogin);
  $('meta[name="theme-color"]')?.setAttribute('content',adminLogin?'#071525':'#3157d5');
  window.scrollTo({top:0,behavior:'smooth'});
  main.classList.remove('route-enter');
  const views={home,courses,assessment,'student-hub':studentHub,'video-learning':videoLearning,quiz:videoLearning,internships,assistant,about,contact,login,dashboard,admin,privacy,terms,skills:courses};
  (views[name]||home)();bindPage();
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    void main.offsetWidth;
    main.classList.add('route-enter');
  }
  const activeRoute=name==='quiz'?'video-learning':name==='skills'?'courses':name;
  $$('#main-nav [data-route]').forEach(link=>{
    const active=link.dataset.route===activeRoute;
    link.classList.toggle('active',active);
    if(active)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  if(name==='admin'&&state.user?.role==='admin')loadAdminAnalytics();
}
async function loadAdminAnalytics(){
  try{
    const data=await apiRequest('/api/admin/analytics');
    [['admin-students',data.students],['admin-courses',data.courses],['admin-internships',data.internships],['admin-applications',data.applications]].forEach(([id,value])=>{const el=$('#'+id);if(el)el.textContent=String(value)});
  }catch(error){toast(`Could not load admin analytics: ${error.message}`)}
}
async function restoreSession(){
  if(!state.token)return;
  try{
    state.user=await apiRequest('/api/profile');
    localStorage.setItem('skillbridge_user',JSON.stringify(state.user));
    const [saved,applications,progress]=await Promise.all([apiRequest('/api/saved'),apiRequest('/api/applications'),apiRequest('/api/progress')]);
    state.saved=saved.map(item=>String(item.internship_id));
    state.applications=applications;
    state.progress=Object.fromEntries(progress.map(item=>[String(item.course_id),Number(item.percent)]));
    localStorage.setItem('skillbridge_saved',JSON.stringify(state.saved));
    localStorage.setItem('skillbridge_apps',JSON.stringify(state.applications));
    localStorage.setItem('skillbridge_progress',JSON.stringify(state.progress));
    if(state.route==='dashboard'||state.route==='admin')render(state.route);
  }catch(error){
    state.user=null;state.token='';
    localStorage.removeItem('skillbridge_user');localStorage.removeItem('skillbridge_token');
    if(state.route==='dashboard'||state.route==='admin'){toast('Your session expired. Please sign in again.');route('login')}
    else console.warn('Could not restore the saved SkillBridge session:',error.message);
  }
}

function home(){
  const featured=categoryTemplates.slice(0,6).map(category=>courseCatalog.find(course=>course.category===category.name)).filter(Boolean);
  main.innerHTML=`<section class="hero home-hero">
  <div class="home-hero-content">
    <div class="hero-copy home-hero-copy">
      <span class="eyebrow"><span class="eyebrow-dot"></span> SkillBridge · Learn, Build, Succeed</span>
      <h1>Skill Development for a Better Future</h1>
      <p>Learn new skills, improve your knowledge, discover internships, and prepare yourself for a successful career.</p>
    </div>
    <div class="hero-actions home-hero-actions"><button class="btn btn-primary" data-route="courses">Start Learning</button><button class="btn btn-secondary" data-route="internships">Find Internships</button></div>
    <form class="hero-search" id="home-search-form" role="search"><span aria-hidden="true">⌕</span><input id="home-search" type="search" placeholder="Search courses, skills, or career paths" aria-label="Search courses, skills, or career paths"><button class="btn btn-primary" type="submit">Search</button></form>
    <div class="hero-proof"><div><strong>Learn</strong><span>Practical skill paths</span></div><div><strong>Prepare</strong><span>Career-ready support</span></div><div><strong>Discover</strong><span>Verified opportunities</span></div></div>
  </div>
  </section>
  <section class="section popular-skills"><div class="section-head"><div><span class="eyebrow">Explore your interests</span><h2>Popular skill areas</h2><p>Start with a subject that sparks your curiosity. You can change direction any time.</p></div><a class="text-link" href="#courses" data-route="courses">Browse all courses <span aria-hidden="true">→</span></a></div><div class="popular-skill-grid">${categoryTemplates.slice(0,8).map(category=>`<button class="popular-skill" type="button" data-home-skill="${escapeHtml(category.name)}"><span class="popular-skill-icon">${category.icon}</span><span><strong>${escapeHtml(category.name)}</strong><small>Explore learning paths <b>→</b></small></span></button>`).join('')}</div></section>
  <section class="section alt"><div class="section-head"><div><span class="eyebrow">Curated for your next step</span><h2>Featured learning paths</h2><p>Build practical skills through focused lessons, quizzes and projects.</p></div><a class="text-link" href="#courses" data-route="courses">View all courses <span aria-hidden="true">→</span></a></div><div class="grid">${featured.slice(0,3).map(courseCard).join('')}</div></section>
  <section class="promo"><div><h2>Ready to turn learning into opportunity?</h2><p>Take a 2-minute skill assessment and receive a personalized roadmap.</p></div><button class="btn" data-route="assessment">Start Skill Assessment</button></section>
  <section class="section alt"><div class="section-head"><div><span class="eyebrow">Latest opportunities</span><h2>Internships to kickstart your career</h2><p>Review eligibility, deadlines and original application sources before applying.</p></div><a class="text-link" href="#internships" data-route="internships">Explore all →</a></div><div class="grid">${internshipCatalog.slice(0,3).map(internshipCard).join('')}</div></section>
  <section class="section learner-stories"><div class="learner-stories-card"><div class="learner-stories-mark">“</div><div><span class="eyebrow">Learner stories</span><h2>Real progress deserves a real voice.</h2><p>We’re collecting first-hand stories from SkillBridge learners. With permission, their experiences will appear here.</p><a class="text-link" href="#contact" data-route="contact">Share your experience <span aria-hidden="true">→</span></a></div><div class="learner-stories-art" aria-hidden="true"><span>✦</span><span>↗</span><span>✓</span></div></div></section>`;
}

function courseCard(c){
  const progress=getProgress(c.id);
  return `<article class="card course-card reveal"><div class="course-image" style="background:${c.image}"><span class="course-image-icon">${escapeHtml(c.icon)}</span><span class="course-level pill">${escapeHtml(c.level)}</span><span class="course-image-decoration"></span></div><div class="course-body"><span class="pill primary">${escapeHtml(c.category)}</span><h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.description)}</p><div class="course-meta"><span>◷ ${escapeHtml(c.duration)}</span><span>✓ Video & quiz</span></div><div class="course-card-progress"><div><span>Learning progress</span><strong>${progress}%</strong></div><div class="progress" role="progressbar" aria-label="${escapeHtml(c.title)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><span style="width:${progress}%"></span></div></div><div class="course-card-actions"><button class="btn btn-primary" data-start-course="${escapeHtml(c.id)}">Start learning <span aria-hidden="true">→</span></button></div></div></article>`;
}

function courses(){
  main.innerHTML=`<section class="page-hero"><span class="eyebrow">${hasLiveCourseCatalog?'Published courses':'Example learning paths'} · ${categoryTemplates.length} skill areas</span><h1>Courses built for your career</h1><p>Choose a beginner, intermediate or advanced path and learn with video lessons, practical projects and quizzes.</p></section><section class="section"><div class="course-toolbar"><div class="filter-tabs"><button class="active" data-level="All">All courses</button><button data-level="Beginner">Beginner</button><button data-level="Intermediate">Intermediate</button><button data-level="Advanced">Advanced</button></div><div class="course-filters"><select id="course-category" class="course-search" aria-label="Filter by skill area"><option value="">All skill areas</option>${categoryTemplates.map(category=>`<option value="${escapeHtml(category.name)}" ${state.courseCategory===category.name?'selected':''}>${escapeHtml(category.name)}</option>`).join('')}</select><input class="course-search" id="course-search" value="${escapeHtml(state.courseSearch||'')}" placeholder="Search skills or courses..." aria-label="Search courses"></div></div><p class="course-count" id="course-count">${courseCatalog.length} courses available</p><div id="course-results" class="grid">${courseCatalog.map(courseCard).join('')}</div></section>`;
  filterCourses();
}

function filterCourses(){
  const results=$('#course-results');if(!results)return;
  const level=$('.filter-tabs button.active')?.dataset.level||'All';
  const query=$('#course-search')?.value.trim().toLowerCase()||'';
  const category=$('#course-category')?.value||'';
  state.courseSearch=$('#course-search')?.value||'';
  state.courseCategory=category;
  const list=courseCatalog.filter(c=>(level==='All'||c.level===level)&&(!category||c.category===category)&&(!query||`${c.title} ${c.category} ${c.description}`.toLowerCase().includes(query)));
  results.innerHTML=list.length?list.map(courseCard).join(''):`<div class="empty">No courses match your search.</div>`;
  const count=$('#course-count');if(count)count.textContent=`${list.length} course${list.length===1?'':'s'} found`;
  bindRouteButtons();
  bindCourseButtons();
}

function assessment(){
  main.innerHTML=`<section class="page-hero"><span class="eyebrow">2-minute career assessment</span><h1>Discover your best skill path</h1><p>Answer three quick questions to receive a personalized learning roadmap.</p></section><section class="assessment-wrap"><article class="card assessment-card"><div class="assessment-progress"><span id="assessment-bar" style="width:33%"></span></div><div class="assessment-step active" data-step="0"><h2>What is your current education level?</h2><p>We will adapt the roadmap to your background.</p><div class="assessment-options"><button data-answer="After 12th">After 12th</button><button data-answer="Diploma / ITI">Diploma / ITI</button><button data-answer="Undergraduate">Undergraduate</button><button data-answer="Graduate / Postgraduate">Graduate / Postgraduate</button></div></div><div class="assessment-step" data-step="1"><h2>Which area interests you most?</h2><p>Choose the direction you want to explore.</p><div class="assessment-options"><button data-answer="Programming">Programming</button><button data-answer="Web Development">Web Development</button><button data-answer="AI & Data">AI & Data</button><button data-answer="Communication & Career">Communication & Career</button></div></div><div class="assessment-step" data-step="2"><h2>What is your primary goal?</h2><p>We will prioritize the right skills and projects.</p><div class="assessment-options"><button data-answer="Get an internship">Get an internship</button><button data-answer="Become job-ready">Become job-ready</button><button data-answer="Start a business">Start a business</button><button data-answer="Improve my current skills">Improve my current skills</button></div></div><div id="assessment-result"></div><div class="card-actions"><button class="btn btn-secondary" id="assessment-back" hidden>Back</button><button class="btn btn-primary" id="assessment-next" disabled>Continue</button></div></article></section>`;
  bindAssessment();
}

function bindAssessment(){
  $$('.assessment-options button').forEach(b=>b.onclick=()=>{const step=b.closest('.assessment-step').dataset.step;$$('.assessment-step[data-step="'+step+'"] button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');state.assessment.answers[step]=b.dataset.answer;$('#assessment-next').disabled=false});
  $('#assessment-next').onclick=nextAssessment;$('#assessment-back').onclick=prevAssessment;
}
function nextAssessment(){
  const step=state.assessment.step;
  if(step<2){state.assessment.step++;showAssessmentStep()}
  else finishAssessment();
}
function prevAssessment(){if(state.assessment.step>0){state.assessment.step--;showAssessmentStep()}}
function showAssessmentStep(){
  const step=state.assessment.step;
  $$('.assessment-step').forEach(x=>x.classList.toggle('active',Number(x.dataset.step)===step));
  $('#assessment-bar').style.width=`${(step+1)*33.33}%`;$('#assessment-back').hidden=step===0;$('#assessment-next').textContent=step===2?'Get My Roadmap':'Continue';$('#assessment-next').disabled=!state.assessment.answers[step];
}
function finishAssessment(){
  const a=state.assessment.answers;
  const interest=a[1],goal=a[2];
  let roadmap='Start with Python fundamentals, then learn SQL and a practical data project.';
  if(interest==='Web Development')roadmap='Learn HTML → CSS → JavaScript → React. Build a responsive landing page, dashboard and portfolio.';
  if(interest==='AI & Data')roadmap='Learn Python → Statistics → NumPy/Pandas → Machine Learning. Build a classifier and deploy a simple model.';
  if(interest==='Communication & Career')roadmap='Practice public speaking, professional writing and interview stories. Build a resume and complete mock interviews.';
  $$('.assessment-step').forEach(x=>x.hidden=true);$('#assessment-back').hidden=true;$('#assessment-next').hidden=true;
  $('#assessment-bar').style.width='100%';
  $('#assessment-result').innerHTML=`<div class="notice"><h2>Your personalized roadmap</h2><p><strong>Education:</strong> ${escapeHtml(a[0])}<br><strong>Interest:</strong> ${escapeHtml(interest)}<br><strong>Goal:</strong> ${escapeHtml(goal)}</p><p>${roadmap}</p><button class="btn btn-primary" data-route="courses">Explore Recommended Courses</button></div>`;
  bindRouteButtons();
}

const careerPaths={
  'Web Developer':['HTML & CSS fundamentals','JavaScript and browser APIs','Git, GitHub and responsive UI','React and accessible interfaces','Ship and document a portfolio project'],
  'Data Analyst':['Spreadsheets and descriptive statistics','SQL queries and data modeling','Python with Pandas','Build clear dashboards','Publish an analysis with reproducible notes'],
  'Software Developer':['Programming fundamentals and Git','Data structures and problem solving','APIs, databases and testing','Build a complete application','Review, document and share your code'],
  'AI / ML Engineer':['Python and foundational mathematics','Data preparation and evaluation','Machine-learning fundamentals','Build and evaluate a small model','Document limitations and deployment choices'],
  'Cybersecurity Analyst':['Networking and Linux fundamentals','Security principles and threat modeling','Practice in legal learning labs','Write a defensive analysis','Document mitigations and responsible disclosure'],
  'Product Designer':['Design principles and accessibility','User research and problem framing','Wireframes and interactive prototypes','Usability testing and iteration','Present a case study with evidence']
};
const placementSets={
  aptitude:[
    ['A notebook costs ₹120 after a 20% discount. What was its original price?',['₹140','₹144','₹150','₹160'],2,'₹120 is 80% of the original price, so the original was ₹150.'],
    ['A train travels 150 km in 2.5 hours. What is its average speed?',['50 km/h','55 km/h','60 km/h','65 km/h'],2,'Average speed is distance divided by time: 150 / 2.5 = 60 km/h.'],
    ['Find the next number: 3, 7, 15, 31, ...',['47','55','63','65'],2,'Each term is doubled and one is added; the next term is 63.']
  ],
  coding:[
    ['Which structure gives average O(1) key lookup?',['Unsorted array','Hash map','Linked list','Stack'],1,'A hash map provides average constant-time lookup.'],
    ['What is the time complexity of binary search on a sorted array?',['O(1)','O(log n)','O(n)','O(n log n)'],1,'Binary search halves the remaining search interval each step.'],
    ['Which SQL clause filters grouped aggregate results?',['WHERE','ORDER BY','HAVING','LIMIT'],2,'HAVING filters groups after aggregation.']
  ],
  interview:[
    ['What is the strongest way to answer a behavioral question?',['Give a vague summary','Use a specific example and explain your actions','Only describe the team','Avoid the outcome'],1,'A concrete example, your actions and the outcome make your contribution clear.'],
    ['You do not know an interview answer. What is a constructive response?',['Invent a fact','Explain what you know and how you would investigate','Change the topic','End the interview'],1,'Be transparent, reason from what you know and describe how you would find the answer.'],
    ['What makes a project explanation credible?',['Clear problem, decisions, trade-offs and your contribution','Only the technology list','Claiming team work as yours','Unverified impact numbers'],0,'Explain the problem, your contribution, decisions and evidence without inflating claims.']
  ]
};
const dailyQuizBank=[
  ['Which operation is typically O(1) for a hash map?',['Searching every item','Lookup by key','Sorting all keys','Traversing all values'],1,'Hash maps provide average constant-time lookup by key.'],
  ['What is the time complexity of binary search on a sorted list?',['O(1)','O(log n)','O(n)','O(n²)'],1,'Binary search halves the search interval on each step.'],
  ['Which SQL clause filters rows before grouping?',['HAVING','WHERE','ORDER BY','LIMIT'],1,'WHERE filters rows before GROUP BY is applied.'],
  ['Which HTML element is best suited for a page’s primary navigation?',['<section>','<nav>','<aside>','<footer>'],1,'The nav element identifies a major navigation block.'],
  ['What does a Python dictionary store?',['Ordered characters only','Key-value pairs','Only unique integers','Compiled instructions'],1,'Dictionaries map keys to values.']
];
function studentHub(){
  const tabs=[['paths','Career paths','🧭'],['projects','Projects','🛠️'],['placement','Placement prep','🎯'],['notes','Notes & PDFs','📚'],['challenge','Daily challenge','⚡'],['portfolio','Resume builder','🪄'],['community','Community','💬']];
  const tab=tabs.some(item=>item[0]===state.hubTab)?state.hubTab:'paths';
  main.innerHTML=`<section class="page-hero hub-hero"><span class="eyebrow">Your practical learning space</span><h1>Learn with a clear next step.</h1><p>Choose a career direction, practice real skills, keep useful study material close and build a portfolio from your own work.</p></section><section class="student-hub"><nav class="hub-tabs" aria-label="Student learning tools">${tabs.map(([id,label,icon])=>`<button type="button" class="${tab===id?'active':''}" data-hub-tab="${id}"><span>${icon}</span>${label}</button>`).join('')}</nav><div class="hub-content" id="hub-content">${hubPanel(tab)}</div></section>`;
  loadHubData();
}
function hubPanel(tab){
  if(tab==='paths')return `<section class="hub-panel"><div class="section-head"><div><span class="eyebrow">Career path selector</span><h2>A roadmap that fits your next move</h2><p>Select a role and starting point to get practical milestones you can work through at your own pace.</p></div></div><form id="path-form" class="card path-form"><label>Career direction<select class="form-control" name="role">${Object.keys(careerPaths).map(role=>`<option>${escapeHtml(role)}</option>`).join('')}</select></label><label>Current stage<select class="form-control" name="stage"><option>Exploring</option><option>Beginner</option><option>Some experience</option><option>Building a portfolio</option></select></label><label>Weekly time<select class="form-control" name="hours"><option value="2-4">2-4 hours</option><option value="5-8">5-8 hours</option><option value="9+">9+ hours</option></select></label><button class="btn btn-primary" type="submit">Create my roadmap</button></form><div id="roadmap-output" class="hub-dynamic"></div><article class="card progress-summary"><span class="eyebrow">Your learning activity</span><h3>Progress follows practice</h3><p id="hub-activity-count">Your completed practice sessions will appear here.</p><div id="hub-recent-activity"></div></article></section>`;
  if(tab==='projects')return `<section class="hub-panel"><div class="section-head"><div><span class="eyebrow">Real-world programming</span><h2>Build something you can explain</h2><p>Explore administrator-curated project briefs by difficulty. GitHub links lead to the referenced source or starter repository.</p></div></div><div id="project-list" class="grid"><p class="loading">Loading published projects…</p></div></section>`;
  if(tab==='placement')return `<section class="hub-panel"><div class="section-head"><div><span class="eyebrow">Placement preparation</span><h2>Practice aptitude, coding and interviews</h2><p>Use short practice sets to identify topics to review. These are learning exercises, not a hiring assessment.</p></div></div><div class="filter-tabs practice-tabs">${[['aptitude','Aptitude'],['coding','Coding concepts'],['interview','Interview']].map(([id,label],i)=>`<button type="button" class="${i===0?'active':''}" data-practice="${id}">${label}</button>`).join('')}</div><div id="placement-practice"></div></section>`;
  if(tab==='notes')return `<section class="hub-panel"><div class="section-head"><div><span class="eyebrow">Notes and PDF library</span><h2>Find notes by subject and semester</h2><p>Browse real PDFs published by administrators. Download counts and your note activity are tracked.</p></div></div><div class="notes-filters"><input id="notes-search" class="form-control" placeholder="Search title or topic" aria-label="Search notes"><select id="notes-subject" class="form-control" aria-label="Filter by subject"><option value="">All subjects</option>${['Python Programming','Java Programming','Artificial Intelligence','Machine Learning','Data Science','Web Development','Cybersecurity','Communication Skills'].map(subject=>`<option>${escapeHtml(subject)}</option>`).join('')}</select><select id="notes-semester" class="form-control" aria-label="Filter by semester"><option value="">All semesters</option>${Array.from({length:8},(_,i)=>`<option>Semester ${i+1}</option>`).join('')}</select></div><div id="notes-list" class="grid"><p class="loading">Loading available PDFs…</p></div></section>`;
  if(tab==='challenge')return `<section class="hub-panel"><div class="section-head"><div><span class="eyebrow">Daily skill challenge</span><h2>One small practice session, today</h2><p>Answer a short concept quiz, then try the coding prompt. Your submissions are learning records, not certificates or public achievements.</p></div></div><article class="card daily-challenge"><span class="pill primary" id="challenge-date"></span><h3>Quick quiz</h3><div id="daily-quiz"></div><hr><h3>Coding prompt</h3><p>Write a function that returns the first character in a string that appears only once. If none exists, return an empty string. Consider how you would handle case and spaces.</p><p><strong>Think about:</strong> frequency counting, preserving original order, empty input and time complexity.</p><label for="coding-submission">Your solution / approach</label><textarea class="form-control" id="coding-submission" rows="8" maxlength="5000" placeholder="Write code or explain your approach…"></textarea><details class="solution-details"><summary>Show one possible approach</summary><pre><code>def first_unique(text):
    counts = {}
    for char in text:
        counts[char] = counts.get(char, 0) + 1
    for char in text:
        if counts[char] == 1:
            return char
    return ""</code></pre><p>This is O(n) time and O(k) additional space, where k is the number of distinct characters.</p></details><button class="btn btn-primary" id="submit-code-challenge">Save coding attempt</button><p id="challenge-feedback" role="status"></p></article></section>`;
  if(tab==='portfolio')return `<section class="hub-panel"><div class="section-head"><div><span class="eyebrow">Resume and portfolio builder</span><h2>Present your real experience clearly</h2><p>Save your details to your account and print a clean resume. Only include work and outcomes you can substantiate.</p></div></div><div class="portfolio-layout"><form class="card portfolio-form" id="portfolio-form">
    <div class="form-group"><label for="resume-name">Name</label><input id="resume-name" class="form-control" name="name" required maxlength="120" value="${escapeHtml(state.user?.name||'')}"></div>
    <div class="form-group"><label for="resume-headline">Professional headline</label><input id="resume-headline" class="form-control" name="headline" maxlength="180" placeholder="Student developer interested in…"></div>
    <div class="form-row"><div class="form-group"><label for="resume-email">Email</label><input id="resume-email" class="form-control" name="email" type="email" maxlength="190" value="${escapeHtml(state.user?.email||'')}"></div><div class="form-group"><label for="resume-phone">Phone (optional)</label><input id="resume-phone" class="form-control" name="phone" maxlength="40"></div></div>
    <div class="form-group"><label for="resume-location">Location</label><input id="resume-location" class="form-control" name="location" maxlength="120"></div>
    <div class="form-group"><label for="resume-education">Education</label><textarea id="resume-education" class="form-control" name="education" rows="3" maxlength="1500" placeholder="Degree, institution, dates (only verified details)"></textarea></div>
    <div class="form-group"><label for="resume-skills">Skills</label><textarea id="resume-skills" class="form-control" name="skills" rows="3" maxlength="1500" placeholder="Languages, tools and skills you can demonstrate"></textarea></div>
    <div class="form-group"><label for="resume-projects">Projects and links</label><textarea id="resume-projects" class="form-control" name="projects" rows="4" maxlength="2500" placeholder="What you built, your contribution and a public link"></textarea></div>
    <div class="form-group"><label for="resume-achievements">Achievements</label><textarea id="resume-achievements" class="form-control" name="achievements" rows="3" maxlength="2500" placeholder="Awards, certifications or measurable accomplishments"></textarea></div>
    <div class="form-group"><label for="resume-experience">Experience, volunteering or activities</label><textarea id="resume-experience" class="form-control" name="experience" rows="4" maxlength="2500"></textarea></div>
    <div class="card-actions"><button class="btn btn-primary" type="submit">Save portfolio</button><button class="btn btn-secondary" type="button" id="print-portfolio">Print / Save PDF</button></div><p id="portfolio-feedback" role="status"></p></form><article class="card resume-preview" id="resume-preview"><span class="eyebrow">Live resume preview</span><p>Complete your details to preview your resume.</p></article></div></section>`;
  return `<section class="hub-panel"><div class="section-head"><div><span class="eyebrow">Student community</span><h2>Share projects and learn together</h2><p>Posts are reviewed by moderators before appearing publicly. Keep discussion constructive; do not share private information.</p></div></div><form id="community-form" class="card community-form"><h3>Share a project or discussion</h3><label>Title<input class="form-control" name="title" required minlength="4" maxlength="180"></label><label>Discussion<textarea class="form-control" name="body" rows="4" required minlength="10" maxlength="5000"></textarea></label><label>Project URL (optional)<input class="form-control" name="project_url" type="url" placeholder="https://github.com/…"></label><button class="btn btn-primary" type="submit">Submit for review</button><p id="community-feedback" role="status"></p></form><h3>Approved discussions and projects</h3><div id="community-list" class="grid"><p class="loading">Loading community posts…</p></div></section>`;
}

function loadHubData(){
  const tab=state.hubTab;
  const load=(url,key,target,renderList)=>{
    apiRequest(url).then(rows=>{state.hub[key]=rows;renderList(rows)}).catch(error=>{const box=$('#'+target),setup=url.startsWith('/api/study-materials')?' Check that the study-material schema and PDF storage are configured.':' Confirm the backend is running and apply <code>backend/student_features.sql</code> if this is an existing installation.';if(box)box.innerHTML=`<div class="notice">Unable to load this section: ${escapeHtml(error.message)}.${setup}</div>`});
  };
  if(tab==='projects')load('/api/projects','projects','project-list',renderProjects);
  if(tab==='notes')load('/api/study-materials','materials','notes-list',filterNotes);
  if(tab==='community')load('/api/community','community','community-list',renderCommunity);
  if(tab==='paths'){
    if(state.token)load('/api/learning-activity','activity','hub-recent-activity',renderHubActivity);
    else renderHubActivity(readStoredJson('skillbridge_activity',[]));
  }
  if(tab==='challenge')renderDailyQuiz();
  if(tab==='placement')renderPractice('aptitude');
  if(tab==='portfolio'){
    const saved=readStoredJson('skillbridge_resume',{});
    populateResume(saved);
    if(state.token)apiRequest('/api/resume').then(data=>{state.hub.resume=data;localStorage.setItem('skillbridge_resume',JSON.stringify(data));populateResume(data)}).catch(error=>{const feedback=$('#portfolio-feedback');if(feedback)feedback.textContent=`Account portfolio could not be loaded: ${error.message}`});
  }
}
function renderProjects(rows){
  const box=$('#project-list');if(!box)return;
  box.innerHTML=rows.length?rows.map(project=>{
    const skills=Array.isArray(project.skills)?project.skills:readProfileList(project.skills);
    return `<article class="card project-card"><div class="project-card-head"><span class="icon">🧩</span><span class="pill ${project.level==='Beginner'?'success':project.level==='Advanced'?'warning':'primary'}">${escapeHtml(project.level)}</span></div><span class="pill">${escapeHtml(project.category)}</span><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(project.description)}</p><div class="meta">${skills.map(skill=>`<span class="pill">${escapeHtml(skill)}</span>`).join('')}</div><div class="card-actions"><a class="btn btn-secondary" href="${escapeHtml(project.github_url)}" target="_blank" rel="noopener noreferrer">GitHub reference ↗</a><button type="button" class="btn btn-primary" data-complete-project="${escapeHtml(project.id)}">Mark practiced</button></div></article>`;
  }).join(''):'<div class="empty">No projects have been published yet. Administrators can add verified project briefs from the admin dashboard.</div>';
  $$('[data-complete-project]',box).forEach(button=>button.onclick=()=>recordActivity('project',button.dataset.completeProject));
}
function filterNotes(){
  const box=$('#notes-list');if(!box)return;
  const query=$('#notes-search')?.value.trim().toLowerCase()||'',subject=$('#notes-subject')?.value||'',semester=$('#notes-semester')?.value||'';
  const rows=state.hub.materials.filter(item=>(!query||`${item.title} ${item.topic} ${item.description||''}`.toLowerCase().includes(query))&&(!subject||item.subject===subject)&&(!semester||item.semester===semester));
  box.innerHTML=rows.length?rows.map(item=>`<article class="card note-card"><span class="icon">📄</span><span class="pill primary">${escapeHtml(item.subject)}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.topic)} · ${escapeHtml(item.semester)}</p><p>${escapeHtml(item.description||'Administrator-published study material.')}</p><small>${Math.ceil(Number(item.file_size||0)/1024)} KB · ${Number(item.download_count||0)} downloads</small><a class="btn btn-primary note-download" href="/api/study-materials/${encodeURIComponent(item.id)}/file?download=1" target="_blank" rel="noopener noreferrer" data-note-id="${escapeHtml(item.id)}">Download PDF</a></article>`).join(''):'<div class="empty">No published PDFs match these filters.</div>';
  $$('.note-download',box).forEach(link=>link.onclick=()=>recordActivity('notes',link.dataset.noteId));
}
function renderCommunity(rows){
  const box=$('#community-list');if(!box)return;
  box.innerHTML=rows.length?rows.map(post=>`<article class="card community-post"><div class="community-author"><span class="avatar">${escapeHtml(String(post.author||'S').slice(0,1).toUpperCase())}</span><div><strong>${escapeHtml(post.author)}</strong><small>${escapeHtml(new Date(post.created_at).toLocaleDateString())}</small></div></div><h3>${escapeHtml(post.title)}</h3><p>${escapeHtml(post.body)}</p>${post.project_url?`<a class="text-link" href="${escapeHtml(post.project_url)}" target="_blank" rel="noopener noreferrer">View shared project ↗</a>`:''}</article>`).join(''):'<div class="empty">No approved posts yet. Share a project or start a constructive discussion.</div>';
}
function recordActivity(activityType,referenceKey,extra={}){
  const entry={activity_type:activityType,reference_key:referenceKey,...extra,created_at:new Date().toISOString()};
  const local=readStoredJson('skillbridge_activity',[]);local.unshift(entry);localStorage.setItem('skillbridge_activity',JSON.stringify(local.slice(0,100)));
  if(!state.token){toast('Progress saved on this device. Sign in to sync it to your account.');return Promise.resolve()}
  return apiRequest('/api/learning-activity',{method:'POST',body:JSON.stringify(entry)}).then(()=>apiRequest('/api/learning-activity')).then(rows=>{state.hub.activity=rows;renderHubActivity(rows)}).catch(error=>toast(`Activity could not be synced: ${error.message}`));
}
function renderHubActivity(rows){
  const count=$('#hub-activity-count'),box=$('#hub-recent-activity');if(!count||!box)return;
  const list=rows.length?rows:readStoredJson('skillbridge_activity',[]);
  count.textContent=`${list.length} learning activity record${list.length===1?'':'s'} ${state.token?'synced to your account':'saved on this device'}.`;
  box.innerHTML=list.slice(0,4).map(item=>`<p class="achievement-line"><strong>${escapeHtml(String(item.activity_type||'practice').replace('_',' '))}</strong><span>${escapeHtml(item.reference_key)}</span></p>`).join('')||'<p>Complete a roadmap milestone or practice activity to start your learning log.</p>';
}
function buildRoadmap(form){
  const data=Object.fromEntries(new FormData(form)),steps=careerPaths[data.role]||careerPaths['Software Developer'];
  $('#roadmap-output').innerHTML=`<article class="card roadmap-card"><span class="pill primary">${escapeHtml(data.role)} · ${escapeHtml(data.stage)}</span><h3>Your next milestones</h3><p>Use your ${escapeHtml(data.hours)} a week to make steady progress. Suggested order:</p><ol class="roadmap-list">${steps.map((step,index)=>`<li><span>${index+1}</span><div><strong>${escapeHtml(step)}</strong><small>Work at your own pace; save a project or note as evidence of what you learned.</small></div></li>`).join('')}</ol><button class="btn btn-primary" id="save-roadmap">Save this roadmap to my progress</button></article>`;
  $('#save-roadmap').onclick=()=>recordActivity('career_path',data.role,{details:{stage:data.stage,hours:data.hours,milestones:steps}});
}
function renderPractice(type){
  const box=$('#placement-practice');if(!box)return;
  const questions=placementSets[type];
  box.innerHTML=`<form class="card practice-card" id="placement-form"><h3>${({aptitude:'Aptitude essentials',coding:'Coding concepts',interview:'Interview practice'})[type]}</h3>${questions.map((q,i)=>`<fieldset class="practice-question"><legend>${i+1}. ${escapeHtml(q[0])}</legend><div class="quiz-options">${q[1].map((option,j)=>`<label><input type="radio" name="placement-${i}" value="${j}" required>${escapeHtml(option)}</label>`).join('')}</div></fieldset>`).join('')}<button class="btn btn-primary" type="submit">Check answers</button><div id="practice-result" aria-live="polite"></div></form>`;
  $('#placement-form').onsubmit=event=>{event.preventDefault();let score=0;questions.forEach((question,index)=>{const selected=Number(new FormData(event.currentTarget).get(`placement-${index}`));if(selected===question[2])score++});const percent=Math.round(score/questions.length*100);$('#practice-result').innerHTML=`<div class="notice"><strong>${score}/${questions.length} correct (${percent}%)</strong>${questions.map(question=>`<p>${escapeHtml(question[3])}</p>`).join('')}</div>`;recordActivity('placement',type,{score,total:questions.length})};
}
function dateStamp(){return new Date().toISOString().slice(0,10)}
function renderDailyQuiz(){
  const day=Math.floor(new Date(`${dateStamp()}T00:00:00Z`).getTime()/86400000);
  const quiz=dailyQuizBank[day%dailyQuizBank.length];
  $('#challenge-date').textContent=`Daily practice · ${dateStamp()}`;
  $('#daily-quiz').innerHTML=`<fieldset class="practice-question"><legend>${escapeHtml(quiz[0])}</legend><div class="quiz-options">${quiz[1].map((option,j)=>`<label><input type="radio" name="daily-0" value="${j}">${escapeHtml(option)}</label>`).join('')}</div></fieldset><button type="button" class="btn btn-secondary" id="submit-daily-quiz">Check answer</button><p id="daily-feedback" role="status"></p>`;
  $('#submit-daily-quiz').onclick=()=>{const selected=$('input[name="daily-0"]:checked');if(!selected){$('#daily-feedback').textContent='Choose an answer first.';return}const score=Number(selected.value)===quiz[2]?1:0;$('#daily-feedback').textContent=`${score}/1 correct. ${quiz[3]}`;recordActivity('challenge',`quiz-${dateStamp()}`,{score,total:1})};
}
function populateResume(data){
  const form=$('#portfolio-form');if(!form)return;
  ['name','headline','email','phone','location','education','skills','projects','achievements','experience'].forEach(field=>{if(form.elements[field]&&data[field]!==undefined)form.elements[field].value=Array.isArray(data[field])?data[field].join(', '):data[field]});
  renderResumePreview(Object.fromEntries(new FormData(form)));
}
function renderResumePreview(data){
  const preview=$('#resume-preview');if(!preview)return;
  preview.innerHTML=`<span class="eyebrow">Resume preview</span><h2>${escapeHtml(data.name||'Your name')}</h2><p class="resume-headline">${escapeHtml(data.headline||'Professional headline')}</p><p>${[data.email,data.phone,data.location].filter(Boolean).map(escapeHtml).join(' · ')}</p>${[['Education',data.education],['Skills',data.skills],['Projects',data.projects],['Achievements',data.achievements],['Experience',data.experience]].filter(([,value])=>value).map(([label,value])=>`<section><h3>${label}</h3><p>${escapeHtml(value).replace(/\n/g,'<br>')}</p></section>`).join('')}`;
}
async function savePortfolio(form){
  const data=Object.fromEntries(new FormData(form));state.hub.resume=data;localStorage.setItem('skillbridge_resume',JSON.stringify(data));renderResumePreview(data);
  try{if(state.token){await apiRequest('/api/resume',{method:'PUT',body:JSON.stringify(data)});$('#portfolio-feedback').textContent='Portfolio saved to your SkillBridge account.'}else $('#portfolio-feedback').textContent='Portfolio saved on this device. Sign in to sync it to your account.'}
  catch(error){$('#portfolio-feedback').textContent=`Saved on this device, but account sync failed: ${error.message}`}
}
async function submitCommunityPost(form){
  if(!state.token){$('#community-feedback').textContent='Sign in to submit a community post.';return}
  const body=Object.fromEntries(new FormData(form));
  try{const response=await apiRequest('/api/community',{method:'POST',body:JSON.stringify(body)});$('#community-feedback').textContent=`${response.message} It will appear after moderator approval.`;form.reset()}
  catch(error){$('#community-feedback').textContent=`Post was not submitted: ${error.message}`}
}

function videoLearning(){
  const course=courseCatalog.find(c=>c.id===state.selectedCourse)||courseCatalog[0];
  if(!course){main.innerHTML='<section class="page-hero"><h1>No courses are available yet</h1><p>Check back after the learning catalog has been set up.</p><button class="btn btn-primary" data-route="courses">Browse courses</button></section>';return}
  main.innerHTML=`<section class="page-hero"><span class="eyebrow">Video learning & quiz</span><h1>Learn, practice and test your skills</h1><p>Choose a topic, watch the educational video and complete its topic-specific quiz.</p></section><section class="learning-layout"><aside class="sidebar"><h3>Video categories</h3>${categoryTemplates.map(cat=>`<button class="${course.category===cat.name?'active':''}" data-category="${escapeHtml(cat.name)}">${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}</button>`).join('')}<h3>Learning progress</h3><div class="progress" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${getProgress(course.id)}"><span id="course-progress" style="width:${getProgress(course.id)}%"></span></div><p id="course-progress-label">${getProgress(course.id)}% complete</p></aside><div><div class="video-shell"><iframe id="video-frame" src="https://www.youtube.com/embed/${escapeHtml(course.video)}" title="${escapeHtml(course.title)} learning video" allowfullscreen></iframe></div><article class="card" style="margin-top:20px"><h2 id="video-title">${escapeHtml(course.title)}</h2><p id="video-description">${escapeHtml(course.description)}</p><div class="notice">This quiz is based on the selected video's learning topic, not random questions.</div><h3>Knowledge check</h3><div id="quiz-content"></div></article></div></section>`;
  renderQuiz(course.category);
}

function getProgress(id){
  const accountProgress=Object.prototype.hasOwnProperty.call(state.progress,String(id))?Math.min(100,Math.max(0,Number(state.progress[String(id)])||0)):0;
  const course=courseCatalog.find(c=>String(c.id)===String(id)),result=course&&state.quizResults[course.category];
  const quizProgress=result?Math.round(result.score/result.total*100):0;
  return Math.max(accountProgress,quizProgress);
}
function renderQuiz(category){
  const questions=quizBank[category]||quizBank['Programming'];
  const box=$('#quiz-content');if(!box)return;
  box.innerHTML=questions.map((q,i)=>`<div class="quiz-question"><strong>${i+1}. ${q[0]}</strong><div class="quiz-options">${q[1].map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}">${o}</label>`).join('')}</div></div>`).join('')+`<button class="btn btn-primary" id="submit-quiz">Submit Quiz</button><button class="btn btn-secondary" id="retake-quiz">Retake</button><div id="quiz-result"></div>`;
  $('#submit-quiz').onclick=()=>submitQuiz(category,questions);$('#retake-quiz').onclick=()=>renderQuiz(category);
}
async function submitQuiz(category,questions){
  let score=0;
  questions.forEach((q,i)=>{const selected=$(`input[name="q${i}"]:checked`);const answer=selected?Number(selected.value):-1;if(answer===q[2])score++;const labels=$$(`input[name="q${i}"]`).map(x=>x.closest('label'));labels.forEach((l,j)=>{if(j===q[2])l.classList.add('correct');else if(j===answer)l.classList.add('incorrect')})});
  const result=$('#quiz-result');result.innerHTML=`<div class="notice" style="margin-top:16px"><strong>Score: ${score}/${questions.length} (${Math.round(score/questions.length*100)}%)</strong>${questions.map((q,i)=>`<p><strong>${i+1}.</strong> ${q[3]}</p>`).join('')}</div>`;
  const percent=Math.round(score/questions.length*100);
  state.quizResults[category]={score,total:questions.length,date:new Date().toISOString()};
  const course=courseCatalog.find(item=>String(item.id)===String(state.selectedCourse)&&item.category===category);
  if(course)state.progress[String(course.id)]=Math.max(Number(state.progress[String(course.id)]||0),percent);
  localStorage.setItem('skillbridge_quiz_results',JSON.stringify(state.quizResults));
  localStorage.setItem('skillbridge_progress',JSON.stringify(state.progress));
  if(course){
    const progress=Number(state.progress[String(course.id)]||0);
    const bar=$('#course-progress'),label=$('#course-progress-label'),container=bar?.parentElement;
    if(bar)bar.style.width=`${progress}%`;
    if(label)label.textContent=`${progress}% complete`;
    if(container)container.setAttribute('aria-valuenow',String(progress));
  }
  if(state.token&&hasLiveCourseCatalog&&course&&Number.isInteger(Number(course.id))){
    try{
      await apiRequest(`/api/progress/${encodeURIComponent(course.id)}`,{method:'PUT',body:JSON.stringify({percent})});
      toast('Course progress saved to your account. Quiz score is saved on this device.');
    }catch(error){toast(`Quiz result saved on this device. Account progress could not be updated: ${error.message}`)}
  }else toast('Quiz result saved on this device');
}

function internships(){
  const domains=[...new Set(internshipCatalog.map(i=>i.domain).filter(Boolean))];
  const states=[...new Set(internshipCatalog.map(i=>i.state).filter(Boolean))];
  const durations=[...new Set(internshipCatalog.map(i=>i.duration).filter(Boolean))];
  const profile=state.internshipProfile||{};
  main.innerHTML=`<section class="page-hero internship-page-hero"><div class="internship-page-copy"><span class="eyebrow">Explore opportunities</span><h1>Find your next internship</h1><p>Get transparent recommendations from current verified listings, then track your applications from one place.</p></div><figure class="internship-page-photo"><img src="assets/hero-office.jpg" alt="Developers working on laptops and collaborating in a modern office" loading="lazy"></figure></section>
  <section class="internship-ai-section">
    <div class="internship-ai-heading"><span class="eyebrow">SkillBridge Smart Match</span><h2>Find Internships That Match Your Skills</h2><p>Share your study profile to rank real, approved listings. We never invent openings or mark sample listings as verified.</p></div>
    <form class="card internship-profile-form" id="internship-profile-form">
      <label>Engineering branch<select class="form-control" name="branch" required><option value="">Choose your branch</option>${internshipBranchOptions.map(([value,label])=>`<option value="${value}" ${profile.branch===value?'selected':''}>${label}</option>`).join('')}</select></label>
      <label>Current year of study<select class="form-control" name="year" required><option value="">Choose your year</option>${internshipYearOptions.map(year=>`<option ${profile.year===year?'selected':''}>${year}</option>`).join('')}</select></label>
      <label>Technical skills (comma separated)<input class="form-control" name="skills" required maxlength="720" value="${escapeHtml((profile.skills||[]).join(', '))}" placeholder="Python, SQL, React"></label>
      <label>Areas of interest (comma separated)<input class="form-control" name="interests" required maxlength="720" value="${escapeHtml((profile.interests||[]).join(', '))}" placeholder="AI, web development, IoT"></label>
      <label>Skill level<select class="form-control" name="level" required><option value="">Choose your level</option>${['Beginner','Intermediate','Advanced'].map(level=>`<option ${profile.level===level?'selected':''}>${level}</option>`).join('')}</select></label>
      <label>Preferred internship type<select class="form-control" name="work_type" required>${[['Any','Any type'],['Remote','Remote'],['Online','Online'],['On-site','On-site']].map(([value,label])=>`<option value="${value}" ${profile.work_type===value?'selected':''}>${label}</option>`).join('')}</select></label>
      <label>Preferred duration<select class="form-control" name="duration" required>${['Any duration','1-3 months','3-6 months','6+ months'].map(duration=>`<option ${profile.duration===duration?'selected':''}>${duration}</option>`).join('')}</select></label>
      <div class="internship-profile-actions"><button class="btn btn-primary" type="submit">Get recommendations <span aria-hidden="true">→</span></button><button class="btn btn-secondary" type="button" id="open-internship-resume">Build my resume</button></div>
      <p class="internship-profile-status" id="internship-profile-status" role="status" aria-live="polite"></p>
    </form>
    <p class="internship-recommendation-status" id="internship-recommendation-status" role="status" aria-live="polite"></p>
    <div class="grid internship-recommendations" id="internship-recommendations"></div>
  </section>
  <aside class="internship-safety notice"><div><strong>Stay safe while applying</strong><p>Never pay registration or interview fees, share OTPs, passwords or bank details, or trust an offer that bypasses the employer's official application page. Review each listing's eligibility and any stated age requirement before applying; contact the employer through its verified site if age rules are unclear.</p></div><a class="text-link" href="#contact" data-route="contact">Report a suspicious listing</a></aside>
  <div class="internship-search-heading"><div><span class="eyebrow">Current opportunities</span><h2>Search verified internships</h2><p>Only current listings approved and verified by a SkillBridge administrator appear here.</p></div><a href="#internship-tracker" class="text-link">My internship tracker ↓</a></div>
  <div class="filters"><input id="internship-search" placeholder="Search roles or companies" aria-label="Search roles or companies"><input id="internship-skill" placeholder="Skill (e.g. Python)" aria-label="Filter by skill"><select id="internship-branch" aria-label="Filter by engineering branch"><option value="">All branches</option>${internshipBranchOptions.map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select><input id="internship-location" placeholder="City or location" aria-label="Filter by location"><select id="internship-domain" aria-label="Filter by domain"><option value="">All domains</option>${domains.map(x=>`<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('')}</select><select id="internship-duration" aria-label="Filter by duration"><option value="">Any duration</option>${durations.map(x=>`<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('')}</select><select id="internship-state" aria-label="Filter by state"><option value="">All states</option>${states.map(x=>`<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('')}</select><select id="internship-type" aria-label="Filter by work type"><option value="">Any work type</option><option>Remote</option><option>Online</option><option>On-site</option><option>Hybrid</option></select><select id="internship-pay" aria-label="Filter by compensation"><option value="">Paid or unpaid</option><option value="paid">Paid</option><option value="unpaid">Unpaid</option></select></div><p class="course-count" id="internship-count" aria-live="polite"></p><section class="section internship-results-section"><div id="internship-results" class="grid"></div></section>
  <section class="internship-tracker-section" id="internship-tracker"><div class="internship-search-heading"><div><span class="eyebrow">Your opportunities</span><h2>My Internship Tracker</h2><p>Review saved listings and update your application progress.</p></div></div><div class="grid" id="internship-tracker-results"><p class="loading">Sign in to sync your saved internships and application statuses.</p></div></section>`;
  filterInternships();
  if(state.token)loadInternshipProfile();
  loadInternshipTracker();
}
function filterInternships(){
  const box=$('#internship-results');if(!box)return;
  const q=$('#internship-search')?.value.toLowerCase()||'',skill=$('#internship-skill')?.value.toLowerCase()||'',location=$('#internship-location')?.value.toLowerCase()||'',stateFilter=$('#internship-state')?.value||'',type=$('#internship-type')?.value||'',branch=$('#internship-branch')?.value||'',pay=$('#internship-pay')?.value||'',domain=$('#internship-domain')?.value||'',duration=$('#internship-duration')?.value||'';
  const list=internshipCatalog.filter(i=>(!q||[i.title,i.company,i.description,...i.skills].join(' ').toLowerCase().includes(q))&&(!skill||i.skills.some(x=>x.toLowerCase().includes(skill)))&&(!location||i.location.toLowerCase().includes(location))&&(!stateFilter||i.state===stateFilter)&&matchesInternshipType(i.type,type)&&internshipMatchesBranch(i,branch)&&(!domain||i.domain===domain)&&(!duration||i.duration===duration)&&(!pay||(pay==='paid'?i.paid:!i.paid)));
  box.innerHTML=list.length?list.map(internshipCard).join(''):internshipCatalog.length?`<div class="empty">No verified listings match these filters. Try broadening your search.</div>`:`<div class="empty">No current verified internship listings are available. Demonstration listings are not shown.</div>`;
  const count=$('#internship-count');if(count)count.textContent=`${list.length} ${list.length===1?'opportunity':'opportunities'} found`;
  bindInternshipButtons();
}
function internshipCard(i,matchInfo=null){
  const saved=state.saved.includes(internshipSaveKey(i));
  const applicationUrl=/^https:\/\//i.test(i.link)?i.link:'';
  const match=matchInfo?`<div class="internship-match"><strong>${Number(matchInfo.match_percentage)}% profile match</strong><p>${escapeHtml(matchInfo.reason)}</p><button class="btn btn-secondary" type="button" data-skill-gap="${escapeHtml(i.id)}" aria-expanded="false">What Skills Should I Learn?</button><div class="skill-gap-output" id="skill-gap-${escapeHtml(i.id)}" hidden></div></div>`:'';
  return `<article class="card internship-card"><div class="internship-card-top"><div class="company-identity">${companyLogoMarkup(i)}<div><h3>${escapeHtml(i.title)}</h3><p>${escapeHtml(i.company)}</p></div></div><span class="pill success">✓ Verified</span></div>${match}<div class="meta"><span>${escapeHtml(i.location)}</span><span>${escapeHtml(i.duration)}</span><span>${escapeHtml(i.type==='Office'?'On-site':i.type)}</span><span>${escapeHtml(i.stipend)}</span></div><p>${escapeHtml(i.description)}</p><p><strong>Eligibility:</strong> ${escapeHtml(i.qualification)} <span class="eligibility-note">Check the official listing for age limits.</span></p><div class="meta">${i.skills.map(x=>`<span class="pill">${escapeHtml(x)}</span>`).join('')||'<span class="pill">Skills not specified</span>'}</div><p class="listing-date">Deadline: ${escapeHtml(i.deadline)} · Updated: ${escapeHtml(i.updated)}</p><div class="card-actions">${applicationUrl?`<a class="btn btn-primary" href="${escapeHtml(applicationUrl)}" target="_blank" rel="noopener noreferrer">Apply Now ↗</a><button class="btn btn-secondary" data-apply="${escapeHtml(i.id)}">Track application</button>`:'<span class="pill warning">No valid official application link</span>'}<button class="btn btn-secondary save-btn ${saved?'active':''}" data-save="${escapeHtml(i.id)}">${saved?'Saved':'Save Internship'}</button></div></article>`;
}
function internshipSaveKey(internship){return String(internship.id)}
async function loadInternshipProfile(){
  const status=$('#internship-profile-status');
  try{
    const profile=await apiRequest('/api/internship-profile');
    if(!profile||!Object.keys(profile).length)return;
    state.internshipProfile=profile;
    localStorage.setItem('skillbridge_internship_profile',JSON.stringify(profile));
    const form=$('#internship-profile-form');if(!form)return;
    Object.entries(profile).forEach(([name,value])=>{
      const field=form.elements.namedItem(name);
      if(field)field.value=Array.isArray(value)?value.join(', '):String(value);
    });
  }catch(error){if(status)status.textContent=`Saved profile could not be loaded from your account: ${error.message}`}
}
async function submitInternshipProfile(event){
  event.preventDefault();
  const form=event.currentTarget,data=Object.fromEntries(new FormData(form));
  const profile={branch:data.branch,year:data.year,skills:commaSeparated(data.skills),interests:commaSeparated(data.interests),level:data.level,work_type:data.work_type,duration:data.duration};
  const status=$('#internship-recommendation-status'),results=$('#internship-recommendations');
  if(!profile.skills.length||!profile.interests.length){status.textContent='Enter at least one skill and one area of interest.';return}
  state.internshipProfile=profile;
  localStorage.setItem('skillbridge_internship_profile',JSON.stringify(profile));
  status.textContent='Matching your profile against current verified internships…';
  results.innerHTML='<p class="loading">Finding suitable verified opportunities…</p>';
  try{
    if(state.token)await apiRequest('/api/internship-profile',{method:'PUT',body:JSON.stringify(profile)});
    const response=await apiRequest('/api/internships/recommendations',{method:'POST',body:JSON.stringify(profile)});
    renderInternshipRecommendations(response);
    if(response.notice)status.textContent=response.notice;
    else status.textContent=response.ai_assisted?'AI ranked these current verified listings against your profile.':'Profile matches are based on listed skills, branch, interests and preferences.';
  }catch(error){
    results.innerHTML='';
    status.textContent=`Recommendations could not be generated: ${error.message}`;
  }
}
function renderInternshipRecommendations(response){
  const box=$('#internship-recommendations'),items=Array.isArray(response.recommendations)?response.recommendations:[];
  if(!box)return;
  state.internshipRecommendations=items.map(item=>({...item,listing:mapInternship(item.internship)}));
  state.internshipRecommendations.forEach(({listing})=>{
    const index=internshipCatalog.findIndex(item=>String(item.id)===String(listing.id));
    if(index<0)internshipCatalog.push(listing);
    else internshipCatalog[index]=listing;
  });
  box.innerHTML=state.internshipRecommendations.length?state.internshipRecommendations.map(item=>internshipCard(item.listing,item)).join(''):'<div class="empty">No close matches were found in the current verified listings. Broaden your profile or try the full search below.</div>';
  $$('[data-skill-gap]',box).forEach(button=>button.onclick=()=>{
    const item=state.internshipRecommendations.find(result=>result.listing.id===button.dataset.skillGap);
    const output=document.getElementById(`skill-gap-${button.dataset.skillGap}`);
    if(!item||!output)return;
    const open=output.hidden;
    output.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
    if(open)renderSkillGap(item,output);
  });
  bindInternshipButtons();
}
function findCoursesForSkill(skill){
  const normalized=normalizedInternshipText(skill);
  if(!normalized)return [];
  const aliases={
    'machine learning':['machine learning','artificial intelligence'],
    'deep learning':['deep learning','machine learning'],
    'data analysis':['data analytics','data science','power bi','tableau'],
    'data visualization':['data visualization','power bi','tableau'],
    'embedded systems':['embedded','iot'],
    'internet of things':['iot','embedded'],
    'cad':['mechanical design','design'],
    'structural design':['structural','civil'],
    'communication':['business communication','communication skills']
  };
  const terms=aliases[normalized]||[normalized];
  return courseCatalog.filter(course=>terms.some(term=>normalizedInternshipText(`${course.title} ${course.category} ${course.description}`).includes(term))).slice(0,2);
}
function renderSkillGap(item,output){
  const required=item.required_skills||[],missing=item.missing_skills||[];
  if(!required.length){output.innerHTML='<p>This listing does not specify required skills, so a reliable skill-gap comparison is not available.</p>';return}
  if(!missing.length){output.innerHTML='<p>Your listed skills cover the stated requirements. Strengthen your project examples and verify the eligibility details before applying.</p>';return}
  output.innerHTML=`<p>Required skills not listed in your profile: ${missing.map(escapeHtml).join(', ')}.</p><div class="skill-gap-courses">${missing.map(skill=>{
    const courses=findCoursesForSkill(skill);
    return `<article><strong>${escapeHtml(skill)}</strong>${courses.length?courses.map(course=>`<div class="skill-course-link"><span>${escapeHtml(course.title)} · ${escapeHtml(course.duration)}</span><button class="btn btn-secondary" type="button" data-start-course="${escapeHtml(course.id)}">Open course</button></div>`).join(''):'<p>No directly matching SkillBridge course is currently in the catalog.</p>'}</article>`;
  }).join('')}</div><a class="text-link" href="#courses" data-route="courses">Browse all learning paths</a>`;
  bindCourseButtons();
  bindRouteButtons();
}
async function loadInternshipTracker(){
  const box=$('#internship-tracker-results');if(!box)return;
  if(!state.token){box.innerHTML='<p>Sign in to sync your saved internships and application statuses. <a class="text-link" href="#login" data-route="login">Sign in</a></p>';return}
  box.innerHTML='<p class="loading">Loading your saved internships and applications…</p>';
  try{
    state.internshipTracker=await apiRequest('/api/internship-tracker');
    box.innerHTML=state.internshipTracker.length?state.internshipTracker.map(renderTrackerCard).join(''):'<div class="empty">No saved internships or applications yet. Save a verified listing to start your tracker.</div>';
    bindTrackerControls(box);
  }catch(error){box.innerHTML=`<div class="notice">Your internship tracker could not be loaded: ${escapeHtml(error.message)}</div>`}
}
function trackerStatus(status){
  return ({submitted:'applied',under_review:'interview',accepted:'selected'})[status]||status;
}
function applicationStatusLabel(status){
  return ({applied:'Applied',submitted:'Applied',interview:'Interview',under_review:'Interview',selected:'Selected',accepted:'Selected',rejected:'Not selected'})[status]||'Applied';
}
function renderTrackerCard(row){
  const internship=mapInternship(row),saved=Boolean(row.saved_at),applicationId=row.application_id?String(row.application_id):'';
  const current=internship.verified&&internship.approvalStatus==='approved'&&internship.deadline>=new Date().toISOString().slice(0,10);
  const applicationUrl=current&&/^https:\/\//i.test(internship.link)?internship.link:'';
  const status=trackerStatus(String(row.application_status||''));
  const statusControl=applicationId?`<label class="tracker-status">Application status<select class="form-control" data-tracker-status="${escapeHtml(applicationId)}">${[['applied','Applied'],['interview','Interview'],['selected','Selected'],['rejected','Not selected']].map(([value,label])=>`<option value="${value}" ${status===value?'selected':''}>${label}</option>`).join('')}</select></label>`:`<span class="pill primary">Saved</span>`;
  return `<article class="card tracker-card"><div class="internship-card-top"><div class="company-identity">${companyLogoMarkup(internship)}<div><h3>${escapeHtml(internship.title)}</h3><p>${escapeHtml(internship.company)}</p></div></div>${statusControl}</div><div class="meta"><span>${escapeHtml(internship.location)}</span><span>${escapeHtml(internship.duration)}</span><span>${escapeHtml(internship.stipend)}</span></div><p>${current?'<span class="pill success">Currently verified</span>':'<span class="pill warning">Listing is no longer current or verified</span>'}</p><div class="card-actions">${applicationUrl?`<a class="btn btn-primary" href="${escapeHtml(applicationUrl)}" target="_blank" rel="noopener noreferrer">Open official listing ↗</a>`:''}${!applicationId&&applicationUrl?`<button class="btn btn-secondary" data-tracker-apply="${escapeHtml(internship.id)}">Mark as Applied</button>`:''}${saved?`<button class="btn btn-secondary" data-tracker-unsave="${escapeHtml(internship.id)}">Remove saved</button>`:''}</div></article>`;
}
function bindTrackerControls(box){
  $$('img[data-company-logo]',box).forEach(image=>image.onerror=()=>{image.hidden=true});
  $$('[data-tracker-status]',box).forEach(select=>select.onchange=()=>updateTrackerStatus(select.dataset.trackerStatus,select.value));
  $$('[data-tracker-unsave]',box).forEach(button=>button.onclick=()=>removeTrackedSave(button.dataset.trackerUnsave));
  $$('[data-tracker-apply]',box).forEach(button=>button.onclick=()=>trackApplication(button.dataset.trackerApply));
}
async function updateTrackerStatus(id,status){
  try{
    await apiRequest(`/api/applications/${encodeURIComponent(id)}/status`,{method:'PATCH',body:JSON.stringify({status})});
    toast('Application status updated');
    loadInternshipTracker();
  }catch(error){toast(`Application status could not be updated: ${error.message}`);loadInternshipTracker()}
}
async function removeTrackedSave(id){
  try{
    await apiRequest(`/api/saved/${encodeURIComponent(id)}`,{method:'DELETE'});
    state.saved=state.saved.filter(savedId=>savedId!==String(id));
    localStorage.setItem('skillbridge_saved',JSON.stringify(state.saved));
    loadInternshipTracker();
  }catch(error){toast(`Saved internship could not be removed: ${error.message}`)}
}
async function trackApplication(id){
  try{
    await apiRequest('/api/applications',{method:'POST',body:JSON.stringify({internship_id:Number(id)})});
    state.applications=await apiRequest('/api/applications');
    localStorage.setItem('skillbridge_apps',JSON.stringify(state.applications));
    toast('Application added to your tracker');
    loadInternshipTracker();
  }catch(error){toast(`Application could not be tracked: ${error.message}`)}
}

function assistant(){
  main.innerHTML=`<section class="page-hero assistant-hero"><span class="eyebrow">Personalized career guidance</span><h1>Your next move, <span>made clearer.</span></h1><p>Talk through your goals, get a practical roadmap and find the skills to learn next.</p></section><div class="chat-layout"><aside class="chat-sidebar"><div class="assistant-profile"><span class="assistant-avatar">✦</span><div><strong>SkillBot</strong><small><span class="status-dot"></span> Here to help</small></div></div><h3>Try asking</h3><p class="chat-sidebar-intro">Choose a prompt to get started, or ask your own question.</p>${['Which skill should I learn after 12th?','How can I become a Java developer?','How do I start learning Python?','Which skills are required for an AI engineer?','How can I improve communication?','How do I prepare for an interview?','How can I find an internship?','Create a weekly learning plan for me','What should I learn as a beginner?'].map(q=>`<button class="suggestion" data-question="${escapeHtml(q)}"><span>↗</span>${escapeHtml(q)}</button>`).join('')}</aside><section class="chat-panel"><header class="chat-panel-head"><div class="assistant-avatar">✦</div><div><strong>SkillBot career assistant</strong><small>Explore skills, career paths and practical next steps</small></div><span class="chat-secure-label">Private conversation</span></header><div id="chat-messages" class="chat-messages"></div><div class="chat-composer"><div class="chat-input"><input id="chat-input" placeholder="Ask about your next career step..." aria-label="Message SkillBot"><button class="btn btn-primary" id="send-chat">Send <span aria-hidden="true">→</span></button></div><small>SkillBot can make mistakes. Verify important career and opportunity details.</small></div></section></div>`;
  renderChat();
}
function renderChat(){const box=$('#chat-messages');if(!box)return;box.innerHTML=`<div class="message bot">Hi! I'm SkillBot. Tell me your education level, interests and career goal, and I'll create a personalized learning roadmap.</div>`+state.chat.map(m=>`<div class="message ${m.role==='user'?'user':'bot'}">${escapeHtml(m.content)}</div>`).join('');box.scrollTop=box.scrollHeight}
async function sendChat(text){
  if(!text.trim())return;state.chat.push({role:'user',content:text.trim()});renderChat();$('#chat-input').value='';
  const box=$('#chat-messages');box.insertAdjacentHTML('beforeend','<div class="message bot" id="typing">SkillBot is thinking…</div>');
  try{
    const history=state.chat.slice(0,-1).slice(-8).map(message=>({role:message.role==='bot'?'assistant':'user',content:message.content}));
    const data=await apiRequest('/api/assistant',{method:'POST',body:JSON.stringify({message:text.trim(),history})});
    state.chat.push({role:'bot',content:data.reply});localStorage.setItem('skillbridge_chat',JSON.stringify(state.chat));renderChat();
  }catch(error){$('#typing')?.remove();state.chat.push({role:'bot',content:`The AI service could not be reached (${error.message}). Here is a general starting point instead: ${localCareerAnswer(text)}`});localStorage.setItem('skillbridge_chat',JSON.stringify(state.chat));renderChat()}
}
function localCareerAnswer(q){
  const t=q.toLowerCase();
  if(t.includes('week')||t.includes('plan'))return 'A flexible 7-day starter plan: Day 1 choose one role and list its core skills; Days 2–3 study a beginner lesson and take notes; Day 4 practice with a small exercise; Day 5 build or improve a mini-project; Day 6 review gaps and update your portfolio; Day 7 rest, reflect and choose next week’s goal. Adjust the pace to your schedule.';
  if(t.includes('web'))return 'Web developer roadmap: 1) HTML, 2) CSS, 3) JavaScript, 4) React, 5) build three projects, 6) create a portfolio, 7) apply for internships.';
  if(t.includes('python'))return 'Start Python with variables, conditions, loops and functions. Then learn OOP, files, APIs and a framework. Build a calculator, scraper and CRUD app.';
  if(t.includes('java'))return 'Java roadmap: core syntax → OOP → collections → exception handling → JDBC → Spring Boot. Build a console app, REST API and database project.';
  if(t.includes('ai')||t.includes('machine'))return 'AI engineer path: Python, math basics, statistics, NumPy/Pandas, machine learning, deep learning, data pipelines and deployment. Build a classifier and deployed ML app.';
  if(t.includes('communication'))return 'Improve communication by reading daily, recording short speeches, practicing active listening, joining a speaking club and asking for feedback.';
  if(t.includes('interview'))return 'Prepare a clear resume, STAR stories, subject revision, aptitude practice, mock interviews and 2–3 projects you can explain.';
  if(t.includes('12th')||t.includes('beginner'))return 'After 12th, choose one direction: Python, web development, data analytics, digital marketing or communication. Start a beginner course, build a project and seek a beginner internship.';
  return 'Tell me your education level, current skills, interests and career goal. I can create a step-by-step roadmap, project plan and internship strategy.';
}

function about(){main.innerHTML=`<section class="page-hero"><span class="eyebrow">About SkillBridge</span><h1>Skills and opportunities for every Indian student</h1><p>We make career development accessible with practical learning, personalized guidance and transparent opportunity discovery.</p></section><section class="section"><div class="grid two"><article class="card"><span class="icon">🎯</span><h2>Our Mission</h2><p>Empower Indian youth with accessible skill development, career guidance, internships, apprenticeships and training opportunities.</p></article><article class="card"><span class="icon">🌟</span><h2>Our Vision</h2><p>Connect every student with the skills and opportunities needed to build a successful career.</p></article></div></section>`}
function contact(){main.innerHTML=`<section class="page-hero"><span class="eyebrow">Contact & feedback</span><h1>We are here to help</h1><p>Ask a question, suggest an improvement or share your SkillBridge experience.</p></section><div class="contact-layout"><div><h2>Get in touch</h2><p>Send us a question or suggestion using the form.</p><div class="faq"><details><summary>Are internship listings real?</summary><p>Only listings reviewed and marked verified by an administrator are displayed. SkillBridge does not seed demonstration listings.</p></details><details><summary>How does SkillBot work?</summary><p>SkillBot sends requests to a secure backend AI endpoint. API keys never appear in frontend code.</p></details><details><summary>Is password recovery available?</summary><p>Password reset emails are not available yet, so forgotten passwords cannot be reset through the site.</p></details><details><summary>Where are quiz scores saved?</summary><p>Quiz scores are stored in this browser in the current version. Account course progress is synced when the backend is configured.</p></details></div></div><form class="card" id="contact-form"><div class="form-group"><label for="contact-name">Name</label><input id="contact-name" class="form-control" name="name" required maxlength="120"></div><div class="form-group"><label for="contact-email">Email</label><input id="contact-email" class="form-control" name="email" type="email" required maxlength="190"></div><div class="form-group"><label for="contact-subject">Subject</label><input id="contact-subject" class="form-control" name="subject" required maxlength="180"></div><div class="form-group"><label for="contact-message">Message</label><textarea id="contact-message" class="form-control" name="message" rows="5" required maxlength="10000"></textarea></div><button class="btn btn-primary" type="submit">Submit Feedback</button></form></div>`}
function privacy(){main.innerHTML=`<section class="page-hero"><h1>Privacy Policy</h1><p>SkillBridge uses secure authentication and stores only information required to provide learning and career services.</p></section><section class="section"><div class="card"><h2>Data practices</h2><p>Passwords are bcrypt-hashed. API keys remain server-side. We do not sell personal data. Production deployments should publish a complete legal policy and data-retention schedule.</p></div></section>`}
function terms(){main.innerHTML=`<section class="page-hero"><h1>Terms & Conditions</h1><p>Use SkillBridge responsibly and verify external opportunities before applying.</p></section><section class="section"><div class="card"><h2>Platform terms</h2><p>Internship listings appear only after administrator verification. SkillBridge does not guarantee employment or issue certificates. External application pages are governed by their own terms.</p></div></section>`}

function login(){
  main.innerHTML=`<div class="auth-wrap"><section class="auth-card"><span class="eyebrow">Student portal</span><h1>Welcome to SkillBridge</h1><div class="auth-tabs"><button class="active" data-auth="login" type="button">Login</button><button data-auth="register" type="button">Register</button></div><form id="auth-form"><div id="register-fields" hidden><div class="form-group"><label for="auth-name">Full name</label><input id="auth-name" class="form-control" name="name" minlength="2" autocomplete="name"></div></div><div class="form-group"><label for="auth-email">Email</label><input id="auth-email" class="form-control" name="email" type="email" autocomplete="email" required></div><div class="form-group"><label for="auth-password">Password</label><input id="auth-password" class="form-control" name="password" type="password" minlength="6" autocomplete="current-password" required></div><div id="auth-error" class="field-error" role="alert"></div><button class="btn btn-primary" style="width:100%" type="submit">Login</button></form><p class="auth-links"><button class="text-link" type="button" id="forgot-link">Forgot password?</button> · <a href="#admin" data-route="admin">Admin login</a></p></section></div>`;
}

function dashboard(){
  if(!state.user){route('login');return}
  const enrolled=courseCatalog.filter(c=>state.enrolled.map(String).includes(String(c.id))||Object.prototype.hasOwnProperty.call(state.progress,String(c.id)));
  const quizEntries=Object.entries(state.quizResults);
  const skills=readProfileList(state.user.skills).join(', ');
  const interests=readProfileList(state.user.interests).join(', ');
  const completed=enrolled.filter(course=>getProgress(course.id)===100).length;
  const average=enrolled.length?Math.round(enrolled.reduce((total,course)=>total+getProgress(course.id),0)/enrolled.length):0;
  const recommendation=quizEntries.slice().sort((a,b)=>a[1].score/a[1].total-b[1].score/b[1].total)[0];
  const recommendedCourse=recommendation?courseCatalog.find(course=>course.category===recommendation[0]):courseCatalog[0];
  const week=Array.from({length:7},(_,index)=>{
    const date=new Date();date.setDate(date.getDate()-(6-index));
    const count=quizEntries.filter(([,result])=>result.date&&new Date(result.date).toDateString()===date.toDateString()).length;
    return {label:date.toLocaleDateString(undefined,{weekday:'short'}),count};
  });
  const maxActivity=Math.max(1,...week.map(day=>day.count));
  main.innerHTML=`<section class="dashboard"><div class="dashboard-head"><div><span class="eyebrow">Student dashboard</span><h1>Welcome back, ${escapeHtml(state.user.name||'Student')}.</h1><p>Your learning progress, quiz achievements and saved career opportunities.</p></div><button class="btn btn-secondary" id="logout">Log out</button></div><div class="dashboard-grid"><div class="card"><strong>${enrolled.length}</strong><p>Enrolled courses</p></div><div class="card"><strong>${completed}</strong><p>Courses completed</p></div><div class="card"><strong>${quizEntries.length}</strong><p>Quiz topics practiced</p></div><div class="card"><strong>${state.saved.length}</strong><p>Saved internships</p></div><div class="card"><strong>${state.applications.length}</strong><p>Applications tracked</p></div></div><div class="grid two"><article class="card"><div class="section-head compact"><div><span class="eyebrow">Your learning</span><h2>Continue learning</h2></div><strong class="dashboard-score">${average}%</strong></div>${enrolled.length?enrolled.slice(0,4).map(course=>`<div class="dashboard-course"><div class="dashboard-course-head"><strong>${escapeHtml(course.title)}</strong><span>${getProgress(course.id)}%</span></div><div class="progress" role="progressbar" aria-label="${escapeHtml(course.title)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${getProgress(course.id)}"><span style="width:${getProgress(course.id)}%"></span></div></div>`).join(''):'<p>No courses enrolled yet. Pick a learning path to get started.</p>'}<button class="btn btn-primary" data-route="courses">Explore courses</button></article><article class="card"><span class="eyebrow">Weekly activity</span><h2>Keep your momentum</h2><div class="activity-chart" role="img" aria-label="Quiz activity over the last seven days">${week.map(day=>`<div class="activity-day"><span class="activity-bar"><i style="height:${day.count?Math.max(14,day.count/maxActivity*100):4}%"></i></span><span>${escapeHtml(day.label)}</span></div>`).join('')}</div><p>${quizEntries.length?`${quizEntries.length} quiz topics practiced so far.`:'Complete a quiz to see your learning activity here.'}</p></article><article class="card"><span class="eyebrow">Personalized recommendation</span><h2>${recommendation?'Strengthen your next skill':'Choose your first learning path'}</h2><p>${recommendation?`Your ${escapeHtml(recommendation[0])} quiz score is ${Math.round(recommendation[1].score/recommendation[1].total*100)}%. A short review can help reinforce the fundamentals.`:'Start with a topic that interests you. Your quiz results will help shape future recommendations.'}</p>${recommendedCourse?`<button class="btn btn-secondary" data-start-course="${escapeHtml(recommendedCourse.id)}">Continue with ${escapeHtml(recommendedCourse.title)}</button>`:''}</article><article class="card"><span class="eyebrow">Achievements & certificates</span><h2>Learning milestones</h2>${quizEntries.length?quizEntries.map(([category,result])=>`<p class="achievement-line"><strong>${escapeHtml(category)}</strong><span>${Math.round(result.score/result.total*100)}%</span></p>`).join(''):'<p>Complete a topic quiz to earn your first learning achievement.</p>'}<p class="certificate-note">${completed?`<span class="status-dot"></span> ${completed} course${completed===1?'':'s'} completed · `:''}Certificates are not issued by SkillBridge at this time.</p><button class="btn btn-secondary" data-route="video-learning">Continue learning</button></article><article class="card"><span class="eyebrow">Opportunities</span><h2>Your saved internships</h2><p>${state.saved.length?`${state.saved.length} saved listing${state.saved.length===1?'':'s'}; example listings, when saved, remain on this device.`:'Save listings to compare them later.'}</p><button class="btn btn-secondary" data-route="internships">Explore internships</button></article><article class="card"><span class="eyebrow">Application tracking</span><h2>Recent applications</h2>${state.applications.length?state.applications.slice(0,3).map(application=>`<p class="achievement-line"><strong>${escapeHtml(application.title||'Internship application')}</strong><span>${escapeHtml(application.status||'Submitted')}</span></p>`).join(''):'<p>Applications to listed opportunities will appear here after you apply.</p>'}</article><article class="card"><span class="eyebrow">Profile</span><h2>Your student profile</h2><p>${escapeHtml(state.user.email||'')}</p><form id="profile-form"><div class="form-group"><label for="profile-education">Education level</label><input id="profile-education" class="form-control" name="education_level" value="${escapeHtml(state.user.education_level||'')}" maxlength="80"></div><div class="form-group"><label for="profile-college">College</label><input id="profile-college" class="form-control" name="college" value="${escapeHtml(state.user.college||'')}" maxlength="180"></div><div class="form-group"><label for="profile-degree">Degree</label><input id="profile-degree" class="form-control" name="degree" value="${escapeHtml(state.user.degree||'')}" maxlength="120"></div><div class="form-group"><label for="profile-branch">Branch</label><input id="profile-branch" class="form-control" name="branch" value="${escapeHtml(state.user.branch||'')}" maxlength="120"></div><div class="form-group"><label for="profile-skills">Skills (comma separated)</label><input id="profile-skills" class="form-control" name="skills" value="${escapeHtml(skills)}"></div><div class="form-group"><label for="profile-interests">Interests (comma separated)</label><input id="profile-interests" class="form-control" name="interests" value="${escapeHtml(interests)}"></div><button class="btn btn-secondary" type="submit">Save profile</button></form></article></div></section>`;
  const applicationCard=$$('.dashboard .card').find(card=>card.querySelector('h2')?.textContent==='Recent applications');
  applicationCard?.querySelectorAll('.achievement-line span').forEach(status=>{status.textContent=applicationStatusLabel(status.textContent.toLowerCase())});
  if(state.saved.length){
    const savedListingsCopy=$$('.dashboard .card p').find(paragraph=>paragraph.textContent.includes('example listings'));
    if(savedListingsCopy)savedListingsCopy.textContent=`${state.saved.length} saved verified listing${state.saved.length===1?'':'s'}.`;
  }
  $('.dashboard-grid').insertAdjacentHTML('beforeend','<div class="card"><strong id="dashboard-activity-count">...</strong><p>Student Hub practice</p><p id="dashboard-activity-message">Loading your learning activity.</p><button class="btn btn-secondary" data-route="student-hub">Open Student Hub</button></div>');
  loadDashboardActivity();
}

async function loadDashboardActivity(){
  const count=$('#dashboard-activity-count'),message=$('#dashboard-activity-message');
  if(!count||!message)return;
  if(!state.token){
    const local=readStoredJson('skillbridge_activity',[]);
    count.textContent=String(local.length);message.textContent='Practice records saved on this device.';
    return;
  }
  try{
    state.hub.activity=await apiRequest('/api/learning-activity');
    count.textContent=String(state.hub.activity.length);message.textContent='Practice records synced to your account.';
  }catch(error){count.textContent='—';message.textContent=`Learning activity could not be loaded: ${error.message}`}
}

function admin(){
  if(!state.user||state.user.role!=='admin'){
    main.innerHTML=`<div class="auth-wrap admin-login-wrap"><section class="auth-card admin-login-card"><span class="eyebrow">Restricted area</span><h1>Administrator login</h1><p>Only authorized administrators can access this dashboard.</p><form id="admin-auth-form"><div class="form-group"><label>Admin email</label><input class="form-control" name="email" type="email" required></div><div class="form-group"><label>Password</label><input class="form-control" name="password" type="password" required></div><div id="admin-error" class="field-error"></div><button class="btn btn-primary" style="width:100%" type="submit">Secure Login</button></form></section></div>`;return;
  }
  const sidebarCollapsed=localStorage.getItem('skillbridge_admin_sidebar_collapsed')==='true';
  main.innerHTML=`<div class="admin-layout ${sidebarCollapsed?'sidebar-collapsed':''}"><aside class="admin-nav" aria-label="Administrator navigation"><div class="admin-nav-head"><a href="#admin" data-route="admin" class="admin-nav-brand"><span class="brand-mark">SB</span><span class="admin-nav-label">SkillBridge</span></a><button type="button" class="admin-sidebar-toggle" id="admin-sidebar-toggle" aria-label="${sidebarCollapsed?'Expand':'Collapse'} sidebar" aria-expanded="${!sidebarCollapsed}">${sidebarCollapsed?'»':'«'}</button></div><p class="admin-nav-caption admin-nav-label">Workspace</p><a class="active" href="#admin" data-route="admin"><span class="admin-nav-icon">⌂</span><span class="admin-nav-label">Overview</span></a><a href="#courses" data-route="courses"><span class="admin-nav-icon">▤</span><span class="admin-nav-label">Courses</span></a><a href="#internships" data-route="internships"><span class="admin-nav-icon">↗</span><span class="admin-nav-label">Internships</span></a><button type="button" data-admin-action="quiz"><span class="admin-nav-icon">☷</span><span class="admin-nav-label">Quizzes</span></button><button type="button" data-admin-action="view"><span class="admin-nav-icon">♙</span><span class="admin-nav-label">Students</span></button><button type="button" data-admin-action="analytics"><span class="admin-nav-icon">▥</span><span class="admin-nav-label">Analytics</span></button><div class="admin-nav-spacer"></div><a href="#home" data-route="home"><span class="admin-nav-icon">↩</span><span class="admin-nav-label">Exit dashboard</span></a></aside><section class="admin-main"><header class="admin-topbar"><div><span class="eyebrow">Administrator workspace</span><h1>Welcome back, ${escapeHtml(state.user.name||'Admin')}.</h1><p>Here’s what’s happening across SkillBridge today.</p></div><span class="admin-account-badge"><span class="status-dot"></span> Admin account</span></header><div class="admin-metrics dashboard-grid"><article class="card"><span class="admin-metric-icon">♙</span><strong id="admin-students">—</strong><p>Registered students</p><small>Across the platform</small></article><article class="card"><span class="admin-metric-icon">▤</span><strong id="admin-courses">—</strong><p>Published courses</p><small>Learning catalogue</small></article><article class="card"><span class="admin-metric-icon">↗</span><strong id="admin-internships">—</strong><p>Internship listings</p><small>Opportunity board</small></article><article class="card"><span class="admin-metric-icon">✓</span><strong id="admin-applications">—</strong><p>Applications tracked</p><small>Student engagement</small></article></div><div class="admin-section-heading"><div><span class="eyebrow">Platform controls</span><h2>Manage your learning ecosystem</h2></div></div><div class="admin-feature-grid"><article class="admin-feature-card"><span class="admin-feature-icon">▤</span><div><h3>Courses & video lessons</h3><p>Create, update and organize your learning catalogue.</p></div><div class="admin-feature-actions"><button class="btn btn-primary" data-admin-action="course">Add course</button><button class="btn btn-secondary" data-admin-action="edit-course">Edit course</button><button class="btn btn-ghost" data-admin-action="delete-course">Delete</button></div></article><article class="admin-feature-card"><span class="admin-feature-icon">☷</span><div><h3>Quizzes</h3><p>Build and maintain video-linked knowledge checks.</p></div><div class="admin-feature-actions"><button class="btn btn-primary" data-admin-action="quiz">Add quiz</button><button class="btn btn-secondary" data-admin-action="edit-quiz">Edit quiz</button><button class="btn btn-ghost" data-admin-action="delete-quiz">Delete</button></div></article><article class="admin-feature-card"><span class="admin-feature-icon">↗</span><div><h3>Internships</h3><p>Review listings, applications and eligibility details.</p></div><div class="admin-feature-actions"><button class="btn btn-primary" data-admin-action="internship">Add listing</button><button class="btn btn-secondary" data-admin-action="edit-internship">Edit listing</button><button class="btn btn-ghost" data-admin-action="delete-internship">Delete</button></div></article><article class="admin-feature-card"><span class="admin-feature-icon">▥</span><div><h3>Students & reports</h3><p>Review learner accounts and site-wide metrics.</p></div><div class="admin-feature-actions"><button class="btn btn-primary" data-admin-action="view">View students</button><button class="btn btn-secondary" data-admin-action="manage-student">Manage roles</button><button class="btn btn-ghost" data-admin-action="analytics">Analytics</button></div></article><article class="admin-feature-card"><span class="admin-feature-icon">◈</span><div><h3>Promotions</h3><p>Manage sponsored advertisements and platform notices.</p></div><div class="admin-feature-actions"><button class="btn btn-primary" data-admin-action="ad">Add promotion</button><button class="btn btn-secondary" data-admin-action="edit-ad">Edit</button><button class="btn btn-ghost" data-admin-action="delete-ad">Delete</button></div></article></div><section class="card admin-output" id="admin-output" hidden aria-live="polite"></section></section></div>`;
  $('.admin-feature-grid').insertAdjacentHTML('beforeend',`<article class="admin-feature-card"><span class="admin-feature-icon">🛠</span><div><h3>Practical projects</h3><p>Publish real project briefs with difficulty levels and GitHub references.</p></div><div class="admin-feature-actions"><button class="btn btn-primary" data-admin-action="project">Add project</button><button class="btn btn-secondary" data-admin-action="edit-project">Edit project</button><button class="btn btn-ghost" data-admin-action="delete-project">Delete</button></div></article><article class="admin-feature-card"><span class="admin-feature-icon">📚</span><div><h3>Notes & learning resources</h3><p>Publish subject-organized PDF notes and review download statistics.</p></div><form id="admin-note-form" class="admin-note-form"><label>Title<input class="form-control" name="title" required maxlength="180"></label><label>Subject<select class="form-control" name="subject" required>${['Python Programming','Java Programming','Artificial Intelligence','Machine Learning','Data Science','Web Development','Cybersecurity','Communication Skills'].map(item=>`<option>${item}</option>`).join('')}</select></label><label>Topic<input class="form-control" name="topic" required maxlength="160"></label><label>Semester<input class="form-control" name="semester" required maxlength="40" placeholder="Semester 1"></label><label>PDF<input class="form-control" name="pdf" type="file" accept="application/pdf,.pdf" required></label><button class="btn btn-primary" type="submit">Upload PDF</button><button class="btn btn-secondary" type="button" data-admin-action="manage-notes">Manage notes</button></form></article><article class="admin-feature-card"><span class="admin-feature-icon">💬</span><div><h3>Community moderation</h3><p>Review student submissions before approving public discussions.</p></div><div class="admin-feature-actions"><button class="btn btn-primary" data-admin-action="moderate-community">Review posts</button></div></article>`);
  const courseFeature=$$('.admin-feature-card').find(card=>card.querySelector('h3')?.textContent==='Courses & video lessons');
  courseFeature?.querySelector('.admin-feature-actions')?.insertAdjacentHTML('beforeend','<button class="btn btn-secondary" data-admin-action="manage-courses">Manage courses</button>');
  const projectFeature=$$('.admin-feature-card').find(card=>card.querySelector('h3')?.textContent==='Practical projects');
  projectFeature?.querySelector('.admin-feature-actions')?.insertAdjacentHTML('beforeend','<button class="btn btn-secondary" data-admin-action="manage-projects">Manage projects</button>');
  const quizFeature=$$('.admin-feature-card').find(card=>card.querySelector('h3')?.textContent==='Quizzes');
  quizFeature?.querySelector('.admin-feature-actions')?.insertAdjacentHTML('beforeend','<button class="btn btn-secondary" data-admin-action="manage-quizzes">Manage quizzes</button>');
  const internshipFeature=$$('.admin-feature-card').find(card=>card.querySelector('h3')?.textContent==='Internships');
  internshipFeature?.querySelector('.admin-feature-actions')?.insertAdjacentHTML('beforeend','<button class="btn btn-primary" data-admin-action="verify-internship">Verify & approve</button>');
}

function bindRouteButtons(){
  $$('[data-route]').forEach(el=>{
    if(el.dataset.routeBound)return;
    el.dataset.routeBound='true';
    el.onclick=e=>{e.preventDefault();$('#main-nav')?.classList.remove('open');$('#menu-toggle')?.classList.remove('is-open');document.body.classList.remove('menu-open');$('#menu-toggle')?.setAttribute('aria-expanded','false');route(el.dataset.route)};
  });
}
function bindPage(){
  bindRouteButtons();
  if($('#home-search-form'))$('#home-search-form').onsubmit=event=>{
    event.preventDefault();
    const query=$('#home-search').value.trim();
    state.courseSearch=query;
    state.courseCategory='';
    route('courses');
  };
  $$('[data-home-skill]').forEach(button=>button.onclick=()=>{
    state.courseCategory=button.dataset.homeSkill;
    state.courseSearch='';
    route('courses');
  });
  $$('[data-hub-tab]').forEach(button=>button.onclick=()=>{state.hubTab=button.dataset.hubTab;render('student-hub')});
  if($('#path-form'))$('#path-form').onsubmit=event=>{event.preventDefault();buildRoadmap(event.currentTarget)};
  if($('#internship-profile-form'))$('#internship-profile-form').onsubmit=submitInternshipProfile;
  if($('#open-internship-resume'))$('#open-internship-resume').onclick=()=>{state.hubTab='portfolio';route('student-hub')};
  $$('[data-complete-project]').forEach(button=>button.onclick=()=>recordActivity('project',button.dataset.completeProject));
  $$('[data-practice]').forEach(button=>button.onclick=()=>{$$('[data-practice]').forEach(item=>item.classList.toggle('active',item===button));renderPractice(button.dataset.practice)});
  if($('#admin-note-form'))$('#admin-note-form').onsubmit=uploadAdminNote;
  $$('[data-community-action]').forEach(button=>button.onclick=()=>adminAction(button.dataset.communityAction,button.dataset.postId));
  $$('[data-admin-list-action]').forEach(button=>button.onclick=()=>adminAction(button.dataset.adminListAction,button.dataset.recordId));
  $$('[data-delete-note]').forEach(button=>button.onclick=()=>adminAction('delete-study-material',button.dataset.deleteNote));
  ['notes-search','notes-subject','notes-semester'].forEach(id=>{const input=$('#'+id);if(input)input.addEventListener(id==='notes-search'?'input':'change',filterNotes)});
  $$('.note-download').forEach(link=>link.onclick=()=>{recordActivity('notes',link.dataset.noteId)});
  if($('#submit-code-challenge'))$('#submit-code-challenge').onclick=()=>{
    const submission=$('#coding-submission').value.trim(),feedback=$('#challenge-feedback');
    if(!submission){feedback.textContent='Add your code or approach before saving.';return}
    recordActivity('challenge',`coding-${dateStamp()}`,{details:{submission}});
    feedback.textContent='Your coding attempt was saved to learning activity.';
  };
  if($('#portfolio-form')){
    const form=$('#portfolio-form');
    form.onsubmit=event=>{event.preventDefault();savePortfolio(form)};
    form.oninput=()=>renderResumePreview(Object.fromEntries(new FormData(form)));
    $('#print-portfolio').onclick=()=>{renderResumePreview(Object.fromEntries(new FormData(form)));window.print()};
  }
  if($('#community-form'))$('#community-form').onsubmit=event=>{event.preventDefault();submitCommunityPost(event.currentTarget)};
  if($('#admin-sidebar-toggle'))$('#admin-sidebar-toggle').onclick=()=>{
    const layout=$('.admin-layout');
    const collapsed=layout.classList.toggle('sidebar-collapsed');
    localStorage.setItem('skillbridge_admin_sidebar_collapsed',String(collapsed));
    $('#admin-sidebar-toggle').setAttribute('aria-expanded',String(!collapsed));
    $('#admin-sidebar-toggle').setAttribute('aria-label',`${collapsed?'Expand':'Collapse'} sidebar`);
    $('#admin-sidebar-toggle').textContent=collapsed?'»':'«';
  };
  bindCourseButtons();
  $$('[data-level]').forEach(el=>el.onclick=()=>{$$('[data-level]').forEach(x=>x.classList.remove('active'));el.classList.add('active');filterCourses()});
  if($('#course-category'))$('#course-category').onchange=filterCourses;
  bindInternshipButtons();
  $$('[data-category]').forEach(el=>el.onclick=()=>changeCategory(el.dataset.category));
  $$('[data-question]').forEach(el=>el.onclick=()=>sendChat(el.dataset.question));
  $$('[data-auth]').forEach(el=>el.onclick=()=>authTab(el.dataset.auth));
  $$('[data-admin-action]').forEach(el=>el.onclick=()=>adminAction(el.dataset.adminAction));
  if($('#menu-toggle'))$('#menu-toggle').onclick=()=>{const open=$('#main-nav').classList.toggle('open');document.body.classList.toggle('menu-open',open);$('#menu-toggle').classList.toggle('is-open',open);$('#menu-toggle').setAttribute('aria-expanded',String(open))};
  if($('#theme-toggle'))$('#theme-toggle').onclick=toggleTheme;
  if($('#course-search'))$('#course-search').oninput=filterCourses;
  ['internship-search','internship-skill','internship-location'].forEach(id=>{if($('#'+id))$('#'+id).oninput=filterInternships});
  ['internship-domain','internship-duration','internship-state','internship-type','internship-pay','internship-branch'].forEach(id=>{if($('#'+id))$('#'+id).onchange=filterInternships});
  if($('#chat-input'))$('#chat-input').onkeydown=e=>{if(e.key==='Enter')sendChat(e.target.value)};
  if($('#send-chat'))$('#send-chat').onclick=()=>sendChat($('#chat-input').value);
  if($('#chat-fab'))$('#chat-fab').onclick=()=>route('assistant');
  if($('#auth-form'))$('#auth-form').onsubmit=submitAuth;
  if($('#admin-auth-form'))$('#admin-auth-form').onsubmit=submitAdminAuth;
  if($('#forgot-link'))$('#forgot-link').onclick=()=>toast('Password recovery is not configured. Please contact support.');
  if($('#contact-form'))$('#contact-form').onsubmit=submitContact;
  if($('#profile-form'))$('#profile-form').onsubmit=submitProfile;
  if($('#logout'))$('#logout').onclick=()=>{state.user=null;state.token='';localStorage.removeItem('skillbridge_user');localStorage.removeItem('skillbridge_token');route('home');toast('Logged out')};
}

function bindCourseButtons(){
  $$('[data-start-course]').forEach(el=>el.onclick=()=>startCourse(el.dataset.startCourse));
}
function bindInternshipButtons(){
  $$('img[data-company-logo]').forEach(image=>image.onerror=()=>{image.hidden=true});
  $$('[data-save]').forEach(el=>el.onclick=()=>saveInternship(el.dataset.save));
  $$('[data-apply]').forEach(el=>el.onclick=()=>applyInternship(el.dataset.apply));
}

function startCourse(id){
  const course=courseCatalog.find(c=>c.id===id);if(!course)return;
  if(!state.enrolled.map(String).includes(String(id))){state.enrolled.push(String(id));localStorage.setItem('skillbridge_enrolled',JSON.stringify(state.enrolled))}
  if(state.token&&hasLiveCourseCatalog&&Number.isInteger(Number(id)))apiRequest(`/api/progress/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify({percent:getProgress(id)})}).then(()=>apiRequest('/api/progress')).then(rows=>{state.progress=Object.fromEntries(rows.map(row=>[String(row.course_id),Number(row.percent)]));localStorage.setItem('skillbridge_progress',JSON.stringify(state.progress))}).catch(error=>toast(`Course opened, but progress could not be saved: ${error.message}`));
  state.selectedCourse=id;localStorage.setItem('skillbridge_selected_course',id);route('video-learning');toast(`${course.title} added to your learning dashboard`);
}
function changeCategory(category){
  const course=courseCatalog.find(c=>c.category===category)||courseCatalog[0];
  if(!course)return;
  state.selectedCourse=course.id;localStorage.setItem('skillbridge_selected_course',course.id);
  const progress=getProgress(course.id);
  $('#video-frame').src=`https://www.youtube.com/embed/${course.video}`;$('#video-frame').title=`${course.title} learning video`;$('#video-title').textContent=course.title;$('#video-description').textContent=course.description;
  $('#course-progress').style.width=`${progress}%`;$('#course-progress-label').textContent=`${progress}% complete`;$('#course-progress').parentElement.setAttribute('aria-valuenow',String(progress));
  $$('[data-category]').forEach(b=>b.classList.toggle('active',b.dataset.category===category));renderQuiz(category);
}
async function saveInternship(id){
  id=String(id);
  const internship=internshipCatalog.find(item=>String(item.id)===id);
  if(!internship)return;
  const saveKey=internshipSaveKey(internship),isSaved=state.saved.includes(saveKey);
  if(!state.token){toast('Sign in to save verified internships.');route('login');return}
  try{
    await apiRequest(isSaved?`/api/saved/${encodeURIComponent(id)}`:'/api/saved',{
      method:isSaved?'DELETE':'POST',
      ...(isSaved?{}:{body:JSON.stringify({internship_id:Number(id)})})
    });
    state.saved=isSaved?state.saved.filter(value=>value!==saveKey):[...state.saved,saveKey];
    localStorage.setItem('skillbridge_saved',JSON.stringify(state.saved));
    toast(isSaved?'Removed from saved internships':'Internship saved');
    render(state.route);
  }catch(error){toast(error.message)}
}
async function applyInternship(id){
  const internship=internshipCatalog.find(item=>String(item.id)===String(id));
  if(!internship||!/^https:\/\//i.test(internship.link)){toast('This listing cannot be tracked as an approved application.');return}
  if(!state.token){toast('Sign in to track your application.');route('login');return}
  try{
    await apiRequest('/api/applications',{method:'POST',body:JSON.stringify({internship_id:Number(internship.id)})});
    state.applications=await apiRequest('/api/applications');
    localStorage.setItem('skillbridge_apps',JSON.stringify(state.applications));
    toast('Application tracked. Open the official application link to apply.');
    render(state.route);
  }catch(error){toast(error.message)}
}
function authTab(tab){
  $$('.auth-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.auth===tab));$('#register-fields').hidden=tab==='login';$('#auth-form button[type="submit"]').textContent=tab==='login'?'Login':'Create Account';
}
async function submitAuth(e){
  e.preventDefault();const data=new FormData(e.target),tab=$('.auth-tabs button.active').dataset.auth,payload={email:data.get('email'),password:data.get('password'),name:data.get('name')||''};
  const error=$('#auth-error');error.textContent='';
  if(!payload.email||!payload.password||payload.password.length<6){error.textContent='Enter a valid email and a password of at least 6 characters.';return}
  if(tab==='register'&&String(payload.name).trim().length<2){error.textContent='Enter your full name (at least 2 characters).';return}
  try{
    const json=await apiRequest(`/api/auth/${tab}`,{method:'POST',body:JSON.stringify(payload)});
    state.user=json.user;state.token=json.token||'';localStorage.setItem('skillbridge_user',JSON.stringify(state.user));if(state.token)localStorage.setItem('skillbridge_token',state.token);toast(tab==='login'?'Welcome back!':'Account created');route(state.user.role==='admin'?'admin':'dashboard');
    if(state.token)restoreSession();
  }catch(err){error.textContent=location.protocol==='file:'||err.message==='Failed to fetch'?'Unable to reach the SkillBridge server. No account was created or signed in.':err.message}
}
async function submitAdminAuth(e){
  e.preventDefault();const data=new FormData(e.target),error=$('#admin-error');error.textContent='';
  try{
    const json=await apiRequest('/api/auth/login',{method:'POST',body:JSON.stringify({email:data.get('email'),password:data.get('password')})});
    if(json.user.role!=='admin')throw new Error('This account does not have administrator access');
    state.user=json.user;state.token=json.token||'';localStorage.setItem('skillbridge_user',JSON.stringify(state.user));localStorage.setItem('skillbridge_token',state.token);toast('Administrator authenticated');route('admin');
    restoreSession();
  }catch(err){error.textContent=location.protocol==='file:'||err.message==='Failed to fetch'?'Unable to reach the SkillBridge server. Administrator login is unavailable.':err.message}
}
async function submitProfile(e){
  e.preventDefault();
  const form=new FormData(e.target),payload=Object.fromEntries(form);
  payload.skills=String(payload.skills||'').split(',').map(value=>value.trim()).filter(Boolean);
  payload.interests=String(payload.interests||'').split(',').map(value=>value.trim()).filter(Boolean);
  try{
    await apiRequest('/api/profile',{method:'PUT',body:JSON.stringify(payload)});
    state.user=await apiRequest('/api/profile');
    localStorage.setItem('skillbridge_user',JSON.stringify(state.user));
    toast('Your profile was updated');
    render('dashboard');
  }catch(error){toast(`Profile update failed: ${error.message}`)}
}
async function submitContact(e){
  e.preventDefault();const data=Object.fromEntries(new FormData(e.target));
  if(!data.name||!data.email||!data.subject||!data.message){toast('Please complete every field');return}
  try{await apiRequest('/api/contact',{method:'POST',body:JSON.stringify(data)});toast('Thank you! Your feedback was submitted');e.target.reset()}
  catch(err){toast(location.protocol==='file:'||err.message==='Failed to fetch'?'Unable to reach the server. Your feedback was not submitted.':err.message)}
}

async function uploadAdminNote(event){
  event.preventDefault();
  const form=event.currentTarget,headers={Authorization:`Bearer ${state.token}`};
  try{
    const response=await fetch('/api/study-materials',{method:'POST',headers,body:new FormData(form)});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'PDF upload failed');
    form.reset();toast('PDF note published');adminAction('manage-notes');
  }catch(error){toast(`PDF upload failed: ${error.message}`)}
}

async function adminAction(action,recordId){
  if(!state.token){toast('Administrator backend session required');return}
  const headers={'Content-Type':'application/json','Authorization':`Bearer ${state.token}`};
  try{
    let res,body;
    if(action==='course'||action==='edit-course'){
      const id=action==='edit-course'?(recordId||prompt('Course ID to edit')):null;if(action==='edit-course'&&!id)return;const title=prompt('Course title');if(!title)return;
      body={title,category:prompt('Category','Programming'),duration:prompt('Duration','8 weeks'),description:prompt('Description',''),level:prompt('Level','Beginner'),video_url:prompt('YouTube URL or video ID',''),certificate_supported:false};
      res=await fetch(action==='edit-course'?`/api/courses/${id}`:'/api/courses',{method:action==='edit-course'?'PUT':'POST',headers,body:JSON.stringify(body)});
    }else if(action==='delete-course'){
      const id=recordId||prompt('Course ID to delete');if(!id)return;res=await fetch(`/api/courses/${id}`,{method:'DELETE',headers});
    }else if(action==='manage-courses'){
      res=await fetch('/api/courses',{headers});
    }else if(action==='ad'||action==='edit-ad'){
      const id=action==='edit-ad'?prompt('Advertisement ID to edit'):null;if(action==='edit-ad'&&!id)return;
      const title=prompt('Advertisement title');if(!title)return;body={title,description:prompt('Description',''),link:prompt('Destination URL',''),sponsored:true};
      res=await fetch(action==='edit-ad'?`/api/advertisements/${id}`:'/api/advertisements',{method:action==='edit-ad'?'PUT':'POST',headers,body:JSON.stringify(body)});
    }else if(action==='delete-ad'){
      const id=prompt('Advertisement ID to delete');if(!id)return;res=await fetch(`/api/advertisements/${id}`,{method:'DELETE',headers});
    }else if(action==='internship'||action==='edit-internship'){
      const id=action==='edit-internship'?prompt('Internship ID to edit'):null;if(action==='edit-internship'&&!id)return;
      const title=prompt('Internship title');if(!title)return;body={title,company_name:prompt('Company name',''),company_logo_url:prompt('Official company logo HTTPS URL (optional)',''),application_url:prompt('Original application URL',''),description:prompt('Description',''),skills:(prompt('Skills, comma separated','')||'').split(',').map(x=>x.trim()).filter(Boolean),qualification:prompt('Eligibility',''),state:prompt('State',''),city:prompt('City',''),location:prompt('Location',''),duration:prompt('Duration','3 months'),stipend:prompt('Stipend',''),paid:confirm('Is it paid?'),work_type:prompt('Work type','Remote'),deadline:prompt('Deadline (YYYY-MM-DD)','')};
      res=await fetch(action==='edit-internship'?`/api/internships/${id}`:'/api/internships',{method:action==='edit-internship'?'PUT':'POST',headers,body:JSON.stringify(body)});
    }else if(action==='delete-internship'){
      const id=prompt('Internship ID to delete');if(!id)return;res=await fetch(`/api/internships/${id}`,{method:'DELETE',headers});
    }else if(action==='approve'){
      const id=prompt('Internship ID');if(!id)return;const status=prompt('Status: approved or rejected','approved');res=await fetch(`/api/internships/${id}/approval`,{method:'PATCH',headers,body:JSON.stringify({status})});
    }else if(action==='verify-internship'){
      const id=prompt('Internship ID to verify and approve');if(!id)return;
      if(!confirm('Have you independently verified the organization, eligibility, deadline and original application URL?'))return;
      const verification=await fetch(`/api/internships/${encodeURIComponent(id)}`,{method:'PUT',headers,body:JSON.stringify({verified:true})});
      const verificationResult=await verification.json();
      if(!verification.ok)throw new Error(verificationResult.error||'Could not verify internship listing');
      res=await fetch(`/api/internships/${encodeURIComponent(id)}/approval`,{method:'PATCH',headers,body:JSON.stringify({status:'approved'})});
    }else if(action==='quiz'||action==='edit-quiz'){
      const id=action==='edit-quiz'?(recordId||prompt('Quiz ID to edit')):null;if(action==='edit-quiz'&&!id)return;
      const title=prompt('Quiz title');if(!title)return;const video_id=prompt('YouTube video ID','rfscVS0vtbw');const questions=prompt('Questions JSON','[]');if(!questions)return;
      body={title,video_id,questions:JSON.parse(questions)};res=await fetch(action==='edit-quiz'?`/api/quizzes/${id}`:'/api/quizzes',{method:action==='edit-quiz'?'PUT':'POST',headers,body:JSON.stringify(body)});
    }else if(action==='delete-quiz'){
      const id=recordId||prompt('Quiz ID to delete');if(!id)return;res=await fetch(`/api/quizzes/${id}`,{method:'DELETE',headers});
    }else if(action==='project'||action==='edit-project'){
      const id=action==='edit-project'?(recordId||prompt('Project ID to edit')):null;if(action==='edit-project'&&!id)return;
      const title=prompt('Project title');if(!title)return;
      body={title,category:prompt('Category','Web Development'),description:prompt('Project brief',''),level:prompt('Difficulty: Beginner, Intermediate or Advanced','Beginner'),skills:(prompt('Skills, comma separated','HTML, CSS, JavaScript')||'').split(',').map(value=>value.trim()).filter(Boolean),github_url:prompt('GitHub repository URL (https://github.com/owner/repository)','')};
      res=await fetch(action==='edit-project'?`/api/projects/${id}`:'/api/projects',{method:action==='edit-project'?'PUT':'POST',headers,body:JSON.stringify(body)});
    }else if(action==='delete-project'){
      const id=recordId||prompt('Project ID to delete');if(!id)return;res=await fetch(`/api/projects/${id}`,{method:'DELETE',headers});
    }else if(action==='manage-projects'){
      res=await fetch('/api/admin/projects',{headers});
    }else if(action==='manage-quizzes'){
      res=await fetch('/api/admin/quizzes',{headers});
    }else if(action==='moderate-community'){
      res=await fetch('/api/admin/community',{headers});
    }else if(action==='approve-community'||action==='reject-community'){
      res=await fetch(`/api/admin/community/${encodeURIComponent(recordId)}`,{method:'PATCH',headers,body:JSON.stringify({status:action==='approve-community'?'approved':'rejected'})});
    }else if(action==='delete-community'){
      res=await fetch(`/api/admin/community/${encodeURIComponent(recordId)}`,{method:'DELETE',headers});
    }else if(action==='manage-notes'){
      res=await fetch('/api/admin/study-materials',{headers});
    }else if(action==='edit-study-material'){
      const id=recordId;if(!id)return;
      const fields={title:prompt('Note title'),subject:prompt('Subject','Python Programming'),topic:prompt('Topic'),semester:prompt('Semester','Semester 1'),description:prompt('Description','')};
      if(!fields.title||!fields.subject||!fields.topic||!fields.semester)return;
      const form=new FormData();Object.entries(fields).forEach(([key,value])=>form.append(key,value||''));
      res=await fetch(`/api/study-materials/${encodeURIComponent(id)}`,{method:'PUT',headers:{Authorization:`Bearer ${state.token}`},body:form});
    }else if(action==='delete-study-material'){
      res=await fetch(`/api/study-materials/${encodeURIComponent(recordId)}`,{method:'DELETE',headers});
    }else if(action==='manage-student'){
      const id=prompt('Student ID');if(!id)return;const role=prompt('Role: student or admin','student');res=await fetch(`/api/admin/students/${id}`,{method:'PATCH',headers,body:JSON.stringify({role})});
    }else if(action==='view'){res=await fetch('/api/admin/students',{headers})}
    else{res=await fetch('/api/admin/analytics',{headers})}
    const json=await res.json();if(!res.ok)throw new Error(json.error||'Admin action failed');
    const output=$('#admin-output');
    if(action==='moderate-community'&&output){
      output.hidden=false;
      output.innerHTML=`<h2>Community moderation (${json.length})</h2>${json.length?json.map(post=>`<article class="moderation-item"><div><strong>${escapeHtml(post.title)}</strong><p>${escapeHtml(post.author)} · ${escapeHtml(post.status)} · ${escapeHtml(post.body)}</p>${post.project_url?`<a href="${escapeHtml(post.project_url)}" target="_blank" rel="noopener noreferrer">Project link</a>`:''}</div><div class="card-actions">${post.status!=='approved'?`<button class="btn btn-primary" data-community-action="approve-community" data-post-id="${escapeHtml(post.id)}">Approve</button>`:''}${post.status!=='rejected'?`<button class="btn btn-secondary" data-community-action="reject-community" data-post-id="${escapeHtml(post.id)}">Reject</button>`:''}<button class="btn btn-ghost" data-community-action="delete-community" data-post-id="${escapeHtml(post.id)}">Remove</button></div></article>`).join(''):'<p>No submissions to review.</p>'}`;
      bindPage();
    }else if(action==='manage-courses'&&output){
      output.hidden=false;
      output.innerHTML=`<h2>Courses (${json.length})</h2>${json.length?json.map(course=>`<article class="moderation-item"><div><strong>#${escapeHtml(course.id)} · ${escapeHtml(course.title)}</strong><p>${escapeHtml(course.category)} · ${escapeHtml(course.level)} · ${escapeHtml(course.duration||'Self-paced')}</p></div><div class="card-actions"><button class="btn btn-secondary" data-admin-list-action="edit-course" data-record-id="${escapeHtml(course.id)}">Edit</button><button class="btn btn-ghost" data-admin-list-action="delete-course" data-record-id="${escapeHtml(course.id)}">Delete</button></div></article>`).join(''):'<p>No published courses have been added.</p>'}`;
      bindPage();
    }else if(action==='manage-projects'&&output){
      output.hidden=false;
      output.innerHTML=`<h2>Project briefs (${json.length})</h2>${json.length?json.map(project=>`<article class="moderation-item"><div><strong>#${escapeHtml(project.id)} · ${escapeHtml(project.title)}</strong><p>${escapeHtml(project.category)} · ${escapeHtml(project.level)} · ${project.is_published?'Published':'Draft'}</p><a href="${escapeHtml(project.github_url)}" target="_blank" rel="noopener noreferrer">GitHub repository</a></div><div class="card-actions"><button class="btn btn-secondary" data-admin-list-action="edit-project" data-record-id="${escapeHtml(project.id)}">Edit</button><button class="btn btn-ghost" data-admin-list-action="delete-project" data-record-id="${escapeHtml(project.id)}">Delete</button></div></article>`).join(''):'<p>No project briefs have been added.</p>'}`;
      bindPage();
    }else if(action==='manage-quizzes'&&output){
      output.hidden=false;
      output.innerHTML=`<h2>Quizzes (${json.length})</h2>${json.length?json.map(quiz=>`<article class="moderation-item"><div><strong>#${escapeHtml(quiz.id)} · ${escapeHtml(quiz.title)}</strong><p>Course ID: ${escapeHtml(quiz.course_id||'Not linked')}</p></div><div class="card-actions"><button class="btn btn-secondary" data-admin-list-action="edit-quiz" data-record-id="${escapeHtml(quiz.id)}">Edit</button><button class="btn btn-ghost" data-admin-list-action="delete-quiz" data-record-id="${escapeHtml(quiz.id)}">Delete</button></div></article>`).join(''):'<p>No quizzes have been added.</p>'}`;
      bindPage();
    }else if(action==='manage-notes'&&output){
      output.hidden=false;
      output.innerHTML=`<h2>Published notes (${json.length})</h2>${json.length?json.map(note=>`<article class="moderation-item"><div><strong>#${escapeHtml(note.id)} · ${escapeHtml(note.title)}</strong><p>${escapeHtml(note.subject)} · ${escapeHtml(note.topic)} · ${escapeHtml(note.semester)} · ${Number(note.download_count)} downloads</p></div><div class="card-actions"><button class="btn btn-secondary" data-admin-list-action="edit-study-material" data-record-id="${escapeHtml(note.id)}">Edit details</button><button class="btn btn-ghost" data-delete-note="${escapeHtml(note.id)}">Delete</button></div></article>`).join(''):'<p>No PDFs have been published.</p>'}`;
      bindPage();
    }else if(action==='view'&&output){
      output.hidden=false;
      output.innerHTML=`<h2>Student accounts (${json.length})</h2><div class="table-wrap"><table class="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead><tbody>${json.map(student=>`<tr><td>${escapeHtml(student.name)}</td><td>${escapeHtml(student.email)}</td><td>${escapeHtml(student.role)}</td><td>${escapeHtml(String(student.created_at||'').slice(0,10))}</td></tr>`).join('')}</tbody></table></div>`;
    }else if(action==='analytics'&&output){
      output.hidden=false;
      output.innerHTML=`<h2>Platform analytics</h2><p>${json.students} students · ${json.courses} courses · ${json.internships} internships · ${json.applications} applications</p>`;
    }else toast('Admin action completed');
    if(['approve-community','reject-community','delete-community'].includes(action))adminAction('moderate-community');
    if(action==='delete-study-material')adminAction('manage-notes');
    if(action==='edit-study-material')adminAction('manage-notes');
    if(['course','edit-course','delete-course'].includes(action))adminAction('manage-courses');
    if(['project','edit-project','delete-project'].includes(action))adminAction('manage-projects');
    if(['quiz','edit-quiz','delete-quiz'].includes(action))adminAction('manage-quizzes');
    loadAdminAnalytics();
  }catch(err){toast(err.message)}
}
function toggleTheme(){const dark=document.documentElement.dataset.theme==='dark';document.documentElement.dataset.theme=dark?'':'dark';localStorage.setItem('skillbridge_theme',dark?'light':'dark');$('#theme-toggle').textContent=dark?'☾':'☀';$('#theme-toggle').setAttribute('aria-pressed',String(!dark))}

const savedTheme=localStorage.getItem('skillbridge_theme');
const useDarkTheme=savedTheme===null||savedTheme==='dark';
document.documentElement.dataset.theme=useDarkTheme?'dark':'';
$('#theme-toggle').textContent=useDarkTheme?'☀':'☾';
$('#theme-toggle').setAttribute('aria-pressed',String(useDarkTheme));
window.addEventListener('hashchange',setRoute);
setRoute();
hydrateCatalogs();
restoreSession();
