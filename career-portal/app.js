import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8?bundle';
import { createResumeDocx } from './docx-export.mjs';

const app = document.querySelector('#app');
const logoutButton = document.querySelector('#logout-button');
const languageButton = document.querySelector('#language-toggle');
const I18N = {
  ar: { brandSub:'بوابة الخريجين المهنية',secure:'مساحة خاصة وآمنة',logout:'تسجيل الخروج',privacy:'بياناتك وسيرتك خاصة بحسابك',
    authTag:'مساحتك المهنية تبدأ من هنا',authTitle:'من التخرّج إلى <em>الفرصة التالية.</em>',authCopy:'أنشئ ملفك المهني، ابنِ سيرتك الذاتية وراجع توافقها مع متطلبات الوظائف من مساحة واحدة خاصة بك.',
    signin:'تسجيل الدخول',signup:'إنشاء حساب خريج',email:'البريد الإلكتروني',password:'كلمة المرور',forgot:'استخدم بريدًا يمكنك الوصول إليه؛ قد يتطلب الحساب تأكيد البريد.',
    profile:'الملف المهني',resume:'السيرة الذاتية',dashboardTitle:'مساحتك المهنية',dashboardCopy:'حدّث ملفك واحفظ سيرتك وراجع نسخة قابلة للطباعة والتحليل.',
    saveProfile:'حفظ الملف المهني',saved:'حُفظت البيانات في قاعدة البيانات.',newResume:'إنشاء سيرة جديدة',generateResume:'أنشئ مسودة CV بالذكاء الاصطناعي',saveResume:'حفظ نسخة السيرة',improve:'تحسين الملخص بالذكاء الاصطناعي',
    analyze:'تحليل ATS',print:'تصدير PDF / طباعة',atsText:'تنزيل نسخة ATS نصية',upload:'رفع PDF أو DOCX وتحليله',confirm:'تأكيد البيانات وإنشاء السيرة',discard:'إلغاء وحذف الملف المرفوع',
    wait:'جارٍ الاتصال…',authError:'تعذر الاتصال. تحقق من إعدادات Supabase وتشغيل خادم API على Oracle.',emptyResume:'ابدأ من بياناتك أو ارفع سيرتك الحالية. لن تُحفظ البيانات المستخرجة حتى تؤكدها.',
    fullNameAr:'الاسم بالعربية',fullNameEn:'الاسم بالإنجليزية',universityNumber:'الرقم الجامعي',major:'التخصص',faculty:'الكلية',campus:'فرع الجامعة',graduationYear:'سنة التخرج',
    phone:'رقم الهاتف',city:'المدينة',country:'الدولة',professionalSummary:'نبذة مهنية',desiredJobType:'نوع الوظيفة المطلوبة',preferredLocations:'المدن أو الدول المفضلة',workMode:'نمط العمل',
    education:'التعليم',experiences:'الخبرات والتدريب',projects:'المشاريع',skills:'المهارات',certificates:'الشهادات',languages:'اللغات',social:'الروابط المهنية',
    summary:'الملخص المهني',targetTitle:'المسمى الوظيفي المستهدف',name:'الاسم المعروض',contact:'وسائل التواصل',template:'القالب',language:'لغة السيرة',
    authRequired:'أنشئ حسابًا أو سجّل الدخول للوصول إلى ملفك الخاص.',aiConsent:'أوافق على إرسال النص المستخرج إلى مزود الذكاء الاصطناعي لتحليله، دون حفظ بياناته قبل مراجعتي وتأكيدها.',
    privateNotice:'الملف الأصلي يُخزن في مساحة خاصة بحسابك. راجع البيانات المستخرجة قبل حفظها كسيرة.',jobDescription:'وصف الوظيفة (اختياري للتحليل المخصص)',
    addSummary:'اكتب ملخصًا حقيقيًا عن خبرتك وهدفك المهني. لا تضف معلومات غير مؤكدة.',open:'فتح',general:'تحليل عام',noAi:'لم تُعدّل أي معلومة بعد.',version:'نسخة جديدة محفوظة.',jobs:'ابحث عن فرص مناسبة',jobTitle:'المسمى أو المجال',jobLocation:'المدينة أو عن بُعد',searching:'جارٍ البحث…',healthChecking:'جارٍ فحص الخدمات…',healthOnline:'الذكاء الاصطناعي متصل',healthMissing:'الذكاء الاصطناعي غير مهيأ',healthDown:'الذكاء الاصطناعي غير متاح مؤقتًا',dbOnline:'Supabase متصل',dbMissing:'قاعدة البيانات غير مهيأة',dbDown:'قاعدة البيانات غير متاحة',jobsOnline:'البحث عن الوظائف متاح',jobsMissing:'البحث عن الوظائف غير مهيأ',jobsDown:'البحث عن الوظائف غير متاح' },
  en: { brandSub:'Graduate career portal',secure:'Private account space',logout:'Sign out',privacy:'Your profile and resumes are private to your account',
    authTag:'Your career space starts here',authTitle:'From graduation to <em>your next opportunity.</em>',authCopy:'Build your professional profile, create a resume, and review its fit against a job description in one private space.',
    signin:'Sign in',signup:'Create graduate account',email:'Email address',password:'Password',forgot:'Use an email you can access; email confirmation may be required.',
    profile:'Professional profile',resume:'Resume',dashboardTitle:'Your career space',dashboardCopy:'Update your profile, save resume versions, and review a printable, analyzable copy.',
    saveProfile:'Save professional profile',saved:'Data saved to the database.',newResume:'Create a resume',generateResume:'Generate a CV draft with AI',saveResume:'Save resume version',improve:'Improve summary with AI',
    analyze:'Analyze ATS',print:'Export PDF / Print',atsText:'Download ATS text',upload:'Upload and analyze PDF or DOCX',confirm:'Confirm details and create resume',discard:'Cancel and delete uploaded file',
    wait:'Connecting…',authError:'Could not connect. Check Supabase settings and the Oracle API server.',emptyResume:'Start from your profile or upload a resume. Extracted data is not saved until you confirm it.',
    fullNameAr:'Name in Arabic',fullNameEn:'Name in English',universityNumber:'University number',major:'Major',faculty:'Faculty',campus:'University branch',graduationYear:'Graduation year',
    phone:'Phone',city:'City',country:'Country',professionalSummary:'Professional summary',desiredJobType:'Desired job type',preferredLocations:'Preferred cities or countries',workMode:'Work mode',
    education:'Education',experiences:'Experience and training',projects:'Projects',skills:'Skills',certificates:'Certificates',languages:'Languages',social:'Professional links',
    summary:'Professional summary',targetTitle:'Target job title',name:'Display name',contact:'Contact details',template:'Template',language:'Resume language',
    authRequired:'Create an account or sign in to access your private profile.',aiConsent:'I agree to send extracted text to the AI provider for analysis. It will not be saved before I review and confirm it.',
    privateNotice:'The original file is stored in your private account space. Review extracted details before saving them as a resume.',jobDescription:'Job description (optional for tailored analysis)',
    addSummary:'Write a factual summary of your experience and career goal. Do not add unverified details.',open:'Open',general:'General analysis',noAi:'No changes have been applied.',version:'A new version was saved.',jobs:'Find matching opportunities',jobTitle:'Job title or field',jobLocation:'City or remote',searching:'Searching…',healthChecking:'Checking services…',healthOnline:'AI Online',healthMissing:'AI Not Configured',healthDown:'AI Temporarily Unavailable',dbOnline:'Supabase Connected',dbMissing:'Database Not Configured',dbDown:'Database Temporarily Unavailable',jobsOnline:'Job Search Available',jobsMissing:'Job Search Not Configured',jobsDown:'Job Search Temporarily Unavailable' }
};
const FIELD_LABELS = {
  ar: {full_name_ar:'الاسم بالعربية',full_name_en:'الاسم بالإنجليزية',university_number:'الرقم الجامعي',major:'التخصص',faculty:'الكلية',campus:'فرع الجامعة',graduation_year:'سنة التخرج',phone:'رقم الهاتف',city:'المدينة',country:'الدولة',professional_summary:'نبذة مهنية',desired_job_type:'نوع الوظيفة المطلوبة',preferred_locations:'المدن أو الدول المفضلة',work_mode:'نمط العمل',email:'البريد الإلكتروني',password:'كلمة المرور',name:'الاسم المعروض',contact:'المدينة والدولة',targetTitle:'المسمى الوظيفي المستهدف',summary:'الملخص المهني'},
  en: {full_name_ar:'Name in Arabic',full_name_en:'Name in English',university_number:'University number',major:'Major',faculty:'Faculty',campus:'University branch',graduation_year:'Graduation year',phone:'Phone',city:'City',country:'Country',professional_summary:'Professional summary',desired_job_type:'Desired job type',preferred_locations:'Preferred locations',work_mode:'Work mode',email:'Email address',password:'Password',name:'Display name',contact:'City and country',targetTitle:'Target job title',summary:'Professional summary'}
};
let uiLang = localStorage.getItem('careerPortalLanguage') === 'en' ? 'en' : 'ar';
let supabase;
let user;
let session;
let profile = {};
let childRows = {};
let resumes = [];
let resumeVersions = [];
let currentResume = null;
let displayedVersionId = null;
let pendingUploadPath = '';
let pendingExtracted = null;
let lastSuggestions = [];
let resumeSourceMetadata = {};
let atsBaseline = null;
let atsImprovementStarted = false;
let currentJobDescription = '';
let activeTab = 'profile';
let configurationUnavailable = false;
let serviceHealth = { ai:'checking', supabase:'checking', jobSearch:'checking' };

