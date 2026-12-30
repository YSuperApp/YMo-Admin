import {useCallback,useEffect,useState} from 'react';
import {getConsultations,type ConsultationPage,type ConsultationQuery} from '../services/admin-consultations';

export function useAdminConsultations(query:ConsultationQuery,enabled:boolean){
 const [revision,setRevision]=useState(0);
 const [result,setResult]=useState<{key:string;data:ConsultationPage|null;error:string}|null>(null);
 const key=JSON.stringify(query);
 useEffect(()=>{
  if(!enabled)return;
  const scope=new AbortController(); let running=false;
  async function load(){
   if(running)return; running=true;
   try {const data=await getConsultations(query,scope.signal);if(!scope.signal.aborted)setResult({key,data,error:''});}
   catch(error){if(!scope.signal.aborted)setResult(previous=>({key,data:previous?.key===key?previous.data:null,error:error instanceof Error?error.message:'Chưa tải được yêu cầu tư vấn.'}));}
   finally{running=false;}
  }
  const timer=setTimeout(()=>void load(),250);
  const poll=setInterval(()=>void load(),20000);
  return()=>{clearTimeout(timer);clearInterval(poll);scope.abort();};
 },[query,key,enabled,revision]);
 const current=result?.key===key?result:null;
 const reload=useCallback(()=>setRevision(value=>value+1),[]);
 return {data:current?.data??null,error:current?.error??'',loading:enabled&&!current,reload};
}
