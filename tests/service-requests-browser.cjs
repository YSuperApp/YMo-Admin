// All admin APIs are intercepted; never writes to the real backend.
const {chromium}=require(process.env.YMO_PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const origin=process.env.YMO_ADMIN_BROWSER_ORIGIN||'http://localhost:8111';
const id='11111111-1111-4111-8111-111111111111',actor='22222222-2222-4222-8222-222222222222';
const time='2026-12-31T03:00:00Z';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aG38AAAAASUVORK5CYII=','base64');
const user={id:actor,email:'fixture@example.test',fullName:'Nhân viên hỗ trợ',avatarUrl:null,employeeCode:'CS01',isSuperAdmin:false,roleCode:'SUPPORT_STAFF',roleName:'Chăm sóc khách hàng',departmentName:'Chăm sóc khách hàng',permissions:['support.manage','complaints.manage']};
const session={user,expiresAt:'2099-01-01T00:00:00Z'};
(async()=>{
 fs.mkdirSync('.expo/service-requests',{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const type of ['support','complaint'])for(const width of [390,1440]){
   const context=await browser.newContext({viewport:{width,height:950}}),page=await context.newPage(),errors=[],calls=[];page.setDefaultTimeout(15000);page.on('pageerror',error=>errors.push(error.message));
   const row={id,requestType:type,senderType:'driver',senderName:'Nguyễn Minh Hoàng',tripId:null,tripCode:null,topic:type==='support'?'payment-help':'driver',status:'pending',assignedAdminId:null,assignedAdminName:null,version:'1',createdAt:time,updatedAt:time,resolvedAt:null};
   let resolution='';const history=[];
   const detail=()=>({request:{...row},content:type==='support'?'Nhờ hỗ trợ kiểm tra cước phí chuyến đi.':'Tôi muốn phản ánh thái độ của tài xế.',attachments:[{type:'image',storageKey:`service-requests/${id}/proof.png`,fileName:'minh-chung.png',contentType:'image/png',sizeBytes:png.length}],resolution,history:[...history]});
   await context.route('**/api/admin/**',async route=>{
    const req=route.request(),url=new URL(req.url()),path=url.pathname;
    const reply=(data,status=200)=>route.fulfill({status,headers:{'access-control-allow-origin':origin,'access-control-allow-credentials':'true','content-type':'application/json'},body:JSON.stringify(data)});
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':origin,'access-control-allow-credentials':'true','access-control-allow-methods':'GET,POST,PATCH,OPTIONS','access-control-allow-headers':'content-type,x-ymo-admin-client'}});
    if(path.endsWith('/auth/me'))return reply(session);
    assert(path.startsWith('/api/admin/service-requests/'+type),'request type must match the module');
    if(path.endsWith('/attachments/0'))return route.fulfill({status:200,contentType:'image/png',headers:{'access-control-allow-origin':origin,'access-control-allow-credentials':'true'},body:png});
    if(path.endsWith('/assignees'))throw Error('The accept/resolve workflow must not request manual assignees');
    if(req.method()==='POST'){
     const input=req.postDataJSON();assert.equal(input.expectedVersion,row.version);calls.push('claim');row.status='processing';row.assignedAdminId=actor;row.assignedAdminName=user.fullName;row.version=String(Number(row.version)+1);history.unshift({action:'service-request.claimed',actorName:user.fullName,note:'',createdAt:time});return reply(detail());
    }
    if(req.method()==='PATCH'){
     const input=req.postDataJSON();assert.equal(input.expectedVersion,row.version);assert.equal(input.status,'resolved');assert(input.resolution.trim());assert.equal(input.assignedAdminId,undefined);calls.push(input.status);row.status=input.status;resolution=input.resolution;row.version=String(Number(row.version)+1);row.resolvedAt=time;history.unshift({action:'service-request.'+row.status,actorName:user.fullName,note:resolution,createdAt:time});return reply(detail());
    }
    if(path.endsWith('/'+id))return reply(detail());
    const match=(!url.searchParams.get('status')||url.searchParams.get('status')===row.status)&&(!url.searchParams.get('senderType')||url.searchParams.get('senderType')===row.senderType);
    return reply({items:match?[{...row}]:[],page:1,pageSize:20,totalCount:match?1:0,pendingCount:row.status==='pending'?1:0,processingCount:row.status==='processing'?1:0,resolvedCount:row.status==='resolved'?1:0,rejectedCount:row.status==='rejected'?1:0});
   });
   await page.goto(origin+(type==='support'?'/support':'/complaints'),{waitUntil:'networkidle'});
   await page.getByRole('heading',{name:type==='support'?'Hỗ trợ':'Khiếu nại',exact:true}).waitFor();
   const listRow=page.getByTestId('service-request-'+id);
   await listRow.getByRole('button',{name:'Tiếp nhận',exact:true}).waitFor();assert.equal(await listRow.getByRole('button',{name:'Xem chi tiết',exact:true}).count(),0);
   await listRow.getByRole('button',{name:'Tiếp nhận',exact:true}).click();
   await page.getByRole('heading',{name:type==='support'?'Chi tiết hỗ trợ':'Chi tiết khiếu nại',exact:true}).waitFor();
   assert(await page.getByRole('button',{name:'Xác nhận đã xử lý',exact:true}).isDisabled());assert.equal(await page.getByText('Phân công nhân viên',{exact:true}).count(),0);
   await page.getByRole('button',{name:'Đóng',exact:true}).click();
   await listRow.getByRole('button',{name:'Xem chi tiết',exact:true}).waitFor();assert.equal(await listRow.getByRole('button',{name:'Tiếp nhận',exact:true}).count(),0);await listRow.getByText('Đang xử lý',{exact:true}).waitFor();
   await listRow.getByRole('button',{name:'Xem chi tiết',exact:true}).click();
   await page.getByRole('img',{name:'minh-chung.png',exact:true}).waitFor();
   await page.getByRole('textbox',{name:'Nội dung xử lý',exact:true}).fill('   ');assert(await page.getByRole('button',{name:'Xác nhận đã xử lý',exact:true}).isDisabled());
   await page.getByRole('textbox',{name:'Nội dung xử lý',exact:true}).fill('Đã xác minh thông tin và hỗ trợ hoàn tất.');
   await page.getByRole('button',{name:'Xác nhận đã xử lý',exact:true}).click();
   await page.getByText('Đã xác nhận xử lý yêu cầu.',{exact:true}).waitFor();
   assert.deepEqual(calls,['claim','resolved']);
   await page.evaluate(()=>Promise.all(document.getAnimations().filter(animation=>animation.playState==='running'&&animation.effect?.getTiming().iterations!==Infinity).map(animation=>animation.finished.catch(()=>{}))));
   await page.screenshot({path:`.expo/service-requests/${type}-${width}-detail.png`,fullPage:true});
   await page.getByRole('button',{name:'Đóng',exact:true}).click();
   await listRow.getByText('Đã xử lý',{exact:true}).waitFor();await listRow.getByRole('button',{name:'Xem chi tiết',exact:true}).waitFor();assert.equal(await listRow.getByRole('button',{name:'Tiếp nhận',exact:true}).count(),0);
   assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
   await page.screenshot({path:`.expo/service-requests/${type}-${width}-list.png`,fullPage:true});
   assert.deepEqual(errors,[]);console.log(`${type} ${width}: passed`);await context.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
