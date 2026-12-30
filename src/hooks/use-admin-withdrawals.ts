import {useCallback,useEffect,useRef,useState} from 'react';
import {getAdminWithdrawals,type AdminWithdrawal,type WithdrawalPage,type WithdrawalQuery} from '../services/admin-withdrawals';

export function useAdminWithdrawals(query:WithdrawalQuery,enabled:boolean){
 const [revision,setRevision]=useState(0),[result,setResult]=useState<{key:string;data:WithdrawalPage|null;error:string}|null>(null);
 const mutations=useRef(0);
 const key=JSON.stringify(query);
 useEffect(()=>{
  if(!enabled)return;const scope=new AbortController();let running=false;
  async function load(){
   if(running)return;running=true;const version=mutations.current;
   try{const data=await getAdminWithdrawals(query,scope.signal);if(!scope.signal.aborted&&version===mutations.current)setResult({key,data,error:''});}
   catch(error){if(!scope.signal.aborted&&version===mutations.current)setResult(previous=>({key,data:previous?.key===key?previous.data:null,error:error instanceof Error?error.message:'Chưa tải được yêu cầu rút tiền.'}));}
   finally{running=false;}
  }
  const timer=setTimeout(()=>void load(),250),poll=setInterval(()=>void load(),20000);
  return()=>{clearTimeout(timer);clearInterval(poll);scope.abort();};
 },[query,key,enabled,revision]);
 const current=result?.key===key?result:null;
 const reload=useCallback(()=>setRevision(value=>value+1),[]);
 const updateRequest=useCallback((row:AdminWithdrawal)=>{
  mutations.current++;
  setResult(previous=>{
   if(previous?.key!==key||!previous.data)return previous;
   const visible=!query.status||query.status===row.status;
   const items=previous.data.items.flatMap(item=>item.id!==row.id?[item]:visible?[row]:[]);
   return {...previous,error:'',data:{...previous.data,items,totalCount:previous.data.totalCount-(previous.data.items.length-items.length)}};
  });
  setRevision(value=>value+1);
 },[key,query.status]);
 return {data:current?.data??null,error:current?.error??'',loading:enabled&&!current,reload,updateRequest};
}
