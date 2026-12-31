import {useEffect,useState} from 'react';
import type {Range} from '../../constants/dashboard';
import {getAdminFinance,type AdminFinance} from '../../services/admin-finance';
import type {FinanceTab} from './finance-model';

export type FinanceData={overview:Pick<AdminFinance,'fromDate'|'toDate'|'metrics'|'chart'>|null;wallet:AdminFinance['wallet']|null;withdrawals:AdminFinance['withdrawals']|null;counts:AdminFinance['withdrawalCounts']|null;summary:AdminFinance|null};
const empty:FinanceData={overview:null,wallet:null,withdrawals:null,counts:null,summary:null};
export function useFinance(range:Range,tab:FinanceTab,allowed:boolean){
 const [state,setState]=useState<{data:FinanceData;loading:boolean;errors:string[]}>({data:empty,loading:true,errors:[]}),[revision,setRevision]=useState(0);
 const refunds=tab==='refunds';
 useEffect(()=>{
  if(!allowed)return;
  const scope=new AbortController();
  const timer=setTimeout(()=>{
   setState({data:empty,loading:true,errors:[]});
   getAdminFinance(range,refunds,scope.signal).then(summary=>{if(!scope.signal.aborted)setState({data:{summary,overview:summary,wallet:summary.wallet,withdrawals:summary.withdrawals,counts:summary.withdrawalCounts},loading:false,errors:[]});})
    .catch(reason=>{if(!scope.signal.aborted)setState({data:empty,loading:false,errors:[reason instanceof Error?reason.message:'Không tải được tài chính.']});});
  },0);
  return()=>{clearTimeout(timer);scope.abort();};
 },[allowed,range,refunds,revision]);
 return {...state,reload:()=>setRevision(value=>value+1)};
}