const t = key => I18N[uiLang][key] || key;
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const API_ENDPOINTS = {'profile':'/api/profile','resumes':'/api/resumes','resume-improve':'/api/ai/improve-resume','resume-tailor':'/api/ai/tailor-resume','resume-parse':'/api/cv/parse','resume-generate':'/api/ai/create-resume','ats-analyze':'/api/ai/analyze-ats','career-jobs':'/api/jobs/search'};
const setLanguage = next => { uiLang = next; localStorage.setItem('careerPortalLanguage', uiLang); document.documentElement.lang = uiLang; document.documentElement.dir = uiLang === 'ar' ? 'rtl' : 'ltr'; languageButton.textContent = uiLang === 'ar' ? 'English' : 'العربية'; document.querySelectorAll('[data-i18n]').forEach(element=>{const value=I18N[uiLang][element.dataset.i18n];if(value)element.textContent=value;}); updateHealthLabel(); if (configurationUnavailable) renderConfigError(); else if (user) renderDashboard(); else renderAuth(); };
const notify = (message, error = false) => { const old = document.querySelector('.toast'); old?.remove(); const toast = document.createElement('div'); toast.className = 'toast'; toast.textContent = message; toast.style.background = error ? '#7c302e' : ''; document.body.append(toast); setTimeout(() => toast.remove(), 4200); };
const requestApi = async (name, body, method='POST') => {
  const response = await fetch(API_ENDPOINTS[name] || `/api/${name}`, { method, headers:{authorization:`Bearer ${session.access_token}`,...(body?{'content-type':'application/json'}:{})}, ...(body?{body:JSON.stringify(body)}:{}) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
  return data;
};
const call = async promise => { const {data,error} = await promise; if (error) throw error; return data; };
const field = (name, value = '', {type='text',full=false,placeholder='',required=false,disabled=false}={}) => `<div class="field ${full?'full':''}"><label for="${esc(name)}">${esc(FIELD_LABELS[uiLang][name] || name)}</label><input id="${esc(name)}" name="${esc(name)}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${required?'required':''} ${disabled?'disabled':''}></div>`;
const textarea = (name,value='',{full=false,rows=4,help=''}={}) => `<div class="field ${full?'full':''}"><label for="${esc(name)}">${esc(FIELD_LABELS[uiLang][name] || name)}</label><textarea id="${esc(name)}" name="${esc(name)}" rows="${rows}">${esc(value)}</textarea>${help?`<span class="help">${esc(help)}</span>`:''}</div>`;
const lines = values => (Array.isArray(values)?values:[]).map(value => typeof value==='string'?value:Object.values(value||{}).filter(Boolean).join(' | ')).join('\n');
function parseLines(text, keys) { return String(text||'').split('\n').map(line=>line.trim()).filter(Boolean).map(line=>{const vals=line.split('|').map(v=>v.trim());return Object.fromEntries(keys.map((key,i)=>[key,vals[i]||'']));}); }
const serializeArray = (value, keys, delimiter='|') => (Array.isArray(value)?value:[]).map(row=>keys.map(key=>row?.[key]||'').join(` ${delimiter} `)).join('\n');

async function initialize() {
  setLanguage(uiLang);
  if (location.protocol === 'file:') {
    configurationUnavailable=true;
    serviceHealth={ai:'temporarily_unavailable',supabase:'temporarily_unavailable',jobSearch:'temporarily_unavailable'};
    updateHealthLabel();renderLocalProtocolNotice();return;
  }
  void refreshHealth();
  let configResponse;
  try { configResponse = await fetch('/api/portal-config', {cache:'no-store'}); } catch {}
  const config = await configResponse?.json().catch(()=>({})) || {};
  if (!configResponse?.ok || !config.supabaseUrl || !config.supabaseAnonKey) {
    configurationUnavailable=true; renderConfigError(config.error || 'SUPABASE_URL و SUPABASE_ANON_KEY غير مهيئين.'); return;
  }
  configurationUnavailable=false;
  supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const {data:{session:active}} = await supabase.auth.getSession();
  session = active; user = active?.user || null;
  supabase.auth.onAuthStateChange((_event,newSession)=>{ session=newSession; user=newSession?.user||null; user?renderDashboard():renderAuth(); });
  user ? await renderDashboard() : renderAuth();
}

async function refreshHealth() {
  updateHealthLabel();
  try{const response=await fetch('/api/health',{cache:'no-store'});if(!response.ok)throw new Error('health unavailable');const result=await response.json();for(const key of Object.keys(serviceHealth))serviceHealth[key]=['online','not_configured','temporarily_unavailable'].includes(result[key]?.status)?result[key].status:'temporarily_unavailable';}
  catch{serviceHealth={ai:'temporarily_unavailable',supabase:'temporarily_unavailable',jobSearch:'temporarily_unavailable'};}
  updateHealthLabel();
}

function updateHealthLabel(){const definitions=[['ai-health','ai','healthOnline','healthMissing','healthDown'],['db-health','supabase','dbOnline','dbMissing','dbDown'],['jobs-health','jobSearch','jobsOnline','jobsMissing','jobsDown']];for(const[id,key,online,missing,down]of definitions){const badge=document.querySelector(`#${id}`);if(!badge)continue;const status=serviceHealth[key],label=status==='online'?online:status==='not_configured'?missing:status==='checking'?'healthChecking':down;const klass=status==='online'?'health-online':status==='not_configured'?'health-not-configured':status==='checking'?'health-checking':'health-unavailable';badge.className=`health-indicator ${klass}`;badge.lastElementChild.textContent=t(label);}}

function renderConfigError(message='SUPABASE_URL و SUPABASE_ANON_KEY غير مهيئين.') {
  if(location.protocol==='file:'){renderLocalProtocolNotice();return;}
  app.innerHTML = `<section class="notice-card"><span class="eyebrow">CAREER PORTAL · SETUP</span><h2>${t('authRequired')}</h2><p class="muted">${esc(message)}</p><p class="muted">تحتاج البوابة إلى تشغيل خادم API وإعداد <code>SUPABASE_URL</code> و<code>SUPABASE_ANON_KEY</code> في ملف البيئة على الخادم، ثم تطبيق migration قاعدة البيانات. لم يتم تخزين بيانات محلية أو عرض نجاح غير حقيقي.</p><a class="button button-outline" href="/">العودة إلى جسر</a></section>`;
}

function renderLocalProtocolNotice(){const copy=uiLang==='ar'?'لا يمكن لصفحة file:// الاتصال بخادم الموقع. افتح المشروع عبر http://localhost:8888/T2/index.html؛ ويشغّل «تشغيل-الموقع-محليًا.cmd» خادم Node المحلي عند الحاجة.':'A file:// page cannot reach the site server. Open http://localhost:8888/T2/index.html; “تشغيل-الموقع-محليًا.cmd” starts the local Node server if needed.';app.innerHTML=`<section class="notice-card"><span class="eyebrow">CAREER PORTAL · LOCAL PREVIEW</span><h2>${uiLang==='ar'?'طريقة فتح البوابة':'Open the portal'}</h2><p class="muted">${esc(copy)}</p></section>`;}

function renderAuth(errorText='') {
  logoutButton.classList.add('hidden');
  app.innerHTML = `<div class="auth-layout"><section class="auth-intro"><span class="eyebrow">${t('authTag')}</span><h1>${t('authTitle')}</h1><p class="muted">${t('authCopy')}</p><div class="pill">Supabase Auth · ملف خاص · نسخ سيرة محفوظة</div></section><section class="auth-card"><div class="tabs"><button class="tab-button active" data-auth-mode="login">${t('signin')}</button><button class="tab-button" data-auth-mode="signup">${t('signup')}</button></div><form id="auth-form"><div class="field-grid">${field('email','',{type:'email',full:true,required:true})}${field('password','',{type:'password',full:true,required:true,placeholder:'••••••••'})}</div><p class="help">${t('forgot')}</p><div class="form-actions"><button class="button button-primary" id="auth-submit">${t('signin')}</button><span class="status error" role="status">${esc(errorText)}</span></div></form></section></div>`;
  let mode='login';
  app.querySelectorAll('[data-auth-mode]').forEach(button=>button.addEventListener('click',()=>{mode=button.dataset.authMode;app.querySelectorAll('[data-auth-mode]').forEach(item=>item.classList.toggle('active',item===button));app.querySelector('#auth-submit').textContent=t(mode==='login'?'signin':'signup');}));
  app.querySelector('#auth-form').addEventListener('submit',async event=>{event.preventDefault();const form=new FormData(event.currentTarget),email=String(form.get('email')).trim(),password=String(form.get('password'));const submit=app.querySelector('#auth-submit');submit.disabled=true;submit.textContent=t('wait');
    try{const result=mode==='login'?await supabase.auth.signInWithPassword({email,password}):await supabase.auth.signUp({email,password,options:{data:{preferred_language:uiLang}}});if(result.error)throw result.error;if(mode==='signup'&&!result.data.session){notify(uiLang==='ar'?'تم إنشاء الحساب. راجع بريدك لتأكيده قبل تسجيل الدخول.':'Account created. Check your email to confirm before signing in.');renderAuth();return;}session=result.data.session;user=result.data.user;renderDashboard();}
    catch(error){renderAuth(error.message||t('authError'));}finally{if(submit)submit.disabled=false;}});
}

async function loadUserData() {
  const [profileData,resumeData]=await Promise.all([requestApi('profile',null,'GET'),requestApi('resumes',null,'GET')]);
  profile=profileData.profile||{};childRows={education:profileData.education||[],experiences:profileData.experiences||[],projects:profileData.projects||[],skills:profileData.skills||[],certificates:profileData.certificates||[],languages:profileData.languages||[],social:profileData.social_links||[]};resumes=resumeData.resumes||[];resumeVersions=resumeData.versions||[];
}

async function renderDashboard() {
  if(!supabase||!user){renderAuth();return;} logoutButton.classList.remove('hidden');
  app.innerHTML='<div class="loading-card"><span class="spinner"></span><p>'+esc(t('wait'))+'</p></div>';
  try{await loadUserData();if(!currentResume&&resumes.length)currentResume=resumes[0];drawDashboard();}
  catch(error){app.innerHTML=`<section class="notice-card"><h2>${esc(t('authError'))}</h2><p class="status error">${esc(error.message)}</p><button class="button button-outline" id="retry-load">${esc(t('open'))}</button></section>`;app.querySelector('#retry-load')?.addEventListener('click',renderDashboard);}
}

function drawDashboard() {
  app.innerHTML=`<section class="hero-card"><div><span class="eyebrow">${esc(user.email||'')}</span><h1 class="page-title">${t('dashboardTitle')}</h1><p class="muted">${t('dashboardCopy')}</p></div><span class="pill">${resumes.length} ${uiLang==='ar'?'سيرة محفوظة':'saved resumes'}</span></section><div class="dashboard-layout"><nav class="side-nav" aria-label="Career portal"><button class="nav-button ${activeTab==='profile'?'active':''}" data-tab="profile">${t('profile')}</button><button class="nav-button ${activeTab==='resume'?'active':''}" data-tab="resume">${t('resume')}</button></nav><section id="dashboard-panel" class="panel"></section></div>`;
  app.querySelectorAll('[data-tab]').forEach(button=>button.addEventListener('click',()=>{activeTab=button.dataset.tab;drawDashboard();}));
  activeTab==='profile'?renderProfilePanel():renderResumePanel();
}

function renderProfilePanel() {
  const panel=app.querySelector('#dashboard-panel');
  panel.innerHTML=`<div class="panel-head"><div><h2>${t('profile')}</h2><p class="muted small">${uiLang==='ar'?'هذه البيانات مرتبطة بحسابك، ولا يمكن لحساب آخر قراءتها وفق سياسات قاعدة البيانات.':'These records belong to your account and are isolated by database policies.'}</p></div></div>
    <form id="profile-form"><h3 class="section-label">${uiLang==='ar'?'البيانات الشخصية والجامعية':'Personal and university details'}</h3><div class="field-grid">
    ${field('full_name_ar',profile.full_name_ar||'')}${field('full_name_en',profile.full_name_en||'')}${field('university_number',profile.university_number||'')}${field('major',profile.major||'')}${field('faculty',profile.faculty||'')}${field('campus',profile.campus||'')}${field('graduation_year',profile.graduation_year||'',{type:'number'})}${field('email',user.email||'',{type:'email',disabled:true})}${field('phone',profile.phone||'',{type:'tel'})}${field('city',profile.city||'')}${field('country',profile.country||'فلسطين')}${field('desired_job_type',profile.desired_job_type||'')}${field('preferred_locations',(profile.preferred_locations||[]).join(', '),{full:true})}
    <div class="field"><label for="work_mode">${t('workMode')}</label><select id="work_mode" name="work_mode"><option value="">—</option>${[['any','الكل / Any'],['remote','عن بعد / Remote'],['onsite','حضوري / On-site'],['hybrid','هجين / Hybrid']].map(([v,l])=>`<option value="${v}" ${profile.work_mode===v?'selected':''}>${l}</option>`).join('')}</select></div>
    ${textarea('professional_summary',profile.professional_summary||'',{full:true,rows:3})}</div>
    <h3 class="section-label">${t('education')}</h3>${textarea('education',serializeArray(childRows.education,['institution','degree','field','start_date','end_date','details']),{full:true,rows:4,help:uiLang==='ar'?'سطر لكل مؤهل بالترتيب: المؤسسة | الدرجة | المجال | البداية YYYY-MM-DD | النهاية YYYY-MM-DD | تفاصيل.':'One item per line: institution | degree | field | start YYYY-MM-DD | end YYYY-MM-DD | details.'})}
    <h3 class="section-label">${t('experiences')}</h3>${textarea('experiences',serializeArray(childRows.experiences,['organization','title','employment_type','location','start_date','end_date','description']),{full:true,rows:5,help:uiLang==='ar'?'سطر لكل خبرة أو تدريب: المؤسسة | المسمى | النوع | الموقع | البداية | النهاية | الوصف':'One per line: organization | title | type | location | start | end | description'})}
    <h3 class="section-label">${t('projects')}</h3>${textarea('projects',serializeArray(childRows.projects,['name','description','url','start_date','end_date']),{full:true,rows:4,help:'الاسم | الوصف | الرابط | البداية | النهاية'})}
    <h3 class="section-label">${t('skills')}</h3>${textarea('skills',lines(childRows.skills.map(item=>item.name)),{full:true,rows:2,help:uiLang==='ar'?'افصل المهارات بفواصل.':'Separate skills with commas.'})}
    <div class="field-grid"><div class="field full"><h3 class="section-label">${t('certificates')}</h3>${textarea('certificates',serializeArray(childRows.certificates,['name','issuer','issued_on','expires_on']),{full:true,rows:3,help:'الاسم | الجهة | تاريخ الإصدار | تاريخ الانتهاء'})}</div><div class="field full"><h3 class="section-label">${t('languages')}</h3>${textarea('languages',serializeArray(childRows.languages,['name','proficiency']),{full:true,rows:2,help:'اللغة | المستوى'})}</div><div class="field full"><h3 class="section-label">${t('social')}</h3>${textarea('social',serializeArray(childRows.social,['kind','url']),{full:true,rows:3,help:'github أو linkedin أو website | الرابط'})}</div></div>
    <div class="form-actions"><button class="button button-primary" type="submit">${t('saveProfile')}</button><span class="status" id="profile-status"></span></div></form>`;
  panel.querySelector('#profile-form').addEventListener('submit',saveProfile);
}

async function saveProfile(event) {
  event.preventDefault();const form=new FormData(event.currentTarget),value=name=>String(form.get(name)||'').trim();const status=app.querySelector('#profile-status');const button=event.currentTarget.querySelector('[type=submit]');button.disabled=true;status.textContent=t('wait');status.className='status';
  try{
    const profileData={full_name_ar:value('full_name_ar'),full_name_en:value('full_name_en'),university_number:value('university_number'),major:value('major'),faculty:value('faculty'),campus:value('campus'),graduation_year:value('graduation_year'),phone:value('phone'),city:value('city'),country:value('country'),professional_summary:value('professional_summary'),desired_job_type:value('desired_job_type'),preferred_locations:value('preferred_locations').split(/[,،]/).map(s=>s.trim()).filter(Boolean),work_mode:value('work_mode')};
    const education=parseLines(value('education'),['institution','degree','field','start_date','end_date','details']);
    const experiences=parseLines(value('experiences'),['organization','title','employment_type','location','start_date','end_date','description']);
    const projects=parseLines(value('projects'),['name','description','url','start_date','end_date']);
    const skills=value('skills').split(/[,،]/).map(name=>({name:name.trim(),category:'other'})).filter(item=>item.name);
    const certificates=parseLines(value('certificates'),['name','issuer','issued_on','expires_on']);
    const languages=parseLines(value('languages'),['name','proficiency']);
    const socialLinks=parseLines(value('social'),['kind','url']);
    await requestApi('profile',{profile:profileData,education,experiences,projects,skills,certificates,languages,social_links:socialLinks},'PUT');
    await loadUserData();status.textContent=t('saved');status.classList.add('success');
  }catch(error){status.textContent=error.message||'تعذر الحفظ';status.classList.add('error');}finally{button.disabled=false;}
}

function normalizeContent(data={}) {
  return {fullName:data.fullName||data.full_name_ar||profile.full_name_ar||profile.full_name_en||'',email:data.email||user.email||'',phone:data.phone||profile.phone||'',location:data.location||[profile.city,profile.country].filter(Boolean).join('، '),targetTitle:data.targetTitle||data.desired_job_type||profile.desired_job_type||'',summary:data.summary||data.professionalSummary||profile.professional_summary||'',skills:Array.isArray(data.skills)?data.skills:(typeof data.skills==='string'?data.skills.split(/[,،]/).map(v=>v.trim()).filter(Boolean):childRows.skills.map(v=>v.name)),education:Array.isArray(data.education)?data.education:childRows.education.map(({institution,degree,field,start_date,end_date,details})=>({institution,degree,field,startDate:start_date,endDate:end_date,details})),experiences:Array.isArray(data.experiences)?data.experiences:childRows.experiences.map(({organization,title,location,start_date,end_date,description})=>({organization,title,location,startDate:start_date,endDate:end_date,description})),projects:Array.isArray(data.projects)?data.projects:childRows.projects.map(({name,description,url})=>({name,description,url})),certificates:Array.isArray(data.certificates)?data.certificates:childRows.certificates.map(({name,issuer})=>({name,issuer})),languages:Array.isArray(data.languages)?data.languages:childRows.languages.map(({name,proficiency})=>({name,proficiency})),links:data.links||data.socialLinks||Object.fromEntries(childRows.social.map(item=>[item.kind,item.url])),sourceMetadata:data.sourceMetadata||{}};
}

function resumeEditorHtml(content) {
  const val=content||{};
  const version=displayedVersionId?resumeVersions.find(item=>item.id===displayedVersionId):currentResume;
  const versions=currentResume?resumeVersions.filter(version=>version.resume_id===currentResume.id):[];
  const selectedVersion=displayedVersionId||currentResume?.current_version_id;
  return `<div class="resume-layout"><form id="resume-form" class="resume-editor"><div class="resume-toolbar"><select name="resume-id" id="resume-id"><option value="">${t('newResume')}</option>${resumes.map(item=>`<option value="${esc(item.id)}" ${currentResume?.id===item.id?'selected':''}>${esc(item.title)}</option>`).join('')}</select>${currentResume?`<select name="resume-version" id="resume-version" aria-label="${uiLang==='ar'?'نسخة السيرة':'Resume version'}">${versions.map(item=>`<option value="${esc(item.id)}" ${selectedVersion===item.id?'selected':''}>v${item.version_number} · ${esc(item.change_summary)}</option>`).join('')}</select>`:''}<select name="language" id="resume-language"><option value="ar" ${version?.language!=='en'?'selected':''}>العربية</option><option value="en" ${version?.language==='en'?'selected':''}>English</option></select><select name="template" id="resume-template">${['clean','classic','modern'].map((name,index)=>`<option value="${name}" ${(version?.template||'clean')===name?'selected':''}>${uiLang==='ar'?['واضح مناسب لـ ATS','كلاسيكي','حديث'][index]:['ATS clean','Classic','Modern'][index]}</option>`).join('')}</select></div>
    ${field('name',val.fullName||'')}${field('email',val.email||user.email,{type:'email'})}${field('phone',val.phone||'',{type:'tel'})}${field('targetTitle',val.targetTitle||'')}${textarea('summary',val.summary||'',{rows:5,help:t('addSummary')})}${textarea('skills',Array.isArray(val.skills)?val.skills.join(', '):val.skills||'',{rows:2,help:uiLang==='ar'?'افصل بين المهارات بفواصل.':'Separate skills with commas.'})}
    ${textarea('education',serializeArray(val.education,['institution','degree','field','startDate','endDate','details']),{rows:3,help:'المؤسسة | الدرجة | التخصص | البداية | النهاية | التفاصيل'})}
    ${textarea('experiences',serializeArray(val.experiences,['title','organization','startDate','endDate','description']),{rows:4,help:'المسمى | المؤسسة | البداية | النهاية | وصف ما قمت به'})}
    ${textarea('projects',serializeArray(val.projects,['name','description','url']),{rows:3,help:'اسم المشروع | وصف دقيق | الرابط'})}
    ${textarea('certificates',serializeArray(val.certificates,['name','issuer']),{rows:2,help:'الشهادة | الجهة المانحة'})}${textarea('languages',serializeArray(val.languages,['name','proficiency']),{rows:2,help:'اللغة | المستوى'})}${field('contact',val.location||'',{placeholder:'المدينة، الدولة'})}
    <div class="form-actions"><button class="button button-primary" type="submit">${t('saveResume')}</button><button class="button button-outline" type="button" id="new-resume">${t('newResume')}</button><button class="button button-outline" type="button" id="ai-generate">${t('generateResume')}</button><span class="status" id="resume-status"></span></div>
    <div class="section-label">${t('improve')}</div><p class="help">راجع اقتراحات الملخص والخبرات والمشاريع. قبول كل اقتراح ينشئ نسخة جديدة ويحافظ على النسخة السابقة.</p><button class="button button-outline" type="button" id="improve-button">${t('improve')}</button><div id="suggestion-list"></div>
    <div class="section-label">${t('analyze')}</div><div class="field"><label for="job-description">${t('jobDescription')}</label><textarea id="job-description" rows="4"></textarea></div><div class="form-actions"><button class="button button-outline" id="ats-button" type="button">${t('analyze')}</button><button class="button button-outline" id="tailor-button" type="button">${uiLang==='ar'?'إنشاء نسخة مخصصة للوظيفة':'Create job-tailored copy'}</button></div><p id="tailor-status" class="status"></p><div id="ats-result"></div>
    <div class="section-label">${t('jobs')}</div><div class="field-grid"><div class="field"><label for="job-title">${t('jobTitle')}</label><input id="job-title" maxlength="120"></div><div class="field"><label for="job-location">${t('jobLocation')}</label><input id="job-location" maxlength="80"></div></div><div class="form-actions"><button class="button button-outline" id="jobs-button" type="button">${t('jobs')}</button><span class="help">نتائج ومصادر خارجية للقراءة فقط؛ لا يتم التقديم تلقائيًا.</span></div><div id="jobs-result"></div>
    <div class="section-label">${t('upload')}</div><div class="dropzone"><input type="file" id="resume-file" accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx"><p class="help">PDF نصي أو DOCX · حتى 10 MiB. الملف خاص بحسابك. نرسل النص المستخرج إلى مزود الذكاء الاصطناعي بعد موافقتك لتنظيمه.</p><label class="help"><input type="checkbox" id="ai-consent"> ${t('aiConsent')}</label><div class="form-actions"><button class="button button-outline" id="upload-button" type="button">${t('upload')}</button><span class="status" id="upload-status"></span></div></div><div id="extraction-review"></div>
    </form><div class="resume-preview-wrap"><div class="resume-toolbar no-print"><button class="button button-outline" type="button" id="print-resume">${t('print')}</button><button class="button button-outline" type="button" id="download-word">${uiLang==='ar'?'تنزيل Word':'Download Word'}</button><button class="button button-outline" type="button" id="download-ats">${t('atsText')}</button></div><article id="resume-preview" class="resume-paper"></article></div></div>`;
}

function renderResumePanel() {
  const panel=app.querySelector('#dashboard-panel');
  const savedContent=displayedVersionId?resumeVersions.find(item=>item.id===displayedVersionId)?.content:currentResume?.content;
  resumeSourceMetadata=savedContent?.sourceMetadata||{};
  panel.innerHTML=`<div class="panel-head"><div><h2>${t('resume')}</h2><p class="muted small">${t('emptyResume')}</p></div><span class="pill">${currentResume?`${resumeVersions.filter(item=>item.resume_id===currentResume.id).length} ${uiLang==='ar'?'نسخة':'versions'}`:'مسودة'}</span></div>${resumeEditorHtml(normalizeContent(savedContent||{}))}`;
  panel.querySelector('#resume-form').addEventListener('input',updatePreview);
  panel.querySelector('#job-description').value=currentJobDescription;
  panel.querySelector('#job-description').addEventListener('input',event=>{currentJobDescription=event.target.value;});
  panel.querySelector('#resume-form').addEventListener('change',async event=>{if(event.target.id==='resume-id'){const selected=resumes.find(item=>item.id===event.target.value)||null;currentResume=selected;displayedVersionId=null;atsBaseline=null;atsImprovementStarted=false;renderResumePanel();}else if(event.target.id==='resume-version'){displayedVersionId=event.target.value;atsBaseline=null;atsImprovementStarted=false;renderResumePanel();}else updatePreview();});
  panel.querySelector('#resume-form').addEventListener('submit',saveResume);
  panel.querySelector('#new-resume').addEventListener('click',()=>{currentResume=null;displayedVersionId=null;resumeSourceMetadata={};atsBaseline=null;atsImprovementStarted=false;renderResumePanel();});
  panel.querySelector('#print-resume').addEventListener('click',()=>window.print());
  panel.querySelector('#download-word').addEventListener('click',downloadResumeDocx);
  panel.querySelector('#download-ats').addEventListener('click',downloadAtsText);
  panel.querySelector('#improve-button').addEventListener('click',improveSummary);
  panel.querySelector('#ats-button').addEventListener('click',analyzeResume);
  panel.querySelector('#tailor-button').addEventListener('click',tailorResumeForJob);
  panel.querySelector('#ai-generate').addEventListener('click',generateResumeWithAI);
  panel.querySelector('#jobs-button').addEventListener('click',searchJobs);
  panel.querySelector('#upload-button').addEventListener('click',uploadAndParse);
  updatePreview();
}

function getResumeForm() {
  const form=app.querySelector('#resume-form'),data=new FormData(form),v=name=>String(data.get(name)||'').trim();
  const content={fullName:v('name'),email:v('email'),phone:v('phone'),location:v('contact'),targetTitle:v('targetTitle'),summary:v('summary'),skills:v('skills').split(/[,،]/).map(s=>s.trim()).filter(Boolean),education:parseLines(v('education'),['institution','degree','field','startDate','endDate','details']),experiences:parseLines(v('experiences'),['title','organization','startDate','endDate','description']),projects:parseLines(v('projects'),['name','description','url']),certificates:parseLines(v('certificates'),['name','issuer']),languages:parseLines(v('languages'),['name','proficiency']),sourceMetadata:resumeSourceMetadata};
  return {id:v('resume-id')||null,title:v('targetTitle')||'سيرتي الذاتية',language:v('language'),template:v('template'),content};
}

function updatePreview() {
  const root=app.querySelector('#resume-preview');if(!root)return;let data;try{data=getResumeForm();}catch{return;}const c=data.content;root.className=`resume-paper template-${data.template}`;root.lang=data.language;root.dir=data.language==='ar'?'rtl':'ltr';root.innerHTML=`<h1>${esc(c.fullName|| (uiLang==='ar'?'اسم الخريج':'Graduate name'))}</h1><p class="resume-contact">${[c.email,c.phone,c.location].filter(Boolean).map(esc).join(' · ')}</p><p><strong>${esc(c.targetTitle)}</strong></p>${c.summary?`<section><h2>${uiLang==='ar'?'الملخص المهني':'Professional Summary'}</h2><p>${esc(c.summary)}</p></section>`:''}${c.skills.length?`<section><h2>${uiLang==='ar'?'المهارات':'Skills'}</h2><p>${c.skills.map(esc).join(' · ')}</p></section>`:''}${renderPreviewRows('education',c.education)}${renderPreviewRows('experiences',c.experiences)}${renderPreviewRows('projects',c.projects)}${renderPreviewRows('certificates',c.certificates)}${renderPreviewRows('languages',c.languages)}`;
}
function renderPreviewRows(key,rows){if(!rows?.length)return'';const titles={education:uiLang==='ar'?'التعليم':'Education',experiences:uiLang==='ar'?'الخبرة والتدريب':'Experience',projects:uiLang==='ar'?'المشاريع':'Projects',certificates:uiLang==='ar'?'الشهادات':'Certificates',languages:uiLang==='ar'?'اللغات':'Languages'};return`<section><h2>${titles[key]}</h2><ul>${rows.map(row=>`<li><strong>${esc(row.title||row.institution||row.name||row.organization||'')}</strong>${row.organization&&row.title?` · ${esc(row.organization)}`:''}${row.degree?` · ${esc(row.degree)}`:''}${row.field?` · ${esc(row.field)}`:''}${row.issuer?` · ${esc(row.issuer)}`:''}${row.proficiency?` · ${esc(row.proficiency)}`:''}${row.description?`<br>${esc(row.description)}`:''}${row.details?`<br>${esc(row.details)}`:''}${row.url?`<br>${esc(row.url)}`:''}${row.startDate||row.endDate?`<br>${esc(row.startDate||'')} – ${esc(row.endDate||'')}`:''}</li>`).join('')}</ul></section>`;}

async function saveResume(event,changeSummary='تعديل السيرة',storagePath='') {
  event?.preventDefault?.();const form=app.querySelector('#resume-form');if(!form)return;const status=app.querySelector('#resume-status'),button=form.querySelector('[type=submit]');button.disabled=true;if(status){status.textContent=t('wait');status.className='status';}
  try{const item=getResumeForm();const attachedPath=storagePath||form.dataset.pendingStoragePath||'';const result=await requestApi('resumes',{resume:item,changeSummary,sourceStoragePath:attachedPath||null});currentResume=result.resume;displayedVersionId=null;form.dataset.pendingStoragePath='';pendingUploadPath='';await loadUserData();currentResume=resumes.find(resume=>resume.id===currentResume.id)||currentResume;renderResumePanel();notify(t('version'));return currentResume;}
  catch(error){if(status){status.textContent=error.message||'تعذر الحفظ';status.classList.add('error');}else notify(error.message,true);throw error;}
  finally{button.disabled=false;}
}

function downloadAtsText() {
  const {content,language}=getResumeForm();const labels=language==='ar'?{summary:'الملخص المهني',skills:'المهارات',education:'التعليم',experiences:'الخبرة',projects:'المشاريع',certificates:'الشهادات',languages:'اللغات'}:{summary:'PROFESSIONAL SUMMARY',skills:'SKILLS',education:'EDUCATION',experiences:'EXPERIENCE',projects:'PROJECTS',certificates:'CERTIFICATES',languages:'LANGUAGES'};
  let text=[content.fullName,content.email,content.phone,content.location,content.targetTitle,'',labels.summary,content.summary,'',labels.skills,content.skills.join(', ')];for(const key of ['experiences','education','projects','certificates','languages']){if(content[key].length){text.push('',labels[key]);for(const row of content[key])text.push(Object.values(row).filter(Boolean).join(' · '));}}
  const blob=new Blob(['\uFEFF',text.join('\n')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`resume-${content.language==='ar'?'ar':'en'}.txt`;link.click();URL.revokeObjectURL(url);
}

function downloadResumeDocx(){
  const {content,language}=getResumeForm();
  try{
    const bytes=createResumeDocx(content,language),blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=`resume-${language==='ar'?'ar':'en'}.docx`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(error){notify(uiLang==='ar'?'تعذر إنشاء ملف Word.':'Could not create the Word file.',true);}
}

async function improveSummary() {
  const resume=getResumeForm(),button=app.querySelector('#improve-button'),list=app.querySelector('#suggestion-list');
  const jobDescription=app.querySelector('#job-description').value.trim();
  if(!atsBaseline||atsBaseline.jobDescription!==jobDescription){notify(uiLang==='ar'?'حلّل السيرة أولًا واحفظ نتيجة ATS قبل طلب التحسين، حتى نقارن النسخة الأصلية بالنسخة المعدلة.':'Run ATS analysis first so the original score is recorded before improvements.',true);return;}
  if(!resume.content.summary&&!resume.content.experiences.some(item=>item.description)&&!resume.content.projects.some(item=>item.description)){notify(uiLang==='ar'?'أضف ملخصًا أو وصف خبرة أو مشروعًا أولًا.':'Add a summary, experience, or project description first.',true);return;}
  button.disabled=true;list.innerHTML='<span class="spinner"></span>';
  try{const result=await requestApi('resume-improve',{resume:resume.content,language:resume.language,jobDescription:app.querySelector('#job-description').value});lastSuggestions=result.suggestions||[];list.innerHTML=lastSuggestions.length?lastSuggestions.map((item,index)=>`<article class="suggestion" data-suggestion="${index}"><p class="help">${esc(item.target==='summary'?'الملخص المهني':item.target.replace(':', ' · ').replace(':description',''))}</p><p><del>${esc(item.original)}</del></p><p><ins>${esc(item.proposed)}</ins></p><p class="help">${esc(item.reason)}</p><button class="button button-primary" data-accept="${index}">قبول وحفظ نسخة</button> <button class="button button-outline" data-reject="${index}">رفض</button></article>`).join(''):`<p class="help">${esc(t('noAi'))}</p>`;list.querySelectorAll('[data-accept]').forEach(item=>item.addEventListener('click',()=>acceptSuggestion(Number(item.dataset.accept))));list.querySelectorAll('[data-reject]').forEach(item=>item.addEventListener('click',()=>item.closest('.suggestion').remove()));}
  catch(error){list.innerHTML=`<p class="status error">${esc(error.message)}</p>`;}finally{button.disabled=false;}
}
async function generateResumeWithAI(){
  if(currentResume){notify(uiLang==='ar'?'لإنشاء CV جديد، اضغط «إنشاء سيرة جديدة» أولًا حتى تبقى السيرة الحالية محفوظة.':'Choose “Create a resume” first so the saved resume stays untouched.',true);return;}
  const button=app.querySelector('#ai-generate'),status=app.querySelector('#resume-status');button.disabled=true;status.textContent=t('wait');status.className='status';
  const candidate={fullName:profile.full_name_ar||profile.full_name_en||'',fullNameAr:profile.full_name_ar||'',fullNameEn:profile.full_name_en||'',email:user.email||'',phone:profile.phone||'',location:[profile.city,profile.country].filter(Boolean).join('، '),major:profile.major||'',faculty:profile.faculty||'',campus:profile.campus||'',graduationYear:profile.graduation_year||'',targetTitle:profile.desired_job_type||'',summary:profile.professional_summary||'',skills:childRows.skills.map(item=>item.name),education:childRows.education.map(({institution,degree,field,start_date,end_date,details})=>({institution,degree,field,startDate:start_date,endDate:end_date,details})),experiences:childRows.experiences.map(({organization,title,location,start_date,end_date,description})=>({organization,title,location,startDate:start_date,endDate:end_date,description})),projects:childRows.projects,certificates:childRows.certificates,languages:childRows.languages,links:childRows.social};
  try{const result=await requestApi('resume-generate',{profile:candidate,language:uiLang});fillResumeForm(result.draft);status.textContent=uiLang==='ar'?'هذه مسودة للمراجعة. لا تُحفظ حتى تضغط «حفظ نسخة السيرة».':'Draft ready for review. It is not saved until you choose Save resume version.';status.className='status success';}
  catch(error){status.textContent=error.message||t('healthDown');status.className='status error';}
  finally{button.disabled=false;}
}

async function searchJobs(){
  const button=app.querySelector('#jobs-button'),result=app.querySelector('#jobs-result'),title=app.querySelector('#job-title').value.trim(),location=app.querySelector('#job-location').value.trim();
  if(!title||!location){result.innerHTML=`<p class="status error">${uiLang==='ar'?'اكتب المسمى أو المجال والمدينة أو «عن بُعد».':'Enter a role/field and a city or “remote”.'}</p>`;return;}
  button.disabled=true;button.textContent=t('searching');result.innerHTML='<span class="spinner"></span>';
  try{const resume=getResumeForm().content;const data=await requestApi('career-jobs',{title,location,resume,language:uiLang});result.innerHTML=`${data.results.map(item=>{let href='#';try{const url=new URL(item.url);if(['http:','https:'].includes(url.protocol))href=url.href;}catch{}return `<article class="suggestion"><div class="panel-head"><strong>${esc(item.title)}</strong><span class="pill">${esc(item.match||'')}</span></div><p>${esc(item.reason||item.snippet||'')}</p>${item.requirements?.length?`<p class="help">المتطلبات المذكورة: ${item.requirements.map(esc).join(' · ')}</p>`:''}<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${uiLang==='ar'?'فتح إعلان المصدر':'Open source listing'} ↗</a></article>`;}).join('')}<p class="help">${esc(data.notice||'')}</p>`;}
  catch(error){result.innerHTML=`<p class="status error">${esc(error.message||t('healthDown'))}</p>`;}
  finally{button.disabled=false;button.textContent=t('jobs');}
}
function applySuggestion(suggestion){
  const match=String(suggestion.target||'').match(/^(experience|project):(\d+):description$/);
  if(!match){const input=app.querySelector('[name="summary"]');if(!input?.value.includes(suggestion.original))return false;input.value=input.value.replace(suggestion.original,suggestion.proposed);return true;}
  const isExperience=match[1]==='experience',index=Number(match[2]),name=isExperience?'experiences':'projects',keys=isExperience?['title','organization','startDate','endDate','description']:['name','description','url','startDate','endDate'];
  const input=app.querySelector(`[name="${name}"]`),rows=parseLines(input?.value,keys);if(!input||!rows[index]?.description.includes(suggestion.original))return false;
  rows[index].description=rows[index].description.replace(suggestion.original,suggestion.proposed);input.value=serializeArray(rows,keys);return true;
}

async function acceptSuggestion(index){const suggestion=lastSuggestions[index];if(!suggestion)return;if(!applySuggestion(suggestion)){notify(uiLang==='ar'?'تغيّر النص الأصلي؛ أعد طلب التحسين.':'The original text changed. Request a new suggestion.',true);return;}atsImprovementStarted=true;updatePreview();try{await saveResume(null,`تحسين مقبول: ${suggestion.reason}`);}catch(error){notify(error.message||'تعذر حفظ النسخة',true);}}

async function analyzeResume(){const button=app.querySelector('#ats-button'),result=app.querySelector('#ats-result');button.disabled=true;result.innerHTML='<span class="spinner"></span>';try{const resume=getResumeForm(),jobDescription=app.querySelector('#job-description').value.trim();const sourceMetadata=resume.content.sourceMetadata||{};const analysis=await requestApi('ats-analyze',{resume:resume.content,jobDescription,sourceMetadata});let comparison='';if(!atsBaseline||atsBaseline.jobDescription!==jobDescription||!atsImprovementStarted){atsBaseline={score:analysis.score,jobDescription};atsImprovementStarted=false;comparison=`<p class="help">تم حفظ ${esc(jobDescription?'درجة ما قبل التحسين':'الدرجة الأساسية')}: ${analysis.score}/100. راجع النواقص، ثم اطلب التحسين واقبل ما يناسبك، وبعدها أعد التحليل للمقارنة.</p>`;}else{const delta=analysis.score-atsBaseline.score;comparison=`<p class="status ${delta>=0?'success':'error'}">قبل التحسين: ${atsBaseline.score}/100 · بعد التحليل: ${analysis.score}/100 · التغيير: ${delta>0?'+':''}${delta}</p>`;}
  const bars=analysis.dimensions;const labels={keywords:'الكلمات المفتاحية',skills:'تطابق المهارات',title:'تطابق المسمى',experience:'تطابق الخبرة',experienceYears:'سنوات الخبرة',education:'توافق التعليم',structure:'بنية السيرة',readability:'قراءة ATS',language:'توافق اللغة'};
  result.innerHTML=`<div class="score-card"><strong class="score-number">${analysis.score}<small>/100</small></strong><span>${esc(analysis.disclaimer)}</span></div>${comparison}<p class="help">توافق الوظيفة: ${analysis.jobMatchScore===null?'أدخل وصف وظيفة للحصول على المقارنة':`${analysis.jobMatchScore}/100`} · بنية السيرة: ${analysis.structureScore}/100 · قراءة ATS: ${analysis.readabilityScore}/100</p><div class="score-bars">${Object.entries(bars).map(([key,value])=>`<div class="score-row"><span>${esc(labels[key]||key)}</span><progress max="100" value="${value}"></progress><b>${value}</b></div>`).join('')}</div>${analysis.presentKeywords.length?`<p class="help">كلمات موجودة: ${analysis.presentKeywords.map(esc).join(' · ')}</p>`:''}${analysis.missingKeywords.length?`<p class="help">كلمات ناقصة (أضف فقط ما تثبته خبرتك): ${analysis.missingKeywords.map(esc).join(' · ')}</p>`:''}${analysis.missingSections.length?`<p class="help">أقسام ناقصة: ${analysis.missingSections.map(esc).join(' · ')}</p>`:''}${analysis.formattingIssues.concat(analysis.recommendations).map(item=>`<p class="help">• ${esc(item)}</p>`).join('')}`;
  }catch(error){result.innerHTML=`<p class="status error">${esc(error.message)}</p>`;}finally{button.disabled=false;}}

async function tailorResumeForJob(){const button=app.querySelector('#tailor-button'),status=app.querySelector('#tailor-status'),jobDescription=app.querySelector('#job-description').value.trim(),resume=getResumeForm();if(jobDescription.length<80){status.textContent=uiLang==='ar'?'أدخل وصف الوظيفة كاملًا (80 حرفًا على الأقل).':'Enter a full job description (at least 80 characters).';status.className='status error';return;}button.disabled=true;status.textContent=t('wait');status.className='status';try{if(!atsBaseline||atsBaseline.jobDescription!==jobDescription||!atsImprovementStarted){const before=await requestApi('ats-analyze',{resume:resume.content,jobDescription,sourceMetadata:resume.content.sourceMetadata||{}});atsBaseline={score:before.score,jobDescription};atsImprovementStarted=false;}const response=await requestApi('resume-tailor',{resume:resume.content,jobDescription,language:resume.language});currentResume=null;displayedVersionId=null;resumeSourceMetadata=response.draft.sourceMetadata||{};activeTab='resume';drawDashboard();fillResumeForm(response.draft);const copyStatus=app.querySelector('#resume-status');copyStatus.textContent=uiLang==='ar'?'مسودة نسخة مخصصة للمراجعة. اضغط «حفظ نسخة السيرة» لإنشائها مستقلّة؛ الأصل محفوظ.':'Tailored draft ready. Save it as a separate resume; the original remains intact.';copyStatus.className='status success';app.querySelector('#job-description').value=jobDescription;currentJobDescription=jobDescription;atsImprovementStarted=true;status.textContent=response.notice||'';status.className='status success';}catch(error){status.textContent=error.message||t('healthDown');status.className='status error';}finally{button.disabled=false;}}

async function uploadAndParse(){const file=app.querySelector('#resume-file').files[0],consent=app.querySelector('#ai-consent').checked,status=app.querySelector('#upload-status');if(!file){status.textContent='اختر ملف PDF أو DOCX أولًا.';status.className='status error';return;}if(!consent){status.textContent='الموافقة مطلوبة لإرسال النص إلى مزود الذكاء الاصطناعي.';status.className='status error';return;}
  const extension=file.name.split('.').pop().toLowerCase();const isPdf=extension==='pdf'&&(!file.type||file.type==='application/pdf');const isDocx=extension==='docx'&&(!file.type||file.type==='application/vnd.openxmlformats-officedocument.wordprocessingml.document'||file.type==='application/octet-stream');if(!isPdf&&!isDocx){status.textContent='نوع الملف غير مدعوم. استخدم PDF نصيًا أو DOCX.';status.className='status error';return;}if(file.size>10*1024*1024){status.textContent='الحد الأقصى لحجم الملف 10 MiB.';status.className='status error';return;}
  const button=app.querySelector('#upload-button');button.disabled=true;status.textContent='رفع الملف الخاص ثم استخراج النص…';status.className='status';
  try{const safeName=file.name.replace(/[^\p{L}\p{N}._-]+/gu,'-').slice(-100),path=`${user.id}/${crypto.randomUUID()}-${safeName}`,contentType=isPdf?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document';const {error}=await supabase.storage.from('graduate-resumes').upload(path,file,{contentType,upsert:false});if(error)throw error;pendingUploadPath=path;
    const extracted=isPdf?await extractPdf(file):await extractDocx(file),text=extracted.text,sourceMetadata={...extracted.metadata,textLength:text.trim().length};if(text.trim().length<80)throw new Error('لم يُستخرج نص كافٍ. قد يكون PDF ممسوحًا ضوئيًا؛ لم يُحفظ أي حقل.');
    status.textContent='جارٍ تنظيم النص. لم تُحفظ الحقول المستخرجة بعد.';const parsed=await requestApi('resume-parse',{text,language:uiLang,sourceMetadata});pendingExtracted=parsed.extracted;showExtractionReview(parsed.extracted,parsed.sourceMetadata);status.textContent='اكتمل الاستخراج. راجع الحقول ثم أكدها.';status.classList.add('success');
  }catch(error){status.textContent=error.message||'تعذر استخراج السيرة';status.classList.add('error');if(pendingUploadPath){await supabase.storage.from('graduate-resumes').remove([pendingUploadPath]);pendingUploadPath='';}}
  finally{button.disabled=false;}}

async function extractPdf(file){const pdfjs=await import('https://esm.sh/pdfjs-dist@4.10.38?bundle');pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';const data=await file.arrayBuffer(),pdf=await pdfjs.getDocument({data}).promise;let text='',hasImages=false,columnSignals=0;for(let pageNum=1;pageNum<=pdf.numPages;pageNum++){const page=await pdf.getPage(pageNum),content=await page.getTextContent(),operatorList=await page.getOperatorList();text+=content.items.map(item=>item.str).join(' ')+'\n';const imageOps=[pdfjs.OPS.paintImageXObject,pdfjs.OPS.paintInlineImageXObject,pdfjs.OPS.paintImageMaskXObject];hasImages=hasImages||operatorList.fnArray.some(op=>imageOps.includes(op));const rows=new Map();for(const item of content.items){if(!item.str?.trim())continue;const y=Math.round(item.transform?.[5]||0),xs=rows.get(y)||[];xs.push(item.transform?.[4]||0);rows.set(y,xs);}for(const xs of rows.values()){const sorted=xs.sort((a,b)=>a-b);if(sorted.some((x,index)=>index>0&&x-sorted[index-1]>120))columnSignals++;}}return{text,metadata:{extractable:text.trim().length>=80,hasImages,hasTables:false,possibleColumns:columnSignals>=3,pageCount:pdf.numPages}};}
async function extractDocx(file){const mammoth=await import('https://esm.sh/mammoth@1.9.0?bundle'),arrayBuffer=await file.arrayBuffer();const[result,html]=await Promise.all([mammoth.extractRawText({arrayBuffer}),mammoth.convertToHtml({arrayBuffer})]);return{text:result.value||'',metadata:{extractable:(result.value||'').trim().length>=80,hasImages:/<img\b/i.test(html.value),hasTables:/<table\b/i.test(html.value),possibleColumns:false,pageCount:null}};}

function showExtractionReview(extracted,sourceMetadata={}){const box=app.querySelector('#extraction-review');box.innerHTML=`<div class="section-label">${uiLang==='ar'?'راجع وعدّل المعلومات المستخرجة':'Review and edit extracted information'}</div><p class="help">${t('privateNotice')} · ${uiLang==='ar'?`النص المستخرج: ${sourceMetadata.textLength||0} حرف، الصفحات: ${sourceMetadata.pageCount??'غير محدد'}`:`Extracted text: ${sourceMetadata.textLength||0} characters, pages: ${sourceMetadata.pageCount??'unknown'}`}</p><div class="field"><label for="extracted-json">JSON</label><textarea id="extracted-json" rows="14" class="ltr">${esc(JSON.stringify(extracted,null,2))}</textarea></div><div class="form-actions"><button class="button button-primary" id="confirm-extraction">${t('confirm')}</button><button class="button button-danger" id="cancel-extraction">${t('discard')}</button><span id="confirm-status" class="status"></span></div>`;
  box.querySelector('#confirm-extraction').addEventListener('click',async()=>{const status=box.querySelector('#confirm-status');try{const confirmed=JSON.parse(box.querySelector('#extracted-json').value);const content=normalizeContent(confirmed);content.fullName=confirmed.fullName||confirmed.full_name_ar||content.fullName;content.summary=confirmed.summary||content.summary;content.targetTitle=confirmed.targetTitle||content.targetTitle;content.skills=confirmed.skills||content.skills;content.education=confirmed.education||content.education;content.experiences=confirmed.experiences||content.experiences;content.projects=confirmed.projects||content.projects;content.certificates=confirmed.certificates||content.certificates;content.languages=confirmed.languages||content.languages;content.sourceMetadata=sourceMetadata;currentResume=null;pendingExtracted=null;atsBaseline=null;activeTab='resume';drawDashboard();fillResumeForm(content,pendingUploadPath);status.textContent='';}catch(error){status.textContent=error.message||'تحقق من البيانات';status.className='status error';}});
  box.querySelector('#cancel-extraction').addEventListener('click',async()=>{if(pendingUploadPath)await supabase.storage.from('graduate-resumes').remove([pendingUploadPath]);pendingUploadPath='';pendingExtracted=null;box.innerHTML='';});
}

function fillResumeForm(content,storagePath=''){const form=app.querySelector('#resume-form');if(!form)return;resumeSourceMetadata=content.sourceMetadata||{};const assignments={name:content.fullName,email:content.email,phone:content.phone,contact:content.location,targetTitle:content.targetTitle,summary:content.summary,skills:Array.isArray(content.skills)?content.skills.join(', '):content.skills,education:serializeArray(content.education,['institution','degree','field','startDate','endDate','details']),experiences:serializeArray(content.experiences,['title','organization','startDate','endDate','description']),projects:serializeArray(content.projects,['name','description','url']),certificates:serializeArray(content.certificates,['name','issuer']),languages:serializeArray(content.languages,['name','proficiency'])};for(const [key,value]of Object.entries(assignments)){const input=form.elements.namedItem(key);if(input)input.value=value||'';}updatePreview();form.dataset.pendingStoragePath=storagePath;form.querySelector('#resume-status').textContent='بعد مراجعة جميع الحقول، اضغط «حفظ نسخة السيرة» لإتمام التأكيد.';}

logoutButton.addEventListener('click',async()=>{logoutButton.disabled=true;const {error}=await supabase.auth.signOut();logoutButton.disabled=false;if(error)notify(error.message,true);else{session=null;user=null;currentResume=null;renderAuth();}});
languageButton.addEventListener('click',()=>setLanguage(uiLang==='ar'?'en':'ar'));
initialize();
