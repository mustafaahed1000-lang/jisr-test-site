import { envConfig, envKeys, geminiConfigurations, json, modelText } from './lib/portal.mjs';

let cached = null;
let cachedAt = 0;
const CACHE_MS = 20_000;
const timeoutSignal = () => AbortSignal.timeout(8_000);

async function checkAi() {
  const configured=geminiConfigurations().length||envKeys('HUGGINGFACE_API_KEYS').length
    ||process.env.OPENAI_API_KEY||process.env.MISTRAL_API_KEY||process.env.DASHSCOPE_API_KEY||process.env.RIVER_API_KEY;
  if(!configured)return 'not_configured';
  try{await modelText('Reply with the single word OK.',[{role:'user',content:'Reply with the single word OK.'}],{maxTokens:3});return 'online';}
  catch{return 'temporarily_unavailable';}
}

async function checkSupabase() {
  const {supabaseUrl,supabaseAnonKey}=envConfig();
  if(!supabaseUrl||!supabaseAnonKey)return 'not_configured';
  try{
    const response=await fetch(`${supabaseUrl.replace(/\/$/,'')}/auth/v1/settings`,{headers:{apikey:supabaseAnonKey},signal:timeoutSignal()});
    return response.ok?'online':'temporarily_unavailable';
  }catch{return 'temporarily_unavailable';}
}

async function checkTavily() {
  const key=envKeys('TAVILY_API_KEY')[0];
  if(!key)return 'not_configured';
  try{
    const response=await fetch('https://api.tavily.com/search',{method:'POST',headers:{'content-type':'application/json',authorization:`Bearer ${key}`},body:JSON.stringify({query:'QOU Open University Palestine',search_depth:'basic',max_results:1,include_answer:false}),signal:timeoutSignal()});
    if(!response.ok)return 'temporarily_unavailable';
    const data=await response.json().catch(()=>null);
    return data&&Array.isArray(data.results)?'online':'temporarily_unavailable';
  }catch{return 'temporarily_unavailable';}
}

export default async request=>{
  if(request.method!=='GET')return json({error:'Method not allowed.'},405);
  if(cached&&Date.now()-cachedAt<CACHE_MS)return json(cached);
  const [ai,supabase,jobSearch]=await Promise.all([checkAi(),checkSupabase(),checkTavily()]);
  cached={ai:{status:ai},supabase:{status:supabase},jobSearch:{status:jobSearch},checkedAt:new Date().toISOString()};cachedAt=Date.now();
  return json(cached);
};

export const __test={checkAi,checkSupabase,checkTavily,resetCache(){cached=null;cachedAt=0;}};

