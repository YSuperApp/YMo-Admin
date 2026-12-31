// All APIs are intercepted. This test never changes real wallet balances.
const {chromium}=require(process.env.YMO_PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const origin=process.env.YMO_ADMIN_BROWSER_ORIGIN||'http://localhost:8111';
const id='11111111-1111-4111-8111-111111111111',trip='33333333-3333-4333-8333-333333333333',at='2026-12-31T08:00:00Z';
const user={id,email:'wallet@example.test',fullName:'Quản trị hệ thống',avatarUrl:null,employeeCode:'AD01',isSuperAdmin:true,roleCode:'SUPER_ADMIN',roleName:'Super Admin',departmentName:'Quản trị',permissions:[]};
const entry={id,sequence:'1',type:'PlatformFee',balanceChange:'15000',tripHeldChange:'0',balanceAfter:'15000',tripHeldBalanceAfter:'0',tripId:trip,tripCode:'YMO-123',tripPaymentId:null,driverWalletTransactionId:id,description:'Thu phí nền tảng chuyến #YMO-123.',createdAt:at};
(async()=>{
 fs.mkdirSync('.expo/system-wallet',{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const width of [390,768,1440]){
  const context=await browser.newContext({viewport:{width,height:1000}}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));let fail=false,denied=false,many=false;
  await context.route('**/api/admin/**',route=>{
   const request=route.request(),url=new URL(request.url());
   const headers={'access-control-allow-origin':origin,'access-control-allow-credentials':'true','access-control-allow-methods':'GET,OPTIONS','access-control-allow-headers':'content-type,x-ymo-admin-client','content-type':'application/json'};
   const reply=(value,status=200)=>route.fulfill({status,headers,body:JSON.stringify(value)});
   if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});
   assert.equal(request.method(),'GET');
   if(url.pathname.endsWith('/auth/me'))return reply({user:{...user,isSuperAdmin:!denied},expiresAt:'2099-01-01T00:00:00Z'});
   assert(url.pathname.endsWith('/system-wallet'));assert(!denied,'unauthorized user must not fetch wallet');
   if(fail)return reply({message:'Không tải được ví hệ thống.'},500);
   const empty=url.searchParams.get('type')==='CustomerRefund';
   return reply({balance:'15000',tripHeldBalance:'0',totalPlatformFees:'15000',updatedAt:at,page:Number(url.searchParams.get('page')||1),pageSize:Number(url.searchParams.get('pageSize')||20),totalCount:empty?0:many?128:1,items:empty?[]:[entry]});
  });
  await page.goto(origin+'/system-wallet',{waitUntil:'networkidle'});
  await page.getByRole('heading',{name:'Ví admin',exact:true}).waitFor();await page.getByText('YMO-123',{exact:true}).waitFor();
  const summaries=page.getByTestId('financial-summaries');
  assert.equal(await summaries.getByText('Tiền chuyến tạm giữ',{exact:true}).count(),0);
  assert.equal(await summaries.getByText('Tổng phí nền tảng đã thu',{exact:true}).count(),0);
  await summaries.getByText('Số dư ví hệ thống',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Nạp tiền vào ví',exact:true}).click();await page.getByRole('heading',{name:'Nạp tiền vào ví',exact:true}).waitFor();
  await page.getByText(/Chưa có giao dịch nào được thực hiện/).waitFor();await page.getByRole('button',{name:'Đã hiểu',exact:true}).click();
  await page.getByRole('button',{name:'Rút tiền khỏi ví',exact:true}).click();await page.getByRole('heading',{name:'Rút tiền khỏi ví',exact:true}).waitFor();await page.getByRole('button',{name:'Đã hiểu',exact:true}).click();
  await page.getByLabel('Trạng thái giao dịch',{exact:true}).selectOption('posted');await page.getByText('YMO-123',{exact:true}).waitFor();
  await page.getByLabel('Thời gian giao dịch',{exact:true}).selectOption('today');await page.getByText('Giao dịch trong khoảng đã chọn, theo múi giờ Việt Nam.',{exact:true}).waitFor();
  await page.getByLabel('Thời gian giao dịch',{exact:true}).selectOption('all');await page.getByText('YMO-123',{exact:true}).waitFor();
  assert(await page.getByRole('button',{name:'Trang trước',exact:true}).isDisabled());
  assert(await page.getByRole('button',{name:'Trang sau',exact:true}).isDisabled());
  if(width>=1024)assert(await page.getByRole('button',{name:'Ví admin',exact:true}).isVisible());
  await page.getByLabel('Loại giao dịch',{exact:true}).selectOption('CustomerRefund');await page.getByText('Chưa có giao dịch',{exact:true}).waitFor();
  await page.getByLabel('Loại giao dịch',{exact:true}).selectOption('PlatformFee');await page.getByText('YMO-123',{exact:true}).waitFor();
  fail=true;await page.getByRole('button',{name:'Tải lại',exact:true}).click();await page.getByRole('button',{name:'Thử lại',exact:true}).waitFor();
  fail=false;await page.getByRole('button',{name:'Thử lại',exact:true}).click();await page.getByText('YMO-123',{exact:true}).waitFor();
  assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  const bounds=await page.getByRole('heading',{name:'Ví admin',level:1,exact:true}).boundingBox();assert(bounds.x>=0,'wallet title must not be horizontally clipped');
  await page.screenshot({path:`.expo/system-wallet/wallet-${width}.png`,fullPage:true});assert.deepEqual(errors,[]);
  many=true;await page.getByRole('button',{name:'Tải lại',exact:true}).click();await page.getByText('Hiển thị 1 – 1 trên 128 giao dịch',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Trang sau',exact:true}).click();await page.getByText('Hiển thị 21 – 21 trên 128 giao dịch',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Trang 1',exact:true}).click();await page.getByText('Hiển thị 1 – 1 trên 128 giao dịch',{exact:true}).waitFor();
  denied=true;await page.reload({waitUntil:'networkidle'});await page.getByText('Bạn chưa có quyền xem ví hệ thống.',{exact:true}).waitFor();
  console.log(`wallet ${width}: passed`);await context.close();
 }}finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
