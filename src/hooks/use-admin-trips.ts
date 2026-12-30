import {useCallback,useEffect,useState} from 'react';
import {getAdminTrips,type AdminTripPage,type AdminTripQuery} from '../services/admin-trips';

export function useAdminTrips(query:AdminTripQuery,enabled:boolean){
 const [revision,setRevision]=useState(0);
 const [result,setResult]=useState<{key:string;data:AdminTripPage|null;error:string}|null>(null);
 const key=JSON.stringify([query,revision]);
 useEffect(()=>{
  if(!enabled)return;
  const scope=new AbortController();
  const timer=setTimeout(()=>{void getAdminTrips(query,scope.signal).then(data=>{if(!scope.signal.aborted)setResult({key,data,error:''});}).catch(failure=>{if(!scope.signal.aborted)setResult({key,data:null,error:failure instanceof Error?failure.message:'Chưa tải được chuyến xe.'});});},250);
  return()=>{clearTimeout(timer);scope.abort();};
 },[key,enabled,query]);
 const current=result?.key===key?result:null;
 const reload=useCallback(()=>setRevision(value=>value+1),[]);
 return {data:current?.data??null,error:current?.error??'',loading:enabled&&!current,reload};
}
