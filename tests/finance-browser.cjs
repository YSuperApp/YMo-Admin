// Synthetic API fixtures only; all requests intercepted, no production financial writes.
const {chromium}=require(process.env.YMO_PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const origin=process.env.YMO_ADMIN_BROWSER_ORIGIN||'http://localhost:8111';
const id='11111111-1111-4111-8111-111111111111',refundId='22222222-2222-4222-8222-222222222222',trip='33333333-3333-4333-8333-333333333333',at='2026-12-31T08:00:00Z';
const user={id,email:'finance@example.test',fullName:'Quản trị hệ thống',avatarUrl:null,employeeCode:'AD01',isSuperAdmin:true,roleCode:'SUPER_ADMIN',roleName:'Super Admin',departmentName:'Quản trị',permissions:[]};
const fee={id,sequence:'2',type:'PlatformFee',balanceChange:'15000',tripHeldChange:'0',balanceAfter:'128560000',tripHeldBalanceAfter:'280000',tripId:trip,tripCode:'YMO-123',tripPaymentId:null,driverWalletTransactionId:id,description:'Thu phí nền tảng chuyến #YMO-123.',createdAt:at};
const refund={...fee,id:refundId,sequence:'1',type:'CustomerRefund',balanceChange:'0',tripHeldChange:'-50000',tripPaymentId:id,driverWalletTransactionId:null,description:'Hoàn tiền chuyến đã hủy'};
const withdrawal={id,driverId:trip,driverName:'Nguyễn Minh Hoàng',phoneNumber:'0912345678',amount:'2000000',status:'Pending',transferReference:null,note:null,createdAt:at,updatedAt:at,completedAt:null};
(async()=>{
 fs.mkdirSync('.expo/finance-dashboard',{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const width of [390,768,1440]){
  const context=await browser.newContext({viewport:{width,height:1050},acceptDownloads:true}),page=await context.newPage(),errors=[],ranges=[];
  page.setDefaultTimeout(15000);page.on('pageerror',error=>errors.push(error.message));let fail=false,denied=false;
  page.on('console',message=>{if(message.type()==='error'&&/Unknown event handler property|onResponder|onStartShouldSetResponder/.test(message.text()))errors.push(message.text());});
  await context.route('**/api/admin/**',route=>{
   const request=route.request(),url=new URL(request.url());
   const headers={'access-control-allow-origin':origin,'access-control-allow-credentials':'true','access-control-allow-methods':'GET,OPTIONS','access-control-allow-headers':'content-type,x-ymo-admin-client','content-type':'application/json'};
   const reply=(value,status=200)=>route.fulfill({status,headers,body:JSON.stringify(value)});
   if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});assert.equal(request.method(),'GET');
   if(url.pathname.endsWith('/auth/me'))return reply({user:{...user,isSuperAdmin:!denied},expiresAt:'2099-01-01T00:00:00Z'});
   assert(!denied,'non-super user must not fetch finance data');
   if(url.pathname.endsWith('/finance')){
    if(fail)return reply({message:'Synthetic unavailable'},500);
    const range=url.searchParams.get('range');ranges.push(range);
    const items=url.searchParams.get('transactions')==='refunds'?[refund]:[fee,refund];
    const metric=value=>({value,previousValue:'100000000',changePercent:12.5});
    const days=range==='today'?24:range==='week'?7:30;
    return reply({range,fromDate:range==='today'?'2026-12-31':range==='week'?'2026-12-25':'2026-12-02',toDate:'2026-12-31',timeZone:'Asia/Ho_Chi_Minh',generatedAt:at,
     metrics:{platformRevenue:metric('128560000'),customerPayments:metric('1264780000'),driverIncome:metric('1082340000'),platformFees:metric('128560000'),customerRefunds:metric('14200000')},
     chart:Array.from({length:days},(_,index)=>({label:range==='today'?String(index).padStart(2,'0')+':00':`${range==='week'?25+index:index+2}/12`,revenue:String(Math.round([58,85,74,128,90,132,128.56][index%7]*1000000)),payments:'100000000',payouts:'85000000',fees:'15000000'})),
     services:[{code:'bike',amount:'76480000',percent:59.49},{code:'car',amount:'42080000',percent:32.73},{code:'other',amount:'10000000',percent:7.78}],
     cashflow:{customerReceipts:'200000000',driverPayments:'150000000',customerRefunds:'14200000',operatingCosts:null,tripNet:'35800000'},
     wallet:{balance:'128560000',tripHeldBalance:'280000',totalPlatformFees:'128560000',updatedAt:at,page:1,pageSize:50,totalCount:items.length,items},
     withdrawals:{page:1,pageSize:50,totalCount:1,items:[withdrawal]},withdrawalCounts:{total:36,pending:8,processing:4,completed:22,rejected:2,cancelled:0}});
   }
   throw Error('Unexpected API '+url.pathname);
  });
  await page.goto(origin+'/finance',{waitUntil:'networkidle'});
  await page.getByRole('heading',{name:'Tài chính',level:1,exact:true}).waitFor();
  await page.getByText('Thu phí nền tảng chuyến #YMO-123.',{exact:true}).waitFor();
  await page.getByText('Tiền chuyến tạm giữ hiện tại',{exact:true}).waitFor();
  const metrics=page.getByTestId('financial-summaries');assert.equal(await metrics.getByText('Tổng tiền khách thanh toán',{exact:true}).count(),1);
  if(width<600){const boxes=await metrics.locator(':scope > div').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().width));assert(boxes.every(value=>value>=width-30),'phone KPI cards must fill the available width');}
  await page.getByRole('tab',{name:'Tiền khách thanh toán',exact:true}).click();await page.getByText('100.000.000 \u20ab',{exact:true}).waitFor();
  await page.getByRole('tab',{name:'Doanh thu',exact:true}).click();
  await page.getByRole('button',{name:'Doanh thu 00:00: 58.000.000 ₫',exact:true}).click();await page.getByText('58.000.000 ₫',{exact:true}).waitFor();
  await page.getByLabel('Khoảng thời gian tài chính',{exact:true}).selectOption('week');
  await page.getByText('Thu phí nền tảng chuyến #YMO-123.',{exact:true}).waitFor();assert(ranges.includes('week'));
  await page.getByRole('tab',{name:'Rút tiền tài xế',exact:true}).click();await page.getByText('Nguyễn Minh Hoàng',{exact:true}).waitFor();
  await page.getByRole('tab',{name:'Hoàn tiền',exact:true}).click();await page.getByText('Hoàn tiền chuyến đã hủy',{exact:true}).waitFor();
  await page.getByRole('tab',{name:'Giao dịch gần đây',exact:true}).click();await page.getByText('Thu phí nền tảng chuyến #YMO-123.',{exact:true}).waitFor();
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Xuất báo cáo',exact:true}).click();const download=await downloadPromise;
  assert(download.suggestedFilename().endsWith('.csv'));const csv=fs.readFileSync(await download.path(),'utf8');assert(csv.includes('Phạm vi'));assert(csv.includes('Thu phí nền tảng chuyến'));
  fail=true;await page.getByRole('button',{name:'Tải lại',exact:true}).click();await page.getByRole('button',{name:'Th\u1eed l\u1ea1i',exact:true}).waitFor();
  fail=false;await page.getByRole('button',{name:'Thử lại',exact:true}).click();await page.getByText('Thu phí nền tảng chuyến #YMO-123.',{exact:true}).waitFor();
  assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  const headingBounds=await page.getByRole('heading',{name:'Tài chính',level:1,exact:true}).boundingBox();assert(headingBounds.x>=0,'page heading must not be horizontally clipped');
  const exportBounds=await page.getByRole('button',{name:'Xuất báo cáo',exact:true}).boundingBox();assert(exportBounds.x>=0&&exportBounds.x+exportBounds.width<=width,'toolbar must fit the viewport');
  await page.screenshot({path:`.expo/finance-dashboard/finance-${width}.png`,fullPage:true});assert.deepEqual(errors,[]);
  denied=true;await page.reload({waitUntil:'networkidle'});await page.getByText('Bạn chưa có quyền xem tài chính hệ thống.',{exact:true}).waitFor();
  console.log(`finance ${width}: passed`);await context.close();
 }}finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
