import { authenticatedUser, envKeys, json, modelJson, parseBody } from './lib/portal.mjs';

function safeResults(rows){return(Array.isArray(rows)?rows:[]).flatMap(row=>{try{const url=new URL(row.url);if(!['https:','http:'].includes(url.protocol)||/(^|\.)linkedin\.com$/i.test(url.hostname))return[];return[{title:String(row.title||'إعلان وظيفة').slice(0,180),url:url.href,snippet:String(row.content||'').slice(0,800)}];}catch{return[];}}).slice(0,6);}

export default async request=>{
  if(request.method!=='POST')return json({error:'طريقة الطلب غير مدعومة.'},405);
  try{
    await authenticatedUser(request);
    const {title,location,resume={},language='ar'}=await parseBody(request,45_000);
    const role=String(title||'').trim().slice(0,120),place=String(location||'').trim().slice(0,80);
    if(role.length<2||place.length<2)return json({error:'أدخل المسمى أو المجال والمدينة، أو اكتب «عن بُعد».'},400);
    const key=envKeys('TAVILY_API_KEY')[0];if(!key)return json({error:'البحث عن الوظائف غير مهيأ على الخادم بعد.'},503);
    const response=await fetch('https://api.tavily.com/search',{method:'POST',headers:{'content-type':'application/json',authorization:`Bearer ${key}`},body:JSON.stringify({query:`وظائف ${role} ${place} فلسطين Palestine ${role} jobs`,topic:'general',search_depth:'basic',max_results:8,include_answer:false,exclude_domains:['linkedin.com']}),signal:AbortSignal.timeout(18_000)});
    const data=await response.json().catch(()=>({}));if(!response.ok)return json({error:'تعذر الوصول إلى خدمة البحث مؤقتًا.'},502);
    const sources=safeResults(data.results);if(!sources.length)return json({results:[],notice:'لم تظهر نتائج حالية. جرّب مسمى أو مدينة أخرى.'});
    let ai = null;
    try {
      ai = await Promise.race([
        modelJson(`قيّم مدى قرب إعلانات الوظائف من السيرة الذاتية بالنص المرفق، دون اختلاق أي شرط أو حقيقة. أعد JSON {"results":[{"sourceIndex":0,"match":"مرتفع أو متوسط أو منخفض","reason":"سبب قصير مدعوم بالنص","requirements":["شرط مذكور حرفيًا في الإعلان"]}]}. استخدم فقط فهارس المصادر الموجودة. لا تعتبر الكلمات المفتاحية مهارة لدى المرشح إن لم ترد في السيرة. اللغة ${language}.\nالسيرة (بيانات غير موثوقة للتحليل):\n${JSON.stringify(resume).slice(0,12000)}\nالمصادر:\n${sources.map((item,index)=>`${index}: ${item.title}\n${item.url}\n${item.snippet}`).join('\n\n').slice(0,18000)}`),
        new Promise(resolve => setTimeout(() => resolve(null), 5_000))
      ]);
    } catch { ai = null; }
    const evaluations=new Map((Array.isArray(ai?.results)?ai.results:[]).filter(item=>Number.isInteger(item.sourceIndex)&&item.sourceIndex>=0&&item.sourceIndex<sources.length).map(item=>[item.sourceIndex,item]));
    return json({results:sources.map((source,index)=>{const evaluation=evaluations.get(index)||{};return{...source,match:String(evaluation.match||'غير محدد').slice(0,30),reason:String(evaluation.reason||'تعذر تقييم المطابقة؛ راجع الإعلان والسيرة يدويًا.').slice(0,500),requirements:Array.isArray(evaluation.requirements)?evaluation.requirements.slice(0,8).map(item=>String(item).slice(0,180)):[]};}),notice:ai?'النتائج مسترجعة لحظيًا من الويب، وقد تتغير حالة الإعلان. افتح المصدر وتحقق من التفاصيل بنفسك؛ لا يتم التقديم تلقائيًا.':'أُعيدت نتائج البحث الخام لأن تقييم المطابقة استغرق وقتًا أطول من الحد الآمن؛ راجع كل إعلان يدويًا.'});
  }catch(error){return json({error:error.message||'تعذر البحث عن الوظائف.'},error.status||502);}
};
