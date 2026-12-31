import {useEffect,useState} from 'react';
import {listServiceRequests,type RequestType,type ServiceRequestPage,type ServiceRequestQuery} from '../services/admin-service-requests';

export function useServiceRequests(type:RequestType,query:ServiceRequestQuery,allowed:boolean){
 const [data,setData]=useState<ServiceRequestPage|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState(''),[revision,setRevision]=useState(0);
 useEffect(()=>{
  if(!allowed)return;
  const controller=new AbortController();
  const timer=setTimeout(()=>{setLoading(true);setError('');setData(null);void listServiceRequests(type,query,controller.signal).then(page=>{if(!controller.signal.aborted)setData(page);}).catch(failure=>{if(!controller.signal.aborted)setError(failure instanceof Error?failure.message:'Không tải được yêu cầu.');}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});},200);
  return()=>{clearTimeout(timer);controller.abort();};
 },[type,query,allowed,revision]);
 return {data,loading,error,reload:()=>setRevision(x=>x+1)};
}
