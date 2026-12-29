import {contractPrintHtml} from './driver-model';

export function printDriverContract(content:string){
 if(!content.trim())throw Error('Soạn nội dung hợp đồng trước khi in.');
 const frame=document.createElement('iframe');frame.style.position='fixed';frame.style.width='0';frame.style.height='0';frame.style.border='0';
 frame.title='Bản in hợp đồng tài xế';frame.srcdoc=contractPrintHtml(content);frame.onload=()=>{frame.contentWindow?.focus();frame.contentWindow?.print();};document.body.appendChild(frame);setTimeout(()=>frame.remove(),60000);
}
