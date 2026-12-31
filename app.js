const I18N={ar:{brand:'Arte Divino',powered:'مدعوم بواسطة FOOZIX Live — Mini ERP',hello:'مرحبًا',dashboard:'الرئيسية',tasks:'المهام والموافقات',transaction:'تسجيل حركة جديدة',projects:'المشروعات',clients:'العملاء',parties:'الموردون والمقاولون',reports:'السجلات والتقارير',finance:'البنوك والسيولة',employees:'الموظفون والمرتبات',loans:'السلف والعهد والشركاء',assets:'الأصول',audit:'سجل المراجعة',settings:'الإعدادات',loading:'جارٍ التحميل…',workspaceTabs:'الصفحات المفتوحة',tabLimit:'أقصى عدد للصفحات المفتوحة 8',workspaceRefresh:'تحديث الصفحة المفتوحة',save:'حفظ',submit:'إرسال للمراجعة',type:'نوع الحركة',date:'التاريخ',amount:'المبلغ',currency:'العملة',description:'البيان',payment:'طريقة الدفع',reference:'المرجع',notes:'ملاحظات',language:'English',none:'لا توجد بيانات متاحة',success:'تم الحفظ بنجاح',add:'إضافة جديد',nameAr:'الاسم بالعربية',nameEn:'الاسم بالإنجليزية',phone:'الهاتف',email:'البريد الإلكتروني',address:'العنوان',client:'العميل',project:'المشروع',employee:'الموظف',role:'الصلاحية',approve:'اعتماد',reject:'رفض',openPayroll:'فتح مرتبات الشهر'},en:{brand:'Arte Divino',powered:'Powered by FOOZIX Live — Mini ERP',hello:'Hi',dashboard:'Dashboard',tasks:'Tasks & approvals',transaction:'New transaction',projects:'Projects',clients:'Clients',parties:'Suppliers & contractors',reports:'Records & reports',finance:'Banks & liquidity',employees:'Employees & payroll',loans:'Loans, custody & partners',assets:'Assets',audit:'Audit log',settings:'Settings',loading:'Loading…',workspaceTabs:'Open pages',tabLimit:'You can open up to 8 tabs',workspaceRefresh:'Refresh active page',save:'Save',submit:'Submit for review',type:'Transaction type',date:'Date',amount:'Amount',currency:'Currency',description:'Description',payment:'Payment method',reference:'Reference',notes:'Notes',language:'العربية',none:'No data available',success:'Saved successfully',add:'Add new',nameAr:'Arabic name',nameEn:'English name',phone:'Phone',email:'Email',address:'Address',client:'Client',project:'Project',employee:'Employee',role:'Role',approve:'Approve',reject:'Reject',openPayroll:'Open monthly payroll'}};
I18N.ar.loading='Loading';I18N.en.loading='Loading';I18N.ar.submit='تسجيل الحركة';I18N.en.submit='Record transaction';
const PWA_URL='https://foozix-erp.github.io/foozix-live-arte-divino/';
const API_URL='https://script.google.com/macros/s/AKfycbxgMmDd9VtbtSFY8H_Jd-lFtDj8ToRRhpxfBqZAuSCqCEgAS9s4NJJpj_lw3mUPh9URbQ/exec';
const isAppsScriptHost_=()=>!!(window.google&&google.script&&google.script.run);
const state={lang:localStorage.getItem('foozix.lang')||'ar',profile:null,view:'dashboard',notice:null,data:{},sidebarOpen:false,loading:false,loadedAt:{},urlSession:'',launchSource:'',workspaceTabs:[],activeWorkspaceTab:'',workspaceSnapshots:{},splitView:false,splitPeerId:'',workspaceSelectedTabs:[],workspaceSavedTabs:[]};
const nav=['dashboard','tasks','transaction','clients','parties','projects','employees','loans','assets','finance','reports','audit','settings'];
const meta={clients:{entity:'client',sheet:'العملاء',module:'clients'},parties:{entity:'party',sheet:'الأطراف',module:'parties'},projects:{entity:'project',sheet:'المشروعات',module:'projects'}};
const latinDigits_=v=>String(v??'').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
const t=k=>I18N[state.lang][k]||k, esc=v=>latinDigits_(v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const isTrue_=v=>v===true||String(v).toLowerCase()==='true'||String(v)==='1';
const money=v=>v===null||v===undefined||String(v).trim()===''||!Number.isFinite(Number(v))?'—':new Intl.NumberFormat('en-US',{numberingSystem:'latn',minimumFractionDigits:2,maximumFractionDigits:2}).format(Object.is(Number(v),-0)?0:Number(v))+' '+(state.lang==='ar'?'ج.م':'EGP');
function sessionToken_(){
  if(state.urlSession)return state.urlSession;
  try{const local=localStorage.getItem('foozix.session');if(local)return local}catch(ignore){}
  const named=String(window.name||'').startsWith('FOOZIX_SESSION:')?String(window.name).slice(15):'';
  if(named){try{localStorage.setItem('foozix.session',named)}catch(ignore){}return named}
  const match=String(document.cookie||'').match(/(?:^|; )foozix_session=([^;]+)/);
  return match?decodeURIComponent(match[1]):'';
}
function restoreSessionFromUrl_(){
  return new Promise(resolve=>{
    const existing=sessionToken_(),launch=window.__FOOZIX_LAUNCH__||{};
    state.launchSource=String(launch.source||'');
    // A source label is not a session: it must never hide a URL-carried token.
    if(launch.session){state.urlSession=String(launch.session);resolve(state.urlSession);return}
    const accept=info=>{
      const hash=new URLSearchParams(String(info?.hash||'').replace(/^#/,''));
      const incoming=hash.get('session')||'';
      if(incoming)state.urlSession=incoming;
      state.launchSource=String(info?.parameter?.source||state.launchSource||'');
      resolve(state.urlSession||existing);
    };
    if(!isAppsScriptHost_()){accept({hash:location.hash,parameter:{source:new URLSearchParams(location.search).get('source')||'pwa'}});return}
    try{google.script.url.getLocation(accept)}catch(ignore){resolve(existing)}
  });
}
function googleFlowStorage_(){
  for(const name of ['sessionStorage','localStorage']){try{const storage=window[name];storage.setItem('foozix.google.probe','1');storage.removeItem('foozix.google.probe');return storage}catch(ignore){}}
  throw new Error('اسمح بتخزين بيانات الموقع لإتمام الدخول بحساب Google / Allow site storage to sign in');
}
async function mountGoogleLogin_(){
  const form=document.querySelector('#loginForm');if(!form)return;
  if(isAppsScriptHost_()){
    const link=document.createElement('a');link.href='https://foozix-erp.github.io/foozix-live-arte-divino/';link.target='_top';link.textContent=state.lang==='ar'?'افتح رابط البرنامج المعتمد للدخول بحساب Google':'Open the approved app to sign in with Google';form.prepend(link);return;
  }
  try{
    const r=await api('auth.google.config');if(!form.isConnected)return;if(!r?.ok||!r.data?.enabled)throw new Error(state.lang==='ar'?'تعذر تجهيز الدخول؛ اضغط الزر لإعادة المحاولة.':'Sign-in is not ready; press the button to retry.');
    const button=form.querySelector('#googleLogin')||document.createElement('button');button.type='button';button.id='googleLogin';button.textContent=state.lang==='ar'?'الدخول بحساب Google':'Sign in with Google';button.disabled=false;
    if(!button.isConnected)form.append(button);
    button.onclick=async()=>{
      const email=form.querySelector('input[name="email"]');if(email&&!email.reportValidity())return;
      button.disabled=true;
      try{
        const storage=googleFlowStorage_(),bytes=new Uint8Array(32);crypto.getRandomValues(bytes);
        const verifier=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
        const start=await api('auth.google.start',{browserVerifier:verifier,loginHint:email?.value.trim()||''});if(!start?.ok)throw new Error(start?.messageAr||'تعذر بدء الدخول');
        const url=new URL(start.data.url);if(url.origin!=='https://accounts.google.com'||url.pathname!=='/o/oauth2/v2/auth')throw new Error('Invalid sign-in destination');
        storage.setItem('foozix.google.flow',JSON.stringify({state:start.data.state,verifier:verifier,expires:Date.now()+600000}));
        location.assign(url.href);
      }catch(error){button.disabled=false;const notice=document.querySelector('#loginNotice');notice.className='notice error';notice.textContent=error.message}
    };
  }catch(error){if(!form.isConnected)return;const notice=form.querySelector('#loginNotice');if(notice){notice.className='notice error';notice.textContent=error.message}const retry=form.querySelector('#googleLogin');if(retry){retry.disabled=false;retry.onclick=()=>{retry.disabled=true;mountGoogleLogin_()}}}
}
async function finishGoogleLogin_(){
  if(isAppsScriptHost_())return false;
  const params=new URLSearchParams(location.search);if(!params.has('state')||(!params.has('code')&&!params.has('error')))return false;
  let saved,storage;
  for(const name of ['sessionStorage','localStorage']){try{const candidate=window[name],raw=candidate.getItem('foozix.google.flow');if(raw){const item=JSON.parse(raw);if(item.state===params.get('state')){saved=item;storage=candidate;break}}}catch(ignore){}}
  // Clear authorization material from the address bar before any other view loads.
  history.replaceState(null,'',location.pathname);
  if(!saved||saved.expires<Date.now())throw new Error('انتهت محاولة دخول Google. افتح تسجيل الدخول وحاول مجددًا.');
  storage.removeItem('foozix.google.flow');
  if(params.has('error'))throw new Error('لم تكتمل موافقة Google. أعد تسجيل الدخول.');
  const r=await api('auth.google.exchange',{code:params.get('code'),state:saved.state,browserVerifier:saved.verifier});
  if(!r?.ok)throw new Error(r?.messageAr||'تعذر إتمام دخول Google');
  if(saved.purpose==='passkey-enrollment'){
    if(!r.data.enrollmentTicket)throw new Error('تعذر تأكيد تسجيل الدخول لتسجيل مفتاح المرور');
    sessionStorage.setItem('foozix.passkey.enrollment',JSON.stringify({
      token:r.data.token,ticket:r.data.enrollmentTicket
    }));
    location.replace('/foozix-live-arte-divino/passkey-registration.html');
    return true;
  }
  storeSessionToken_(r.data.token);return true;
}

function storeSessionToken_(token){token=String(token||'');if(!token)return;state.urlSession=token;try{localStorage.setItem('foozix.session',token)}catch(e){}window.name='FOOZIX_SESSION:'+token;try{document.cookie='foozix_session='+encodeURIComponent(token)+'; Max-Age=31536000; Path=/; SameSite=Lax; Secure'}catch(e){}try{if(isAppsScriptHost_())google.script.history.replace({}, {source:state.launchSource||''}, 'session='+encodeURIComponent(token));else history.replaceState({},'',location.pathname)}catch(e){}}
function clearSessionToken_(){state.urlSession='';try{localStorage.removeItem('foozix.session')}catch(e){}window.name='';try{document.cookie='foozix_session=; Max-Age=0; Path=/; SameSite=Lax; Secure'}catch(e){}try{if(isAppsScriptHost_())google.script.history.replace({}, {}, '');else history.replaceState({},'',location.pathname)}catch(e){}}
const logo=()=>document.querySelector('#brandLogo').innerHTML;
const iconPaths={dashboard:'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',tasks:'M9 11l2 2 4-5M5 4h14v16H5z',transaction:'M12 5v14M5 12h14M16 8l4 4-4 4',clients:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87',parties:'M3 7h18M5 7l1 14h12l1-14M9 11h6M9 15h6M8 3h8l1 4H7z',projects:'M4 21V8l8-5 8 5v13M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01',employees:'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10',loans:'M3 6h18v12H3zM7 10h4M7 14h2M16 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4',assets:'M4 7l8-4 8 4-8 4zM4 7v10l8 4 8-4V7M12 11v10',finance:'M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M2 21h20M12 3l10 5H2z',reports:'M4 19V5M4 19h16M8 16v-5M12 16V8M16 16v-8M20 16V4',audit:'M9 11l2 2 4-4M5 3h14v18H5z',settings:'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.12 2.12-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1 1.57V20.3h-3v-.08a1.7 1.7 0 0 0-1-1.57 1.7 1.7 0 0 0-1.88.34l-.06.06-2.12-2.12.06-.06A1.7 1.7 0 0 0 7.08 15a1.7 1.7 0 0 0-1.57-1H5.4v-3h.1a1.7 1.7 0 0 0 1.57-1 1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.12-2.12.06.06a1.7 1.7 0 0 0 1.88.34 1.7 1.7 0 0 0 1-1.57V4.7h3v.08a1.7 1.7 0 0 0 1 1.57 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.12 2.12-.06.06A1.7 1.7 0 0 0 18.92 10a1.7 1.7 0 0 0 1.57 1h.1v3h-.1a1.7 1.7 0 0 0-1.09 1z'};
const navIcon=k=>`<svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPaths[k]||iconPaths.dashboard}"></path></svg>`;
const HELP_TOPICS=[
 {id:'start',view:'dashboard',titleAr:'بدء استخدام النظام',titleEn:'Getting started',keys:'ابدأ البداية الرئيسية افتح النظام dashboard home login دخول',stepsAr:['افتح رابط FOOZIX المعتمد وأدخل بريدك المسجل.','في أول استخدام اطلب رمز الدخول من البريد، وبعد نجاحه يتذكر الجهاز الجلسة.','استخدم القائمة الجانبية للانتقال، وعلامة المساعدة هذه للبحث عن أي مهمة.'],stepsEn:['Open the approved FOOZIX link and enter your registered email.','On first use request the email login code; the device remembers the session after verification.','Use the side menu to navigate and this help button to find any task.']},
 {id:'transaction',view:'transaction',titleAr:'تسجيل حركة أو دفعة جديدة',titleEn:'Record a transaction or payment',keys:'حركة دفعة قبض دفع فلوس داخلة خارجة مصروف تحصيل عميل مورد حوالة تحويل يومية تسجيل ايراد transaction payment receipt expense cash money',stepsAr:['افتح «تسجيل حركة جديدة».','اختر نوع الحركة؛ ستظهر الحقول المناسبة تلقائيًا.','حدد التاريخ والمبلغ والحساب والمشروع أو الطرف المطلوب، وأرفق الإثبات إن وجد.','اضغط «تسجيل الحركة». تُحفظ فورًا للمراجعة ولا يعتمد منشئها حركته بنفسه.'],stepsEn:['Open New transaction.','Choose the transaction type; relevant fields appear automatically.','Enter date, amount, account, project or party and attach evidence when available.','Select Record transaction. It is recorded for review and cannot be self-approved.']},
 {id:'tasks',view:'tasks',titleAr:'مراجعة حركة أو اعتمادها',titleEn:'Review or approve an item',keys:'موافقة اعتماد رفض راجع تصحيح مشكلة تعديل approve reject review task معلقة',stepsAr:['افتح «المهام والموافقات».','راجع المنشئ والتاريخ والمشروع والطرف والبند والمبلغ والمستند.','اختر اعتماد، أو طلب استكمال/تصحيح، أو رفض. لا يمكن للمنشئ اعتماد حركته.'],stepsEn:['Open Tasks & approvals.','Review creator, date, project, party, item, amount and evidence.','Approve, request changes or reject. The creator cannot approve their own entry.']},
 {id:'client',view:'clients',titleAr:'إضافة أو تعديل عميل',titleEn:'Add or edit a client',keys:'عميل زبون اسم العميل عدل غير الاسم بيانات تليفون تلفون client customer rename edit',stepsAr:['افتح «العملاء».','للإضافة املأ نموذج الإضافة ثم احفظ.','للتعديل اختر السجل من قسم تعديل البيانات الحالية، غيّر المطلوب واكتب سبب التعديل ثم احفظ.'],stepsEn:['Open Clients.','Use the add form for a new client.','To edit, choose the record under Edit existing records, change it, enter a reason and save.']},
 {id:'project',view:'projects',titleAr:'إضافة أو تعديل مشروع',titleEn:'Add or edit a project',keys:'مشروع اسم المشروع غير عدل ضريبة نسبة عقد تصميم حالة project rename tax markup contract',stepsAr:['افتح «المشروعات».','اربط المشروع بالعميل وأدخل الاسم والنسبة والقيم والحالة.','المشروع غير الضريبي يبدأ بضريبة صفر؛ حقول الضريبة تظهر عند اختيار مشروع ضريبي.','للتعديل اختر المشروع من قائمة تعديل البيانات الحالية ثم احفظ مع سبب التعديل.'],stepsEn:['Open Projects.','Link the project to its client and enter name, rate, values and status.','Non-taxable projects default to zero tax; tax fields appear only for taxable projects.','Choose the project under Edit existing records to update it with a change reason.']},
 {id:'party',view:'parties',titleAr:'الموردون والمقاولون وبنود عملهم',titleEn:'Suppliers, contractors and capabilities',keys:'مورد مقاول صنايعي بنود مورد قدرات اتفاق كشف مورد supplier contractor vendor capability agreement statement',stepsAr:['افتح «الموردون والمقاولون».','أضف بيانات الطرف وحدد نوعه وبنود العمل التي ينفذها وطبيعة التعامل.','عند تسجيل مصروف مشروع يُرشّح النظام البنود المرتبطة بالطرف للحد من الخطأ.','من نفس الصفحة أنشئ الاتفاقات وعدّلها واطبع أرصدتها.'],stepsEn:['Open Suppliers & contractors.','Add the party and choose its work capabilities and supply types.','Project expense entry filters items by the selected party.','Create, amend and print agreements from the same page.']},
 {id:'employees',view:'employees',titleAr:'الموظفون والصلاحيات والمرتبات',titleEn:'Employees, access and payroll',keys:'موظف عامل مرتب راتب زيادة ترقية صلاحية مدير مالي شريك مهندس hr payroll salary employee role',stepsAr:['افتح «الموظفون والمرتبات».','أضف الموظف ووظيفته وراتبه وصلاحيته وحدد السماح بالدخول.','استخدم قسم الزيادة أو الترقية لتسجيل تغيير مؤرخ.','افتح مرتبات الشهر للمراجعة والحساب والتسجيل.'],stepsEn:['Open Employees & payroll.','Add employee, job, salary, role and login access.','Use Salary increase or promotion for dated changes.','Open monthly payroll to calculate, review and post it.']},
 {id:'loans',view:'loans',titleAr:'السلف والعهد وجاري الشركاء',titleEn:'Loans, custody and partner accounts',keys:'سلفة عهدة شريك مسحوبات ايداع قسط رصيد جاري loan custody advance partner withdrawal deposit',stepsAr:['افتح «السلف والعهد والشركاء».','تعرض الصفحة الأرصدة المحسوبة من الحركات المرحلة والحالية تلقائيًا.','سجّل أي سلفة أو سداد أو مسحوب أو إيداع جديد من «تسجيل حركة جديدة» وسيظهر هنا.'],stepsEn:['Open Loans, custody & partners.','Balances are calculated automatically from migrated and current transactions.','Record new loans, repayments, withdrawals or deposits from New transaction.']},
 {id:'assets',view:'assets',titleAr:'عرض الأصول',titleEn:'View assets',keys:'اصل اصول معدات سيارة مكتب شراء اصل asset equipment fixed purchase',stepsAr:['افتح «الأصول» لعرض سجل الأصول الفعلية والمشتريات التاريخية المرحلة.','لشراء أصل جديد استخدم «تسجيل حركة جديدة» واختر «شراء أصل ثابت».'],stepsEn:['Open Assets to view current assets and migrated purchases.','Use New transaction and choose Fixed asset purchase to add one.']},
 {id:'bank',view:'finance',titleAr:'إنشاء حساب بنك أو خزنة',titleEn:'Create a bank or cash account',keys:'بنك خزنة سيولة حساب جديد رصيد افتتاحي استاذ bank cash account liquidity opening balance',stepsAr:['افتح «البنوك والسيولة».','اختر بنك أو خزنة أو عهدة نقدية وأدخل الاسم والعملة والرصيد الافتتاحي.','اربط حساب الأستاذ المناسب حتى تُنشأ القيود المحاسبية تلقائيًا.'],stepsEn:['Open Banks & liquidity.','Choose bank, cash vault or custody and enter its name, currency and opening balance.','Map the correct ledger account so journals are generated automatically.']},
 {id:'reconcile',view:'finance',titleAr:'رفع ومطابقة كشف البنك',titleEn:'Upload and reconcile a bank statement',keys:'كشف بنك مطابقة مصاريف بنكية رصيد كشف pdf reconciliation statement bank upload',stepsAr:['افتح «البنوك والسيولة» واختر الحساب أولًا.','أدخل فترة الكشف والأرصدة والمصاريف وأرفق ملف PDF.','راجع نتيجة المطابقة والبنود المرحلة قبل الاعتماد.'],stepsEn:['Open Banks & liquidity and choose the account first.','Enter period, balances and fees, then attach the PDF statement.','Review reconciliation and carried items before approval.']},
 {id:'statements',view:'finance',titleAr:'القوائم المالية والأرباح والتدفقات',titleEn:'Financial statements, profit and cash flow',keys:'ارباح خسائر قائمة دخل ميزانية مركز مالي تدفقات نقدية حقوق ملكية ميزان مراجعة ضريبة توقعات financial profit loss pnl balance sheet cash flow equity trial',stepsAr:['افتح «البنوك والسيولة» ثم قسم القوائم المالية والتوقعات.','حدد من تاريخ وإلى تاريخ واضغط «إعداد القوائم».','راجع قائمة الدخل والمركز المالي وميزان المراجعة والتدفقات وحقوق الملكية والضريبة والتوقعات.','استخدم PDF / طباعة لإخراج نسخة A4.'],stepsEn:['Open Banks & liquidity, then Financial statements and forecast.','Choose the date range and build statements.','Review income, financial position, trial balance, cash flow, equity, VAT and forecast.','Use PDF / Print for an A4 copy.']},
 {id:'clientReport',view:'reports',titleAr:'كشف حساب أو فاتورة مشروع للعميل',titleEn:'Client project statement or invoice',keys:'كشف حساب عميل فاتورة مشروع اطبع مشروع تقرير ملخص تفصيلي invoice client statement print project report',stepsAr:['افتح «السجلات والتقارير» واختر المشروع.','اختر الفاتورة المجمعة أو كشف الحساب التفصيلي.','فعّل إظهار الموردين أو الملاحظات فقط للنسخة الداخلية عند الحاجة.','اضغط PDF / طباعة؛ النسخة مضبوطة على A4.'],stepsEn:['Open Records & reports and select the project.','Choose the consolidated invoice or detailed statement.','Show suppliers or internal notes only for internal copies when needed.','Select PDF / Print; output is A4.']},
 {id:'supplierReport',view:'parties',titleAr:'كشف حساب مورد أو مقاول',titleEn:'Supplier or contractor statement',keys:'كشف حساب مورد مقاول دفعات شغل مستحق رصيد اطبع supplier contractor statement payments balance print',stepsAr:['افتح «الموردون والمقاولون».','اختر الطرف من الاتفاقات والأرصدة لمراجعة قيمة العمل والمدفوع والمتبقي.','استخدم PDF / طباعة لإخراج الكشف.'],stepsEn:['Open Suppliers & contractors.','Choose the party under Agreements and balances to review work, paid and remaining values.','Use PDF / Print to create the statement.']},
 {id:'audit',view:'audit',titleAr:'سجل المراجعة ومعرفة من غيّر البيانات',titleEn:'Audit log and change history',keys:'سجل مراجعة مين غير تعديل قديم جديد مستخدم تاريخ audit log history changed user',stepsAr:['افتح «سجل المراجعة».','حدد الفترة واضغط تطبيق لعرض المستخدم والحقل والقيمة السابقة والجديدة.','استخدم PDF / طباعة لإخراج سجل الفترة.'],stepsEn:['Open Audit log.','Choose a period and apply to view user, field, previous and new values.','Use PDF / Print for the selected period.']},
 {id:'backup',view:'settings',titleAr:'النسخ الاحتياطي والاستعادة',titleEn:'Backup and restore',keys:'نسخة احتياطية استعادة يومي مجلد مستندات backup restore daily documents folder',stepsAr:['افتح «الإعدادات».','هيئ مجلدات المستندات مرة واحدة، وفعّل النسخ اليومي أو أنشئ نسخة الآن.','الاستعادة متاحة للمالك التقني فقط وتُنشئ نسخة أمان أولًا.'],stepsEn:['Open Settings.','Set up document folders once, enable daily backup or create one now.','Restore is restricted to the technical owner and creates a safety backup first.']},
 {id:'language',view:'dashboard',titleAr:'تغيير اللغة واستخدام الموبايل',titleEn:'Language and mobile use',keys:'عربي انجليزي موبايل ايفون اندرويد شاشة قائمة لغة mobile iphone android language menu',stepsAr:['استخدم زر English / العربية أعلى الصفحة لتغيير اللغة.','على الموبايل افتح القائمة من زر ☰؛ كل النماذج والتقارير متجاوبة مع الشاشة.','أضف رابط النظام إلى الشاشة الرئيسية لاستخدامه كتطبيق.'],stepsEn:['Use English / العربية at the top to switch language.','On mobile open navigation with ☰; forms and reports adapt to the screen.','Add the system link to the home screen to use it as an app.']},
 {id:'errors',view:'dashboard',titleAr:'حل مشكلة أو رسالة خطأ',titleEn:'Troubleshoot an error',keys:'مشكلة خطأ مش شغال فشل تحميل رمز دخول لم يصل كود error problem failed loading code login',stepsAr:['اقرأ الرسالة الظاهرة وسجّل معرف الطلب إن وُجد.','تأكد من الإنترنت ثم أعد المحاولة مرة واحدة فقط.','إذا كان رمز الدخول لا يصل، انتظر انتهاء العداد واطلب رمزًا جديدًا واستخدم أحدث رسالة فقط.','إذا استمرت المشكلة أرسل للمسؤول نص الرسالة ومعرف الطلب ووقت حدوثها.'],stepsEn:['Read the displayed message and keep the request ID when shown.','Check connectivity and retry once.','If a login code is missing, wait for the timer, request a new one and use only the newest email.','If it continues, send the message, request ID and time to the administrator.']}
];
const helpAllowed_=topic=>topic.view==='dashboard'||allowed(topic.view);
function helpNormalize_(value){return latinDigits_(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim()}
function helpExpand_(query){let q=helpNormalize_(query);const groups=[['اطبع','طباعه','pdf','برنت','print'],['فلوس','مبلغ','دفعه','دفع','قبض','تحصيل','payment','money'],['مشروع','موقع','project'],['عميل','زبون','customer','client'],['مورد','مقاول','صنايعي','supplier','contractor'],['مرتب','راتب','اجور','salary','payroll'],['بنك','حساب','سيوله','bank','account'],['عدل','تعديل','غير','تصحيح','edit','change'],['مشكله','خطا','مش شغال','error','failed']];for(const group of groups)if(group.some(x=>q.includes(helpNormalize_(x))))q+=' '+group.map(helpNormalize_).join(' ');return q}
function helpEditDistance_(a,b){if(!a)return b.length;if(!b)return a.length;const row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let prev=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const tmp=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=tmp}}return row[b.length]}
function helpIntentBoost_(topic,query){const q=helpNormalize_(query),has=(...words)=>words.some(x=>q.includes(helpNormalize_(x))),all=(a,b)=>has(...a)&&has(...b);let score=0;if(topic.id==='clientReport'&&all(['اطبع','طبعت','طباعه','كشف','فاتوره','print'],['مشروع','عميل','project','client']))score+=90;if(topic.id==='supplierReport'&&all(['كشف','حساب','statement','اطبع'],['مورد','مقاول','supplier','contractor']))score+=90;if(topic.id==='reconcile'&&all(['بنك','bank'],['كشف','مطابقه','statement','statment','reconcile']))score+=90;if(topic.id==='transaction'&&all(['فلوس','مبلغ','دفعه','قبض','تحصيل','money','payment'],['دخلت','داخله','عميل','زبون','received','income']))score+=80;if(topic.id==='project'&&all(['عدل','غير','تعديل','edit','change'],['مشروع','موقع','project']))score+=80;if(topic.id==='client'&&all(['عدل','غير','تعديل','edit','change'],['عميل','زبون','client']))score+=80;if(topic.id==='employees'&&has('مرتب','راتب','مرتبات','اجور','payroll','salary'))score+=55;if(topic.id==='errors'&&has('مشكله','خطا','مش شغال','فشل','error','failed'))score+=55;return score}
function helpScore_(topic,query){const q=helpExpand_(query),words=q.split(' ').filter(Boolean),hay=helpNormalize_([topic.titleAr,topic.titleEn,topic.keys,...topic.stepsAr,...topic.stepsEn].join(' ')),tokens=new Set(hay.split(' '));if(!q)return 1;let score=(hay.includes(q)?60:0)+helpIntentBoost_(topic,query);for(const word of words){if(tokens.has(word))score+=12;else if([...tokens].some(x=>x.includes(word)||word.includes(x)))score+=6;else if(word.length>3&&[...tokens].some(x=>Math.abs(x.length-word.length)<=2&&helpEditDistance_(x,word)<=2))score+=3}return score}
function helpResults_(query=''){return HELP_TOPICS.filter(helpAllowed_).map(x=>({topic:x,score:helpScore_(x,query)})).filter(x=>!query||x.score>0).sort((a,b)=>b.score-a.score||a.topic.titleAr.localeCompare(b.topic.titleAr)).slice(0,query?8:HELP_TOPICS.length).map(x=>x.topic)}
function helpCard_(topic){const title=state.lang==='ar'?topic.titleAr:topic.titleEn,steps=state.lang==='ar'?topic.stepsAr:topic.stepsEn;return `<article class="help-card"><h3>${esc(title)}</h3><ol>${steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><button type="button" class="secondary help-go" data-help-view="${topic.view}">${state.lang==='ar'?'اذهب إلى القسم':'Go to section'}</button></article>`}
function renderHelpResults_(query=''){const box=document.querySelector('#helpResults');if(!box)return;const rows=helpResults_(query);box.innerHTML=rows.length?rows.map(helpCard_).join(''):`<div class="empty">${state.lang==='ar'?'لم أجد نتيجة مطابقة. جرّب وصف المهمة بكلمات أخرى.':'No matching result. Try describing the task differently.'}</div>`}
function openHelp_(){const center=document.querySelector('#helpCenter');center?.classList.add('open');center?.setAttribute('aria-hidden','false');document.querySelector('#helpSearch')?.focus();renderHelpResults_('')}
function closeHelp_(){const center=document.querySelector('#helpCenter');center?.classList.remove('open');center?.setAttribute('aria-hidden','true');document.querySelector('#helpOpen')?.focus()}
let actionButton_=null;
const actionButtonStates_=new WeakMap();
function beginActionButton_(button=actionButton_){
  if(!button||!button.isConnected)return null;
  const entry=actionButtonStates_.get(button)||{depth:0,disabled:button.disabled};
  entry.depth++;actionButtonStates_.set(button,entry);
  button.classList.add('is-loading');button.disabled=true;button.setAttribute('aria-busy','true');return button;
}
function endActionButton_(button){
  const entry=button&&actionButtonStates_.get(button);if(!entry)return;
  if(--entry.depth>0)return;
  actionButtonStates_.delete(button);button.classList.remove('is-loading');button.disabled=entry.disabled;button.removeAttribute('aria-busy');
}
function captureActionButton_(button){actionButton_=button;setTimeout(()=>{if(actionButton_===button)actionButton_=null},0)}
document.addEventListener('click',event=>{const button=event.target.closest('button');captureActionButton_(button&&button.closest('#app')&&!button.closest('.nav,.topbar')?button:null)},true);
document.addEventListener('submit',event=>{const button=event.submitter||event.target.querySelector('button[type="submit"],button:not([type])');if(button)captureActionButton_(button)},true);
const pendingReads_=new Map();
let api=(action,payload={})=>{
  const readOnly=/^(app\.(bootstrap|freshness)|view\.load|profile|report\.|accounting\.(generalLedger|journalRegister|detailedStatements|companyReview|monthlyOwnerPerformance|companyPerformanceEvidence|companyPeriodReview)$|finance\.(bankOverview|dashboard|statements|supplierAdvances)|payroll\.paymentReview$|bank\.statement\.feePreview$|finance\.period\.(closeCockpit|integrity|previewTransactionReviews)$|foozi\.query$|approval\.history$|markup\.usageOverview$|notification\.list|agreement\.list)/.test(action);
  const operationId=readOnly?'':'WEB-'+crypto.randomUUID(),request={action,payload,sessionToken:sessionToken_(),operationId},key=JSON.stringify(request);
  if(readOnly&&pendingReads_.has(key))return pendingReads_.get(key);
  const busyButton=readOnly?null:beginActionButton_();
  const measureRead=['finance.bankOverview','view.load','app.bootstrap','approval.history','finance.period.closeCockpit','report.project','report.accountantPackage','report.period','foozi.query'].includes(action);
  const timingAttribute=measureRead?'data-foozix-timing-'+action.toLowerCase().replaceAll('.','-'):'';
  let attempts=0;
  const send=()=>new Promise((resolve,reject)=>{
    const startedAt=performance.now();
    const attempt=++attempts;
    const observe=value=>{
      if(!settled&&measureRead&&Number.isFinite(value?.serverElapsedMs)){
        const name='foozix:'+action;
        const finishedAt=performance.now();
        const metrics={elapsedMs:Math.round(finishedAt-startedAt),serverMs:Math.round(value.serverElapsedMs),attempt,outcome:value.ok===false?'error':'response'};
        const measured=action==='report.accountantPackage'?value.data?.readPerformance:null;
        const viewRead=action==='view.load'&&['finance','dashboard'].includes(payload.view)?value.data?.viewReadPerformance:null;
        if(typeof viewRead?.cacheHit==='boolean'){
          const stagesMs={};
          for(const stage of (payload.view==='finance'?['ledger','statements','liquidity','other']:['projectCatalog','projectSummaries','fundingAlerts','markupUsage'])){
            const elapsed=viewRead.stagesMs?.[stage];
            if(Number.isFinite(elapsed)&&elapsed>=0)stagesMs[stage]=Math.round(elapsed);
          }
          metrics.viewRead={view:payload.view,cacheHit:viewRead.cacheHit,stagesMs};
        }
        if(measured&&typeof measured.cacheHit==='boolean'){
          const stagesMs={};
          for(const stage of ['accessAndRevision','periodTransactions','catalogs','ledgerRead','statementsAndReports','bankAndPeriods','bookBalances','markupAndDecisions']){
            const elapsed=measured.stagesMs?.[stage];
            if(Number.isFinite(elapsed)&&elapsed>=0)stagesMs[stage]=Math.round(elapsed);
          }
          metrics.packageRead={cacheHit:measured.cacheHit,stagesMs};
        }
        document.documentElement.setAttribute(timingAttribute,JSON.stringify(metrics));
        try{
          performance.clearMeasures(name);
          performance.measure(name,{start:startedAt,end:finishedAt,detail:{serverElapsedMs:value.serverElapsedMs}});
        }catch(error){/* Timing support is optional. */}
      }
      return value;
    };
    let settled=false;const controller=new AbortController();
    let timer=null,slowTimer=null;
    const finish=(fn,value)=>{if(settled)return;settled=true;if(timer)clearTimeout(timer);if(slowTimer)clearTimeout(slowTimer);fn(value)};
    slowTimer=setTimeout(()=>{const button=busyButton;if(button){button.dataset.loadingLabel=button.textContent;button.textContent=state.lang==='ar'?'جارٍ الحفظ والتحقق…':'Saving and verifying…'}},9000);
    if(isAppsScriptHost_()){google.script.run.withSuccessHandler(v=>finish(resolve,observe(v))).withFailureHandler(e=>finish(reject,e)).apiCall(request);return}
    timer=setTimeout(()=>{if(measureRead)document.documentElement.setAttribute(timingAttribute,JSON.stringify({elapsedMs:Math.round(performance.now()-startedAt),attempt,outcome:'timeout'}));controller.abort();const error=new Error(readOnly?(state.lang==='ar'?'تعذر تحميل البيانات في الوقت المتاح. أعد المحاولة من زر تحديث البيانات.':'The data could not be loaded in time. Retry the data refresh.'):(state.lang==='ar'?`العملية ما زالت قيد التحقق. رقم المتابعة: ${operationId}`:`The operation is still being verified. Tracking ID: ${operationId}`));error.code=readOnly?'READ_TIMEOUT':'OPERATION_PENDING';error.operationId=operationId;finish(reject,error)},readOnly?45000:180000);
    fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(request),credentials:'omit',redirect:'follow',cache:'no-store',signal:controller.signal})
      .then(response=>{if(!response.ok)throw new Error('HTTP '+response.status);return response.json()})
      .then(v=>finish(resolve,observe(v))).catch(e=>finish(reject,e));
  });
  const result=(async()=>{
    try{
      try{
        const response=await send();
        const freshRead=!payload.snapshotHash&&['view.load','report.project','report.accountantPackage'].includes(action);
        if(!freshRead||response?.code!=='REVIEW_SOURCE_CHANGED')return response;
      }catch(error){if(!readOnly)throw error;}
      await new Promise(resolve=>setTimeout(resolve,700));
      return await send();
    }finally{
      if(busyButton?.dataset?.loadingLabel){busyButton.textContent=busyButton.dataset.loadingLabel;delete busyButton.dataset.loadingLabel}
      endActionButton_(busyButton);
      pendingReads_.delete(key);
    }
  })();
  if(readOnly)pendingReads_.set(key,result);
  return result;
};
function loginView(message='',presetEmail=''){
  document.querySelector('#app').innerHTML=`<section class="splash"><form id="loginForm" class="brand panel"><div class="login-logo">${logo()}</div><p>${t('powered')}</p>${message?`<div class="notice error">${esc(message)}</div>`:''}<div id="loginNotice" role="status"></div><label class="field">${t('email')} ${state.lang==='ar'?'(اختياري)':'(optional)'}<input name="email" type="email" autocomplete="email" value="${esc(presetEmail)}"></label><p>${state.lang==='ar'?'اكتب بريدك أو اتركه فارغًا لاختيار حسابك عند Google. لو الحساب مش موجود، اختر «استخدام حساب آخر».':'Enter your email or leave it blank to choose your Google account. Select “Use another account” if it is not listed.'}</p><button type="button" class="primary" id="googleLogin" disabled>${state.lang==='ar'?'الدخول بحساب Google':'Sign in with Google'}</button></form></section>`;
  const form=document.querySelector('#loginForm');
  form.onsubmit=event=>{event.preventDefault();document.querySelector('#googleLogin')?.click()};
  mountGoogleLogin_();
}
function foozixLoader_(compact=false){return `<div class="foozix-loader foozix-pulse-loader ${compact?'compact':''}" role="status" aria-label="${state.lang==='ar'?'جارٍ تجهيز البيانات':'Preparing data'}"><span class="loader-foozix-lockup"></span></div>`}
function splash(){document.querySelector('#app').innerHTML=`<section class="splash v5-splash"><div class="splash-circuit-field"></div><div class="brand v5-splash-brand"><div class="splash-lockup">${logo()}${foozixLoader_()}</div><p>Powered by FOOZIX</p></div></section>`}
function canAction(module,action='view'){if(state.profile.role==='SUPER_ADMIN')return true;const actions=(state.profile.permissions&&state.profile.permissions[module])||[];return actions.includes(action)||actions.includes('*')}
function allowed(k){const m={dashboard:'dashboard',tasks:'approvals',transaction:'transactions',projects:'projects',clients:'clients',parties:'parties',reports:'finance',finance:'finance',employees:'employees',loans:'loans',assets:'assets',audit:'audit',settings:'settings'};return (k==='tasks'&&canAction('transactions','create'))||canAction(m[k],'view')||canAction(m[k],'create')}
function syncMobileMode(){const mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches||screen.width<=850;document.documentElement.classList.toggle('mobile-ui',mobile);if(!mobile)state.sidebarOpen=false}
function setSidebar(open){state.sidebarOpen=!!open;document.querySelector('.sidebar')?.classList.toggle('open',state.sidebarOpen);document.querySelector('.sidebar-backdrop')?.classList.toggle('show',state.sidebarOpen);document.querySelector('#menuToggle')?.setAttribute('aria-expanded',String(state.sidebarOpen))}
function workspaceTabsLoad_(){try{const saved=JSON.parse(localStorage.getItem('foozix.workspace.saved.'+(state.profile?.email||''))||'[]');state.workspaceSavedTabs=saved.filter(x=>nav.includes(x.view)&&allowed(x.view)).map(x=>x.id);if(!sessionStorage.getItem('foozix.workspace.tabs.v1')&&saved.length)sessionStorage.setItem('foozix.workspace.tabs.v1',JSON.stringify({tabs:saved}));}catch(ignore){}try{const d=JSON.parse(sessionStorage.getItem('foozix.workspace.tabs.v1')||'null');if(d&&Array.isArray(d.tabs)){state.workspaceTabs=d.tabs.filter(x=>nav.includes(x.view)&&allowed(x.view)).slice(0,8);state.activeWorkspaceTab=state.workspaceTabs.some(x=>x.id===d.active)?d.active:'';state.workspaceSnapshots=d.snapshots||{};state.splitView=Boolean(d.splitView);state.splitPeerId=d.splitPeerId||'';if(d.empty===true&&!state.workspaceTabs.length){state.view='';return}}}catch(ignore){}if(!state.workspaceTabs.length){const id=crypto.randomUUID();state.workspaceTabs=[{id,view:nav.includes(state.view)&&allowed(state.view)?state.view:'dashboard'}];state.activeWorkspaceTab=id}if(!state.workspaceTabs.some(x=>x.id===state.activeWorkspaceTab))state.activeWorkspaceTab=state.workspaceTabs[0].id;state.view=state.workspaceTabs.find(x=>x.id===state.activeWorkspaceTab).view;workspaceTabsSave_()}
function workspaceTabsSave_(){try{sessionStorage.setItem('foozix.workspace.tabs.v1',JSON.stringify({tabs:state.workspaceTabs.slice(0,8),empty:state.view===''&&!state.workspaceTabs.length,active:state.activeWorkspaceTab,snapshots:Object.fromEntries(Object.entries(state.workspaceSnapshots||{}).map(([id,snap])=>[id,{scrollTop:snap.scrollTop,fields:snap.fields}])),splitView:false,splitPeerId:''}));localStorage.setItem('foozix.workspace.saved.'+(state.profile?.email||''),JSON.stringify(state.workspaceTabs.filter(x=>(state.workspaceSavedTabs||[]).includes(x.id)).map(x=>({id:x.id,view:x.view}))))}catch(ignore){}}
function workspaceFormSignature_(form){return JSON.stringify([...form.elements].filter(x=>(x.name||x.id)&&!x.disabled&&!['button','submit','reset'].includes(x.type)).map(x=>[x.name||x.id||'',x.type==='file'?Boolean(x.files?.length):x.type==='checkbox'||x.type==='radio'?Boolean(x.checked):String(x.value??'')]))}
function workspaceCaptureFormDefaults_(){document.querySelectorAll('.content form').forEach(form=>{if(!form.dataset.workspaceInitial)form.dataset.workspaceInitial=workspaceFormSignature_(form)})}
function workspaceHasUnsavedChanges_(){return [...document.querySelectorAll('.content form')].some(form=>{const initial=form.dataset?.workspaceInitial;if(!initial||form.hasAttribute('data-read-only-form'))return false;return initial!==workspaceFormSignature_(form)})}
function workspaceCanLeave_(){if(!workspaceHasUnsavedChanges_())return true;return window.confirm(state.lang==='ar'?'فيه بيانات غير محفوظة في الصفحة الحالية. هل تريد تركها؟':'There are unsaved changes on this page. Leave it?')}
function workspaceTabsMarkup_(){return `<nav class="workspace-tabs no-print" aria-label="${t('workspaceTabs')}"><div class="workspace-tabs-list">${state.workspaceTabs.map(x=>`<span draggable="${!state.loading}" data-workspace-drag="${esc(x.id)}" class="workspace-tab ${x.id===state.activeWorkspaceTab?'active':''} ${(state.workspaceSelectedTabs||[]).includes(x.id)?'selected':''}"><button type="button" data-workspace-save="${esc(x.id)}" aria-label="${state.lang==='ar'?'حفظ التبويب للجلسة القادمة':'Save tab for next session'}" aria-pressed="${(state.workspaceSavedTabs||[]).includes(x.id)}">${(state.workspaceSavedTabs||[]).includes(x.id)?'★':'☆'}</button><button type="button" class="workspace-tab-select" ${state.loading?'disabled':''} data-workspace-tab="${esc(x.id)}" title="${esc(t(x.view))}" aria-pressed="${x.id===state.activeWorkspaceTab}"><span class="workspace-tab-title">${esc(t(x.view))}</span></button><button type="button" class="workspace-tab-close" ${state.loading?'disabled':''} data-workspace-close="${esc(x.id)}" aria-label="${esc(t(x.view))} ×">×</button></span>`).join('')}</div><div class="workspace-tabs-actions"><button type="button" class="workspace-split-toggle" ${state.loading||(!state.splitView&&(state.workspaceSelectedTabs||[]).length!==2)?'disabled':''} data-workspace-split aria-pressed="${state.splitView}" title="${state.lang==='ar'?'حدد تبويبين بكنترول ثم قارن':'Ctrl/Cmd-click two tabs to compare'}">${state.lang==='ar'?'مقارنة':'Split'}</button><button type="button" class="workspace-refresh" ${state.loading||!state.workspaceTabs.length?'disabled':''} data-workspace-refresh aria-label="${t('workspaceRefresh')}" title="${t('workspaceRefresh')}">↻</button></div></nav>`}
function workspaceTabToggleSelection_(id){if(state.loading)return;workspaceCaptureSnapshot_();state.workspaceRestorePending=state.activeWorkspaceTab;const selected=state.workspaceSelectedTabs||[];state.workspaceSelectedTabs=selected.includes(id)?selected.filter(x=>x!==id):[...selected.slice(-1),id];if(state.workspaceSelectedTabs.length!==2)state.splitView=false;render()}
function workspaceTabReorder_(from,to,after){
  if(state.loading||from===to)return;
  const source=state.workspaceTabs.findIndex(tab=>tab.id===from);
  const target=state.workspaceTabs.findIndex(tab=>tab.id===to);
  if(source<0||target<0)return;
  const destination=after===undefined?target:target+Number(after)-Number(source<target);
  if(destination===source)return;
  workspaceCaptureSnapshot_();
  state.workspaceRestorePending=state.activeWorkspaceTab;
  state.workspaceTabs.splice(destination,0,state.workspaceTabs.splice(source,1)[0]);
  workspaceTabsSave_();
  render();
}
function workspaceWireTabs_(){
  const tabs=[...document.querySelectorAll('[data-workspace-drag]')];
  let dragging='',pointerId=null,pointerStartX=0,pointerStartY=0,pointerActive=false,pointerSource=null,pointerTarget=null;
  const clear=()=>tabs.forEach(tab=>delete tab.dataset.dropSide);
  const isAfter=(tab,event)=>{
    const box=tab.getBoundingClientRect();
    const rightHalf=event.clientX>=box.left+box.width/2;
    return getComputedStyle(tab).direction==='rtl'?!rightHalf:rightHalf;
  };
  for(const tab of tabs){
    tab.ondragstart=event=>{
      dragging=tab.dataset.workspaceDrag;
      event.dataTransfer.setData('text/plain',dragging);
      event.dataTransfer.effectAllowed='move';
    };
    tab.ondragover=event=>{
      if(!dragging||dragging===tab.dataset.workspaceDrag)return;
      event.preventDefault();
      event.dataTransfer.dropEffect='move';
      clear();
      tab.dataset.dropSide=isAfter(tab,event)?'after':'before';
    };
    tab.ondragleave=event=>{if(!tab.contains(event.relatedTarget))delete tab.dataset.dropSide};
    tab.ondragend=()=>{dragging='';clear()};
    tab.ondrop=event=>{
      if(!dragging)return;
      event.preventDefault();
      clear();
      workspaceTabReorder_(dragging,tab.dataset.workspaceDrag,isAfter(tab,event));
      dragging='';
    };
    tab.onpointerdown=event=>{
      if(state.loading||event.button!==0||event.target.closest('[data-workspace-close],[data-workspace-save],.workspace-tabs-actions'))return;
      pointerId=event.pointerId;pointerStartX=event.clientX;pointerStartY=event.clientY;pointerActive=false;pointerSource=tab;pointerTarget=null;
    };
    tab.onpointermove=event=>{
      if(pointerId!==event.pointerId||!pointerSource)return;
      const dx=event.clientX-pointerStartX,dy=event.clientY-pointerStartY;
      if(!pointerActive&&Math.hypot(dx,dy)<8)return;
      pointerActive=true;dragging=pointerSource.dataset.workspaceDrag;
      try{pointerSource.setPointerCapture?.(pointerId)}catch(ignore){}pointerSource.classList.add('is-pointer-dragging');
      event.preventDefault();clear();
      const target=document.elementFromPoint(event.clientX,event.clientY)?.closest?.('[data-workspace-drag]');
      pointerTarget=target&&target!==pointerSource?target:null;if(pointerTarget)pointerTarget.dataset.dropSide=isAfter(pointerTarget,event)?'after':'before';
    };
    tab.onpointerup=event=>{
      if(pointerId!==event.pointerId)return;
      const pointed=pointerActive?document.elementFromPoint(event.clientX,event.clientY)?.closest?.('[data-workspace-drag]'):null,target=pointed&&pointed!==pointerSource?pointed:pointerTarget;
      if(pointerActive&&target&&target!==pointerSource)workspaceTabReorder_(pointerSource.dataset.workspaceDrag,target.dataset.workspaceDrag,isAfter(target,event));
      pointerSource?.classList.remove('is-pointer-dragging');try{pointerSource?.releasePointerCapture?.(pointerId)}catch(ignore){}pointerId=null;pointerActive=false;pointerSource=null;pointerTarget=null;dragging='';clear();
    };
    tab.onpointercancel=()=>{pointerSource?.classList.remove('is-pointer-dragging');pointerId=null;pointerActive=false;pointerSource=null;pointerTarget=null;dragging='';clear()};
  }
  document.querySelectorAll('[data-workspace-save]').forEach(el=>el.onclick=()=>{workspaceCaptureSnapshot_();state.workspaceRestorePending=state.activeWorkspaceTab;const id=el.dataset.workspaceSave,a=state.workspaceSavedTabs||[];state.workspaceSavedTabs=a.includes(id)?a.filter(x=>x!==id):[...a,id];workspaceTabsSave_();render()})}
function workspaceTabOpen_(v){workspaceCaptureSnapshot_();if(state.loading)return;if(!nav.includes(v)||!allowed(v))return;if(state.workspaceTabs.length>=8){state.notice={type:'error',text:t('tabLimit')};render();return}const fresh=Date.now()-Number(state.loadedAt[v]||0)<300000,id=crypto.randomUUID();state.workspaceTabs.push({id,view:v});state.activeWorkspaceTab=id;state.view=v;state.sidebarOpen=false;workspaceTabsSave_();state.loading=!fresh;state.notice=null;render();if(fresh){if(financialReadViews_.has(v))financialQueueRefresh_(0);return}load().then(()=>state.loadedAt[v]=Date.now()).catch(e=>state.notice={type:'error',text:e.message||String(e)}).finally(()=>{state.loading=false;render()})}
function workspaceTabActivate_(id,skipCapture=false){if(!skipCapture)workspaceCaptureSnapshot_();if(state.loading)return;const x=state.workspaceTabs.find(t=>t.id===id);if(!x)return;state.activeWorkspaceTab=id;state.view=x.view;if(state.splitView){if(!(state.workspaceSelectedTabs||[]).includes(id))state.splitView=false;else state.splitPeerId=state.workspaceSelectedTabs.find(x=>x!==id)||''}state.workspaceRestorePending=id;if(state.workspaceSnapshots?.[id]?.data){const cashAccounts=state.data.cashAccounts;state.data=copyWorkspaceData_(state.workspaceSnapshots[id].data);if(x.view==='transaction'&&Array.isArray(cashAccounts))state.data.cashAccounts=cashAccounts;}state.notice=null;workspaceTabsSave_();setSidebar(false);if((x.view!=='transaction'||(state.data.finishItems?.length&&state.data.cashAccounts?.length))&&(state.workspaceSnapshots?.[id]||Date.now()-Number(state.loadedAt[state.view]||0)<300000)){state.loading=false;render();if(financialReadViews_.has(x.view))financialQueueRefresh_(0);return}state.loading=true;render();load().then(()=>state.loadedAt[state.view]=Date.now()).catch(e=>state.notice={type:'error',text:e.message||String(e)}).finally(()=>{state.loading=false;render()})}
function workspaceTabClose_(id){workspaceCaptureSnapshot_();if(state.loading)return;if(id===state.activeWorkspaceTab&&!workspaceCanLeave_())return;const i=state.workspaceTabs.findIndex(x=>x.id===id);if(i<0)return;const active=id===state.activeWorkspaceTab;state.workspaceRestorePending=state.activeWorkspaceTab;state.workspaceTabs.splice(i,1);state.workspaceSelectedTabs=(state.workspaceSelectedTabs||[]).filter(x=>x!==id);state.workspaceSavedTabs=(state.workspaceSavedTabs||[]).filter(x=>x!==id);if(state.workspaceSelectedTabs.length!==2){state.splitView=false;state.splitPeerId=''}if(state.workspaceSnapshots)delete state.workspaceSnapshots[id];if(!state.workspaceTabs.length){state.activeWorkspaceTab='';state.workspaceRestorePending='';state.view='';state.notice=null;workspaceTabsSave_();render();return}if(active){const next=state.workspaceTabs[Math.min(i,state.workspaceTabs.length-1)];state.activeWorkspaceTab=next.id;state.view=next.view}workspaceTabsSave_();if(active){workspaceTabActivate_(state.activeWorkspaceTab,true);return}render()}
function render(){if(state.profile&&state.view!==''&&!state.workspaceTabs.length)workspaceTabsLoad_();document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';const menu=nav.filter(allowed).map(k=>`<button data-view="${k}" class="${state.view===k?'active':''} ${k==='settings'?'nav-settings':''}">${navIcon(k)}<span>${t(k)}</span></button>`).join('');document.querySelector('#app').innerHTML=`<div class="layout"><button class="sidebar-backdrop" aria-label="${state.lang==='ar'?'إغلاق القائمة':'Close menu'}"></button><aside class="sidebar ${state.sidebarOpen?'open':''}"><div class="sidebar-brand">${logo()}<small>FOOZIX Live</small></div><nav class="nav">${menu}</nav></aside><main class="main"><header class="topbar"><button id="menuToggle" class="menu-toggle" aria-label="${state.lang==='ar'?'فتح القائمة':'Close menu'}" aria-expanded="${state.sidebarOpen}">☰</button><span class="welcome">${t('hello')}، ${esc(state.lang==='ar'?(state.profile.nameAr||state.profile.nameEn):(state.profile.nameEn||state.profile.nameAr))}<small>${esc(state.profile.email||'')}</small></span>${workspaceTabsMarkup_()}<button id="helpOpen" class="help-button" type="button" aria-label="${state.lang==='ar'?'مساعدة ودليل الاستخدام':'Help and user manual'}" title="${state.lang==='ar'?'مساعدة ودليل الاستخدام':'Help and user manual'}">؟</button><button id="lang" class="language">${t('language')}</button><button id="logout" class="language">${state.lang==='ar'?'تسجيل الخروج / تبديل الحساب':'Sign out / Switch account'}</button></header><section class="content">${state.loading?`<div class="view-loading">${foozixLoader_(true)}</div>`:''}${state.notice?`<div class="notice ${state.notice.type}">${esc(state.notice.text)}</div>`:''}${workspaceContentMarkup_()}</section></main></div><aside id="helpCenter" class="help-center" aria-hidden="true"><div class="help-head"><div><h2>${state.lang==='ar'?'مركز مساعدة FOOZIX':'FOOZIX Help Center'}</h2><small>${state.lang==='ar'?'اكتب ما تريد عمله بأي صياغة':'Describe what you want in your own words'}</small></div><button id="helpClose" type="button" aria-label="${state.lang==='ar'?'إغلاق':'Close'}">×</button></div><label class="help-search"><span>⌕</span><input id="helpSearch" type="search" autocomplete="off" placeholder="${state.lang==='ar'?'مثال: عايز أطبع مشروع أو أسجل فلوس داخلة':'Example: print a project or record money received'}"></label><div class="help-suggestions"><button type="button" data-help-query="${state.lang==='ar'?'اطبع كشف مشروع':'print project statement'}">${state.lang==='ar'?'طباعة كشف مشروع':'Print project statement'}</button><button type="button" data-help-query="${state.lang==='ar'?'سجل دفعة':'record payment'}">${state.lang==='ar'?'تسجيل دفعة':'Record payment'}</button><button type="button" data-help-query="${state.lang==='ar'?'عدل اسم عميل':'edit client name'}">${state.lang==='ar'?'تعديل عميل':'Edit client'}</button></div><div id="helpResults" class="help-results"></div></aside><button id="helpShade" class="help-shade" aria-label="${state.lang==='ar'?'إغلاق المساعدة':'Close help'}"></button>`;document.querySelectorAll('.sidebar [data-view]').forEach(b=>{b.onclick=e=>{if(e.ctrlKey||e.metaKey||e.button===1){e.preventDefault();workspaceTabOpen_(b.dataset.view)}else openView(b.dataset.view)};b.onauxclick=e=>{if(e.button===1){e.preventDefault();workspaceTabOpen_(b.dataset.view)}}});document.querySelectorAll('[data-workspace-tab]').forEach(b=>b.onclick=e=>{if(e.ctrlKey||e.metaKey)workspaceTabToggleSelection_(b.dataset.workspaceTab);else workspaceTabActivate_(b.dataset.workspaceTab)});document.body.onclick=null;workspaceWireTabs_();document.querySelectorAll('[data-workspace-close]').forEach(b=>b.onclick=e=>{e.stopPropagation();workspaceTabClose_(b.dataset.workspaceClose)});document.querySelector('[data-workspace-split]')?.addEventListener('click',workspaceSplitToggle_);document.querySelectorAll('.workspace-split-activate').forEach(b=>b.onclick=()=>workspaceTabActivate_(b.dataset.workspaceTab));document.querySelector('[data-workspace-refresh]')?.addEventListener('click',async e=>{const button=e.currentTarget;button.disabled=true;button.classList.add('is-refreshing');button.setAttribute('aria-busy','true');try{await pullRefreshCurrentView_()}finally{button.disabled=false;button.classList.remove('is-refreshing');button.removeAttribute('aria-busy')}});document.querySelector('#menuToggle').onclick=()=>setSidebar(!state.sidebarOpen);document.querySelector('.sidebar-backdrop').onclick=()=>setSidebar(false);document.querySelector('#helpOpen').onclick=openHelp_;document.querySelector('#helpClose').onclick=closeHelp_;document.querySelector('#helpShade').onclick=closeHelp_;document.querySelector('#helpSearch').oninput=e=>renderHelpResults_(e.target.value);document.querySelectorAll('[data-help-query]').forEach(b=>b.onclick=()=>{const input=document.querySelector('#helpSearch');input.value=b.dataset.helpQuery;renderHelpResults_(input.value)});document.querySelector('#helpCenter').onclick=e=>{const go=e.target.closest('[data-help-view]');if(!go)return;closeHelp_();openView(go.dataset.helpView)};document.querySelector('#lang').onclick=()=>{workspaceCaptureSnapshot_();state.workspaceRestorePending=state.activeWorkspaceTab;state.lang=state.lang==='ar'?'en':'ar';localStorage.setItem('foozix.lang',state.lang);render()};document.querySelector('#logout').onclick=()=>{const email=state.profile?.email||'';clearSessionToken_();try{sessionStorage.removeItem('foozix.workspace.tabs.v1')}catch(ignore){}state.workspaceTabs=[];state.activeWorkspaceTab='';state.view='dashboard';state.profile=null;state.data={};state.loadedAt={};loginView('',email)};wire()}
function viewFresh(view){return Number(state.loadedAt[view]||0)>0}
async function openView(next){if(!state.workspaceTabs.length)return workspaceTabOpen_(next);workspaceCaptureSnapshot_();if(state.loading)return;if(next===state.view){setSidebar(false);return}const active=state.workspaceTabs.find(x=>x.id===state.activeWorkspaceTab);if(active&&active.view!==next&&!workspaceCanLeave_())return;if(active)active.view=next;workspaceTabsSave_();state.view=next;state.notice=null;state.sidebarOpen=false;if(Date.now()-Number(state.loadedAt[next]||0)<300000){state.loading=false;render();return}state.loading=true;render();try{await load();state.loadedAt[next]=Date.now()}catch(error){state.notice={type:'error',text:error.message||String(error)}}finally{state.loading=false;render()}}
function view(){if(state.view==='dashboard')return dash();if(state.view==='transaction')return txFormSmart();if(meta[state.view])return masterSmart(state.view);if(state.view==='employees')return employeesSmart();if(state.view==='loans')return loansSmart();if(state.view==='tasks')return approvals();if(state.view==='reports')return reports();if(state.view==='finance')return financeSmart();if(state.view==='assets')return assets();if(state.view==='audit')return auditView();if(state.view==='settings')return settings();return `<h1>${t(state.view)}</h1>${table(state.data[state.view]||[])}`}
function assets(){const items=state.data.assets||[],history=state.data.historicalAssetMovements||[];return `<h1>${t('assets')}</h1><div class="panel"><p>${state.lang==='ar'?'سجل الأصول الحالية والمشتريات التاريخية المرحلة.':'Current asset register and migrated historical asset purchases.'}</p></div>${items.length?table(items):history.length?table(history):`<div class="panel empty">${t('none')}</div>`}`}
function auditView(){const items=state.data.audit||[];return `<h1>${t('audit')}</h1><div class="panel"><div class="form-grid"><label class="field">${state.lang==='ar'?'من تاريخ':'From date'}<input id="auditFrom" type="date"></label><label class="field">${state.lang==='ar'?'إلى تاريخ':'To date'}<input id="auditTo" type="date"></label></div><div class="actions"><button id="filterAudit" class="primary">${state.lang==='ar'?'تطبيق':'Apply'}</button><button id="printAudit" class="secondary">PDF / ${state.lang==='ar'?'طباعة':'Print'}</button></div></div><div id="auditOutput" class="formal-report">${reportHeader_(state.lang==='ar'?'سجل المراجعة':'Audit log','')}${table(items)}</div>`}
function settings(){const backups=state.data.backups||[],a=state.data.automationStatus||{},b=a.backup||{},al=a.alerts||{};const status=x=>x?state.lang==='ar'?'مفعّل':'Enabled':state.lang==='ar'?'متوقف':'Disabled';return `<h1>${t('settings')}</h1><div class="grid"><article class="card"><b>${state.lang==='ar'?'النسخ الاحتياطي التلقائي':'Automatic backup'}</b><strong>${status(b.enabled)}</strong><small>${state.lang==='ar'?'الجدول':'Schedule'}: ${esc(b.schedule||'02:00')} — ${state.lang==='ar'?'آخر تشغيل':'Last run'}: ${esc(b.lastRun||'—')} ${esc(b.lastStatus||'')}</small></article><article class="card"><b>${state.lang==='ar'?'فحص التنبيهات':'Alert checks'}</b><strong>${status(al.enabled)}</strong><small>${state.lang==='ar'?'الجدول':'Schedule'}: ${esc(al.schedule||'EVERY_HOUR')} — ${state.lang==='ar'?'آخر تشغيل':'Last run'}: ${esc(al.lastRun||'—')}</small></article></div><div class="panel"><div class="actions"><button id="driveSetup" class="primary">${state.lang==='ar'?'تهيئة مجلدات المستندات':'Set up document folders'}</button><button id="backupNow" class="primary">${state.lang==='ar'?'إنشاء نسخة احتياطية الآن':'Create backup now'}</button><button id="backupSchedule" class="secondary">${state.lang==='ar'?'تفعيل النسخ اليومي الساعة 2 صباحًا':'Enable daily backup at 2 AM'}</button><button id="backupDisable" class="secondary">${state.lang==='ar'?'إيقاف النسخ اليومي':'Disable daily backup'}</button><button id="alertSchedule" class="secondary">${state.lang==='ar'?'تفعيل فحص التنبيهات كل ساعة':'Enable hourly alert checks'}</button><button id="alertDisable" class="secondary">${state.lang==='ar'?'إيقاف فحص التنبيهات':'Disable alert checks'}</button></div></div><div class="panel"><h2>${state.lang==='ar'?'استعادة نسخة احتياطية':'Restore a backup'}</h2><p>${state.lang==='ar'?'الاستعادة تنشئ نسخة أمان تلقائيًا أولًا، وهي متاحة للمالك التقني فقط.':'A safety backup is created automatically first. Only the technical owner can restore.'}</p><div class="form-grid"><label class="field">${state.lang==='ar'?'معرف النسخة':'Backup ID'}<select id="restoreBackupId"><option value=""></option>${backups.filter(x=>x['الحالة']==='SUCCESS').map(x=>`<option value="${esc(x['معرف النسخة'])}">${esc(x['بدأ في'])} — ${esc(x['معرف النسخة'])}</option>`).join('')}</select></label><label class="field">${state.lang==='ar'?'اكتب RESTORE للتأكيد':'Type RESTORE to confirm'}<input id="restoreConfirm"></label></div><button id="restoreBackup" class="secondary">${state.lang==='ar'?'استعادة النسخة المحددة':'Restore selected backup'}</button></div>${table(backups)}`}
function projectFundingUsage_(p){const paid=Number(p.totalClientFunding??p.receipts),available=Number(p.availableClientFunds);return paid>0&&Number.isFinite(available)?Math.max(0,Math.round((paid-available)/paid*100)):null}
function projectStatusLabel_(p){if(p.designOnly)return state.lang==='ar'?'تصميم فقط':'Design only';if(Number(p.designReceipts||0)||Number(p.designExpenses||0))return state.lang==='ar'?'تنفيذ + تصميم':'Execution + design';return state.lang==='ar'?'تنفيذ':'Execution'}
function projectMetric_(label,value,tone,extra=''){return `<div class="project-metric ${tone}"><span>${label}</span><strong>${tone==='balance'?(value===null?'—':'<bdi dir="ltr">'+esc(money(value))+'</bdi>'):money(value)}</strong>${extra}</div>`}
function projectSummaryTable_(projects){if(!projects.length)return `<div class="empty">${t('none')}</div>`;const ar=state.lang==='ar';return `<div class="project-summary-list">${projects.map((p,index)=>{const usage=projectFundingUsage_(p),tone=usage===null?'neutral':usage>=100?'danger':usage>=80?'warning':'ok',name=p['الاسم العربي']||p['الاسم الإنجليزي']||p['معرف المشروع'],status=projectStatusLabel_(p),balance=clientBalanceAmount_(p),credit=balance===null?0:Math.max(0,balance),outstanding=balance===null?0:Math.max(0,-balance);return `<article class="project-finance-row ${p.designOnly?'is-design-only':''}"><div class="project-finance-main"><div class="project-identity"><span class="project-index">${index+1}</span><div><b>${esc(name)}</b><small>${esc(status)}</small></div></div><div class="funding-usage ${tone}" aria-label="${ar?'استهلاك تمويل العميل':'Client-funds usage'}"><b>${usage===null?(p.calculationComplete===false?(ar?'قيد المراجعة':'Under review'):(ar?'بدون تمويل':'No funding')):usage+'%'}</b><span><i style="width:${Math.min(100,Number(usage)||0)}%"></i></span><small>${ar?'استهلاك التمويل':'Funding usage'}</small></div>${projectMetric_(ar?'قيمة أعمال التنفيذ':'Execution value',p.clientValue,'execution')}${projectMetric_(ar?'إجمالي تمويل التنفيذ':'Execution funding',p.totalClientFunding,'funding')}${projectMetric_(ar?'مصروفات التنفيذ':'Execution expenses',p.expenses,'expense')}${projectMetric_(clientBalanceLabel_(state.lang),clientBalanceAmount_(p),'balance',`<em class="metric-state ${outstanding>0?'due':credit>0?'credit':'settled'}">${balance===null?(ar?'غير متاح':'Unavailable'):outstanding>0?(ar?'مطلوب':'Due'):credit>0?(ar?'للعميل':'Credit'):(ar?'متوازن':'Balanced')}</em>`)}<button class="project-detail-toggle" type="button" aria-expanded="false" aria-controls="project-detail-${index}">${ar?'التفاصيل':'Details'} <span>⌄</span></button></div><div class="project-finance-detail" id="project-detail-${index}" hidden>${projectMetric_(ar?'تحصيلات التنفيذ في حسابات الشركة':'Execution receipts to company',p.receipts,'funding')}${projectMetric_(ar?'دفعات تنفيذ مباشرة من العميل':'Direct execution payments',p.directClientPayments,'funding')}${projectMetric_(ar?'النسبة المستحقة':'Due markup',p.percentageDue,'markup')}${projectMetric_(ar?'النسبة المحصلة':'Collected markup',p.markupCollected,'markup')}${projectMetric_(ar?'المتبقي من النسبة':'Uncollected markup',p.markupOutstanding,'markup')}${projectMetric_(ar?'رصيد تمويل التنفيذ المتاح':'Available execution funding',p.availableClientFunds,'available')}${projectMetric_(ar?'دفعات التصميم':'Design receipts',p.designReceipts,'design')}${projectMetric_(ar?'مدفوعات التصميم الخارجي':'Design costs',p.designExpenses,'design')}${projectMetric_(ar?'فرق تحصيلات ومدفوعات التصميم الخارجي':'Design net',p.designNet,'design')}</div></article>`}).join('')}</div>`}
function dashboardKpi_(label,value,tone,scope,help){return `<article class="card dashboard-kpi ${tone}"><span>${label}</span><small>${help||scope}</small><strong>${money(value)}</strong><em>${scope}</em></article>`}
function dashboardMarkupTotals_(projects){
  projects=(projects||[]).filter(p=>p.calculationComplete!==false&&p['القراءة المالية مكتملة']!==false);
  const activeIds=new Set(projects.map(x=>String(x['معرف المشروع']))),source=state.data.dashboardMarkupUsage||{};
  if(!Object.prototype.hasOwnProperty.call(state.data,'dashboardMarkupUsage')||source.unavailable)return {available:false,earned:0,used:0,remaining:0,pending:false};
  const groups=(source.groups||[]).filter(group=>(group.ids||[group.projectId]).some(id=>activeIds.has(String(id))));
  return {available:true,earned:(projects||[]).reduce((sum,p)=>sum+Number(p.percentageDue||0),0),used:groups.reduce((sum,g)=>sum+Number(g.used||0),0),remaining:groups.reduce((sum,g)=>sum+Number(g.remaining||0),0),pending:groups.some(g=>g.pendingReview)};
}
function financialProjectDashboard_(controls=''){
  const s=state.data.projectFinancialSummary;if(!s)return '';
  const x=s.totals,n=s.active.length,ar=state.lang==='ar',scope=ar?`${n} مشروعًا جاريًا`:`${n} active projects`,markup=dashboardMarkupTotals_(s.active),liveText=ar?'تتحدث تلقائيًا كل 10 ثوانٍ وعند أي تسجيل أو تعديل أو إلغاء، من دون الضغط على زر.':'Updates automatically every 10 seconds and after every create, edit or cancellation, without pressing a button.',help=ar?{
    execution:'إجمالي قيمة التنفيذ المحسوبة على العملاء حتى الآن',funding:'صافي دفعات العملاء ودفعهم المباشر والمبالغ المرتجعة وحصيلة البيع لصالحهم',expense:'تكلفة الأعمال المحمّلة على العملاء، وتشمل ما دفعوه مباشرة؛ مصروفات الشركة منفصلة',protected:'أموال عملاء ما زالت محجوزة للصرف على التنفيذ ولا تُعد ربحًا متاحًا',shortfall:'إجمالي العجز في المشروعات التي تجاوزت مصروفاتها وتمويلها المتاح',due:'مبالغ مطلوبة من العملاء لتغطية قيمة الأعمال المنفذة',credit:'مبالغ زائدة لصالح العملاء بعد تغطية قيمة الأعمال',markupEarned:'إجمالي نسبة الشركة المستحقة من الأعمال المسجلة',markupUsed:'ما سُجل أنه سُحب أو استُخدم من نسبة الشركة',markupRemaining:'المتبقي من نسبة الشركة بعد خصم المسحوب المسجل',receipts:'تحويلات التنفيذ التي دخلت حسابات الشركة فقط',direct:'مبالغ دفعها العملاء مباشرة للموردين أو المقاولين',design:'المبالغ المحصلة مقابل التصميم فقط',designNet:'دفعات التصميم ناقص مدفوعات التصميم الخارجي'
  }:{execution:'Total execution value billed to clients to date',funding:'All client execution funding: company receipts and direct payments',expense:'Actual spend on active-project execution',protected:'Client money still reserved for execution and not available profit',shortfall:'Combined deficit where execution funding is already exhausted',due:'Amounts clients still owe for executed work',credit:'Client overpayments after billed work is covered',markupEarned:'Company markup earned from recorded work',markupUsed:'Company markup recorded as withdrawn or used',markupRemaining:'Company markup left after recorded usage',receipts:'Execution money received into company accounts only',direct:'Amounts clients paid directly to suppliers or contractors',design:'Amounts received for design work only',designNet:'Design receipts minus design costs'};
  const markupCards=markup.available?`${dashboardKpi_(ar?'إجمالي نسبة الشركة المستحقة':'Company markup earned',markup.earned,'markup',scope,help.markupEarned)}${dashboardKpi_(ar?'المسحوب من نسبة الشركة':'Company markup used',markup.used,'markup-used',scope,help.markupUsed)}${dashboardKpi_(ar?'المتبقي من نسبة الشركة':'Company markup remaining',markup.remaining,'markup-left',scope,help.markupRemaining)}`:`<article class="card dashboard-kpi unavailable"><span>${ar?'استخدام نسبة الشركة':'Company markup usage'}</span><small>${ar?'تعذر قراءة سجل الاستخدام؛ لا يُعرض رقم تقديري':'The usage register is unavailable; no estimate is shown'}</small><strong>—</strong><em>${scope}</em></article>`;
  return `<section class="financial-dashboard"><div class="financial-dashboard-title"><div><small>${ar?'قراءة مباشرة من السجلات المالية للمشروعات الجارية فقط':'Live from active-project financial records only'}</small><h2>${ar?'الملخص المالي للمشروعات الجارية':'Active projects financial summary'}</h2></div><span>${scope}</span></div><div class="dashboard-live-note"><b>${ar?'مباشر وتلقائي':'Live and automatic'}</b><span>${liveText}</span>${markup.pending?`<em>${ar?'يوجد تعديل في استخدام النسبة بانتظار المراجعة':'A markup-usage update is pending review'}</em>`:''}</div><div class="dashboard-summary-group"><h3>${ar?'الصورة السريعة للشركاء':'Partner quick view'}</h3><div class="dashboard-kpi-grid">${dashboardKpi_(ar?'إجمالي مصروفات المشروعات':'Total project expenses',x.expenses,'expense',scope,help.expense)}${dashboardKpi_(ar?'أموال العملاء المحجوزة للتنفيذ':'Protected client funds',x.protectedClientFunds,'available',scope,help.protected)}${dashboardKpi_(ar?'عجز تمويل المشروعات':'Project funding shortfall',x.fundingShortfall,'shortfall',scope,help.shortfall)}${dashboardKpi_(ar?'المطلوب تحصيله من العملاء':'Due from clients',x.outstanding,'due',scope,help.due)}${markupCards}</div></div><div class="dashboard-summary-group supporting"><h3>${ar?'تفاصيل تشرح الأرقام':'Supporting figures'}</h3><div class="dashboard-kpi-grid">${dashboardKpi_(ar?'قيمة أعمال التنفيذ':'Execution work value',x.clientValue,'execution',scope,help.execution)}${dashboardKpi_(ar?'إجمالي تمويل التنفيذ':'Total execution funding',x.totalClientFunding,'funding',scope,help.funding)}${dashboardKpi_(ar?'تحويلات التنفيذ لحسابات الشركة':'Execution receipts to company',x.receipts,'funding',scope,help.receipts)}${dashboardKpi_(ar?'دفع مباشر من العملاء':'Direct client payments',x.directClientPayments,'funding',scope,help.direct)}${dashboardKpi_(ar?'أرصدة زائدة لصالح العملاء':'Client credit balances',x.clientCredit,'credit',scope,help.credit)}${dashboardKpi_(ar?'دفعات التصميم':'Design receipts',x.designReceipts,'design',scope,help.design)}${dashboardKpi_(ar?'صافي حسابات التصميم':'Net design accounts',x.designNet,'design',scope,help.designNet)}</div></div>${controls}<section class="panel active-projects-panel"><div class="section-heading"><div><small>${ar?'التنفيذ والتصميم والنسب في قراءة واحدة':'Execution, design and markup in one view'}</small><h2>${ar?'المشروعات الجارية':'Active projects'}</h2></div><span>${n}</span></div>${projectSummaryTable_(s.active)}</section><details class="panel archive-projects"><summary><span>${ar?'أرشيف المشروعات':'Project archive'}</span><b>${s.archived.length}</b></summary>${projectSummaryTable_(s.archived)}</details></section>`;
}
function dash(){const alerts=state.data.alerts||[];return `<h1>${t('dashboard')}</h1><div class="grid"><article class="card">${t('tasks')}<strong>${(state.data.tasks||[]).length}</strong></article><article class="card">${t('projects')}<strong>${(state.data.projects||[]).length}</strong></article><article class="card">${t('employees')}<strong>${(state.data.employees||[]).length}</strong></article><article class="card">${state.lang==='ar'?'التنبيهات المفتوحة':'Open alerts'}<strong>${alerts.length}</strong></article></div>${financialProjectDashboard_()}${alerts.length?`<div class="panel">${alerts.slice(0,10).map(a=>`<p><b>${esc(a['مستوى الخطورة'])}</b> — ${esc(state.lang==='ar'?a['الرسالة العربية']:a['الرسالة الإنجليزية'])}</p>`).join('')}</div>`:''}`}
function txForm(){const allTypes=[['PROJECT_EXPENSE','مصروف مشروع','Project expense'],['CUSTOMER_RECEIPT','تحصيل عميل','Customer receipt'],['SUPPLIER_PAYMENT','دفع مورد/مقاول','Supplier payment'],['INTERNAL_TRANSFER','تحويل داخلي','Internal transfer'],['EMPLOYEE_LOAN','سلفة موظف','Employee loan'],['EMPLOYEE_LOAN_REPAYMENT','سداد سلفة','Loan repayment'],['PAYROLL_PAYMENT','دفع رواتب','Payroll payment'],['PARTNER_WITHDRAWAL','مسحوبات شريك','Partner withdrawal'],['PARTNER_DEPOSIT','إيداع شريك','Partner deposit'],['OPERATING_EXPENSE','مصروف تشغيلي','Operating expense'],['BANK_FEE','رسوم بنكية','Bank fee'],['FIXED_ASSET_PURCHASE','شراء أصل ثابت','Fixed asset purchase']];const modules={PROJECT_EXPENSE:'transactions',CUSTOMER_RECEIPT:'transactions',SUPPLIER_PAYMENT:'transactions',INTERNAL_TRANSFER:'transactions',EMPLOYEE_LOAN:'loans',EMPLOYEE_LOAN_REPAYMENT:'loans',PAYROLL_PAYMENT:'payroll',PARTNER_WITHDRAWAL:'finance',PARTNER_DEPOSIT:'finance',OPERATING_EXPENSE:'transactions',BANK_FEE:'finance',FIXED_ASSET_PURCHASE:'assets'};const types=allTypes.filter(x=>canAction(modules[x[0]],'create'));return `<h1>${t('transaction')}</h1><form id="tx" class="panel"><div class="form-grid"><label class="field">${t('type')}<select name="type" required>${types.map(x=>`<option value="${x[0]}">${state.lang==='ar'?x[1]:x[2]}</option>`).join('')}</select></label><label class="field">${t('date')}<input name="transactionDate" type="date" required></label><label class="field">${t('amount')}<input name="amount" type="number" min=".01" step=".01" required></label><label class="field">${t('currency')}<input name="currency" value="EGP"></label><label class="field">${state.lang==='ar'?'سعر الصرف':'Exchange rate'}<input name="exchangeRate" type="number" min=".000001" step=".000001" value="1"></label>${select('projectId',t('project'),state.data.projects||[],'معرف المشروع')}${select('clientId',t('client'),state.data.clients||[],'معرف العميل')}${select('partyId',state.lang==='ar'?'المورد أو المقاول':'Supplier or contractor',state.data.parties||[],'معرف الطرف')}${select('employeeId',t('employee'),state.data.employees||[],'معرف الموظف')}${select('finishItemId',state.lang==='ar'?'بند التشطيب':'Finishing item',state.data.finishItems||[],'معرف البند')}${select('sourceAccountId',state.lang==='ar'?'حساب المصدر':'Source account',state.data.cashAccounts||[],'معرف الحساب النقدي')}${select('targetAccountId',state.lang==='ar'?'حساب المستلم':'Target account',state.data.cashAccounts||[],'معرف الحساب النقدي')}<label class="field">${t('description')}<input name="description" required></label><label class="field">${state.lang==='ar'?'الكمية':'Quantity'}<input name="quantity" type="number" min="0" step=".01"></label><label class="field">${state.lang==='ar'?'الوحدة':'Unit'}<input name="unit"></label><label class="field">${t('payment')}<select name="paymentMethod"><option value="CASH">${state.lang==='ar'?'نقدي':'Cash'}</option><option value="BANK_TRANSFER">${state.lang==='ar'?'تحويل بنكي':'Bank transfer'}</option><option value="CHEQUE">${state.lang==='ar'?'شيك':'Cheque'}</option></select></label><label class="field">${t('reference')}<input name="reference"></label><label class="field">${state.lang==='ar'?'إثبات التحويل أو العملية':'Transfer or transaction evidence'}<input id="evidence" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"><input name="documentId" type="hidden"></label><label class="field">${state.lang==='ar'?'تأكيد مسؤولية التسجيل دون إثبات نقدي':'Confirm responsibility for cash entry without evidence'}<input name="noEvidenceConfirmation" type="checkbox"></label><label class="field">${state.lang==='ar'?'نسبة خاصة للبند % — اتركها فارغة لاستخدام نسبة المشروع':'Item override % — leave blank to use project default'}<input name="markupRate" type="number" min="0" max="100" step=".01" placeholder="${state.lang==='ar'?'نسبة المشروع الافتراضية':'Project default'}"></label><label class="field">${state.lang==='ar'?'تحميل على العميل':'Charge client'}<input name="chargeClient" type="checkbox"></label><label class="field">${state.lang==='ar'?'تتحمله الشركة':'Company bears cost'}<input name="companyBears" type="checkbox"></label><label class="field">${t('notes')}<textarea name="notes"></textarea></label><label class="field">${state.lang==='ar'?'تأكيد إنشاء حركة جديدة رغم التطابق':'Confirm new transaction despite match'}<input name="confirmDuplicate" type="checkbox"></label></div><button class="primary">${t('submit')}</button></form>`}
function master(k){const m=meta[k],items=state.data[k]||[];return `<h1>${t(k)}</h1><form id="master" data-entity="${m.entity}" class="panel"><div class="form-grid">${k==='projects'?select('معرف العميل',t('client'),state.data.clients||[],'معرف العميل')+`<label class="field">${state.lang==='ar'?'النسبة العامة للمشروع %':'Default project markup %'}<input name="النسبة العامة" type="number" min="0" max="100" step=".01" required></label><label class="field">${state.lang==='ar'?'قيمة التصميم':'Design value'}<input name="قيمة التصميم" type="number" min="0" step=".01"></label><label class="field">${state.lang==='ar'?'قيمة العقد':'Contract value'}<input name="قيمة العقد" type="number" min="0" step=".01"></label>`:''}<label class="field">${t('nameAr')}<input name="الاسم العربي" required></label><label class="field">${t('nameEn')}<input name="الاسم الإنجليزي"></label><label class="field">${t('phone')}<input name="الهاتف"></label><label class="field">${t('email')}<input name="البريد" type="email"></label><label class="field">${t('address')}<input name="العنوان"></label></div><button class="primary">${t('add')}</button></form>${table(items)}`}
function employees(){const cycles=state.data.payrollCycles||[],cycle=cycles[0],details=state.data.payrollDetails||[],people=state.data.employees||[];return `<h1>${t('employees')}</h1><form id="employeeForm" class="panel"><h2>${state.lang==='ar'?'إضافة موظف':'Add employee'}</h2><div class="form-grid"><label class="field">${t('nameAr')}<input name="الاسم العربي" required></label><label class="field">${t('nameEn')}<input name="الاسم الإنجليزي"></label><label class="field">${t('email')}<input name="البريد" type="email"></label><label class="field">${t('phone')}<input name="الهاتف"></label><label class="field">${state.lang==='ar'?'الوظيفة':'Job title'}<input name="الوظيفة"></label><label class="field">${state.lang==='ar'?'الراتب الأساسي':'Base salary'}<input name="الراتب الأساسي" type="number" min="0" step=".01"></label><label class="field">${state.lang==='ar'?'تاريخ التعيين':'Hire date'}<input name="تاريخ التعيين" type="date"></label><label class="field">${t('role')}<select name="role"><option value="SITE_ENGINEER">مهندس موقع — Site Engineer</option><option value="HR_ADMIN">مسؤول إداري — HR Admin</option><option value="MANAGER">مدير — Manager</option></select></label><label class="field">${state.lang==='ar'?'السماح بالدخول':'Allow login'}<input name="السماح بالدخول" type="checkbox"></label></div><div class="actions"><button class="primary">${t('add')}</button><button id="payroll" type="button" class="secondary">${t('openPayroll')}</button></div></form><form id="employeeChange" class="panel"><h2>${state.lang==='ar'?'زيادة مرتب أو ترقية':'Salary increase or promotion'}</h2><div class="form-grid">${select('employeeId',t('employee'),people,'معرف الموظف')}<label class="field">${state.lang==='ar'?'نوع التغيير':'Change type'}<select name="changeType"><option value="SALARY">${state.lang==='ar'?'تعديل راتب':'Salary change'}</option><option value="PROMOTION">${state.lang==='ar'?'ترقية':'Promotion'}</option></select></label><label class="field">${state.lang==='ar'?'القيمة الجديدة':'New value'}<input name="newValue" required></label><label class="field">${state.lang==='ar'?'تاريخ السريان':'Effective date'}<input name="effectiveDate" type="date" required></label><label class="field">${t('notes')}<input name="reason"></label></div><button class="primary">${t('submit')}</button></form>${cycle?payrollPanel(cycle,details,people):''}${table(people)}`}
function payrollPanel(cycle,details,people){const pending=details.find(x=>x['حالة الموظف']!=='COMPLETED')||details[0];const person=pending&&people.find(x=>x['معرف الموظف']===pending['معرف الموظف']);return `<div class="panel"><h2>${state.lang==='ar'?'مرتبات':'Payroll'} ${cycle['السنة']}/${cycle['الشهر']} — ${esc(cycle['الحالة'])}</h2>${pending?`<form id="payrollDetail"><input type="hidden" name="id" value="${esc(pending['معرف تفصيل الراتب'])}"><input type="hidden" name="version" value="${esc(pending['الإصدار'])}"><input type="hidden" name="baseSalary" value="${esc(pending['الراتب الأساسي'])}"><p><b>${esc(state.lang==='ar'?(person&&person['الاسم العربي']):(person&&person['الاسم الإنجليزي']))}</b> — ${state.lang==='ar'?'الراتب الأساسي':'Base salary'}: ${esc(pending['الراتب الأساسي'])}</p><div class="form-grid"><label class="field">${state.lang==='ar'?'أيام العمل':'Work days'}<input name="workDays" type="number" min="0" required></label><label class="field">${state.lang==='ar'?'أيام الغياب':'Absence days'}<input name="absenceDays" type="number" min="0" value="0"></label><label class="field">${state.lang==='ar'?'ساعات الإضافي':'Overtime hours'}<input name="overtimeHours" type="number" min="0" value="0"></label><label class="field">${state.lang==='ar'?'قيمة الإضافي':'Overtime value'}<input name="overtimeValue" type="number" min="0" value="0"></label><label class="field">${state.lang==='ar'?'البدلات':'Allowances'}<input name="allowances" type="number" value="0"></label><label class="field">${state.lang==='ar'?'المكافآت':'Bonuses'}<input name="bonuses" type="number" value="0"></label><label class="field">${state.lang==='ar'?'الخصومات':'Deductions'}<input name="deductions" type="number" value="0"></label><label class="field">${state.lang==='ar'?'قسط السلفة':'Loan installment'}<input name="loanInstallment" type="number" value="${esc(pending['قسط السلفة المقترح']||0)}"></label><label class="field">${state.lang==='ar'?'تأكيد اكتمال الموظف':'Employee checkpoint'}<input name="complete" type="checkbox"></label></div><button class="primary">${t('save')}</button></form>`:`<p>${state.lang==='ar'?'اكتملت بيانات جميع الموظفين.':'All employee details are complete.'}</p>`}<div class="actions"><button id="submitPayroll" class="primary" data-id="${esc(cycle['معرف الدورة'])}" data-version="${esc(cycle['الإصدار']||0)}">${state.lang==='ar'?'إتمام وإرسال المرتبات للمراجعة':'Submit payroll for review'}</button><button id="lockPayroll" class="secondary" data-id="${esc(cycle['معرف الدورة'])}" data-version="${esc(cycle['الإصدار']||0)}">${state.lang==='ar'?'الإقفال النهائي':'Final lock'}</button></div></div>`}
function loans(){return `<h1>${t('loans')}</h1><form id="loanForm" class="panel"><div class="form-grid">${select('employeeId',t('employee'),state.data.employees||[],'معرف الموظف')}<label class="field">${t('date')}<input name="date" type="date" required></label><label class="field">${t('amount')}<input name="amount" type="number" min=".01" step=".01" required></label><label class="field">${t('notes')}<input name="overrideReason"></label></div><button class="primary">${t('submit')}</button></form>${table(state.data.loans||[])}`}
function approvals(){const a=state.data.tasks||[];return `<h1>${t('tasks')}</h1>${a.length?a.map(x=>`<article class="panel"><b>${esc(x['الوحدة'])} — ${esc(x['نوع الإجراء'])}</b><p>${esc(x['السبب']||'')}</p><div class="actions"><button class="primary decision" data-id="${x['معرف الموافقة']}" data-value="APPROVE">${t('approve')}</button><button class="secondary decision" data-id="${x['معرف الموافقة']}" data-value="REJECT">${t('reject')}</button></div></article>`).join(''):`<div class="panel empty">${t('none')}</div>`}`}
function reports(){const r=state.data.projectReport,selected=String(state.data.reportProjectId||''),projects=state.data.projects||[];return `<h1>${t('reports')}</h1><div class="panel"><div class="form-grid"><label class="field">${t('project')}<select name="reportProject"><option value=""></option>${projects.map(x=>`<option value="${esc(x['معرف المشروع'])}" ${String(x['معرف المشروع'])===selected?'selected':''}>${esc(x['الاسم العربي']||x['الاسم الإنجليزي']||x['معرف المشروع'])}</option>`).join('')}</select></label></div><div class="actions"><button id="summaryReport" class="primary">${state.lang==='ar'?'الفاتورة المجمعة':'Summary invoice'}</button><button id="detailReport" class="secondary">${state.lang==='ar'?'كشف الحساب التفصيلي':'Detailed statement'}</button><button id="printReport" class="secondary">PDF / ${state.lang==='ar'?'طباعة':'Print'}</button></div></div>${r?reportOutput(r):''}`}
function reportHeader_(title,subtitle){return `<header class="report-head"><div class="report-logo">${logo()}</div><div><h1>${title}</h1><p>${subtitle||'Arte Divino · FOOZIX Live'}</p></div></header>`}
function reportParty_(r){const p=r.project||{},c=r.client||{},ar=state.lang==='ar',clientName=ar?(c['الاسم العربي']||c['الاسم الإنجليزي']):(c['الاسم الإنجليزي']||c['الاسم العربي']),projectName=ar?(p['الاسم العربي']||p['الاسم الإنجليزي']):(p['الاسم الإنجليزي']||p['الاسم العربي']);return `<section class="report-party report-identity"><article class="report-identity-card"><span class="report-identity-label">${ar?'العميل':'Client'}</span><div class="report-identity-title"><h3>${esc(clientName||'—')}</h3><span class="report-code">${ar?'كود العميل':'Client code'}: ${esc(c['كود العميل']||'—')}</span></div><div class="report-identity-meta"><span><b>${ar?'الهاتف':'Phone'}:</b> ${esc(c['الهاتف']||'—')}</span><span><b>${ar?'العنوان':'Address'}:</b> ${esc(c['العنوان']||'—')}</span></div></article><article class="report-identity-card"><span class="report-identity-label">${ar?'المشروع':'Project'}</span><div class="report-identity-title"><h3>${esc(projectName||'—')}</h3><span class="report-code">${ar?'كود المشروع':'Project code'}: ${esc(p['كود المشروع']||'—')}</span></div><div class="report-identity-meta"><span><b>${ar?'موقع المشروع':'Project location'}:</b> ${esc(p['العنوان']||'—')}</span></div></article>${r.contractValue!==null&&Number(r.contractValue)>0?`<div class="report-contract"><b>${ar?'قيمة العقد':'Contract value'}:</b> ${money(r.contractValue)}</div>`:''}</section>`}
function invoiceTable_(rows){return `<div class="report-table"><table><thead><tr><th>${state.lang==='ar'?'البند':'Item'}</th><th>${state.lang==='ar'?'عدد الحركات':'Entries'}</th><th>${state.lang==='ar'?'قيمة الأعمال':'Work value'}</th><th>${state.lang==='ar'?'قيمة النسبة':'Markup value'}</th><th>${state.lang==='ar'?'قيمة العميل':'Client value'}</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${esc(x.nameAr)}${x.companyBears?`<small class="company-tag">${state.lang==='ar'?'على حساب الشركة':'Company account'}</small>`:''}</td><td>${esc(x.count)}</td><td>${x.companyBears?'0.00':money(x.amount)}</td><td>${x.companyBears?'0.00':money(x.percentageValue)}</td><td>${x.companyBears?'0.00':money(x.clientValue)}</td></tr>`).join('')}</tbody></table></div>`}
function detailTable_(r){const rows=r.statement||[],special=(r.statement||[]).some(x=>!x.design&&!x.companyBears&&!['CUSTOMER_RECEIPT','CUSTOMER_REFUND'].includes(x.type)),hasNotes=rows.some(x=>String(x.notes||'').trim());return `<div class="report-table"><table><thead><tr><th>${state.lang==='ar'?'التاريخ':'Date'}</th><th>${state.lang==='ar'?'البند والبيان':'Item & description'}</th><th>${state.lang==='ar'?'الطرف':'Party'}</th>${hasNotes?`<th>${state.lang==='ar'?'الملاحظات':'Notes'}</th>`:''}<th>${state.lang==='ar'?'القيمة':'Amount'}</th>${special?`<th>${state.lang==='ar'?'النسبة المطبّقة على البند':'Applied item rate'}</th>`:''}<th>${state.lang==='ar'?'قيمة النسبة':'Markup value'}</th><th>${state.lang==='ar'?'قيمة العميل':'Client value'}</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${esc(formatDateValue_(x.transactionDate))}</td><td><b>${esc(x.finishItem||'')}</b><br><small>${esc(x.description||'')}${x.companyBears?` · ${state.lang==='ar'?'على حساب الشركة':'Company account'}`:''}</small></td><td>${esc(x.party||'—')}</td>${hasNotes?`<td>${esc(x.notes||'—')}</td>`:''}<td>${x.type==='CUSTOMER_RECEIPT'?money(x.receipt):money(x.amount)}</td>${special?`<td>${(!x.companyBears&&!x.design&&!['CUSTOMER_RECEIPT','CUSTOMER_REFUND'].includes(x.type))?(Number(x.rate||0)*100).toFixed(2)+'%':'—'}</td>`:''}<td>${x.companyBears?'0.00':money(x.percentageValue)}</td><td>${x.companyBears?'0.00':money(x.clientValue)}</td></tr>`).join('')}</tbody></table></div>`}
// CANONICAL_SIGNED_CLIENT_BALANCE_V1
// A balance is positive credit for the client and negative money owed by them.
// Read the canonical signed amount; never relabel an absolute debt as a balance.
function clientBalanceAmount_(record){
  if(!record||typeof record!=='object')return null;
  if(record.designOnly===true||record['مشروع تصميم فقط']===true)return null;
  const parse=value=>!['number','string'].includes(typeof value)||String(value).trim()===''?null:Number.isFinite(Number(value))?Number(value):null;
  for(const key of ['availableBalance','availableClientFunds','الرصيد المتاح المعتمد'])if(Object.prototype.hasOwnProperty.call(record,key))return parse(record[key]);
  const credit=parse(record.clientCredit),due=parse(record.outstanding??record.remaining);
  return credit!==null||due!==null?(credit||0)-(due||0):null;
}
function clientBalanceLabel_(language){return language==='ar'?'رصيد العميل':'Client balance';}

function clientBalanceValueHtml_(record){const amount=clientBalanceAmount_(record);return amount===null?'—':'<bdi dir="ltr">'+esc(money(amount))+'</bdi>';}
function clientBalanceHelp_(){return state.lang==='ar'?'الموجب رصيد للعميل، والسالب مبلغ مطلوب منه.':'Positive: client credit. Negative: amount owed by the client.';}

function reportOutput(r){const detail=state.data.reportMode==='detail',base=(Number(r.baseRate||0)*100).toFixed(2)+'%',title=detail?(state.lang==='ar'?'كشف حساب المشروع التفصيلي':'Detailed project statement'):(state.lang==='ar'?'فاتورة العميل - ملخص المشروع':'Client invoice - project summary'),balanceLabel=clientBalanceLabel_(state.lang);return `<div id="reportOutput" class="formal-report">${reportHeader_(title,(state.lang==='ar'?'حتى تاريخ ':'As of ')+esc(r.asOfDate||''))}${reportParty_(r)}${designSummary_(r)}<div class="report-rate"><span>${state.lang==='ar'?'نسبة المشروع الأساسية':'Base project rate'}</span><strong>${esc(base)}</strong></div>${detail?`<div class="grid report-totals"><article class="card">${state.lang==='ar'?'إجمالي المصروفات حتى الآن':'Expenses to date'}<strong>${money(r.expenses)}</strong></article><article class="card">${state.lang==='ar'?'إجمالي قيمة النسبة المستحقة حتى الآن':'Total markup due to date'}<strong>${money(r.percentageDue)}</strong></article><article class="card">${state.lang==='ar'?'صافي دفعات العميل بعد المردود':'Net client receipts after refunds'}<strong>${money(r.receipts)}</strong></article><article class="card">${clientBalanceLabel_(state.lang)}<strong>${clientBalanceValueHtml_(r)}</strong><small>${clientBalanceHelp_()}</small></article></div>${detailTable_(r)}`:`${invoiceTable_(r.summary||[])}<div class="report-summary"><div><span>${state.lang==='ar'?'إجمالي قيمة الأعمال':'Total work value'}</span><strong>${money(r.workCost)}</strong></div>${Number(r.designValue||0)?`<div><span>${state.lang==='ar'?'قيمة التصميم - منفصلة عن النسبة':'Design value - excluded from markup'}</span><strong>${money(r.designValue)}</strong></div>`:''}<div><span>${state.lang==='ar'?'قيمة النسبة':'Markup value'}</span><strong>${money(r.invoiceMarkup)}</strong></div><div class="grand"><span>${state.lang==='ar'?'إجمالي المستحق':'Total due'}</span><strong>${money(r.total)}</strong></div><div><span>${state.lang==='ar'?'إجمالي المدفوع':'Total paid'}</span><strong>${money(r.receipts)}</strong></div><div class="grand"><span>${balanceLabel}</span><strong>${clientBalanceValueHtml_(r)}</strong><small>${clientBalanceHelp_()}</small></div></div>`}<div class="report-note">${state.lang==='ar'?'أي نسبة خاصة تستبدل نسبة المشروع الأساسية على البند المحدد فقط. البنود التي تتحملها الشركة تظهر فقط دون إدراج قيمتها ضمن حسابات العميل.':'Any special rate replaces the base project rate for that item only. Company-account items are shown without inclusion in client calculations.'}</div><footer class="report-footer">${state.lang==='ar'?'صادر من نظام FOOZIX Live لشركة Arte Divino':'Generated by FOOZIX Live for Arte Divino'} · ${esc(String(r.generatedAt||'').slice(0,19))}</footer></div>`}
function liquidityGuard_(){const summary=state.data.projectFinancialSummary,closed=new Set(['FINANCIALLY_CLOSED','CLOSED','مغلق']),active=(summary?.active||[]).filter(p=>!closed.has(String(p['الحالة المالية']||'').trim().toUpperCase())),clientReserve=active.reduce((sum,p)=>sum+Math.max(0,Number(p.availableClientFunds||0)),0),agreements=state.data.agreements||[],vendorReserve=agreements.filter(a=>String(a['الحالة']||'ACTIVE')==='ACTIVE').reduce((sum,a)=>sum+Math.max(0,Number(a['القيمة المعدلة']||a['القيمة الأصلية']||0)-Number(a['قيمة الأعمال المعتمدة']||0)),0),employees=(state.data.employees||[]).filter(e=>String(e['الحالة']||'Active').toUpperCase()==='ACTIVE'&&String(e['كود الموظف']||'')!=='FOOZIX-OWNER'),basePayroll=employees.reduce((sum,e)=>sum+Number(e['الراتب الأساسي']||0),0),cyclePayroll=(state.data.payrollDetails||[]).reduce((sum,p)=>sum+Number(p['الصافي']||0),0),payrollReserve=Math.max(basePayroll,cyclePayroll),rentReserve=18700,total=clientReserve+vendorReserve+payrollReserve+rentReserve;return {clientReserve,vendorReserve,payrollReserve,rentReserve,total}}
function finance(){const f=state.data.financeDashboard;if(!f)return `<h1>${t('finance')}</h1><div class="panel empty">${t('none')}</div>`;const typeName={BANK:['حساب بنكي','Bank account'],CASH:['خزنة / كاش','Cash vault'],CUSTODY:['عهدة نقدية','Cash custody'],WALLET:['محفظة إلكترونية','E-wallet']},accounts=f.balances||[],g=liquidityGuard_(),safe=Number(f.bookBalance||0)-g.total,month=String(f.generatedAt||new Date().toISOString()).slice(0,7);return `<h1>${t('finance')}</h1><div id="financeOutput" class="formal-report">${reportHeader_(state.lang==='ar'?'تقرير السيولة والأرصدة المالية':'Liquidity and financial balances',(state.lang==='ar'?'حتى ':'As of ')+esc(String(f.generatedAt||'').slice(0,10)))}<div class="finance-account-grid">${accounts.map(a=>`<article class="finance-account"><small>${state.lang==='ar'?(typeName[a.type]?.[0]||a.type):(typeName[a.type]?.[1]||a.type)}</small><h3>${esc(a.name)}</h3><strong>${money(a.balance)}</strong><span>${esc(a.currency||'EGP')} · ${state.lang==='ar'?'آخر تحديث':'Updated'} ${esc(String(a.lastUpdate||'—').slice(0,10))}</span></article>`).join('')}</div><div class="grid report-totals"><article class="card">${state.lang==='ar'?'الرصيد الدفتري':'Book balance'}<strong>${money(f.bookBalance)}</strong></article><article class="card">${state.lang==='ar'?'احتياطي أموال العملاء':'Client-funds reserve'}<strong>${money(g.clientReserve)}</strong></article><article class="card">${state.lang==='ar'?'التزامات الموردين المسجلة':'Recorded vendor commitments'}<strong>${money(g.vendorReserve)}</strong></article><article class="card">${state.lang==='ar'?`احتياطي مرتبات ${month}`:`${month} payroll reserve`}<strong>${money(g.payrollReserve)}</strong></article><article class="card">${state.lang==='ar'?`احتياطي إيجار ${month}`:`${month} rent reserve`}<strong>${money(g.rentReserve)}</strong></article><article class="card">${state.lang==='ar'?`الحد الأقصى للسحب لهذا الشهر (${month})`:`Maximum withdrawal for ${month}`}<strong>${money(safe)}</strong></article></div><div class="report-note">${state.lang==='ar'?'قد يظهر الحد الأقصى بالسالب لبيان العجز الحقيقي. الاحتياطيات الشهرية تُحسب مرة واحدة للشهر ولا تُضاعف المبالغ المدفوعة. الالتزامات الدورية الأخرى لا تدخل إلا بعد تسجيلها.':'The maximum may be negative to show the real shortfall. Monthly reserves are counted once and paid amounts are not duplicated. Other recurring obligations are included only after registration.'}</div><footer class="report-footer">FOOZIX Live · Arte Divino</footer></div><div class="actions no-print"><button id="printFinance" class="secondary">PDF / ${state.lang==='ar'?'طباعة ملخص السيولة والأرصدة':'Print liquidity and balances summary'}</button></div>`}
function readableReferenceText_(value){const text=String(value||'').trim();return /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|MIG-(?:PROJ|CUST|PARTY|CASH|TX)-.*)$/i.test(text)?'':text;}
function referenceMissingLabel_(kind='',current=false){const ar=state.lang==='ar',names={projects:['المشروع','Project'],clients:['العميل','Client'],parties:['المورد أو المقاول','Supplier or contractor'],employees:['الموظف','Employee'],agreements:['الاتفاق','Agreement'],expenseItems:['بند المصروف','Expense item'],finishItems:['بند الأعمال','Work item'],cashAccounts:['الحساب أو الخزينة','Account or cash vault'],documents:['المرفق','Attachment']},name=(names[kind]||['السجل','Record'])[ar?0:1];return ar?name+(current?' الحالي غير متاح — راجع التفاصيل':' غير مسمى — راجع التفاصيل'):name+(current?' currently unavailable — review details':' unnamed — review details');}
function referenceName_(x,catalogs=state.data,kind=''){if(!x)return referenceMissingLabel_(kind);if(x['معرف الاتفاق'])return agreementName(x,catalogs);const keys=state.lang==='ar'?['الاسم العربي','الاسم','اسم الحساب','البند الفرعي','الوصف','الاسم الإنجليزي']:['الاسم الإنجليزي','الاسم','اسم الحساب','البند الفرعي','الوصف','الاسم العربي'];return keys.map(key=>readableReferenceText_(x[key])).find(Boolean)||referenceMissingLabel_(kind);}
function referenceSearch_(x){return [x?.['الاسم الإنجليزي'],x?.['الاسم العربي'],x?.['الاسم'],x?.['اسم الحساب'],x?.['البند الفرعي'],x?.['الوصف'],x?.['معرف العميل'],x?.['معرف المشروع']].filter(Boolean).join(' ')}
function referenceIsActive_(x){return !['INACTIVE','CANCELLED','ARCHIVED','غير نشط','ملغى','مؤرشف'].includes(String(x?.['الحالة']||'').trim().toUpperCase())}
function referenceOption_(x,id,selected=''){return `<option value="${esc(x[id])}" data-search="${esc(referenceSearch_(x)+(id==='معرف الاتفاق'?' '+agreementName(x):''))}" ${String(x[id])===String(selected||'')?'selected':''}>${esc(id==='معرف الاتفاق'?agreementName(x):referenceName_(x))}</option>`}
function select(name,label,items,id){return `<label class="field">${label}<select name="${name}"><option value=""></option>${items.filter(referenceIsActive_).map(x=>referenceOption_(x,id)).join('')}</select></label>`}
function table(items){
  if(!items.length)return `<div class="panel empty">${t('none')}</div>`;
  const all=[...new Set(items.flatMap(x=>Object.keys(x||{})))];
  const hidden=/^(معرف|بصمة|الإصدار$|أنشئ في$|عدل في$|عدل بواسطة$|أرقام الحسابات$|أرقام الهواتف$|معرفات|قدرات العمل$)/;
  const preferred=['التاريخ','تاريخ العملية','التاريخ والوقت','تاريخ السلفة','تاريخ الشراء','الاسم العربي','الاسم الإنجليزي','الاسم','الوصف','البيان','النوع','الفئة','المشروع','الوظيفة','الهاتف','البريد','البنك','العملة','المبلغ','الإجمالي','الرصيد','الصافي','الحالة','الإجراء','الوحدة','المصدر','السبب','ملاحظات','أنشئ بواسطة'];
  const visible=all.filter(k=>!hidden.test(k));
  const keys=[...preferred.filter(k=>visible.includes(k)),...visible.filter(k=>!preferred.includes(k))].slice(0,9);
  const cell=(v,key)=>/تاريخ|date/i.test(key)?formatDateValue_(v):(v&&typeof v==='object'?JSON.stringify(v):v);
  return `<div class="panel table-wrap"><table><thead><tr>${keys.map(k=>`<th>${esc(k)}</th>`).join('')}</tr></thead><tbody>${items.map(r=>`<tr>${keys.map(k=>`<td>${esc(cell(r[k],k))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}
function formatDateValue_(value){const raw=String(value??'').trim();if(!raw)return '—';if(/^\d{4}$/.test(raw))return state.lang==='ar'?`سنة ${raw}`:raw;let ms=null;if(typeof value==='number'&&value>20000&&value<80000)ms=Date.UTC(1899,11,30)+Math.round(value)*86400000;else if(/^\d{4}-\d{2}-\d{2}/.test(raw))ms=Date.parse(raw.slice(0,10)+'T00:00:00Z');else if(/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(raw)){const [d,m,y]=raw.split(/[/-]/);ms=Date.UTC(Number(y),Number(m)-1,Number(d))}if(ms===null||Number.isNaN(ms))return raw;const d=new Date(ms);return `${String(d.getUTCDate()).padStart(2,'0')}/${String(d.getUTCMonth()+1).padStart(2,'0')}/${d.getUTCFullYear()}`}
async function list(key,sheet,module,filter){const r=await api('list',{sheet,module,pageSize:200,filter});if(r&&r.ok&&r.data)state.data[key]=r.data.items||[];else if(r)throw new Error(state.lang==='ar'?r.messageAr:r.messageEn)}
async function load(){try{const r=await api('view.load',{view:state.view});if(!r||!r.ok)throw new Error(state.lang==='ar'?r&&r.messageAr:r&&r.messageEn);state.data=Object.assign(state.data,r.data||{})}catch(e){state.notice={type:'error',text:e.message||String(e)};throw e}}
const obj=f=>{const o=Object.fromEntries(new FormData(f));f.querySelectorAll('input[type=checkbox]').forEach(x=>o[x.name]=x.checked);return o};
async function run(action,payload){const r=await api(action,payload);if(!r||!r.ok)throw new Error(r?(state.lang==='ar'?r.messageAr:r.messageEn):(state.lang==='ar'?'لم يصل رد من الخادم؛ أعد المحاولة':'No server response; retry'));const created=r.data&&typeof r.data==='object'&&r.data.record?r.data.record:r.data;if(action==='master.create'&&created){const map={party:['parties','معرف الطرف'],finishItem:['finishItems','معرف البند'],expenseItem:['expenseItems','معرف بند المصروف'],project:['projects','معرف المشروع'],client:['clients','معرف العميل']},entry=map[payload?.entity];if(entry&&created[entry[1]]){const list=state.data[entry[0]]||[];state.data[entry[0]]=[...list.filter(x=>String(x[entry[1]])!==String(created[entry[1]])),created]}}if(action==='agreement.create'&&created?.['معرف الاتفاق']){const list=state.data.agreements||[];state.data.agreements=[...list.filter(x=>String(x['معرف الاتفاق'])!==String(created['معرف الاتفاق'])),created]}state.notice={type:'ok',text:t('success')};render()}
const fail=e=>{state.loading=false;state.notice={type:'error',text:e.message||String(e)};render()};
function printPrepared_(){let report=document.querySelector('.formal-report'),staging=null;if(!report&&state.data.financialStatements){const f=state.data.financialStatements;staging=document.createElement('div');staging.id='printStaging';staging.className='formal-report';staging.innerHTML=reportHeader_(state.lang==='ar'?'القوائم المالية':'Financial statements',`${f.period?.from||'—'} — ${f.period?.to||'—'}`)+`<div class="grid report-totals"><article class="card">الإيرادات<strong>${money(f.incomeStatement?.revenue)}</strong></article><article class="card">المصروفات<strong>${money(f.incomeStatement?.expenses)}</strong></article><article class="card">صافي الربح<strong>${money(f.incomeStatement?.netProfit)}</strong></article><article class="card">فرق التوازن<strong>${money(f.financialPosition?.balanceCheck)}</strong></article></div><h2>ميزان المراجعة</h2>${table(f.trialBalance||[])}<h2>التدفقات النقدية</h2>${table(f.cashFlow?.monthly||[])}<h2>ملخص الضريبة</h2>${table([f.taxSummary||{}])}`;document.querySelector('.content').appendChild(staging);report=staging}if(!report){fail(new Error(state.lang==='ar'?'أعد التقرير أولًا، ثم اضغط طباعة.':'Build the report first, then print.'));return}window.print();if(staging)setTimeout(()=>staging.remove(),1000)}
function wire(){const tx=document.querySelector('#tx');if(tx)tx.onsubmit=async e=>{e.preventDefault();try{const p=obj(tx),file=document.querySelector('#evidence').files[0];if(file){const data=await new Promise((ok,bad)=>{const reader=new FileReader();reader.onload=()=>ok(String(reader.result).split(',')[1]);reader.onerror=bad;reader.readAsDataURL(file)});const uploaded=await api('document.upload',{name:file.name,mimeType:file.type,base64:data});if(!uploaded.ok)throw new Error(state.lang==='ar'?uploaded.messageAr:uploaded.messageEn);p.documentId=uploaded.data['معرف المستند']}p.idempotencyKey=crypto.randomUUID();p.source='APPS_SCRIPT_WEB';await run('transaction.createAndSubmit',p)}catch(error){fail(error)}};const m=document.querySelector('#master');if(m)m.onsubmit=e=>{e.preventDefault();run('master.create',{entity:m.dataset.entity,record:obj(m)}).catch(fail)};const ef=document.querySelector('#employeeForm');if(ef)ef.onsubmit=e=>{e.preventDefault();run('master.create',{entity:'employee',record:obj(ef)}).catch(fail)};const ec=document.querySelector('#employeeChange');if(ec)ec.onsubmit=e=>{e.preventDefault();run('employee.change',obj(ec)).catch(fail)};const pf=document.querySelector('#payroll');if(pf)pf.onclick=()=>run('payroll.ensure',{}).catch(fail);const pd=document.querySelector('#payrollDetail');if(pd)pd.onsubmit=e=>{e.preventDefault();run('payroll.saveDetail',obj(pd)).catch(fail)};const sp=document.querySelector('#submitPayroll');if(sp)sp.onclick=()=>run('payroll.submit',{id:sp.dataset.id,version:sp.dataset.version}).catch(fail);const lp=document.querySelector('#lockPayroll');if(lp)lp.onclick=()=>run('payroll.lock',{id:lp.dataset.id,version:lp.dataset.version}).catch(fail);const lf=document.querySelector('#loanForm');if(lf)lf.onsubmit=e=>{e.preventDefault();run('loan.create',obj(lf)).catch(fail)};const af=document.querySelector('#assetForm');if(af)af.onsubmit=e=>{e.preventDefault();run('master.create',{entity:'asset',record:obj(af)}).catch(fail)};const auditFilter=document.querySelector('#filterAudit');if(auditFilter)auditFilter.onclick=()=>{const from=document.querySelector('#auditFrom').value,to=document.querySelector('#auditTo').value;state.data.audit=(state.data.audit||[]).filter(x=>(!from||String(x['التاريخ والوقت']).slice(0,10)>=from)&&(!to||String(x['التاريخ والوقت']).slice(0,10)<=to));render()};const auditPrint=document.querySelector('#printAudit');if(auditPrint)auditPrint.onclick=()=>window.print();const printFinance=document.querySelector('#printFinance');if(printFinance)printFinance.onclick=()=>window.print();const ds=document.querySelector('#driveSetup');if(ds)ds.onclick=()=>run('drive.setup',{}).catch(fail);const bn=document.querySelector('#backupNow');if(bn)bn.onclick=()=>run('backup.create',{reason:'Manual backup from settings'}).catch(fail);const bs=document.querySelector('#backupSchedule');if(bs)bs.onclick=()=>run('backup.schedule',{}).catch(fail);const alertSchedule=document.querySelector('#alertSchedule');if(alertSchedule)alertSchedule.onclick=()=>run('alerts.schedule',{}).catch(fail);const rb=document.querySelector('#restoreBackup');if(rb)rb.onclick=()=>run('backup.restore',{backupId:document.querySelector('#restoreBackupId').value,confirmation:document.querySelector('#restoreConfirm').value,reason:'Restore from settings'}).catch(fail);const loadReport=async mode=>{const projectId=document.querySelector('[name=reportProject]').value||state.data.reportProjectId;if(!projectId)return;state.data.reportProjectId=projectId;const r=await api('report.project',{projectId});if(!r.ok)throw new Error(state.lang==='ar'?r.messageAr:r.messageEn);state.data.projectReport=r.data;state.data.reportMode=mode;render()};const sr=document.querySelector('#summaryReport');if(sr)sr.onclick=()=>loadReport('summary').catch(fail);const dr=document.querySelector('#detailReport');if(dr)dr.onclick=()=>loadReport('detail').catch(fail);const pr=document.querySelector('#printReport');if(pr)pr.onclick=()=>window.print();document.querySelectorAll('.decision').forEach(b=>b.onclick=()=>run('approval.decide',{id:b.dataset.id,decision:b.dataset.value}).catch(fail))}
function buildProjectFinancialSummary_(projects){
 const n=v=>v===null||v===undefined||String(v).trim()===''?null:Number.isFinite(Number(v))?Number(v):null;
 const normalized=(projects||[]).map(p=>{
  const calculationComplete=p['القراءة المالية مكتملة']!==false;
  const value=k=>calculationComplete?n(p[k]):null,expenses=value('التكلفة الفعلية'),clientValue=value('قيمة العميل'),receipts=calculationComplete?(n(p['التحصيلات'])||0)-(n(p['المردودات'])||0):null,directClientPayments=value('الدفعات المباشرة من العميل'),totalClientFunding=value('إجمالي تمويل العميل'),percentageDue=value('إجمالي النسبة المستحقة'),markupCollected=value('النسبة المحصلة'),markupOutstanding=value('النسبة غير المحصلة'),availableClientFunds=value('الرصيد المتاح المعتمد'),protectedClientFunds=availableClientFunds===null?null:Math.max(0,availableClientFunds),fundingShortfall=availableClientFunds===null?null:Math.max(0,-availableClientFunds),designReceipts=value('تحصيلات التصميم'),designExpenses=value(Object.prototype.hasOwnProperty.call(p,'تكاليف التصميم')?'تكاليف التصميم':'مدفوعات التصميم الخارجي'),designNet=designReceipts===null||designExpenses===null?null:designReceipts-designExpenses,designOnly=String(p['نوع المشروع']||'').trim().toUpperCase()==='DESIGN_ONLY'||p['مشروع تصميم فقط']===true||p.designOnly===true,outstanding=availableClientFunds===null?null:Math.max(0,-availableClientFunds),clientCredit=availableClientFunds===null?null:Math.max(0,availableClientFunds);
  return{raw:p,calculationComplete,expenses,clientValue,receipts,directClientPayments,totalClientFunding,percentageDue,markupCollected,markupOutstanding,availableClientFunds,protectedClientFunds,fundingShortfall,designReceipts,designExpenses,designNet,designOnly,outstanding,clientCredit};
 });
 const activeStatus=new Set(['قائم','ACTIVE','OPEN','ONGOING','IN_PROGRESS','EXECUTION_ENDED']),closedStatus=new Set(['ARCHIVED','CLOSED','COMPLETED','CANCELLED','مؤرشف','منتهي','مغلق','ملغي']),financialClosed=new Set(['FINANCIALLY_CLOSED','CLOSED','مغلق']),status=x=>String(x.raw['الحالة التشغيلية']||'').trim().toUpperCase(),closed=x=>financialClosed.has(String(x.raw['الحالة المالية']||'').trim().toUpperCase())||closedStatus.has(status(x));
 const active=normalized.filter(x=>activeStatus.has(status(x))&&!closed(x)),archived=normalized.filter(closed),unclassified=normalized.filter(x=>!activeStatus.has(status(x))&&!closed(x));
 const totals={expenses:0,clientValue:0,receipts:0,directClientPayments:0,totalClientFunding:0,percentageDue:0,markupCollected:0,markupOutstanding:0,availableClientFunds:0,protectedClientFunds:0,fundingShortfall:0,designReceipts:0,designExpenses:0,designNet:0,outstanding:0,clientCredit:0};
 const complete=active.filter(p=>p.calculationComplete);complete.forEach(p=>Object.keys(totals).forEach(k=>{if(Number.isFinite(p[k]))totals[k]+=p[k];}));
 totals.calculatedCount=complete.length;totals.heldCount=active.length-complete.length;totals.totalProjectCount=active.length;totals.complete=totals.heldCount===0;
 return{active:active.map(x=>Object.assign({},x.raw,x)),archived:archived.map(x=>Object.assign({},x.raw,x)),unclassified:unclassified.map(x=>Object.assign({},x.raw,x)),totals};
}

finance=function(){const f=state.data.financeDashboard;if(!f)return `<h1>${t('finance')}</h1><div class="panel empty">${t('none')}</div>`;const typeName={BANK:['حساب بنكي','Bank account'],CASH:['خزنة / كاش','Cash vault'],CUSTODY:['عهدة نقدية','Cash custody'],WALLET:['محفظة إلكترونية','E-wallet']},accounts=f.balances||[],ready=f.safeWithdrawalReady===true,missing=(f.missingInputs||[]).join('، ');return `<h1>${t('finance')}</h1><div id="financeOutput" class="formal-report">${reportHeader_(state.lang==='ar'?'تقرير السيولة والأرصدة المالية':'Liquidity and financial balances',(state.lang==='ar'?'حتى ':'As of ')+esc(String(f.generatedAt||'').slice(0,10)))}<div class="finance-account-grid">${accounts.map(a=>`<article class="finance-account"><small>${state.lang==='ar'?(typeName[a.type]?.[0]||a.type):(typeName[a.type]?.[1]||a.type)}</small><h3>${esc(a.name)}</h3><strong>${money(a.balance)}</strong><span>${esc(a.currency||'EGP')} · ${state.lang==='ar'?'آخر تحديث':'Updated'} ${esc(String(a.lastUpdate||'—').slice(0,10))}</span></article>`).join('')}</div><div class="grid report-totals"><article class="card">${state.lang==='ar'?'الرصيد الدفتري':'Book balance'}<strong>${money(f.bookBalance)}</strong></article><article class="card">${state.lang==='ar'?'الحد الأقصى الآمن للسحب':'Safe withdrawal amount'}<strong>${ready?money(f.safeWithdrawal):(state.lang==='ar'?'غير متاح':'Unavailable')}</strong></article></div><div class="report-note">${ready?(state.lang==='ar'?'تم احتسابه بعد خصم الالتزامات والاحتياطيات المسجلة.':'Calculated after recorded obligations and reserves.'):(state.lang==='ar'?`لن يعرض النظام رقمًا مضللًا قبل استكمال: ${esc(missing)}`:`The system will not show a misleading amount until these inputs are completed: ${esc(missing)}`)}</div><footer class="report-footer">FOOZIX Live · Arte Divino</footer></div><div class="actions no-print"><button id="printFinance" class="secondary">PDF / ${state.lang==='ar'?'طباعة ملخص السيولة والأرصدة':'Print liquidity and balances summary'}</button></div>`}
async function loadLeadershipProjectSummary_(){if(!['SUPER_ADMIN','ADMIN','PARTNER','FINANCIAL_MANAGER'].includes(String(state.profile?.role||'')))return;const r=await api('view.load',{view:'projects'});if(!r?.ok||!r.data?.projects)return;state.data.projectFinancialSummary=buildProjectFinancialSummary_(r.data.projects);render()}
function applyBootstrap_(data,initialRead){if(!data||!data.profile)throw new Error(state.lang==='ar'?'تعذر تحميل بيانات الحساب':'Unable to load account data');if(data.sessionToken)storeSessionToken_(data.sessionToken);state.profile=data.profile;state.data=Object.assign(state.data,data.data||{});state.lang=state.profile.language||state.lang;if(data.initialViewDeferred===true){state.initialViewStatus={status:'loading',view:null};if(state.view&&!allowed(state.view))state.view=nav.find(allowed)||'';}else state.loadedAt.dashboard=Date.now();render();if(data.initialViewDeferred===true)loadInitialWorkspaceView_(initialRead)}
async function boot(){
  syncMobileMode();splash();
  try{
    if(typeof finishGoogleLogin_==='function')await finishGoogleLogin_();
    await restoreSessionFromUrl_();
    if(!sessionToken_())return loginView();
    const startup={startedAt:performance.now()};
    const startupMode=new URLSearchParams(location.search).get('startup');
    const bootstrap=api('app.bootstrap',{initialShell:true});
    startup.initialRead=startupMode==='serial'?null:prefetchInitialWorkspaceRead_(startupMode==='parallel');
    const r=await bootstrap;
    if(r&&r.ok)return applyBootstrap_(r.data,startup);
    if(['SESSION_EXPIRED','AUTH_REQUIRED','USER_DISABLED','EMPLOYEE_INACTIVE'].includes(r?.code)){clearSessionToken_();return loginView()}
    throw new Error(r?(state.lang==='ar'?r.messageAr:r.messageEn):'Unable to load');
  }catch(error){
    const root=document.querySelector('#app');root.innerHTML=`<div class="splash"><div class="panel"><p>${esc(error.message||String(error))}</p><button id="retryBoot" type="button">${state.lang==='ar'?'إعادة المحاولة':'Retry'}</button></div></div>`;
    document.querySelector('#retryBoot').onclick=()=>boot();
  }
}
function txOptions(items,id,selected){return `<option value=""></option>${items.filter(referenceIsActive_).map(x=>referenceOption_(x,id,selected)).join('')}`}
function txSelectSmart(name,label,items,id,cls=''){return `<label class="field ${cls}">${label}<select name="${name}">${txOptions(items,id)}</select></label>`}
function txClientSelectSmart(clients=state.data.clients||[]){return txSelectSmart('clientId',t('client'),clients,'معرف العميل','client-field')}
function txEvidence(){return `<label class="field field-wide">${state.lang==='ar'?'إثبات التحويل أو العملية':'Transfer or transaction evidence'}<input id="evidence" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"><input name="documentId" type="hidden"></label><label id="cashConfirm" class="check-line hidden"><input name="noEvidenceConfirmation" type="checkbox"><span>${state.lang==='ar'?'أؤكد مسؤولية التسجيل النقدي دون إثبات':'I confirm responsibility for an undocumented cash entry'}</span></label>`}
function txCashAccounts_(){return state.data.cashAccounts||[]}
function txPayment(direction){const accountName=direction==='in'?'targetAccountId':'sourceAccountId',label=direction==='in'?(state.lang==='ar'?'حساب الاستلام':'Receiving account'):(state.lang==='ar'?'حساب الدفع':'Payment account');return `<label class="field">${t('payment')}<select name="paymentMethod"><option value=""></option><option value="CASH">${state.lang==='ar'?'نقدي':'Cash'}</option><option value="BANK_TRANSFER">${state.lang==='ar'?'تحويل بنكي':'Bank transfer'}</option><option value="CHEQUE">${state.lang==='ar'?'شيك':'Cheque'}</option></select></label>${txSelectSmart(accountName,label,txCashAccounts_(),'معرف الحساب النقدي','account-field')}<label class="field reference-field">${t('reference')}<input name="reference"></label>`}
function txAmountAndTail(extra=''){return `${extra}<label class="field">${t('amount')}<input name="amount" type="number" min=".01" step=".01" required inputmode="decimal"></label>${txEvidence()}<label class="field field-wide">${t('notes')}<textarea name="notes" rows="3"></textarea></label><label id="duplicateConfirm" class="check-line hidden"><input name="confirmDuplicate" type="checkbox"><span>${state.lang==='ar'?'تأكيد إنشاء حركة جديدة رغم التطابق':'Confirm a new transaction despite the match'}</span></label><label id="agreementOverrun" class="check-line hidden"><input name="confirmAgreementOverrun" type="checkbox"><span>${state.lang==='ar'?'تأكيد تجاوز القيمة المعدلة للاتفاق':'Confirm exceeding the adjusted agreement value'}</span></label>`}
function txTaxFields(){return `<label class="check-line field-wide"><input name="taxable" type="checkbox"><span>${state.lang==='ar'?'معاملة ضريبية':'Tax transaction'}</span></label><div class="tax-fields hidden field-wide"><div class="form-grid"><label class="field">${state.lang==='ar'?'نسبة الضريبة %':'Tax rate %'}<input name="taxRate" type="number" value="14" min="0" max="100" step=".01"></label><label class="field">${state.lang==='ar'?'المبلغ':'Amount'}<select name="taxMode"><option value="EXCLUSIVE">${state.lang==='ar'?'غير شامل الضريبة':'Tax exclusive'}</option><option value="INCLUSIVE">${state.lang==='ar'?'شامل الضريبة':'Tax inclusive'}</option></select></label><label class="check-line"><input name="taxRecoverable" type="checkbox" checked><span>${state.lang==='ar'?'ضريبة مشتريات قابلة للاسترداد':'Recoverable input VAT'}</span></label><label class="field">${state.lang==='ar'?'رقم الفاتورة الضريبية':'Tax invoice number'}<input name="taxInvoiceNumber"></label><label class="field">${state.lang==='ar'?'تاريخ الفاتورة':'Invoice date'}<input name="taxInvoiceDate" type="date"></label><label class="field">${state.lang==='ar'?'مرجع الفاتورة الإلكترونية «اختياري»':'E-invoice reference (optional)'}<input name="eInvoiceReference"></label></div></div>`}
function txOperatingExpenseFields(){const fallback={'معرف بند المصروف':'7daa07b6-cee5-43bf-8b25-1ea6c71f7872','المجموعة الرئيسية':'تسويق ودعاية','البند الفرعي':'دعاية وإعلان','نشط':true},loaded=(state.data.expenseItems||[]).filter(x=>x&&x['معرف بند المصروف']&&x['المجموعة الرئيسية']&&x['البند الفرعي']),items=loaded.length?loaded:[fallback],groups=[...new Set(items.map(x=>x['المجموعة الرئيسية']).filter(Boolean))];state.data.expenseItems=items;return `<label class="field">${state.lang==='ar'?'المجموعة الرئيسية':'Main expense group'}<select name="expenseGroup" required><option value=""></option>${groups.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label><label class="field">${state.lang==='ar'?'بند المصروف':'Expense item'}<select name="expenseItemId" required><option value=""></option></select></label>`}
function txDynamicFields(type){const projects=state.data.projects||[],clients=state.data.clients||[],parties=state.data.parties||[],employees=state.data.employees||[],items=state.data.finishItems||[],agreements=state.data.agreements||[];const project=txSelectSmart('projectId',t('project'),projects,'معرف المشروع','project-field');const client=txClientSelectSmart(clients);const party=txSelectSmart('partyId',state.lang==='ar'?'المورد أو المقاول':'Supplier or contractor',parties,'معرف الطرف','party-field');const employee=txSelectSmart('employeeId',t('employee'),employees,'معرف الموظف');const finish=txSelectSmart('finishItemId',state.lang==='ar'?'بند التشطيب':'Finishing item',items,'معرف البند');const agreement=txSelectSmart('agreementId',state.lang==='ar'?'الاتفاق المرتبط «اختياري»':'Linked agreement (optional)',agreements,'معرف الاتفاق','agreement-field');const desc=`<label class="field field-wide">${t('description')}<input name="description"></label>`;if(type==='SUPPLIER_ADVANCE')return `${party}${project}${desc}${txPayment('out')}${txAmountAndTail()}`;if(type==='PROJECT_EXPENSE')return `${client}${project}${party}${agreement}${finish}<div class="field-wide"><button type="button" class="secondary" data-load-supplier-advances>عرض دفعات المورد المقدمة</button><div data-supplier-advance-fields></div></div><label class="field">${state.lang==='ar'?'الكمية «اختياري»':'Quantity (optional)'}<input name="quantity" type="number" min="0" step=".01"></label><label class="field">${state.lang==='ar'?'الوحدة «اختياري»':'Unit (optional)'}<input name="unit" value="آخر"></label><label class="field">${state.lang==='ar'?'نسبة خاصة % «فارغة = نسبة المشروع»':'Override % (blank = project rate)'}<input name="markupRate" type="number" min="0" max="100" step=".01"></label>${desc}${txPayment('out')}${txAmountAndTail(`<div class="check-group field-wide"><label class="check-line"><input name="chargeClient" type="checkbox" checked><span>${state.lang==='ar'?'يُحمّل على العميل':'Charge client'}</span></label><label class="check-line"><input name="companyBears" type="checkbox"><span>${state.lang==='ar'?'تتحمله الشركة':'Company bears cost'}</span></label></div>`)} `;if(type==='CUSTOMER_RECEIPT')return `${client}${project}<label class="field">${state.lang==='ar'?'الغرض من الدفعة':'Payment purpose'}<select name="receiptPurpose" required><option value="EXECUTION">${state.lang==='ar'?'دفعة تنفيذ — لرصيد العميل':'Execution funding'}</option><option value="DESIGN">${state.lang==='ar'?'دفعة تصميم — إيراد للشركة بدون نسبة':'Design payment — company income, no markup'}</option></select></label><p class="field-help field-wide">${state.lang==='ar'?'دفعة التصميم منفصلة عن تمويل التنفيذ؛ لا تُضاف لرصيد العميل المتاح للصرف على التنفيذ ولا تُحسب عليها نسبة.':'Design income is separate from execution funding and carries no markup.'}</p><label class="field">${state.lang==='ar'?'حساب/مرجع العميل «اختياري»':'Client account/reference (optional)'}<input name="clientAccount" value="آخر"></label>${txPayment('in')}${txAmountAndTail()}`;if(type==='INTERNAL_TRANSFER')return `${txSelectSmart('sourceAccountId',state.lang==='ar'?'من حساب':'From account',state.data.cashAccounts||[],'معرف الحساب النقدي')}${txSelectSmart('targetAccountId',state.lang==='ar'?'إلى حساب':'To account',state.data.cashAccounts||[],'معرف الحساب النقدي')}${txAmountAndTail()}`;if(type==='EMPLOYEE_LOAN')return `${employee}${txPayment('out')}${txAmountAndTail()}`;if(type==='EMPLOYEE_LOAN_REPAYMENT')return `${employee}${txPayment('in')}${txAmountAndTail()}`;if(type==='PAYROLL_PAYMENT')return `<input type="hidden" name="expenseGroup" value="${PayrollItems.group}"><label class="field">${state.lang==='ar'?'شهر استحقاق المرتب':'Payroll service month'}<input type="month" name="payrollMonth" required></label><label class="field">${state.lang==='ar'?'بند المرتبات':'Payroll item'}<select name="expenseSubcategory" required><option value=""></option><optgroup label="${state.lang==='ar'?PayrollItems.group:'Payroll'}">${PayrollItems.items.map(item=>`<option value="${item.value}">${state.lang==='ar'?item.value:item.en}</option>`).join('')}</optgroup></select></label>${txPayment('out')}${txAmountAndTail(desc)}`;if(type==='PARTNER_WITHDRAWAL')return `${employee}${txPayment('out')}${txAmountAndTail()}`;if(type==='PARTNER_DEPOSIT')return `${employee}${txPayment('in')}${txAmountAndTail()}`;if(type==='OPERATING_EXPENSE')return `${desc}${txPayment('out')}${txAmountAndTail()}`;if(type==='BANK_FEE')return `${desc}${txPayment('out')}${txAmountAndTail()}`;if(type==='FIXED_ASSET_PURCHASE')return `${desc}<label class="field">${state.lang==='ar'?'الموقع «اختياري»':'Location (optional)'}<input name="assetLocation"></label>${txPayment('out')}${txAmountAndTail()}`;if(type==='OPENING_BALANCE'||type==='ADJUSTMENT')return `${txSelectSmart('sourceAccountId',state.lang==='ar'?'الحساب الدائن':'Credit account',state.data.cashAccounts||[],'معرف الحساب النقدي')}${txSelectSmart('targetAccountId',state.lang==='ar'?'الحساب المدين':'Debit account',state.data.cashAccounts||[],'معرف الحساب النقدي')}${txAmountAndTail(desc)}`;return ''}
function txFormSmart(){const base=[['SITE_MATERIAL_SALE','بيع خامات الموقع','Site material sale','transactions'],['SUPPLIER_ADVANCE','دفعة مقدمة لمورد','Supplier advance','transactions'],['PROJECT_EXPENSE','مصروف مشروع / دفع مورد أو مقاول','Project expense / party payment','transactions'],['CUSTOMER_RECEIPT','تحصيل عميل','Customer receipt','transactions'],['INTERNAL_TRANSFER','تحويل داخلي','Internal transfer','transactions'],['EMPLOYEE_LOAN','سلفة موظف','Employee loan','loans'],['EMPLOYEE_LOAN_REPAYMENT','سداد سلفة','Loan repayment','loans'],['PAYROLL_PAYMENT','دفع رواتب','Payroll payment','payroll'],['PARTNER_WITHDRAWAL','مسحوبات شريك','Partner withdrawal','finance'],['PARTNER_DEPOSIT','إيداع شريك','Partner deposit','finance'],['OPERATING_EXPENSE','مصروف تشغيلي','Operating expense','transactions'],['BANK_FEE','رسوم بنكية','Bank fee','finance'],['FIXED_ASSET_PURCHASE','شراء أصل ثابت','Fixed asset purchase','assets']];if(canAction('finance','create'))base.push(['OPENING_BALANCE','رصيد افتتاحي','Opening balance','finance'],['ADJUSTMENT','تسوية محاسبية','Accounting adjustment','finance']);const types=base.filter(x=>canAction(x[3],'create')&&(x[0]!=='SITE_MATERIAL_SALE'||state.data.siteMaterialSalesEntryEnabled!==false)),batchAllowed=canAction('transactions','create'),today=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);return `<div class="transaction-entry-header"><h1>${t('transaction')}</h1>${batchAllowed?`<button type="button" id="batchEntryToggle" class="batch-entry-link">${state.batchEntryOpen?(state.lang==='ar'?'إغلاق تسجيل الدفعة':'Close batch entry'):(state.lang==='ar'?'تسجيل دفعة حركات':'Batch entry')}</button>`:''}</div>${batchAllowed&&state.batchEntryOpen?`<section class="panel batch-entry-workspace"><iframe title="${state.lang==='ar'?'تسجيل دفعة حركات':'Batch transaction entry'}" src="https://foozix-erp.github.io/foozix-live-arte-divino/direct-batch-review.html?v=5.0.125-system.50"></iframe></section>`:''}<form id="tx" class="panel smart-form"><div class="form-grid"><label class="field">${t('date')}<input name="transactionDate" type="date" value="${today}" required></label><label class="field">${t('type')}<select name="type" required><option value=""></option>${types.map(x=>`<option value="${x[0]}">${state.lang==='ar'?x[1]:x[2]}</option>`).join('')}</select></label></div><div id="txDynamic" class="form-grid progressive"></div><button id="txSubmit" class="primary hidden">${t('submit')}</button></form>`}
document.addEventListener('click',event=>{if(!event.target.closest('#batchEntryToggle'))return;state.batchEntryOpen=!state.batchEntryOpen;render()});
function updateSmartTxDependencies(){const f=document.querySelector('#tx');if(!f)return;const type=f.type?.value,projectId=f.projectId?.value,clientId=f.clientId?.value,partyId=f.partyId?.value;if(type==='CUSTOMER_RECEIPT'&&f.projectId){const options=(state.data.projects||[]).filter(p=>!clientId||String(p['معرف العميل'])===String(clientId));f.projectId.innerHTML=txOptions(options,'معرف المشروع',projectId)}if(type==='PROJECT_EXPENSE'&&projectId){const p=(state.data.projects||[]).find(x=>String(x['معرف المشروع'])===String(projectId)),c=p&&(state.data.clients||[]).find(x=>String(x['معرف العميل'])===String(p['معرف العميل']));const out=document.querySelector('#projectClientName');if(out)out.value=c?(state.lang==='ar'?c['الاسم العربي']:c['الاسم الإنجليزي'])||c['الاسم العربي']:'';if(f.clientId)f.clientId.value=p?p['معرف العميل']:''}if(f.agreementId){const selected=f.agreementId.value,options=(state.data.agreements||[]).filter(a=>(!projectId||String(a['معرف المشروع'])===String(projectId))&&(!partyId||String(a['معرف الطرف'])===String(partyId))&&a['الحالة']==='ACTIVE');f.agreementId.innerHTML=txOptions(options,'معرف الاتفاق',selected)}const payment=f.paymentMethod?.value,accountType=payment==='CASH'?['CASH','CUSTODY']:['BANK_TRANSFER','CHEQUE'].includes(payment)?['BANK']:null;f.querySelectorAll('.account-field select').forEach(s=>{const selected=s.value,options=accountType?(state.data.cashAccounts||[]).filter(a=>accountType.includes(a['النوع'])):(state.data.cashAccounts||[]);s.innerHTML=txOptions(options,'معرف الحساب النقدي',selected)});const evidence=document.querySelector('#evidence'),cash=payment==='CASH'&&!evidencePicker_.count(evidence);document.querySelector('#cashConfirm')?.classList.toggle('hidden',!cash);const charge=f.chargeClient,company=f.companyBears;if(charge&&company){charge.onchange=()=>{if(charge.checked)company.checked=false};company.onchange=()=>{if(company.checked)charge.checked=false}}}
document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-load-supplier-advances]');
  if(!button)return;
  const form=button.closest('form'),host=form.querySelector('[data-supplier-advance-fields]');
  const partyId=form.elements.partyId?.value,projectId=form.elements.projectId?.value;
  host.replaceChildren();
  if(!partyId||!projectId){host.textContent='اختر المورد والمشروع لعرض الدفعات المتاحة.';return;}
  button.disabled=true;
  try{
    const response=await api('transaction.supplierAdvanceOptions',{partyId,projectId});
    if(!response.ok)throw new Error(msg(response));
    if(!host.isConnected||partyId!==form.elements.partyId.value||projectId!==form.elements.projectId.value)return;
    if(!response.data.length){host.textContent='لا توجد دفعات مقدمة متاحة لهذا المورد والمشروع.';return;}
    const picker=document.createElement('select');
    picker.name='supplierAdvanceId';
    picker.add(new Option('بدون تسوية من دفعة مقدمة',''));
    for(const advance of response.data)picker.add(new Option(advance.date+' · '+money(advance.remaining),advance.id));
    const amount=document.createElement('input');
    amount.name='supplierAdvanceApplied';amount.type='number';amount.step='0.01';amount.min='0.01';amount.disabled=true;
    picker.addEventListener('change',()=>{amount.disabled=!picker.value;amount.required=!!picker.value;if(!picker.value)amount.value='';});
    for(const [caption,input] of [['الدفعة المقدمة',picker],['المبلغ المخصوم من الدفعة',amount]]){
      const label=document.createElement('label');label.className='field';label.append(caption,input);host.append(label);
    }
  }catch(error){fail(error);}
  finally{button.disabled=false;}
},true);
document.addEventListener('change',event=>{
  const input=event.target;
  if(input.form?.id==='tx'&&['partyId','projectId'].includes(input.name))input.form.querySelector('[data-supplier-advance-fields]')?.replaceChildren();
},true);
async function submitSmartTx(f){const p=obj(f),file=document.querySelector('#evidence')?.files?.[0];try{if(file){const data=await new Promise((ok,bad)=>{const reader=new FileReader();reader.onload=()=>ok(String(reader.result).split(',')[1]);reader.onerror=bad;reader.readAsDataURL(file)});const uploaded=await api('document.upload',{name:file.name,mimeType:file.type,base64:data});if(!uploaded.ok)throw new Error(state.lang==='ar'?uploaded.messageAr:uploaded.messageEn);p.documentId=uploaded.data['معرف المستند']}p.idempotencyKey=f.dataset.requestKey||(f.dataset.requestKey=crypto.randomUUID());p.source='APPS_SCRIPT_WEB';const r=await api('transaction.createAndSubmit',p);if(!r.ok){if(r.code==='POTENTIAL_DUPLICATE'){document.querySelector('#duplicateConfirm')?.classList.remove('hidden');throw new Error(state.lang==='ar'?r.messageAr:r.messageEn)}if(r.code==='AGREEMENT_LIMIT_EXCEEDED'){document.querySelector('#agreementOverrun')?.classList.remove('hidden');throw new Error(state.lang==='ar'?r.messageAr:r.messageEn)}throw new Error(state.lang==='ar'?r.messageAr:r.messageEn)}state.notice={type:'ok',text:t('success')};await load();render()}catch(e){const n=document.querySelector('.notice');if(n){n.className='notice error';n.textContent=e.message}else alert(e.message)}}
function installSmartListeners(){document.addEventListener('change',async e=>{const f=e.target.closest&&e.target.closest('#tx');if(!f)return;if(e.target.name==='type'){if(e.target.value==='PROJECT_EXPENSE'&&!state.data.agreements){const r=await api('agreement.list',{});if(r.ok)state.data.agreements=r.data||[]}document.querySelector('#txDynamic').innerHTML=txDynamicFields(e.target.value);document.querySelector('#txSubmit').classList.toggle('hidden',!e.target.value);f.onsubmit=x=>{x.preventDefault();submitSmartTx(f)};}updateSmartTxDependencies()});document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-add-phone]')){const host=e.target.closest('.repeat-group'),input=host.querySelector('input');if(input.value.trim()){const chip=document.createElement('span');chip.className='chip';chip.dataset.value=input.value.trim();chip.innerHTML=`${esc(input.value.trim())}<button type="button" data-remove-chip>×</button>`;host.querySelector('.chips').appendChild(chip);input.value=''}}if(e.target.matches&&e.target.matches('[data-remove-chip]'))e.target.closest('.chip').remove()})}
function phoneGroup(){return `<div class="field field-wide repeat-group"><span>${t('phone')}</span><div class="inline-add"><input type="tel" inputmode="tel"><button type="button" class="secondary icon-button" data-add-phone>＋</button></div><div class="chips"></div></div>`}
function clientForm(){return `<form id="smartMaster" data-entity="client" class="panel"><h2>${state.lang==='ar'?'إضافة عميل':'Add client'}</h2><div class="form-grid"><label class="field">${t('nameAr')}<input name="الاسم العربي" required></label><label class="field">${t('nameEn')}<input name="الاسم الإنجليزي"></label>${phoneGroup()}<label class="field">${t('email')}<input name="البريد" type="email"></label><label class="field">${t('address')} «${state.lang==='ar'?'اختياري':'optional'}»<input name="العنوان"></label><div class="field field-wide repeat-group account-group"><span>${state.lang==='ar'?'أرقام حساب العميل «اختياري»':'Client account numbers (optional)'}</span><div class="inline-add"><input><button type="button" class="secondary icon-button" data-add-phone>＋</button></div><div class="chips"></div></div></div><button class="primary">${t('add')}</button></form>`}
function partyForm(){return `<form id="smartMaster" data-entity="party" class="panel"><h2>${state.lang==='ar'?'إضافة مورد أو مقاول':'Add supplier or contractor'}</h2><div class="form-grid"><label class="field">${state.lang==='ar'?'النوع':'Type'}<select name="النوع"><option value="مورد">${state.lang==='ar'?'مورد':'Supplier'}</option><option value="مقاول">${state.lang==='ar'?'مقاول':'Contractor'}</option><option value="مورد ومقاول">${state.lang==='ar'?'مورد ومقاول':'Both'}</option></select></label><label class="field">${t('nameAr')}<input name="الاسم العربي" required></label><label class="field">${t('nameEn')}<input name="الاسم الإنجليزي"></label>${phoneGroup()}<label class="field">${t('email')}<input name="البريد" type="email"></label><label class="field field-wide">${state.lang==='ar'?'التخصصات «يمكن اختيار أكثر من بند»':'Specialties (multiple allowed)'}<select name="specialtyIds" multiple size="6">${txOptions(state.data.finishItems||[],'معرف البند')}</select></label></div><button class="primary">${t('add')}</button></form>`}
function projectForm(){const types=['سكني','تجاري','إداري','طبي','فندقي','تنسيق مواقع','تجديد وإعادة تأهيل','أخرى'];return `<form id="smartMaster" data-entity="project" class="panel"><h2>${state.lang==='ar'?'إضافة مشروع':'Add project'}</h2><div class="form-grid">${select('معرف العميل',t('client'),state.data.clients||[],'معرف العميل')}<label class="field">${t('nameAr')}<input name="الاسم العربي" required></label><label class="field">${t('nameEn')}<input name="الاسم الإنجليزي"></label><label class="field field-wide">${state.lang==='ar'?'عنوان المشروع':'Project address'}<input name="العنوان"></label><label class="field">${state.lang==='ar'?'نوع العقار':'Property type'}<select name="نوع العقار">${types.map(x=>`<option>${x}</option>`).join('')}</select></label>${projectCommercialFields_()}<label class="field">${state.lang==='ar'?'نسبة المشروع %':'Project rate %'}<input name="النسبة العامة" type="number" min="0" max="100" step=".01" required></label><label class="field">${state.lang==='ar'?'قيمة التصميم':'Design value'}<input name="قيمة التصميم" type="number" min="0" step=".01"></label><label class="check-line"><input id="hasContract" name="يوجد عقد" type="checkbox"><span>${state.lang==='ar'?'يوجد عقد':'Contract exists'}</span></label><label id="contractValue" class="field hidden">${state.lang==='ar'?'قيمة العقد':'Contract value'}<input name="قيمة العقد" type="number" min="0" step=".01"></label>${projectOpeningFields_()}</div><button class="primary">${t('add')}</button></form>`}
function agreementName(a,catalogs=state.data){const ar=state.lang==='ar',find=(list,key,id)=>(catalogs?.[list]||[]).find(x=>String(x[key])===String(id)),party=find('parties','معرف الطرف',a['معرف الطرف']),project=find('projects','معرف المشروع',a['معرف المشروع']),item=find('finishItems','معرف البند',a['معرف بند التشطيب']),raw=a['القيمة المعدلة'],value=raw!==''&&raw!=null?raw:a['القيمة الأصلية'],index=(catalogs?.agreements||[]).findIndex(x=>String(x['معرف الاتفاق'])===String(a['معرف الاتفاق']));return [party?referenceName_(party,catalogs,'parties'):referenceMissingLabel_('parties',true),project?referenceName_(project,catalogs,'projects'):referenceMissingLabel_('projects',true),item?referenceName_(item,catalogs,'finishItems'):'',readableReferenceText_(a['الوصف']),value!==''&&value!=null&&Number.isFinite(Number(value))?Number(value).toLocaleString('en-US',{maximumFractionDigits:2})+' '+(a['العملة']||'EGP'):'',a['تاريخ الاتفاق']?String(a['تاريخ الاتفاق']).slice(0,10):'',index>=0?(ar?'اتفاق ':'Agreement ')+(index+1):''].filter(Boolean).join(' — ');}
function agreementOptions(list){return `<option value=""></option>${list.map(a=>`<option value="${esc(a['معرف الاتفاق'])}">${esc(agreementName(a))}</option>`).join('')}`}
function agreementTable(list){if(!list.length)return `<div class="empty">${t('none')}</div>`;const rows=list.map(a=>({'الطرف / المشروع':agreementName(a),'القيمة الأصلية':a['القيمة الأصلية'],'التعديلات':a['إجمالي التعديلات'],'القيمة المعدلة':a['القيمة المعدلة'],'الأعمال المعتمدة':a['قيمة الأعمال المعتمدة'],'المدفوع':a['إجمالي المدفوع'],'المتبقي':a['المتبقي من الاتفاق'],'المستحق حاليًا':a['المستحق حاليًا'],'الحالة':a['الحالة']}));return table(rows)}
function agreementPanel(){if(!canAction('agreements','view'))return '';const list=state.data.agreements||[],editable=canAction('agreements','edit');return `${canAction('agreements','create')?`<form id="agreementForm" class="panel"><h2>${state.lang==='ar'?'اتفاق جديد مع مورد أو مقاول':'New party agreement'}</h2><p class="muted">${state.lang==='ar'?'الإلزامي فقط: الطرف، المشروع، وقيمة الاتفاق. باقي البيانات اختيارية.':'Only party, project and value are required. Everything else is optional.'}</p><div class="form-grid">${select('partyId',state.lang==='ar'?'المورد أو المقاول':'Supplier or contractor',state.data.parties||[],'معرف الطرف')}${select('projectId',t('project'),state.data.projects||[],'معرف المشروع')}${select('finishItemId',state.lang==='ar'?'بند التشطيب «اختياري»':'Finishing item (optional)',state.data.finishItems||[],'معرف البند')}<label class="field">${state.lang==='ar'?'قيمة الاتفاق':'Agreement value'}<input name="amount" type="number" min=".01" step=".01" required></label><label class="field">${state.lang==='ar'?'تاريخ الاتفاق «اختياري»':'Agreement date (optional)'}<input name="agreementDate" type="date"></label><label class="field field-wide">${state.lang==='ar'?'نطاق العمل/الوصف «اختياري»':'Scope/description (optional)'}<input name="description"></label><label class="field field-wide">${t('notes')} «${state.lang==='ar'?'اختياري':'optional'}»<textarea name="notes"></textarea></label><label class="field field-wide">${state.lang==='ar'?'مستند الاتفاق «اختياري»':'Agreement document (optional)'}<input name="agreementDocument" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></label><label class="check-line"><input name="requireApproval" type="checkbox"><span>${state.lang==='ar'?'طلب اعتماد للاتفاق «اختياري»':'Request agreement approval (optional)'}</span></label></div><button class="primary">${t('save')}</button></form>`:''}${editable?`<details class="panel"><summary>${state.lang==='ar'?'تعديل قيمة اتفاق مع حفظ التاريخ':'Amend an agreement with history'}</summary><form id="agreementAmend"><div class="form-grid"><label class="field">${state.lang==='ar'?'الاتفاق':'Agreement'}<select name="agreementId" required>${agreementOptions(list)}</select></label><label class="field">${state.lang==='ar'?'قيمة التعديل «موجب زيادة / سالب خصم»':'Amendment (+ increase / - reduction)'}<input name="amount" type="number" step=".01" required></label><label class="field">${state.lang==='ar'?'التاريخ «اختياري»':'Date (optional)'}<input name="date" type="date"></label><label class="field field-wide">${state.lang==='ar'?'السبب/الوصف «اختياري»':'Reason/description (optional)'}<input name="description"></label><label class="field field-wide">${state.lang==='ar'?'مستند «اختياري»':'Document (optional)'}<input name="amendDocument" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></label></div><button class="primary">${t('save')}</button></form></details><details class="panel"><summary>${state.lang==='ar'?'تحديث قيمة الأعمال المعتمدة «اختياري»':'Update certified work value (optional)'}</summary><form id="agreementCertify"><div class="form-grid"><label class="field">${state.lang==='ar'?'الاتفاق':'Agreement'}<select name="agreementId" required>${agreementOptions(list)}</select></label><label class="field">${state.lang==='ar'?'قيمة الأعمال المعتمدة':'Certified work value'}<input name="certifiedValue" type="number" min="0" step=".01" required></label><label class="field field-wide">${t('notes')} «${state.lang==='ar'?'اختياري':'optional'}»<input name="notes"></label></div><button class="primary">${t('save')}</button></form></details>`:''}<div class="panel"><div class="section-heading"><h2>${state.lang==='ar'?'الاتفاقات والأرصدة':'Agreements and balances'}</h2><button id="printAgreements" class="secondary" type="button">PDF / ${state.lang==='ar'?'طباعة':'Print'}</button></div>${agreementTable(list)}</div>`}
function masterSmart(k){const items=state.data[k]||[];const form=k==='clients'?clientForm():k==='parties'?partyForm():projectForm();return `<h1>${t(k)}</h1>${form}${k==='parties'?agreementPanel():''}${table(items)}`}
function employeesSmart(){const cycles=state.data.payrollCycles||[],cycle=cycles[0],details=state.data.payrollDetails||[],people=state.data.employees||[],jobs=['مصمم','مصم داخلي','مهندس معماري','مهندس مدني','مهندس موقع','مهندس كهرباء','مهندس ميكانيكا','مدير مشروع','محاسب','مسؤول موارد بشرية','مشتريات','مشرف موقع','فني','عامل','إداري','أخرى'];return `<h1>${t('employees')}</h1><form id="employeeForm" class="panel"><h2>${state.lang==='ar'?'إضافة موظف':'Add employee'}</h2><div class="form-grid"><label class="field">${t('nameAr')}<input name="الاسم العربي" required></label><label class="field">${t('nameEn')}<input name="الاسم الإنجلي"></label><label class="field">${t('email')}<input name="البريد" type="email" required></label>${phoneGroup()}<label class="field">${state.lang==='ar'?'الوظيفة':'Job title'}<select name="الوظيفة"><option value=""></option>${jobs.map(x=>`<option>${x}</option>`).join('')}</select></label><label class="field">${state.lang==='ar'?'الراتب الأساسي':'Base salary'}<input name="الراتب الأساسي" type="number" min="0" step=".01"></label><label class="field">${state.lang==='ar'?'تاريخ التعيين':'Hire date'}<input name="تاريخ التعيين" type="date"></label><label class="field">${t('role')}<select name="role"><option value="SITE_ENGINEER">مهندس موقع — Site Engineer</option><option value="HR_ADMIN">مسؤول إداري — HR Admin</option><option value="MANAGER">مدير — Manager</option><option value="PARTNER">شريك — Partner</option></select></label><label class="check-line"><input name="السماح بالدخول" type="checkbox"><span>${state.lang==='ar'?'السماح بالدخول':'Allow login'}</span></label></div><div class="actions"><button class="primary">${t('add')}</button><button id="payroll" type="button" class="secondary">${t('openPayroll')}</button></div></form><details class="panel"><summary>${state.lang==='ar'?'زيادة مرتب أو ترقية':'Salary increase or promotion'}</summary><form id="employeeChange"><div class="form-grid">${select('employeeId',t('employee'),people,'معرف الموظف')}<label class="field">${state.lang==='ar'?'نوع التغيير':'Change type'}<select name="changeType"><option value="SALARY">${state.lang==='ar'?'تعديل راتب':'Salary change'}</option><option value="PROMOTION">${state.lang==='ar'?'ترقية':'Promotion'}</option></select></label><label class="field">${state.lang==='ar'?'القيمة الجديدة':'New value'}<input name="newValue" required></label><label class="field">${state.lang==='ar'?'تاريخ السريان':'Effective date'}<input name="effectiveDate" type="date" required></label><label class="field">${t('notes')}<input name="reason"></label></div><button class="primary">${t('submit')}</button></form></details>${cycle?payrollPanel(cycle,details,people):''}${table(people)}`}
function loansSmart(){const loans=state.data.loans||[],balances=state.data.historicalPeopleBalances||[],history=state.data.historicalFinancialMovements||[];return `<h1>${t('loans')}</h1><div class="panel"><p>${state.lang==='ar'?'يعرض الأرصدة المحسوبة من كل الحركات المرحلة والحالية. أي حركة جديدة تُسجل من الحركة اليومية وتنعكس هنا تلقائيًا.':'Balances are calculated from all migrated and current movements. New daily transactions appear here automatically.'}</p></div>${balances.length?`<div class="panel"><h2>${state.lang==='ar'?'ملخص أرصدة السلف وجاري الشركاء':'Loans and partner current-account balances'}</h2>${table(balances)}</div>`:''}${loans.length?`<div class="panel"><h2>${state.lang==='ar'?'جدول السلف والأقساط التشغيلية':'Operational loan installments'}</h2>${table(loans)}</div>`:''}${history.length?`<details class="panel"><summary>${state.lang==='ar'?'عرض تفاصيل الحركات التاريخية':'Show historical movement details'}</summary>${table(history)}</details>`:`<div class="panel empty">${t('none')}</div>`}`}
function bankStatementForDisplay_(statement){
  const notes=String(statement['ملاحظات']||'');
  const metadata=notes.search(/(?:^|\s*[—–]\s*)BANK_SOURCE_(?:HEADER_REPAIR_)?V1:\s*\{/);
  if(metadata<0)return statement;
  const context=notes.slice(0,metadata).trim();
  return {...statement,'ملاحظات':context||(state.lang==='ar'?'مستورد من ملف البنك':'Imported from bank file')};
}
function financeSmart(){const accounts=(state.data.cashAccounts||[]).filter(x=>x['النوع']==='BANK'),statements=(state.data.bankStatements||[]).map(bankStatementForDisplay_);const canCreate=canAction('finance','create');const accountForm=canCreate?`<details class="panel"><summary>${state.lang==='ar'?'إدارة الحسابات البنكية والنقدية':'Manage bank and cash accounts'}</summary><form id="bankAccountForm" class="panel"><h2>${state.lang==='ar'?'إنشاء حساب بنكي أو نقدي جديد':'Create a bank or cash account'}</h2><div class="form-grid"><label class="field">${state.lang==='ar'?'نوع الحساب':'Account type'}<select name="النوع"><option value="BANK">${state.lang==='ar'?'بنك':'Bank'}</option><option value="CASH">${state.lang==='ar'?'خزنة':'Cash vault'}</option><option value="CUSTODY">${state.lang==='ar'?'عهدة نقدية':'Cash custody'}</option></select></label><label class="field">${state.lang==='ar'?'اسم الحساب':'Account name'}<input name="الاسم" required></label><label class="field">${state.lang==='ar'?'البنك':'Bank'}<input name="البنك"></label><label class="field">${state.lang==='ar'?'الفرع':'Branch'}<input name="الفرع"></label><label class="field">${t('currency')}<input name="العملة" value="EGP"></label><label class="field">${state.lang==='ar'?'رقم الحساب المقنّع':'Masked account number'}<input name="رقم مقنع"></label><label class="field">${state.lang==='ar'?'رصيد افتتاحي':'Opening balance'}<input name="الرصيد الافتتاحي" type="number" step=".01" value="0"></label>${select('معرف حساب الأستاذ',state.lang==='ar'?'حساب الأستاذ المرتبط':'Mapped ledger account',state.data.ledgerAccounts||[],'معرف الحساب')}</div><button class="primary">${t('save')}</button></form></details>`:'';const statementForm=canCreate?`<form id="bankStatementForm" class="panel"><h2>${state.lang==='ar'?'رفع ومطابقة كشف حساب بنكي':'Upload and reconcile bank statement'}</h2><div class="form-grid">${select('accountId',state.lang==='ar'?'الحساب البنكي أولًا':'Choose bank account first',accounts,'معرف الحساب النقدي')}<div id="previousStatement" class="field field-wide hint">${state.lang==='ar'?'اختر الحساب لعرض آخر كشف معتمد والبنود المرحلة':'Choose an account to show the previous statement and carried items'}</div><label class="field">${state.lang==='ar'?'من تاريخ — الفترة الجديدة':'From — new period'}<input name="fromDate" type="date" required></label><label class="field">${state.lang==='ar'?'إلى تاريخ — الفترة الجديدة':'To — new period'}<input name="toDate" type="date" required></label><label class="field">${state.lang==='ar'?'الرصيد الافتتاحي بالكشف الجديد':'New statement opening balance'}<input name="openingBalance" type="number" step=".01" required></label><label class="field">${state.lang==='ar'?'الرصيد الختامي بالكشف الجديد':'New statement closing balance'}<input name="closingBalance" type="number" step=".01" required></label><label class="field">${state.lang==='ar'?'المصاريف البنكية الجديدة':'New bank fees'}<input name="bankFees" type="number" min="0" step=".01" value="0" required></label><details class="field field-wide"><summary>${state.lang==='ar'?'تفاصيل المطابقة الإضافية':'Additional reconciliation details'}</summary><div class="form-grid"><label class="field">${state.lang==='ar'?'إيداعات معلقة مرحلة/مؤكدة':'Carried/confirmed outstanding deposits'}<input name="outstandingDeposits" type="number" step=".01" value="0"></label><label class="field">${state.lang==='ar'?'مدفوعات معلقة مرحلة/مؤكدة':'Carried/confirmed outstanding payments'}<input name="outstandingPayments" type="number" step=".01" value="0"></label><label class="field">${state.lang==='ar'?'تسويات أخرى بسبب واضح':'Other explained adjustments'}<input name="adjustments" type="number" step=".01" value="0"></label></div></details><label class="field">${state.lang==='ar'?'ملف كشف البنك PDF':'Bank statement PDF'}<input name="statementFile" type="file" accept="application/pdf,image/jpeg,image/png" required></label><label class="field field-wide">${t('notes')}<input name="notes"></label></div><button class="primary">${state.lang==='ar'?'رفع وبدء المطابقة':'Upload and reconcile'}</button></form>`:'';return `${finance()}${statementForm}<div class="panel"><h2>${state.lang==='ar'?'كشوف البنك والمطابقات':'Bank statements and reconciliations'}</h2>${table(statements)}</div>${accountForm}`}

async function loadBankStatementDefaults(selectEl){const f=selectEl&&selectEl.form;if(!f||!selectEl.value)return;const r=await api('bank.statement.defaults',{accountId:selectEl.value});if(!r.ok)throw new Error(msg(r));const d=r.data||{},box=f.querySelector('#previousStatement');if(!d.hasPrevious){box.textContent=state.lang==='ar'?'لا يوجد كشف سابق لهذا الحساب':'No previous statement for this account';return}box.textContent=state.lang==='ar'?`السابق: من ${d.fromDate||'-'} إلى ${d.toDate||'-'} — الختامي ${money(d.closingBalance)} — الحالة ${d.status||'-'}`:`Previous: ${d.fromDate||'-'} to ${d.toDate||'-'} — closing ${money(d.closingBalance)} — ${d.status||'-'}`;f.outstandingDeposits.value=d.outstandingDeposits||0;f.outstandingPayments.value=d.outstandingPayments||0;f.adjustments.value=0;}
function collectRepeated(form){const values=selector=>[...form.querySelectorAll(selector)].map(x=>x.dataset.value||x.value).map(x=>String(x||'').trim()).filter(Boolean);return {phones:values('.repeat-group:not(.account-group) .chip,.repeat-group:not(.account-group) .inline-add input'),accountNumbers:values('.account-group .chip,.account-group .inline-add input')}}
async function uploadOptionalFile(form,inputName){const input=form.elements[inputName],file=input&&input.files&&input.files[0];if(!file)return '';const data=await new Promise((ok,bad)=>{const reader=new FileReader();reader.onload=()=>ok(String(reader.result).split(',')[1]);reader.onerror=bad;reader.readAsDataURL(file)}),uploaded=await api('document.upload',{name:file.name,mimeType:file.type,base64:data});if(!uploaded.ok)throw new Error(state.lang==='ar'?uploaded.messageAr:uploaded.messageEn);return uploaded.data['معرف المستند']}
function installMasterListeners(){document.addEventListener('change',e=>{if(e.target.getAttribute('id')==='hasContract')document.querySelector('#contractValue')?.classList.toggle('hidden',!e.target.checked);if(e.target.form?.id==='bankStatementForm'&&e.target.name==='accountId')loadBankStatementDefaults(e.target).catch(fail)});document.addEventListener('submit',async e=>{const f=e.target;try{if(f.getAttribute('id')==='smartMaster'){e.preventDefault();const p=obj(f),extra=collectRepeated(f);p.phones=extra.phones;p.accountNumbers=extra.accountNumbers;if(f.specialtyIds)p.specialtyIds=[...f.specialtyIds.selectedOptions].map(x=>x.value).filter(Boolean);await run('master.create',{entity:f.dataset.entity,record:p})}if(f.getAttribute('id')==='employeeForm'){e.preventDefault();e.stopImmediatePropagation();const p=obj(f),extra=collectRepeated(f);p.phones=extra.phones;p['الهاتف']=extra.phones[0]||'';await run('master.create',{entity:'employee',record:p})}if(f.getAttribute('id')==='agreementForm'){e.preventDefault();const p=obj(f);p.documentId=await uploadOptionalFile(f,'agreementDocument');delete p.agreementDocument;await run('agreement.create',p)}if(f.getAttribute('id')==='agreementAmend'){e.preventDefault();const p=obj(f);p.documentId=await uploadOptionalFile(f,'amendDocument');delete p.amendDocument;await run('agreement.amend',p)}if(f.getAttribute('id')==='agreementCertify'){e.preventDefault();await run('agreement.certify',obj(f))}if(f.getAttribute('id')==='bankAccountForm'){e.preventDefault();await run('master.create',{entity:'cashAccount',record:obj(f)})}if(f.getAttribute('id')==='bankStatementForm'){e.preventDefault();const p=obj(f);p.documentId=await uploadOptionalFile(f,'statementFile');delete p.statementFile;await run('bank.statement.create',p)}}catch(error){fail(error)}},true);document.addEventListener('click',e=>{if(e.target.getAttribute('id')==='printAgreements')printPrepared_()})}
const baseLoad=load;load=async function(){await baseLoad();if(state.view==='parties'){await Promise.all([list('projects','المشروعات','projects'),list('finishItems','بنود التشطيبات','projects')]);const r=await api('agreement.list',{});if(r.ok)state.data.agreements=r.data||[]}if(state.view==='finance'&&canAction('finance','create'))await list('ledgerAccounts','دليل الحسابات','finance')};
// Customer refunds reduce the project's aggregate customer advances. They do
// not have to be tied to one historic receipt unless the user is explicitly
// reversing that exact receipt.
const txFormAggregateRefundBase_=txFormSmart;
txFormSmart=function(){
  const html=txFormAggregateRefundBase_();
  if(!canAction('transactions','create')||html.includes('value="CUSTOMER_REFUND"'))return html;
  const option=`<option value="CUSTOMER_REFUND">${state.lang==='ar'?'رد مبلغ للعميل':'Customer refund'}</option>`;
  return html.replace(/(<option value="CUSTOMER_RECEIPT"[^>]*>[\s\S]*?<\/option>)/,'$1'+option);
};
const txDynamicFieldsAggregateRefundBase_=txDynamicFields;
txDynamicFields=function(type){
  if(type!=='CUSTOMER_REFUND')return txDynamicFieldsAggregateRefundBase_(type);
  const projects=state.data.projects||[],clients=state.data.clients||[];
  const client=txClientSelectSmart(clients);
  const project=txSelectSmart('projectId',t('project'),projects,'معرف المشروع','project-field');
  const description=`<label class="field field-wide">${t('description')}<input name="description" required></label>`;
  return `${client}${project}${txPayment('out')}${txAmountAndTail(description)}`;
};

// Capture supplier capabilities before the generic master submit listener
// serialises the form. Previously the hidden JSON was added by a later
// listener, so the first save could lose the selected work item.
document.addEventListener('submit',event=>{
  const form=event.target;
  if(form.getAttribute('id')!=='smartMaster'||form.dataset.entity!=='party')return;
  const capabilities=[...form.querySelectorAll('.capability-row')].map(row=>({
    finishItemId:row.querySelector('[name=capabilityItem]')?.value||'',
    dealingType:row.querySelector('[name=capabilityType]')?.value||'مصنعيات'
  })).filter(item=>item.finishItemId);
  let input=form.querySelector('[name=capabilitiesJson]');
  if(!input){input=document.createElement('input');input.type='hidden';input.name='capabilitiesJson';form.appendChild(input)}
  input.value=JSON.stringify(capabilities);
},true);

installSmartListeners();installMasterListeners();
const txDynamicFieldsOriginal=txDynamicFields;
function txInvoiceTaxFields(){return `<label class="check-line field-wide"><input name="taxable" type="checkbox"><span>${state.lang==='ar'?'فاتورة ضريبية':'Tax invoice'}</span></label><div class="tax-fields hidden field-wide"><div class="form-grid"><label class="field">${state.lang==='ar'?'نسبة ضريبة القيمة المضافة %':'VAT rate %'}<input name="taxRate" type="number" value="14" min="0" max="100" step=".01"></label><label class="field">${state.lang==='ar'?'قيمة الفاتورة':'Invoice amount'}<select name="taxMode"><option value="EXCLUSIVE">${state.lang==='ar'?'غير شاملة الضريبة':'Tax exclusive'}</option><option value="INCLUSIVE">${state.lang==='ar'?'شاملة الضريبة':'Tax inclusive'}</option></select></label><label class="field">${state.lang==='ar'?'رقم الفاتورة الضريبية':'Tax invoice number'}<input name="taxInvoiceNumber"></label><label class="field">${state.lang==='ar'?'تاريخ الفاتورة':'Invoice date'}<input name="taxInvoiceDate" type="date"></label><label class="field">${state.lang==='ar'?'مرجع الفاتورة الإلكترونية «اختياري»':'E-invoice reference (optional)'}<input name="eInvoiceReference"></label></div></div>`}
txDynamicFields=function(type){
  if(type==='BANK_INTEREST')return `<label class="field field-wide">${t('description')}<input name="description" required></label>${txPayment('in')}${txAmountAndTail()}`;
  if(type==='PROJECT_INVOICE'){const projects=state.data.projects||[],clients=state.data.clients||[];return `${txClientSelectSmart(clients)}${txSelectSmart('projectId',t('project'),projects,'معرف المشروع','project-field')}<label class="field field-wide">${t('description')}<input name="description" required></label>${txInvoiceTaxFields()}${txAmountAndTail()}`}
  if(type==='OPERATING_EXPENSE')return `${txOperatingExpenseFields()}<label class="field field-wide">${t('description')}<input name="description"></label>${txPayment('out')}${txTaxFields()}${txAmountAndTail()}`;
  const html=txDynamicFieldsOriginal(type);
  return ['PROJECT_EXPENSE','FIXED_ASSET_PURCHASE'].includes(type)?html.replace(`<label class="field">${t('amount')}`,`${txTaxFields()}<label class="field">${t('amount')}`):html;
};
const txFormSmartInvoiceBase=txFormSmart;
txFormSmart=function(){const html=txFormSmartInvoiceBase(),option=`<option value="PROJECT_INVOICE">${state.lang==='ar'?'إصدار فاتورة وإثبات إيراد مشروع':'Issue invoice and recognize project revenue'}</option>`;return canAction('finance','create')?html.replace(/(<option value="CUSTOMER_RECEIPT"[^>]*>[\s\S]*?<\/option>)/,'$1'+option):html};
const txFormSmartBankBase=txFormSmart;
txFormSmart=function(){const html=txFormSmartBankBase(),option=`<option value="BANK_INTEREST">${state.lang==='ar'?'فوائد بنكية دائنة':'Bank interest income'}</option>`;return canAction('finance','create')?html.replace(/(<option value="BANK_FEE"[^>]*>[\s\S]*?<\/option>)/,'$1'+option):html};
const txDynamicFieldsDirectPaymentBase_=txDynamicFields;
txDynamicFields=function(type){
  if(type!=='CUSTOMER_DIRECT_PAYMENT')return txDynamicFieldsDirectPaymentBase_(type);
  const projects=state.data.projects||[],parties=state.data.parties||[],items=state.data.finishItems||[],agreements=state.data.agreements||[];
  return `${txClientSelectSmart()}${txSelectSmart('projectId',t('project'),projects,'معرف المشروع','project-field')}<input type="hidden" name="chargeClient" value="true"><input type="hidden" name="paymentMethod" value="DIRECT_CLIENT">${txSelectSmart('partyId',state.lang==='ar'?'المورد أو المقاول':'Supplier or contractor',parties,'معرف الطرف','party-field')}${txSelectSmart('agreementId',state.lang==='ar'?'الاتفاق المرتبط «اختياري»':'Linked agreement (optional)',agreements,'معرف الاتفاق','agreement-field')}${txSelectSmart('finishItemId',state.lang==='ar'?'بند التشطيب':'Finishing item',items,'معرف البند')}<label class="field">${state.lang==='ar'?'نسبة خاصة % «فارغة = نسبة المشروع»':'Override % (blank = project rate)'}<input name="markupRate" type="number" min="0" max="100" step=".01"></label><label class="field field-wide">${t('description')}<input name="description" required></label><div class="notice field-wide">${state.lang==='ar'?'دفعه العميل مباشرةً؛ لا يدخل المبلغ بنك أو خزنة الشركة.':'Paid directly by the client; no company bank or cash balance changes.'}</div>${txAmountAndTail()}`;
};
const txFormSmartDirectPaymentBase_=txFormSmart;
txFormSmart=function(){return txFormSmartDirectPaymentBase_()};
const updateSmartTxDependenciesDirectPaymentBase_=updateSmartTxDependencies;
updateSmartTxDependencies=function(){updateSmartTxDependenciesDirectPaymentBase_();const f=document.querySelector('#tx');if(!f||f.type?.value!=='CUSTOMER_DIRECT_PAYMENT'||!f.projectId?.value)return;const project=(state.data.projects||[]).find(x=>String(x['معرف المشروع'])===String(f.projectId.value)),client=project&&(state.data.clients||[]).find(x=>String(x['معرف العميل'])===String(project['معرف العميل']));if(f.clientId)f.clientId.value=project?project['معرف العميل']:'';const name=document.querySelector('#projectClientName');if(name)name.value=client?(state.lang==='ar'?client['الاسم العربي']:client['الاسم الإنجليزي'])||client['الاسم العربي']:'';if(f.agreementId){const selected=f.agreementId.value,options=(state.data.agreements||[]).filter(a=>String(a['معرف المشروع'])===String(f.projectId.value)&&(!f.partyId?.value||String(a['معرف الطرف'])===String(f.partyId.value))&&a['الحالة']==='ACTIVE');f.agreementId.innerHTML=txOptions(options,'معرف الاتفاق',selected)}};
document.addEventListener('change',async event=>{const form=event.target.form;if(form?.id!=='tx'||event.target.name!=='type'||event.target.value!=='CUSTOMER_DIRECT_PAYMENT'||state.data.agreements)return;const response=await api('agreement.list',{});if(response.ok){state.data.agreements=response.data||[];document.querySelector('#txDynamic').innerHTML=txDynamicFields('CUSTOMER_DIRECT_PAYMENT');updateSmartTxDependencies()}});
const updateSmartTxDependenciesOriginal=updateSmartTxDependencies;
updateSmartTxDependencies=function(){updateSmartTxDependenciesOriginal();const f=document.querySelector('#tx');if(!f)return;const group=f.expenseGroup?.value;if(f.expenseItemId){const selected=f.expenseItemId.value,items=(state.data.expenseItems||[]).filter(x=>!group||x['المجموعة الرئيسية']===group);f.expenseItemId.innerHTML=txOptions(items,'معرف بند المصروف',selected)}f.querySelector('.tax-fields')?.classList.toggle('hidden',!f.taxable?.checked)};
const txDynamicFieldsDirectCheckboxBase_=txDynamicFields;
txDynamicFields=function(type){
  const html=txDynamicFieldsDirectCheckboxBase_(type);
  if(type!=='PROJECT_EXPENSE')return html;
  const direct=`<label class="field check-line direct-client-create-field"><input name="directClientPayment" type="checkbox"><span>${state.lang==='ar'?'دفع مباشر من العميل':'Paid directly by client'}</span></label>`;
  return html.replace(/(<label class="field">[^<]*<input name="amount"[^>]*><\/label>)/,`$1${direct}`);
};
const updateSmartTxDependenciesDirectCheckboxBase_=updateSmartTxDependencies;
updateSmartTxDependencies=function(){
  updateSmartTxDependenciesDirectCheckboxBase_();
  const f=document.querySelector('#tx');
  if(!f||f.type?.value!=='PROJECT_EXPENSE')return;
  const direct=f.directClientPayment?.checked===true;
  for(const name of ['sourceAccountId','targetAccountId','paymentMethod'])if(f.elements[name])f.elements[name].disabled=direct;
  if(direct){
    if(f.sourceAccountId)f.sourceAccountId.value='';
    if(f.targetAccountId)f.targetAccountId.value='';
    if(f.paymentMethod)f.paymentMethod.value='DIRECT_CLIENT';
    if(f.chargeClient)f.chargeClient.checked=true;
    if(f.companyBears)f.companyBears.checked=false;
  }else if(f.paymentMethod?.value==='DIRECT_CLIENT')f.paymentMethod.value='';
};
submitSmartTx=async function(f){
  if(f.dataset.submitting==='true'||f.dataset.saved==='true')return;
  f.dataset.submitting='true';
  const busyButton=beginActionButton_(f.querySelector('#txSubmit'));
  let saved=false;
  try{
    const p=obj(f);
    if(p.type==='PROJECT_EXPENSE'&&p.directClientPayment===true){
      p.type='CUSTOMER_DIRECT_PAYMENT';
      p.paymentMethod='DIRECT_CLIENT';
      p.sourceAccountId='';
      p.targetAccountId='';
      p.chargeClient=true;
      p.companyBears=false;
    }
    delete p.directClientPayment;
    if(p.supplierAdvanceId&&Number(p.supplierAdvanceApplied)===Number(p.amount)){p.sourceAccountId='';p.paymentMethod='SUPPLIER_ADVANCE';}
    if(p.type==='SITE_MATERIAL_SALE')p.saleMeta=JSON.stringify(SiteSaleFields.read(f.querySelector('[data-site-sale-fields]')));
    if(p.type==='PAYROLL_PAYMENT')p.notes=PayrollItems.linkMonth(p.notes,p.payrollMonth);
    p.documentIds=await evidencePicker_.upload(f.querySelector('#evidence'));
    p.documentId=p.documentIds[0]||'';
    p.idempotencyKey=f.dataset.requestKey||(f.dataset.requestKey=crypto.randomUUID());
    p.source='APPS_SCRIPT_WEB';
    const r=await api('transaction.createAndSubmit',p);
    if(!r.ok){
      if(r.code==='POTENTIAL_DUPLICATE'){document.querySelector('#duplicateConfirm')?.classList.remove('hidden');throw new Error(state.lang==='ar'?r.messageAr:r.messageEn)}
      if(r.code==='AGREEMENT_LIMIT_EXCEEDED'){document.querySelector('#agreementOverrun')?.classList.remove('hidden');throw new Error(state.lang==='ar'?r.messageAr:r.messageEn)}
      throw new Error(state.lang==='ar'?r.messageAr:r.messageEn);
    }
    saved=true;
    f.dataset.saved='true';
    await evidencePicker_.clearDraft?.(f.querySelector('#evidence'));
    f.querySelector('.tx-submit-notice')?.remove();
    state.notice={type:'ok',text:t('success')};
    render();
  }catch(e){
    const text=saved?(state.lang==='ar'?'تم تسجيل الحركة، لكن تعذر تحديث العرض. حدّث الصفحة للتحقق؛ لا تعِد التسجيل.':'Transaction saved, but refresh failed. Refresh the page to verify; do not resubmit.'):e.message;
    if(saved){state.notice={type:'error',text};render()}else{let n=f.querySelector('.tx-submit-notice');if(!n){n=document.createElement('div');n.className='notice error tx-submit-notice';n.setAttribute('role','alert');f.prepend(n)}n.textContent=text}
  }finally{
    delete f.dataset.submitting;
    endActionButton_(busyButton);
    if(saved&&busyButton)busyButton.disabled=true;
  }
};
document.addEventListener('submit',event=>{
  if(event.target.getAttribute('id')!=='tx')return;
  event.preventDefault();event.stopImmediatePropagation();
  submitSmartTx(event.target);
},true);
document.addEventListener('change',e=>{const f=e.target.form;if(f?.id!=='tx'||f.type?.value!=='PROJECT_INVOICE'||!['clientId','projectId'].includes(e.target.name))return;if(f.projectId){const selected=f.projectId.value,clientId=f.clientId?.value,options=(state.data.projects||[]).filter(p=>!clientId||String(p['معرف العميل'])===String(clientId));f.projectId.innerHTML=txOptions(options,'معرف المشروع',selected)}});
const projectFormOriginal=projectForm;
projectForm=function(){return projectFormOriginal().replace('</div><button class="primary">',`<label class="field">${state.lang==='ar'?'المعاملة الضريبية':'Tax treatment'}<select name="المعاملة الضريبية" required><option value="NON_TAXABLE">${state.lang==='ar'?'غير ضريبي':'Non-taxable'}</option><option value="TAXABLE">${state.lang==='ar'?'ضريبي':'Taxable'}</option></select></label><div class="project-tax-fields hidden field-wide"><div class="form-grid"><label class="field">${state.lang==='ar'?'نسبة الضريبة الافتراضية %':'Default tax rate %'}<input name="نسبة الضريبة الافتراضية" type="number" value="0" min="0" max="100" step=".01"></label><label class="check-line"><input name="يتطلب فاتورة ضريبية" type="checkbox"><span>${state.lang==='ar'?'يتطلب فاتورة ضريبية':'Tax invoice required'}</span></label></div></div></div><button class="primary">`)};
document.addEventListener('change',e=>{if(e.target.form?.id!=='projectForm'||e.target.name!=='المعاملة الضريبية')return;const taxable=e.target.value==='TAXABLE',box=e.target.form.querySelector('.project-tax-fields'),rate=e.target.form.elements['نسبة الضريبة الافتراضية'],invoice=e.target.form.elements['يتطلب فاتورة ضريبية'];box?.classList.toggle('hidden',!taxable);if(rate)rate.value=taxable?'14':'0';if(invoice&&!taxable)invoice.checked=false},true);
const notificationLoad=load;
load=async function(){await notificationLoad()};
const dashOriginal=dash;
dash=function(){const notices=(state.data.notifications||[]).filter(x=>x['مقروء']!==true);return `${dashOriginal()}${notices.length?`<div class="panel"><h2>${state.lang==='ar'?'إشعاراتي':'My notifications'}</h2>${notices.slice(0,10).map(n=>`<p><b>${esc(state.lang==='ar'?n['العنوان العربي']:n['العنوان الإنجليزي'])}</b> — ${esc(state.lang==='ar'?n['النص العربي']:n['النص الإنجليزي'])}</p>`).join('')}</div>`:''}`};
const approvalsOriginal=approvals;
approvals=function(){const notices=(state.data.notifications||[]).filter(x=>x['مقروء']!==true);return `${approvalsOriginal()}${notices.length?`<div class="panel"><h2>${state.lang==='ar'?'الإشعارات والتنبيهات':'Notifications & alerts'}</h2>${notices.map(n=>`<p><b>${esc(state.lang==='ar'?n['العنوان العربي']:n['العنوان الإنجليزي'])}</b> — ${esc(state.lang==='ar'?n['النص العربي']:n['النص الإنجليزي'])}</p>`).join('')}</div>`:''}`};
function notificationCards(){const notices=(state.data.notifications||[]).filter(x=>!isTrue_(x['مقروء']));if(!notices.length)return '';return `<div class="panel"><div class="section-heading"><h2>${state.lang==='ar'?'الإشعارات المطلوبة':'Required notifications'}</h2><div class="actions"><button id="enableDeviceNotifications" class="secondary" type="button">${state.lang==='ar'?'تفعيل إشعارات هذا الجهاز':'Enable device notifications'}</button><button id="readAllNotifications" class="secondary" type="button">${state.lang==='ar'?'تحديد الكل كمقروء':'Mark all read'}</button></div></div>${notices.map(n=>`<div class="notice-row"><b>${esc(state.lang==='ar'?n['العنوان العربي']:n['العنوان الإنجليزي'])}</b><span>${esc(state.lang==='ar'?n['النص العربي']:n['النص الإنجليزي'])}</span><button class="notification-read secondary" data-id="${esc(n['معرف الإشعار'])}" type="button">${state.lang==='ar'?'تمت المراجعة':'Reviewed'}</button></div>`).join('')}</div>`}
dash=function(){return `${dashOriginal()}${notificationCards()}`};
approvals=function(){return `${approvalsOriginal()}${notificationCards()}`};

function bankReviewCards(){const rows=state.data.bankStatements||[];if(!rows.length)return `<div class="empty">${t('none')}</div>`;return rows.map(x=>`<div class="panel"><b>${esc(x['البنك']||'')}</b> — ${esc(x['من تاريخ']||'')} / ${esc(x['إلى تاريخ']||'')}<br><span>${state.lang==='ar'?'الفرق':'Difference'}: ${money(x['الفرق'])} — ${esc(x['الحالة']||'')}</span>${canAction('finance','approve')&&['UNDER_REVIEW','RECONCILED'].includes(x['الحالة'])?`<div class="actions"><button class="bank-review primary" data-id="${esc(x['معرف الكشف'])}" data-version="${esc(x['الإصدار'])}" data-decision="APPROVE">${t('approve')}</button><button class="bank-review secondary" data-id="${esc(x['معرف الكشف'])}" data-version="${esc(x['الإصدار'])}" data-decision="REJECT">${t('reject')}</button></div>`:''}</div>`).join('')}
const financeSmartOriginalV36=financeSmart;
financeSmart=function(){return `${financeSmartOriginalV36()}<div class="panel"><h2>${state.lang==='ar'?'مراجعة واعتماد كشوف البنك':'Review and approve bank statements'}</h2>${bankReviewCards()}</div>`};

function financialStatementsPanel(){const f=state.data.financialStatements;return `<div class="panel"><h2>${state.lang==='ar'?'القوائم المالية والتوقعات':'Financial statements and forecast'}</h2><div class="form-grid"><label class="field">${state.lang==='ar'?'من تاريخ':'From'}<input id="financialFrom" type="date"></label><label class="field">${state.lang==='ar'?'إلى تاريخ':'To'}<input id="financialTo" type="date"></label></div><div class="actions"><button id="loadFinancialStatements" class="primary" type="button">${state.lang==='ar'?'إعداد القوائم':'Build statements'}</button><button id="printFinancialStatements" class="secondary" type="button">PDF / ${state.lang==='ar'?'طباعة':'Print'}</button></div></div>${f?`<div class="cards"><div class="card"><b>${state.lang==='ar'?'الإيرادات':'Revenue'}</b><strong>${money(f.incomeStatement.revenue)}</strong></div><div class="card"><b>${state.lang==='ar'?'المصروفات':'Expenses'}</b><strong>${money(f.incomeStatement.expenses)}</strong></div><div class="card"><b>${state.lang==='ar'?'صافي الربح':'Net profit'}</b><strong>${money(f.incomeStatement.netProfit)}</strong></div><div class="card"><b>${state.lang==='ar'?'فرق توازن المركز المالي':'Balance check'}</b><strong>${money(f.financialPosition.balanceCheck)}</strong></div><div class="card"><b>${state.lang==='ar'?'ضريبة المدخلات القابلة للخصم':'Recoverable input VAT'}</b><strong>${money(f.taxSummary.inputVat)}</strong></div><div class="card"><b>${state.lang==='ar'?'ضريبة المخرجات':'Output VAT'}</b><strong>${money(f.taxSummary.outputVat)}</strong></div><div class="card"><b>${state.lang==='ar'?'صافي الضريبة المستحقة':'Net VAT payable'}</b><strong>${money(f.taxSummary.netVatPayable)}</strong></div></div><div class="panel"><h2>${state.lang==='ar'?'ميزان المراجعة':'Trial balance'}</h2>${table(f.trialBalance)}</div><div class="panel"><h2>${state.lang==='ar'?'التدفقات النقدية':'Cash flow'}</h2>${table(f.cashFlow.monthly)}</div><div class="panel"><h2>${state.lang==='ar'?'توقع ثلاثة أشهر «تقديري»':'Three-month forecast (estimate)'}</h2>${table(f.forecast.nextThreeMonths)}</div>`:''}`}
const reportsOriginalV36=reports;
reports=function(){return `${reportsOriginalV36()}${financialStatementsPanel()}`};

const notificationSettingsLoad=load;
load=async function(){await notificationSettingsLoad();if(state.view==='settings'&&canAction('settings','view'))await list('systemUsers','المستخدمون','settings')};
function notificationPreferencesPanel(){const users=state.data.systemUsers||[],selected=users.find(x=>String(x['معرف المستخدم'])===String(state.profile.userId))||users[0]||{},level=selected['مستوى الإشعارات']||'ALL';return `<div class="panel"><h2>${state.lang==='ar'?'إعدادات الإشعارات حسب المستخدم':'Notification settings by user'}</h2><p>${state.lang==='ar'?'نوع الإشعار نفسه يظل مقيدًا بصلاحيات المستخدم الأساسية؛ هذه الخيارات تتحكم فقط في قناة الإرسال ومستوى الأهمية.':'Notification content remains restricted by the user’s core permissions; these options only control channel and severity.'}</p><form id="notificationPreferences"><div class="form-grid"><label class="field">${state.lang==='ar'?'المستخدم':'User'}<select name="userId">${users.map(x=>`<option value="${esc(x['معرف المستخدم'])}" ${String(x['معرف المستخدم'])===String(selected['معرف المستخدم'])?'selected':''}>${esc(x['البريد'])} — ${esc(x['الدور'])}</option>`).join('')}</select></label><label class="check-line"><input name="inApp" type="checkbox" ${selected['إشعارات داخل التطبيق']===''||selected['إشعارات داخل التطبيق']==null||isTrue_(selected['إشعارات داخل التطبيق'])?'checked':''}><span>${state.lang==='ar'?'داخل التطبيق':'In app'}</span></label><label class="check-line"><input name="email" type="checkbox" ${selected['إشعارات البريد']===''||selected['إشعارات البريد']==null||isTrue_(selected['إشعارات البريد'])?'checked':''}><span>${state.lang==='ar'?'البريد الإلكتروني':'Email'}</span></label><label class="field">${state.lang==='ar'?'مستوى الإشعارات':'Notification level'}<select name="level"><option value="ALL" ${level==='ALL'?'selected':''}>${state.lang==='ar'?'جميع المسموح به':'All permitted'}</option><option value="HIGH_ONLY" ${level==='HIGH_ONLY'?'selected':''}>${state.lang==='ar'?'المهم والعاجل فقط':'High and critical only'}</option><option value="CRITICAL_ONLY" ${level==='CRITICAL_ONLY'?'selected':''}>${state.lang==='ar'?'العاجل فقط':'Critical only'}</option></select></label></div><button class="primary">${t('save')}</button></form></div>`}
const settingsOriginalV37=settings;
function permissionManagementPanel(){const users=(state.data.systemUsers||[]).filter(x=>!isTrue_(x['حساب محمي'])),modules=['dashboard','approvals','transactions','projects','clients','parties','employees','payroll','loans','finance','agreements','assets','audit','reports','settings'],actions=['view','create','edit','submit','approve','reject','post','reverse','export','print'];return `<div class="panel"><h2>${state.lang==='ar'?'زيادة أو تقليل صلاحية مستخدم':'Grant or reduce a user permission'}</h2><form id="permissionForm"><div class="form-grid"><label class="field">${state.lang==='ar'?'المستخدم':'User'}<select name="userId" required><option value=""></option>${users.map(x=>`<option value="${esc(x['معرف المستخدم'])}">${esc(x['البريد'])} — ${esc(x['الدور'])}</option>`).join('')}</select></label><label class="field">${state.lang==='ar'?'الوحدة':'Module'}<select name="module" required>${modules.map(x=>`<option value="${x}">${x}</option>`).join('')}</select></label><label class="field">${state.lang==='ar'?'الإجراء':'Action'}<select name="permissionAction" required>${actions.map(x=>`<option value="${x}">${x}</option>`).join('')}</select></label><label class="field">${state.lang==='ar'?'القرار':'Decision'}<select name="status"><option value="ALLOW">${state.lang==='ar'?'سماح':'Allow'}</option><option value="DENY">${state.lang==='ar'?'منع':'Deny'}</option></select></label><label class="field">${state.lang==='ar'?'حتى تاريخ «اختياري»':'Until (optional)'}<input name="toDate" type="date"></label><label class="field">${state.lang==='ar'?'السبب':'Reason'}<input name="reason" required></label></div><button class="primary">${t('save')}</button></form></div>`}
settings=function(){return `${settingsOriginalV37()}${notificationPreferencesPanel()}${permissionManagementPanel()}`};

document.addEventListener('change',e=>{if(e.target.form?.id!=='notificationPreferences'||e.target.name!=='userId')return;const u=(state.data.systemUsers||[]).find(x=>String(x['معرف المستخدم'])===String(e.target.value)),f=e.target.form;if(!u)return;f.inApp.checked=u['إشعارات داخل التطبيق']===''||u['إشعارات داخل التطبيق']==null||isTrue_(u['إشعارات داخل التطبيق']);f.email.checked=u['إشعارات البريد']===''||u['إشعارات البريد']==null||isTrue_(u['إشعارات البريد']);f.level.value=u['مستوى الإشعارات']||'ALL'});
document.addEventListener('submit',async e=>{if(e.target.getAttribute('id')!=='notificationPreferences')return;e.preventDefault();e.stopImmediatePropagation();const f=e.target;await run('notification.preferences.update',{userId:f.userId.value,inApp:f.inApp.checked,email:f.email.checked,level:f.level.value})},true);
document.addEventListener('submit',async e=>{if(e.target.getAttribute('id')!=='permissionForm')return;e.preventDefault();e.stopImmediatePropagation();await run('permission.set',obj(e.target))},true);

document.addEventListener('click',async e=>{try{
  if(e.target.classList.contains('notification-read'))await run('notification.read',{id:e.target.dataset.id});
  if(e.target.getAttribute('id')==='readAllNotifications')await run('notification.readAll',{});
  if(e.target.getAttribute('id')==='enableDeviceNotifications'&&'Notification'in window){const permission=await Notification.requestPermission();if(permission==='granted')new Notification('FOOZIX Live',{body:state.lang==='ar'?'تم تفعيل إشعارات هذا الجهاز':'Device notifications enabled'})}
  if(e.target.classList.contains('bank-review'))await run('bank.statement.review',{id:e.target.dataset.id,version:Number(e.target.dataset.version||1),decision:e.target.dataset.decision,notes:''});
  if(e.target.getAttribute('id')==='loadFinancialStatements'){const r=await api('finance.statements',{fromDate:document.querySelector('#financialFrom').value,toDate:document.querySelector('#financialTo').value});if(!r.ok)throw new Error(msg(r));state.data.financialStatements=r.data;render()}
  if(e.target.getAttribute('id')==='printFinancialStatements')printPrepared_();
}catch(error){fail(error)}},true);
const legacyMultiRequestLoad=load;
load=async function(){
  const viewName=state.view;
  const response=await api('view.load',{view:viewName,includeFreshness:financialReadViews_.has(viewName),deferCompanyPerformance:viewName==="finance"});
  if(!response?.ok)throw new Error(response?msg(response):(state.lang==='ar'?'تعذر تحميل الصفحة؛ أعد المحاولة':'Unable to load this page; retry'));
  const {viewFreshness,...data}=response.data||{};
  if(state.view===viewName)Object.assign(state.data,data);
  return viewFreshness;
};
function capabilityRow(){return `<div class="capability-row"><label class="field">${state.lang==='ar'?'بند العمل':'Work item'}<select name="capabilityItem">${txOptions(state.data.finishItems||[],'معرف البند')}</select></label><label class="field">${state.lang==='ar'?'نوع التعامل':'Supply type'}<select name="capabilityType"><option>مصنعيات</option><option>مشتريات</option><option>شامل</option></select></label><button class="secondary remove-capability" type="button">×</button></div>`}
partyForm=function(){return `<form id="smartMaster" data-entity="party" class="panel"><h2>${state.lang==='ar'?'إضافة مورد أو مقاول':'Add supplier or contractor'}</h2><div class="form-grid"><label class="field">${state.lang==='ar'?'النوع':'Type'}<select name="النوع"><option value="مورد">${state.lang==='ar'?'مورد':'Supplier'}</option><option value="مقاول">${state.lang==='ar'?'مقاول':'Contractor'}</option><option value="مورد ومقاول">${state.lang==='ar'?'مورد ومقاول':'Both'}</option></select></label><label class="field">${t('nameAr')}<input name="الاسم العربي" required></label><label class="field">${t('nameEn')}<input name="الاسم الإنجليزي"></label>${phoneGroup()}<label class="field">${t('email')}<input name="البريد" type="email"></label></div><div class="section-heading"><h3>${state.lang==='ar'?'قدرات العمل':'Work capabilities'}</h3><button id="addCapability" class="secondary" type="button">＋ ${state.lang==='ar'?'إضافة بند':'Add item'}</button></div><div id="capabilityRows">${capabilityRow()}</div><button class="primary">${t('add')}</button></form>`}

agreementTable=function(list){if(!list.length)return `<div class="empty">${t('none')}</div>`;return table(list.map(a=>({'الطرف / المشروع':agreementName(a),'البند':a['معرف بند التشطيب'],'نوع التعامل':a['نوع التعامل'],'التسعير':a['طريقة التسعير'],'الكمية المتفق عليها':a['الكمية المتفق عليها'],'الكمية المنفذة':a['الكمية المنفذة'],'الكمية المعتمدة':a['الكمية المعتمدة'],'الكمية المتبقية':a['الكمية المتبقية'],'سعر الوحدة':a['سعر الوحدة'],'القيمة المعدلة':a['القيمة المعدلة'],'الأعمال المعتمدة':a['قيمة الأعمال المعتمدة'],'المدفوع':a['إجمالي المدفوع'],'المستحق حاليًا':a['المستحق حاليًا'],'الحالة':a['الحالة']})))}
agreementPanel=function(){if(!canAction('agreements','view'))return '';const list=state.data.agreements||[],editable=canAction('agreements','edit');return `${canAction('agreements','create')?`<form id="agreementForm" class="panel"><h2>${state.lang==='ar'?'اتفاق مورد أو مقاول':'Supplier / contractor agreement'}</h2><div class="form-grid">${select('partyId',state.lang==='ar'?'المورد أو المقاول':'Supplier or contractor',state.data.parties||[],'معرف الطرف')}${select('projectId',t('project'),state.data.projects||[],'معرف المشروع')}${select('finishItemId',state.lang==='ar'?'بند العمل':'Work item',state.data.finishItems||[],'معرف البند')}<label class="field">${state.lang==='ar'?'نوع التعامل':'Supply type'}<select name="dealingType"><option>مصنعيات</option><option>مشتريات</option><option>شامل</option></select></label><label class="field">${state.lang==='ar'?'طريقة التسعير':'Pricing method'}<select name="pricingMethod"><option value="LUMP_SUM">${state.lang==='ar'?'مقطوعية':'Lump sum'}</option><option value="UNIT_RATE">${state.lang==='ar'?'سعر وحدة × كمية':'Unit rate × quantity'}</option></select></label><label class="field lump-field">${state.lang==='ar'?'قيمة الاتفاق':'Agreement value'}<input name="amount" type="number" min="0" step=".01"></label><label class="field unit-field hidden">${state.lang==='ar'?'الوحدة':'Unit'}<select name="unit"><option>م²</option><option>م ط</option><option>م³</option><option>عدد</option><option>يومية</option><option>كجم</option><option>طن</option><option>خدمة</option></select></label><label class="field unit-field hidden">${state.lang==='ar'?'الكمية المتفق عليها':'Agreed quantity'}<input name="agreedQuantity" type="number" min="0" step=".01"></label><label class="field unit-field hidden">${state.lang==='ar'?'سعر الوحدة':'Unit rate'}<input name="unitRate" type="number" min="0" step=".01"></label><label class="field">${state.lang==='ar'?'تاريخ الاتفاق «اختياري»':'Agreement date (optional)'}<input name="agreementDate" type="date"></label><label class="field field-wide">${state.lang==='ar'?'الوصف «اختياري»':'Description (optional)'}<input name="description"></label><label class="field field-wide">${t('notes')} «${state.lang==='ar'?'اختياري':'optional'}»<textarea name="notes"></textarea></label><label class="field field-wide">${state.lang==='ar'?'مستند الاتفاق «اختياري»':'Agreement document (optional)'}<input name="agreementDocument" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></label><label class="check-line"><input name="requireApproval" type="checkbox"><span>${state.lang==='ar'?'طلب اعتماد «اختياري»':'Request approval (optional)'}</span></label></div><button class="primary">${t('save')}</button></form>`:''}${editable?`<details class="panel"><summary>${state.lang==='ar'?'تعديل الاتفاق':'Amend agreement'}</summary><form id="agreementAmend"><div class="form-grid"><label class="field">${state.lang==='ar'?'الاتفاق':'Agreement'}<select name="agreementId" required>${agreementOptions(list)}</select></label><label class="field">${state.lang==='ar'?'قيمة التعديل':'Amendment'}<input name="amount" type="number" step=".01" required></label><label class="field">${state.lang==='ar'?'التاريخ «اختياري»':'Date (optional)'}<input name="date" type="date"></label><label class="field field-wide">${state.lang==='ar'?'السبب':'Reason'}<input name="description"></label></div><button class="primary">${t('save')}</button></form></details><details class="panel"><summary>${state.lang==='ar'?'اعتماد الكميات والأعمال':'Certify quantities and work'}</summary><form id="agreementCertify"><div class="form-grid"><label class="field">${state.lang==='ar'?'الاتفاق':'Agreement'}<select name="agreementId" required>${agreementOptions(list)}</select></label><label class="field">${state.lang==='ar'?'الكمية المنفذة':'Executed quantity'}<input name="executedQuantity" type="number" min="0" step=".01"></label><label class="field">${state.lang==='ar'?'الكمية المعتمدة':'Certified quantity'}<input name="certifiedQuantity" type="number" min="0" step=".01"></label><label class="field">${state.lang==='ar'?'قيمة الأعمال المعتمدة «للمقطوعية»':'Certified value (lump sum)'}<input name="certifiedValue" type="number" min="0" step=".01"></label><label class="field field-wide">${t('notes')}<input name="notes"></label></div><button class="primary">${t('save')}</button></form></details>`:''}<div class="panel formal-report"><div class="section-heading"><h2>${state.lang==='ar'?'كشف حساب الموردين والمقاولين':'Vendor statement'}</h2><button id="printAgreements" class="secondary" type="button">PDF / ${state.lang==='ar'?'طباعة':'Print'}</button></div>${agreementTable(list)}</div>`}

function projectClosingPanel(){if(!canAction('projects','edit'))return '';const projects=state.data.projects||[],closings=state.data.projectClosings||[];return `<div class="panel"><h2>${state.lang==='ar'?'إقفال وتسوية مشروع':'Project closing and settlement'}</h2><p class="muted">${state.lang==='ar'?'مسار مستقل عن الحركة اليومية، ويحتاج اعتمادًا قبل الإقفال المالي.':'Separate from daily transactions and requires approval.'}</p><form id="closingPreviewForm" data-read-only-form><div class="form-grid">${select('projectId',t('project'),projects,'معرف المشروع')}</div><button class="secondary">${state.lang==='ar'?'مراجعة موقف المشروع':'Review project'}</button></form><div id="closingPreview"></div></div>${closings.length?`<div class="panel"><h2>${state.lang==='ar'?'طلبات الإقفال':'Closing requests'}</h2>${table(closings)}</div>`:''}`}
const masterSmartClosingBase=masterSmart;masterSmart=function(k){const html=masterSmartClosingBase(k);return k==='projects'?html+projectClosingPanel():html}

function closingPreviewHtml(p){const status=p.canClose?'good':(p.missingDocuments||p.potentialDuplicates||p.taxIssues?'blocker':'warning');return `<div class="closing-status ${status}"><div class="grid"><article class="card">${clientBalanceLabel_(state.lang)}<strong>${clientBalanceValueHtml_(p)}</strong><small>${clientBalanceHelp_()}</small></article><article class="card">${state.lang==='ar'?'مستحق الموردين':'Vendor due'}<strong>${money(p.vendorBalance)}</strong></article><article class="card">${state.lang==='ar'?'مستندات ناقصة':'Missing documents'}<strong>${p.missingDocuments}</strong></article><article class="card">${state.lang==='ar'?'تكرارات محتملة':'Potential duplicates'}<strong>${p.potentialDuplicates}</strong></article><article class="card">${state.lang==='ar'?'مشكلات ضريبية':'Tax issues'}<strong>${p.taxIssues}</strong></article></div><form id="projectClosingRequest"><input type="hidden" name="projectId" value="${esc(p.project['معرف المشروع'])}"><div class="form-grid"><label class="field">${state.lang==='ar'?'قرار التسوية':'Settlement decision'}<select name="settlementType"><option value="NO_SETTLEMENT">${state.lang==='ar'?'لا توجد تسوية':'No settlement'}</option><option value="COLLECT_CLIENT">${state.lang==='ar'?'تحصيل من العميل':'Collect client'}</option><option value="REFUND_CLIENT">${state.lang==='ar'?'رد للعميل':'Refund client'}</option><option value="AGREED_SETTLEMENT">${state.lang==='ar'?'تسوية متفق عليها':'Agreed settlement'}</option><option value="BAD_DEBT">${state.lang==='ar'?'إعدام دين محاسبي — يخضع لمراجعة ضريبية':'Accounting write-off — tax review'}</option><option value="TRANSFER_PROJECT">${state.lang==='ar'?'ترحيل لمشروع آخر':'Transfer to another project'}</option><option value="WARRANTY_WORK">${state.lang==='ar'?'إصلاح/ضمان قبل الإقفال':'Warranty work before closing'}</option><option value="HISTORICAL_CLOSE">${state.lang==='ar'?'إقفال تاريخي معتمد':'Approved historical close'}</option><option value="KEEP_OPEN">${state.lang==='ar'?'إبقاء مفتوحًا':'Keep open'}</option></select></label><label class="field">${state.lang==='ar'?'قيمة التسوية':'Settlement value'}<input name="settlementAmount" type="number" min="0" step=".01"></label><label class="field">${state.lang==='ar'?'تاريخ الإقفال':'Closing date'}<input name="closingDate" type="date"></label><label class="field field-wide">${state.lang==='ar'?'السبب والتوثيق':'Reason and documentation'}<textarea name="reason" required></textarea></label></div><button class="primary">${state.lang==='ar'?'إرسال للموافقة':'Submit for approval'}</button></form></div>`}

const taxFieldsSmartBase=txTaxFields;txTaxFields=function(){return `<label class="check-line field-wide"><input name="taxable" type="checkbox"><span>${state.lang==='ar'?'فاتورة ضريبية — أدخل الإجمالي المدفوع':'Tax invoice — enter gross paid'}</span></label><div class="tax-fields hidden field-wide"><div class="form-grid"><label class="field">${state.lang==='ar'?'نسبة الضريبة %':'Tax rate %'}<input name="taxRate" type="number" value="14" min="0" max="100" step=".01"></label><input name="taxMode" type="hidden" value="INCLUSIVE"><input name="taxDocumentStatus" type="hidden" value="VALID"><label class="field">${state.lang==='ar'?'رقم الفاتورة الضريبية':'Tax invoice number'}<input name="taxInvoiceNumber"></label><label class="field">${state.lang==='ar'?'تاريخ الفاتورة':'Invoice date'}<input name="taxInvoiceDate" type="date"></label><label class="field">${state.lang==='ar'?'مرجع الفاتورة الإلكترونية «اختياري»':'E-invoice reference (optional)'}<input name="eInvoiceReference"></label></div><p class="muted">${state.lang==='ar'?'السيستم يحسب الصافي والضريبة تلقائيًا ويحدد المعالجة المحاسبية؛ لا يطلب من المهندس قرارًا ضريبيًا فنيًا.':'The system calculates net/VAT and determines accounting treatment automatically.'}</p></div>`}

document.addEventListener('click',e=>{if(e.target.getAttribute('id')==='addCapability')document.querySelector('#capabilityRows')?.insertAdjacentHTML('beforeend',capabilityRow());if(e.target.classList.contains('remove-capability'))e.target.closest('.capability-row')?.remove()},true);
document.addEventListener('change',e=>{if(e.target.form?.id==='agreementForm'&&e.target.name==='pricingMethod'){const unit=e.target.value==='UNIT_RATE';e.target.form.querySelectorAll('.unit-field').forEach(x=>x.classList.toggle('hidden',!unit));e.target.form.querySelector('.lump-field')?.classList.toggle('hidden',unit)}},true);
document.addEventListener('submit',async e=>{try{if(e.target.getAttribute('id')==='smartMaster'&&e.target.dataset.entity==='party'){const f=e.target,p=obj(f);p.capabilities=[...f.querySelectorAll('.capability-row')].map(r=>({finishItemId:r.querySelector('[name=capabilityItem]').value,dealingType:r.querySelector('[name=capabilityType]').value}));f.dataset.capabilities=JSON.stringify(p.capabilities)}if(e.target.getAttribute('id')==='closingPreviewForm'){e.preventDefault();e.stopImmediatePropagation();const r=await api('project.closing.preview',{projectId:e.target.projectId.value});if(!r.ok)throw new Error(msg(r));document.querySelector('#closingPreview').innerHTML=closingPreviewHtml(r.data)}if(e.target.getAttribute('id')==='projectClosingRequest'){e.preventDefault();e.stopImmediatePropagation();await run('project.closing.request',obj(e.target))}}catch(error){fail(error)}},true);

function periodReportPanel(){const r=state.data.periodReport,p=state.data.accountantPackage;return `<div class="panel no-print period-report-panel"><h2>${state.lang==='ar'?'مركز التقارير والطباعة':'Reports and printing center'}</h2><p class="muted">${state.lang==='ar'?'اختر التقرير والفترة فقط؛ يجمع النظام النتائج تلقائيًا من الحركات المرحلة.':'Choose a report and period; posted entries are collected automatically.'}</p><form id="periodReportForm" data-read-only-form><div class="form-grid"><label class="field">${state.lang==='ar'?'نوع التقرير':'Report type'}<select name="kind"><option value="EXPENSES">${state.lang==='ar'?'إجمالي المصروفات':'Expenses'}</option><option value="COMPANY_EXPENSES">${state.lang==='ar'?'مصروفات الشركة والحركات على حسابها':'Company expenses and company-borne project costs'}</option><option value="WITHDRAWALS">${state.lang==='ar'?'مسحوبات الشركاء':'Partner withdrawals'}</option><option value="LOANS">${state.lang==='ar'?'السلف والسداد':'Loans and repayments'}</option><option value="PAYROLL">${state.lang==='ar'?'المرتبات':'Payroll'}</option></select></label><label class="field">${state.lang==='ar'?'من تاريخ':'From'}<input name="fromDate" type="date" required></label><label class="field">${state.lang==='ar'?'إلى تاريخ':'To'}<input name="toDate" type="date" required></label>${select('projectId',t('project'),state.data.projects||[],'معرف المشروع')}${select('employeeId',t('employee'),state.data.employees||[],'معرف الموظف')}${select('partyId',state.lang==='ar'?'المورد أو المقاول':'Party',state.data.parties||[],'معرف الطرف')}${select('finishItemId',state.lang==='ar'?'بند المشروع':'Project item',state.data.finishItems||[],'معرف البند')}${select('expenseItemId',state.lang==='ar'?'بند المصروف':'Expense item',state.data.expenseItems||[],'معرف بند المصروف')}</div><div class="actions"><button class="primary">${state.lang==='ar'?'إعداد التقرير':'Build report'}</button><button id="accountantPackage" class="secondary" type="button">${state.lang==='ar'?'حزمة المحاسب القانوني':'Statutory accountant package'}</button><button id="printPeriodReport" class="secondary" type="button">PDF / ${state.lang==='ar'?'طباعة':'Print'}</button></div></form></div>${r?periodReportOutput(r):''}${p?accountantPackageOutput(p):''}`}
function periodReportOutput(r){const titles={EXPENSES:'تقرير المصروفات',COMPANY_EXPENSES:'مصروفات الشركة والحركات على حسابها',WITHDRAWALS:'تقرير مسحوبات الشركاء',LOANS:'تقرير السلف والسداد',PAYROLL:'تقرير المرتبات'},hasNotes=(r.rows||[]).some(x=>String(x.notes||'').trim());return `<div class="formal-report">${reportHeader_(titles[r.kind]||r.kind,`${r.period.from||'—'} — ${r.period.to||'—'}`)}<div class="report-table"><table><thead><tr><th>التاريخ</th><th>النوع</th><th>المشروع</th><th>الموظف/الطرف</th><th>البند</th><th>البيان</th>${hasNotes?'<th>ملاحظات</th>':''}<th>القيمة</th><th>تعديل</th></tr></thead><tbody>${(r.rows||[]).map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.type)}</td><td>${esc(x.project||'—')}</td><td>${esc(x.employee||x.party||'—')}</td><td>${esc(x.category||'—')}</td><td>${esc(x.description||'')}</td>${hasNotes?`<td>${esc(x.notes||'—')}</td>`:''}<td>${money(x.amount)}</td><td>${x.transactionId?`<button type="button" class="secondary transaction-correct" data-id="${esc(x.transactionId)}">تعديل الحركة</button>`:'—'}</td></tr>`).join('')}</tbody><tfoot><tr><th colspan="${hasNotes?8:7}">الإجمالي</th><th>${money(r.total)}</th></tr></tfoot></table></div></div>`}
function accountantPackageOutput(p){const s=p.statements||{};return `<div class="formal-report">${reportHeader_(state.lang==='ar'?'حزمة المحاسب القانوني':'Statutory accountant package',`${p.period.from||'—'} — ${p.period.to||'—'}`)}<div class="report-note">${esc(p.noticeAr||'')}</div><div class="grid report-totals"><article class="card">الإيرادات<strong>${money(s.incomeStatement?.revenue)}</strong></article><article class="card">المصروفات<strong>${money(s.incomeStatement?.expenses)}</strong></article><article class="card">صافي الربح<strong>${money(s.incomeStatement?.netProfit)}</strong></article><article class="card">صافي ضريبة القيمة المضافة<strong>${money(s.taxSummary?.netVatPayable)}</strong></article></div><h2>ميزان المراجعة</h2>${table(s.trialBalance||[])}<h2>التدفقات النقدية</h2>${table(s.cashFlow?.monthly||[])}<h2>المستندات الناقصة للمراجعة</h2>${table(p.missingDocuments||[])}</div>`}
const reportsV319Base=reports;reports=function(){return `${reportsV319Base()}${periodReportPanel()}`};
function vendorStatementPanel(){const s=state.data.vendorStatement;return `<div class="panel no-print"><h2>${state.lang==='ar'?'كشف حساب مورد / مقاول':'Supplier / contractor statement'}</h2><form id="vendorStatementForm" data-read-only-form><div class="form-grid">${select('partyId',state.lang==='ar'?'المورد أو المقاول':'Supplier or contractor',state.data.parties||[],'معرف الطرف')}${select('projectId',t('project'),state.data.projects||[],'معرف المشروع')}<label class="field">${state.lang==='ar'?'من تاريخ':'From'}<input name="fromDate" type="date"></label><label class="field">${state.lang==='ar'?'إلى تاريخ':'To'}<input name="toDate" type="date"></label></div><div class="actions"><button class="primary">${state.lang==='ar'?'إعداد الكشف':'Build statement'}</button><button id="printVendorStatement" class="secondary" type="button">PDF / ${state.lang==='ar'?'طباعة':'Print'}</button></div></form></div>${s?vendorStatementOutput(s):''}`}
function vendorStatementOutput(s){const t=s.totals||{},p=s.party||{};return `<div class="formal-report">${reportHeader_(state.lang==='ar'?'كشف حساب مورد / مقاول':'Supplier / contractor statement',`${s.period?.from||'—'} — ${s.period?.to||'—'}`)}<h2>${esc(p['الاسم العربي']||p['الاسم الإنجليزي']||'')}</h2><div class="grid report-totals"><article class="card">${state.lang==='ar'?'قيمة الاتفاقات المعدلة':'Adjusted agreements'}<strong>${money(t.adjustedAgreementValue)}</strong></article><article class="card">${state.lang==='ar'?'الأعمال المعتمدة':'Certified work'}<strong>${money(t.certifiedWork)}</strong></article><article class="card">${state.lang==='ar'?'المدفوع':'Payments'}<strong>${money(t.payments)}</strong></article><article class="card">${state.lang==='ar'?'المستحق':'Due'}<strong>${money(t.due)}</strong></article></div><h2>${state.lang==='ar'?'الاتفاقات':'Agreements'}</h2>${table(s.agreements||[])}<h2>${state.lang==='ar'?'الحركات والدفعات':'Transactions and payments'}</h2>${table(s.rows||[])}</div>`}
const reportsVendorBase=reports;reports=function(){return `${reportsVendorBase()}${vendorStatementPanel()}`};

function categoryManagementPanel(){if(!canAction('settings','create'))return '';const finish=state.data.finishItems||[],expense=state.data.expenseItems||[];return `<div class="panel"><h2>${state.lang==='ar'?'إدارة شجرة البنود':'Category tree management'}</h2><p class="muted">${state.lang==='ar'?'الإضافة أو التعديل هنا يظهر تلقائيًا في الحركة اليومية والموردين والتقارير. أوقف البند بدل حذفه حتى يظل التاريخ سليمًا.':'Additions and edits propagate to transactions, vendors and reports. Disable rather than delete to preserve history.'}</p><form id="categoryForm"><input name="recordId" type="hidden"><input name="version" type="hidden"><div class="form-grid"><label class="field">${state.lang==='ar'?'نوع الشجرة':'Tree'}<select name="tree"><option value="finishItem">${state.lang==='ar'?'بنود المشروعات':'Project items'}</option><option value="expenseItem">${state.lang==='ar'?'مصروفات الشركة والمشروع':'Company/project expenses'}</option></select></label><label class="field">${state.lang==='ar'?'تعديل بند موجود «اختياري»':'Edit existing (optional)'}<select name="existing"><option value=""></option>${finish.map(x=>`<option value="finishItem|${esc(x['معرف البند'])}">${esc(x['المجموعة الرئيسية'])} ← ${esc(x['الاسم العربي'])}</option>`).join('')}${expense.map(x=>`<option value="expenseItem|${esc(x['معرف بند المصروف'])}">${esc(x['المجموعة الرئيسية'])} ← ${esc(x['البند الفرعي'])}</option>`).join('')}</select></label><label class="field">${state.lang==='ar'?'المجموعة الرئيسية':'Main group'}<input name="mainGroup" required></label><label class="field">${state.lang==='ar'?'اسم البند':'Item name'}<input name="itemName" required></label><label class="field finish-category">${state.lang==='ar'?'طبيعة التكلفة':'Cost nature'}<select name="costNature"><option>مصنعيات</option><option>مشتريات</option><option>شامل</option><option>خدمة</option></select></label><label class="field expense-category hidden">${state.lang==='ar'?'النطاق':'Scope'}<select name="scope"><option value="PROJECT">مشروع</option><option value="COMPANY">شركة</option><option value="BOTH">الاثنان</option></select></label><label class="check-line"><input name="active" type="checkbox" checked><span>${state.lang==='ar'?'نشط':'Active'}</span></label></div><button class="primary">${t('save')}</button></form></div>`}
const settingsV319Base=settings;settings=function(){return `${settingsV319Base()}${categoryManagementPanel()}`};
document.addEventListener('change',e=>{if(e.target.form?.id!=='categoryForm')return;const f=e.target.form;if(e.target.name==='tree'){const expense=e.target.value==='expenseItem';f.querySelector('.finish-category')?.classList.toggle('hidden',expense);f.querySelector('.expense-category')?.classList.toggle('hidden',!expense)}if(e.target.name==='existing'){if(!e.target.value){f.recordId.value='';f.version.value='';return}const [tree,id]=e.target.value.split('|'),items=tree==='finishItem'?(state.data.finishItems||[]):(state.data.expenseItems||[]),x=items.find(v=>String(v[tree==='finishItem'?'معرف البند':'معرف بند المصروف'])===id);if(!x)return;f.tree.value=tree;f.tree.dispatchEvent(new Event('change',{bubbles:true}));f.recordId.value=id;f.version.value=x['الإصدار']||0;f.mainGroup.value=x['المجموعة الرئيسية']||'';f.itemName.value=x[tree==='finishItem'?'الاسم العربي':'البند الفرعي']||'';f.costNature.value=x['طبيعة التكلفة']||'خدمة';f.scope.value=x['النطاق']||'PROJECT';f.active.checked=isTrue_(x['نشط'])}},true);
const reportCenterRequests_=new WeakSet();
async function requestCenterReport_(action,form,button){
  if(!form||reportCenterRequests_.has(form))return;
  const shape=obj(form),signature=JSON.stringify(shape),profile=state.profile,tab=state.activeWorkspaceTab,viewName=state.view;
  const packageRequest=action==='report.accountantPackage';
  if(packageRequest&&(!shape.fromDate||!shape.toDate)){
    const missing=form.querySelector(shape.fromDate?'[name="toDate"]':'[name="fromDate"]');
    const message=state.lang==='ar'?'حدد تاريخ البداية والنهاية لإعداد حزمة المحاسب.':'Select a start and end date for the accountant package.';
    if(missing){
      missing.setCustomValidity(message);
      missing.reportValidity();
      missing.setCustomValidity('');
      missing.focus();
    }
    return;
  }
  const payload=packageRequest?{fromDate:shape.fromDate,toDate:shape.toDate}:shape;
  reportCenterRequests_.add(form);
  const busy=beginActionButton_(button);
  const label=button?.textContent;
  if(busy)busy.textContent=state.lang==='ar'?'جارٍ إعداد التقرير…':'Preparing report…';
  const current=()=>state.profile===profile&&state.activeWorkspaceTab===tab&&state.view===viewName&&form.isConnected;
  try{
    const response=await api(action,payload);
    if(!current()||signature!==JSON.stringify(obj(form)))return;
    if(!response?.ok)throw Error(msg(response));
    workspaceCaptureSnapshot_();state.workspaceRestorePending=tab;
    state.data.accountantPackage=packageRequest?response.data:null;
    state.data.periodReport=packageRequest?null:response.data;
    render();
  }catch(error){
    if(current()&&signature===JSON.stringify(obj(form)))fail(error);
  }finally{
    reportCenterRequests_.delete(form);
    if(busy)busy.textContent=label;
    endActionButton_(busy);
  }
}
document.addEventListener('submit',async e=>{try{if(e.target.getAttribute('id')==='periodReportForm'){e.preventDefault();e.stopImmediatePropagation();await requestCenterReport_('report.period',e.target,e.submitter||e.target.querySelector('button.primary'))}if(e.target.getAttribute('id')==='categoryForm'){e.preventDefault();e.stopImmediatePropagation();const f=e.target,p=obj(f),expense=p.tree==='expenseItem',record=expense?{'المجموعة الرئيسية':p.mainGroup,'البند الفرعي':p.itemName,'النطاق':p.scope,'كود حساب الأستاذ':p.scope==='PROJECT'?'5000':'5299','يتطلب مشروع':p.scope!=='COMPANY','نشط':f.active.checked}:{'الاسم العربي':p.itemName,'المجموعة الرئيسية':p.mainGroup,'المجموعة الفرعية':'','طبيعة التكلفة':p.costNature,'نشط':f.active.checked};if(p.recordId)await run('master.update',{entity:p.tree,id:p.recordId,version:Number(p.version||0),changes:record,reason:'Category tree maintenance'});else await run('master.create',{entity:p.tree,record:record})}}catch(error){fail(error)}},true);
document.addEventListener('click',async e=>{try{if(e.target.getAttribute('id')==='accountantPackage'){await requestCenterReport_('report.accountantPackage',document.querySelector('#periodReportForm'),e.target)}if(e.target.getAttribute('id')==='printPeriodReport')printPrepared_()}catch(error){fail(error)}},true);
document.addEventListener('submit',async e=>{if(e.target.getAttribute('id')!=='vendorStatementForm')return;e.preventDefault();e.stopImmediatePropagation();try{const r=await api('report.vendorStatement',obj(e.target));if(!r.ok)throw new Error(msg(r));state.data.vendorStatement=r.data;render()}catch(error){fail(error)}},true);
document.addEventListener('click',e=>{if(e.target.getAttribute('id')!=='printVendorStatement')return;e.preventDefault();e.stopImmediatePropagation();printPrepared_()},true);
const installMasterListenersClosingBase=installMasterListeners;
// Capabilities are collected immediately before the existing master submit handler runs.
document.addEventListener('submit',e=>{if(e.target.getAttribute('id')!=='smartMaster'||e.target.dataset.entity!=='party')return;const rows=[...e.target.querySelectorAll('.capability-row')],value=JSON.stringify(rows.map(r=>({finishItemId:r.querySelector('[name=capabilityItem]').value,dealingType:r.querySelector('[name=capabilityType]').value})));let input=e.target.querySelector('[name=capabilitiesJson]');if(!input){input=document.createElement('input');input.type='hidden';input.name='capabilitiesJson';e.target.appendChild(input)}input.value=value},true);
const collectRepeatedClosingBase=collectRepeated;collectRepeated=function(form){const out=collectRepeatedClosingBase(form);if(form._foozixCapabilities)out.capabilities=form._foozixCapabilities;return out};
const printButtonIds=new Set(['printAudit','printFinance','printReport','printAgreements','printFinancialStatements','printPeriodReport']);
document.addEventListener('click',e=>{if(!printButtonIds.has(e.target.getAttribute('id')))return;e.preventDefault();e.stopImmediatePropagation();printPrepared_()},true);
function approvalValue_(x,key,fallback='—'){const v=x[key];return v===undefined||v===null||v===''?fallback:v}
approvals=function(){const rows=state.data.tasks||[];const cards=rows.map(x=>`<article class="panel approval-card"><div class="section-heading"><h2>${esc(approvalValue_(x,'الوحدة'))} — ${esc(approvalValue_(x,'نوع الإجراء'))}</h2><span class="report-code">${esc(approvalValue_(x,'الأولوية'))}</span></div><div class="approval-facts"><span><b>${state.lang==='ar'?'المنشئ':'Creator'}:</b> ${esc(approvalValue_(x,'منشئ الطلب'))}</span><span><b>${state.lang==='ar'?'التاريخ':'Date'}:</b> ${esc(approvalValue_(x,'أنشئ في'))}</span><span><b>${state.lang==='ar'?'المبلغ':'Amount'}:</b> ${money(approvalValue_(x,'المبلغ',0))}</span><span><b>${state.lang==='ar'?'معرف السجل':'Record ID'}:</b> ${esc(approvalValue_(x,'معرف السجل'))}</span></div><p><b>${state.lang==='ar'?'السبب والتفاصيل':'Reason and details'}:</b> ${esc(approvalValue_(x,'السبب'))}</p><div class="actions"><button class="primary decision" data-id="${esc(x['معرف الموافقة'])}" data-value="APPROVE">${t('approve')}</button><button class="secondary decision" data-id="${esc(x['معرف الموافقة'])}" data-value="REQUEST_CHANGES">${state.lang==='ar'?'طلب استكمال/تصحيح':'Request changes'}</button><button class="secondary decision" data-id="${esc(x['معرف الموافقة'])}" data-value="REJECT">${t('reject')}</button></div></article>`).join('');return `<h1>${t('tasks')}</h1>${cards||`<div class="panel empty">${t('none')}</div>`}${notificationCards()}`};
function approvalCard_(x){return `<article class="panel approval-card"><div class="section-heading"><h2>${esc(approvalValue_(x,'الوحدة'))} — ${esc(approvalValue_(x,'نوع الإجراء'))}</h2><span class="report-code">${esc(approvalValue_(x,'الأولوية'))}</span></div><div class="approval-facts"><span><b>${state.lang==='ar'?'المنشئ':'Creator'}:</b> ${esc(approvalValue_(x,'المنشئ',approvalValue_(x,'منشئ الطلب')))}</span><span><b>${state.lang==='ar'?'التاريخ':'Date'}:</b> ${esc(approvalValue_(x,'تاريخ العملية',approvalValue_(x,'أنشئ في')))}</span><span><b>${state.lang==='ar'?'المشروع':'Project'}:</b> ${esc(approvalValue_(x,'المشروع'))}</span><span><b>${state.lang==='ar'?'الطرف':'Party'}:</b> ${esc(approvalValue_(x,'الطرف'))}</span><span><b>${state.lang==='ar'?'البند':'Item'}:</b> ${esc(approvalValue_(x,'البند'))}</span><span><b>${state.lang==='ar'?'المبلغ':'Amount'}:</b> ${money(approvalValue_(x,'المبلغ',0))}</span></div><p><b>${state.lang==='ar'?'الوصف':'Description'}:</b> ${esc(approvalValue_(x,'الوصف'))}</p><p><b>${state.lang==='ar'?'السبب والتفاصيل':'Reason and details'}:</b> ${esc(approvalValue_(x,'السبب'))}</p>${x['رابط المستند']?`<p><a class="secondary" href="${esc(x['رابط المستند'])}" target="_blank" rel="noopener">${state.lang==='ar'?'عرض المستند':'View document'}</a></p>`:''}<div class="actions"><button class="primary decision" data-id="${esc(x['معرف الموافقة'])}" data-value="APPROVE">${t('approve')}</button><button class="secondary decision" data-id="${esc(x['معرف الموافقة'])}" data-value="REQUEST_CHANGES">${state.lang==='ar'?'طلب استكمال/تصحيح':'Request changes'}</button><button class="secondary decision" data-id="${esc(x['معرف الموافقة'])}" data-value="REJECT">${t('reject')}</button></div></article>`}
approvals=function(){const rows=state.data.tasks||[],limit=Math.max(40,Number(state.tasksVisible||40)),shown=rows.slice(0,limit),cards=shown.map(approvalCard_).join(''),more=rows.length>shown.length?`<button type="button" id="loadMoreApprovals" class="secondary approvals-more">${state.lang==='ar'?`عرض ${Math.min(40,rows.length-shown.length)} طلبًا آخر`:`Show ${Math.min(40,rows.length-shown.length)} more`}</button>`:'';return `<h1>${t('tasks')}</h1><div class="approval-list" data-total="${rows.length}">${cards||`<div class="panel empty">${t('none')}</div>`}</div>${more}${notificationCards()}`};
document.addEventListener('click',e=>{if(!e.target.closest('#loadMoreApprovals'))return;state.tasksVisible=Number(state.tasksVisible||40)+40;render()},true);
document.addEventListener('click',async e=>{if(!e.target.classList.contains('decision'))return;e.preventDefault();e.stopImmediatePropagation();const decision=e.target.dataset.value;let notes='';if(decision!=='APPROVE'){notes=prompt(state.lang==='ar'?'اكتب سبب الرفض أو المطلوب استكماله':'Enter the reason or requested changes','')||'';if(!notes.trim())return}try{await run('approval.decide',{id:e.target.dataset.id,decision,notes})}catch(error){fail(error)}},true);
document.addEventListener('click',e=>{const b=e.target.closest('#backupDisable,#alertDisable');if(!b)return;e.preventDefault();e.stopImmediatePropagation();run(b.id==='backupDisable'?'backup.disable':'alerts.disable',{}).catch(fail)},true);
boot();
const employeeFormObserver_=new MutationObserver(()=>{const role=document.querySelector('#employeeForm [name="role"]');if(role&&!role.querySelector('[value="FINANCIAL_MANAGER"]'))role.insertAdjacentHTML('beforeend','<option value="FINANCIAL_MANAGER">مدير مالي — Financial Manager</option>');const job=document.querySelector('#employeeForm [name="الوظيفة"]');if(job){['رئيس مجلس إدارة','شريك / مالك','مدير عام','مدير مالي','محاسب','محاسب موقع','مدير موارد بشرية','مسؤول موارد بشرية','مدير مشروع','مهندس موقع','مهندس معماري','مهندس مدني','مهندس كهرباء','مهندس ميكانيكا','مصمم داخلي','مصمم خارجي','مصمم لاندسكيب','مشتريات','مراقب مخزون','مشرف','فني','عامل','سائق','مندوب','إداري','خدمات معاونة'].forEach(x=>{if(![...job.options].some(o=>o.value===x))job.insertAdjacentHTML('afterbegin',`<option>${x}</option>`)})}});employeeFormObserver_.observe(document.querySelector('#app'),{childList:true,subtree:true});

const txDynamicFieldsPartnerBase_=txDynamicFields;
txDynamicFields=function(type){
  if(!['PARTNER_WITHDRAWAL','PARTNER_DEPOSIT'].includes(type))return txDynamicFieldsPartnerBase_(type);
  const partners=(state.data.employees||[]).filter(employee=>isTrue_(employee['هل شريك']));
  const partner=txSelectSmart('employeeId',state.lang==='ar'?'الشريك':'Partner',partners,'معرف الموظف');
  return `${partner}${txPayment(type==='PARTNER_WITHDRAWAL'?'out':'in')}${txAmountAndTail()}`;
};

function partyCapabilityIds_(partyId){
  if(!partyId)return [];
  const party=(state.data.parties||[]).find(item=>String(item['معرف الطرف'])===String(partyId));
  let capabilities=[];
  try{const raw=party?.['قدرات العمل'];capabilities=Array.isArray(raw)?raw:JSON.parse(raw||'[]')}catch(ignore){capabilities=[]}
  const ids=(Array.isArray(capabilities)?capabilities:[]).map(item=>item?.finishItemId).filter(Boolean);
  (state.data.agreements||[]).filter(item=>String(item['معرف الطرف'])===String(partyId)&&item['الحالة']==='ACTIVE').forEach(item=>{if(item['معرف بند التشطيب'])ids.push(item['معرف بند التشطيب'])});
  return [...new Set(ids.map(String))];
}
const updateSmartTxDependenciesPartyBase_=updateSmartTxDependencies;
function refreshProjectFinishOptions_(form){
  const selected=form.finishItemId.value,partyId=form.partyId?.value;
  const allowed=new Set(partyCapabilityIds_(partyId));
  const items=(state.data.finishItems||[]).filter(item=>referenceIsActive_(item)&&!['FALSE','0'].includes(String(item['نشط']).trim().toUpperCase()));
  const matching=items.filter(item=>allowed.has(String(item['معرف البند'])));
  form.finishItemId.innerHTML=txOptions(matching.length?matching:items,'معرف البند',selected);
}
updateSmartTxDependencies=function(){
  updateSmartTxDependenciesPartyBase_();
  const form=document.querySelector('#tx');
  if(form?.type?.value==='PROJECT_EXPENSE'&&form.finishItemId)refreshProjectFinishOptions_(form);
};

function financialPeriodPanel_(){const rows=state.data.financialPeriods||[];if(!canAction('finance','edit'))return rows.length?`<div class="panel"><h2>${state.lang==='ar'?'الفترات المالية':'Financial periods'}</h2>${table(rows)}</div>`:'';return `<div class="panel"><h2>${state.lang==='ar'?'إقفال الفترات المالية':'Financial period closing'}</h2><p class="muted">${state.lang==='ar'?'يمنع النظام الإقفال إذا وجدت حركات غير مراجعة أو قيود غير متوازنة. فك الإقفال متاح فقط للشريك أو المدير المالي.':'Closing is blocked while transactions are unreviewed or journals are unbalanced. Reopening is restricted to partners and the financial manager.'}</p><form id="periodCloseForm"><div class="form-grid"><label class="field">${state.lang==='ar'?'الفترة':'Period'}<input name="period" type="month" required></label><label class="field field-wide">${state.lang==='ar'?'سبب الإقفال':'Closing reason'}<input name="reason" required></label></div><div class="actions"><button class="primary">${state.lang==='ar'?'مراجعة وإقفال الفترة':'Validate and close period'}</button></div></form><form id="periodReopenForm"><div class="form-grid"><label class="field">${state.lang==='ar'?'فك فترة':'Reopen period'}<select name="period" required><option value=""></option>${rows.filter(x=>x['الحالة']==='LOCKED').map(x=>`<option>${esc(x['الفترة'])}</option>`).join('')}</select></label><label class="field field-wide">${state.lang==='ar'?'سبب فك الإقفال':'Reopening reason'}<input name="reason" required></label></div><button class="secondary">${state.lang==='ar'?'فك الإقفال':'Reopen'}</button></form>${table(rows)}</div>`}
function periodReviewRequestPanel_(){
  if(!canAction('finance','edit'))return '';
  return '<section class="panel"><h3>طلبات مراجعة الحركات</h3>'
    +'<form id="periodReviewPreview"><label class="field">الشهر<input name="period" type="month" required></label>'
    +'<button type="submit" class="secondary">عرض الحركات بلا طلب مراجعة</button>'
    +'<div data-period-review-results aria-live="polite"></div></form></section>';
}
document.addEventListener('submit',async event=>{
  const form=event.target;
  if(form.id!=='periodReviewPreview')return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const panel=form.querySelector('[data-period-review-results]');
  const input=form.elements.period;
  const period=input.value;
  const previous=panel.dataset.period;
  const submitRequest=event.submitter?.name==='sendReviews';
  const ids=Array.from(form.querySelectorAll('input[name="reviewMovement"]:checked'),item=>item.value);
  const reason=String(form.elements.reviewReason?.value||'').trim();
  if(submitRequest&&(!ids.length||!reason||previous!==period)){
    panel.querySelector('[data-review-status]').textContent='اختر الحركات واكتب السبب للشهر المعروض أولًا.';
    return;
  }
  const buttons=Array.from(form.querySelectorAll('button'));
  buttons.forEach(button=>button.disabled=true);
  input.disabled=true;
  try{
    let requested=null;
    if(submitRequest){
      const sent=await api('finance.period.requestTransactionReviews',{period,reason,transactionIds:ids});
      if(!sent.ok)throw new Error(msg(sent));
      requested=sent.data.requested;
    }
    const response=await api('finance.period.previewTransactionReviews',{period});
    if(!response.ok)throw new Error(msg(response));
    if(!form.isConnected)return;
    panel.dataset.period=period;
    const rows=response.data.rows||[];
    const heading=requested===null?'':('تم إنشاء '+requested+' طلب مراجعة. ');
    panel.innerHTML='<p data-review-status role="status">'+heading+'حركات بلا طلب مراجعة: '+Number(response.data.total||0)+'</p>'
      +(rows.length?'<fieldset><legend>اختر الحركات لإرسالها للمراجعة المستقلة</legend>'
        +rows.map(row=>'<label class="field"><span><input type="checkbox" name="reviewMovement" value="'+esc(row.id)+'"> '
          +esc(row.date)+' · '+esc(row.description||'—')+' · '+esc(money(row.amount))+'</span></label>').join('')
        +'</fieldset><label class="field">سبب طلب المراجعة<input name="reviewReason"></label>'
        +'<button type="submit" name="sendReviews" class="primary">إرسال الحركات المحددة للمراجعة</button>':'');
  }catch(error){fail(error);}
  finally{input.disabled=false;buttons.forEach(button=>button.disabled=false);}
},true);
const financePeriodBase_=financeSmart;financeSmart=function(){const base=financePeriodBase_().replace(/<label class="field">[^<]*<select name="معرف حساب الأستاذ"[\s\S]*?<\/select><\/label>/,'');return `${base}${financialPeriodPanel_()}${periodReviewRequestPanel_()}`};
document.addEventListener('submit',async e=>{if(!['periodCloseForm','periodReopenForm'].includes(e.target.getAttribute('id')))return;e.preventDefault();e.stopImmediatePropagation();try{const action=e.target.getAttribute('id')==='periodCloseForm'?'finance.period.close':'finance.period.reopen',r=await api(action,obj(e.target));if(!r.ok)throw new Error(msg(r));const list=await api('finance.periods.list',{});if(!list.ok)throw new Error(msg(list));state.data.financialPeriods=list.data;state.notice={type:'ok',text:state.lang==='ar'?'تم تحديث حالة الفترة المالية.':'Financial period status updated.'};render()}catch(error){fail(error)}},true);

finance=function(){const f=state.data.financeDashboard;if(!f)return `<h1>${t('finance')}</h1><div class="panel empty">${t('none')}</div>`;const typeName={BANK:['حساب بنكي','Bank account'],CASH:['خزنة / كاش','Cash vault'],CUSTODY:['عهدة نقدية','Cash custody'],WALLET:['محفظة إلكترونية','E-wallet']},accounts=f.balances||[],warnings=f.warnings||[];return `<h1>${t('finance')}</h1><div id="financeOutput" class="formal-report">${reportHeader_(state.lang==='ar'?'تقرير السيولة والحد الآمن للسحب':'Liquidity and safe-withdrawal report',(state.lang==='ar'?'حتى ':'As of ')+esc(String(f.generatedAt||'').slice(0,10)))}<div class="finance-account-grid">${accounts.map(a=>`<article class="finance-account"><small>${state.lang==='ar'?(typeName[a.type]?.[0]||a.type):(typeName[a.type]?.[1]||a.type)}</small><h3>${esc(a.name)}</h3><strong>${money(a.balance)}</strong><span>${esc(a.currency||'EGP')} · ${state.lang==='ar'?'آخر تحديث':'Updated'} ${esc(String(a.lastUpdate||'—').slice(0,10))}</span></article>`).join('')}</div><div class="grid report-totals"><article class="card">${state.lang==='ar'?'السيولة المالية المسجلة':'Recorded liquidity'}<strong>${money(f.bookBalance)}</strong></article><article class="card">${state.lang==='ar'?'دفعات عملاء غير مكتسبة ومحجوزة':'Unearned client funds reserved'}<strong>${money(f.clientFundsReserve)}</strong></article><article class="card">${state.lang==='ar'?'التزامات موردين مفتوحة':'Open vendor commitments'}<strong>${money(f.vendorReserve)}</strong></article><article class="card">${state.lang==='ar'?'مرتبات الشهر القادم':'Next month payroll'}<strong>${money(f.payrollReserve)}</strong></article><article class="card">${state.lang==='ar'?'إيجار الشهر القادم':'Next month rent'}<strong>${money(f.rentReserve)}</strong></article><article class="card">${state.lang==='ar'?'مصروفات دورية أخرى':'Other recurring expenses'}<strong>${money(f.recurringExpenseReserve)}</strong></article><article class="card">${state.lang==='ar'?'ضرائب مستحقة':'Tax reserve'}<strong>${money(f.taxReserve)}</strong></article><article class="card">${state.lang==='ar'?'احتياطي الطوارئ':'Emergency reserve'}<strong>${money(f.buffer)}</strong></article><article class="card">${state.lang==='ar'?'الرصيد بعد كل الحجوزات':'Balance after all reserves'}<strong>${money(f.netAfterReserves)}</strong></article><article class="card">${state.lang==='ar'?'الحد الأقصى الآمن للسحب الآن':'Maximum safe withdrawal now'}<strong>${money(f.safeWithdrawal)}</strong></article><article class="card">${state.lang==='ar'?'عجز التغطية إن وجد':'Funding gap, if any'}<strong>${money(f.fundingGap)}</strong></article></div><div class="report-note">${state.lang==='ar'?'الحسبة: السيولة المسجلة − دفعات العملاء غير المكتسبة − التزامات الموردين المفتوحة − مرتبات وإيجار الشهر القادم − المصروفات الدورية − الضرائب − احتياطي الطوارئ. الرقم السالب يظهر كعجز تغطية، بينما السحب المسموح لا يقل عن صفر.':'Formula: recorded liquidity minus unearned client funds, open vendor commitments, next-month payroll and rent, recurring expenses, taxes and emergency reserve.'}</div>${warnings.length?`<div class="notice error">${warnings.map(esc).join('<br>')}</div>`:''}<footer class="report-footer">FOOZIX Live · Arte Divino</footer></div><div class="actions no-print"><button id="printFinance" class="secondary">PDF / ${state.lang==='ar'?'طباعة ملخص السيولة والأرصدة':'Print liquidity and balances summary'}</button></div>`}

function uniqueEmployees_(rows){const seen=new Set();return (rows||[]).filter(e=>{const email=String(e['البريد']||'').trim().toLowerCase(),name=String(e['الاسم العربي']||e['الاسم الإنجليزي']||'').trim().toLowerCase(),key=email?'email:'+email:'name:'+name;if(!name&&!email)return false;if(seen.has(key))return false;seen.add(key);return true})}
function normalizeEmployeeState_(){if(Array.isArray(state.data.employees))state.data.employees=uniqueEmployees_(state.data.employees)}
const loadWithEmployeeDedup_=load;load=async function(){const freshness=await loadWithEmployeeDedup_();normalizeEmployeeState_();return freshness};
const bootstrapWithEmployeeDedup_=applyBootstrap_;applyBootstrap_=function(data,initialRead){if(data&&data.data&&Array.isArray(data.data.employees))data.data.employees=uniqueEmployees_(data.data.employees);const result=bootstrapWithEmployeeDedup_(data,initialRead);normalizeEmployeeState_();return result};
const printPreparedBase_=printPrepared_;
function printFileName_(target){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),part=key=>parts.find(x=>x.type===key).value,today=part('year')+'-'+part('month')+'-'+part('day'),clean=value=>String(value||'').replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim(),report=state.data.projectReport||{},project=report.project||(state.data.projects||[]).find(x=>String(x['معرف المشروع'])===String(report.projectId||state.data.reportProjectId||'')),client=report.client||(state.data.clients||[]).find(x=>String(x['معرف العميل'])===String(project?.['معرف العميل']||report.clientId||''));
  if(target?.dataset?.pdfReport==='vendor'){
    const statement=state.data.vendorStatement||{},party=statement.party||{},period=statement.period||{};
    const label=state.lang==='ar'?'كشف حساب مورد':'Supplier statement';
    return clean([label,party['الاسم العربي']||party['الاسم الإنجليزي'],period.from,period.to,today].filter(Boolean).join(' - '));
  }
  if(target?.dataset?.pdfReport==='accountant-package'){
    const period=state.data.accountantPackage?.period||{},label=state.lang==='ar'?'حزمة المحاسب القانوني':'Statutory accountant package';
    return clean([label,period.from,period.to,today].filter(Boolean).join(' - '));
  }
  if(target?.dataset?.printTitle)return clean(`${target.dataset.printTitle} - ${today}`);
  if(target?.classList.contains('project-statement-report')||target?.id==='reportOutput')return clean(`كشف حساب - ${project?.['الاسم العربي']||project?.['الاسم الإنجليزي']||'مشروع'} - ${client?.['الاسم العربي']||client?.['الاسم الإنجليزي']||'عميل'} - ${today}`);
  if(state.data.periodReport?.kind==='PAYROLL'&&/مرتبات|رواتب|payroll|salary/i.test(target?.querySelector('.report-head h1,h1')?.textContent||''))return clean(`المرتبات - ${state.data.periodReport.period?.from||state.data.periodReport.fromDate||''} - ${state.data.periodReport.period?.to||state.data.periodReport.toDate||''} - ${today}`);
  const title=target?.querySelector('.report-head h1,h1')?.textContent||'FOOZIX Report';return clean(`${title} - ${today}`);
}
var activeReportPrintCleanup_=null;
function prepareReportPrint_(target){
  if(!target)return null;if(activeReportPrintCleanup_)activeReportPrintCleanup_();
  const reports=[...document.querySelectorAll('.formal-report')],previous=document.title,root=document.createElement('div'),pageStyle=document.createElement('style');let finished=false;
  reports.forEach(x=>x.classList.toggle('print-target',x===target));
  root.id='foozixPrintRoot';root.setAttribute('aria-hidden','true');const copy=target.cloneNode(true);copy.classList.add('formal-report','print-target');copy.removeAttribute('id');
  copy.querySelectorAll('.no-print,.no-print-control,.report-options,.statement-tools,.statement-mobile-cards,button,input,select,textarea,script').forEach(x=>x.remove());copy.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));root.append(copy);
  copy.querySelectorAll('td,.screen-money,.card strong,.report-summary strong').forEach(cell=>{const match=cell.textContent.trim().match(/^(-?[\d,]+(?:\.\d+)?)\s*(ج\.م|EGP)$/);if(!match)return;const value=document.createElement('span'),unit=document.createElement('span');value.className='print-money-number';value.dir='ltr';value.textContent=match[1];unit.className='print-money-currency';unit.textContent=match[2];cell.replaceChildren(value,unit);});
  copy.querySelectorAll('td').forEach(cell=>{const text=cell.textContent.trim();if(!/^\d{4}-\d{2}-\d{2}T\S+$/.test(text))return;const instant=new Date(text);if(!Number.isFinite(instant.getTime()))return;cell.textContent=/(?:Z|[+-]\d{2}:\d{2})$/i.test(text)?new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(instant):text.slice(8,10)+'/'+text.slice(5,7)+'/'+text.slice(0,4);});
  // COMPANY_PERFORMANCE_COMPACT_PRINT_20261212
  if(copy.matches('.owner-monthly-performance')){copy.querySelectorAll('.owner-performance-table tr').forEach(row=>{if(row.cells.length===10){row.deleteCell(9);row.deleteCell(8);}});const note=document.createElement('p');note.className='report-note';note.textContent=state.lang==='ar'?'صافي الربح والإقفال لم يُعتمدا. الفرق المبدئي من المكونات المثبتة فقط، والتفاصيل المعلقة متاحة في شاشة المراجعة.':'Profit and close are not certified. The subtotal includes known components only; pending evidence is available in the review screen.';copy.prepend(note);}
  copy.querySelectorAll('table').forEach(table=>{const headings=[...table.querySelectorAll('thead tr:last-child th')];if(headings.length<=8)return;const list=document.createElement('section');list.className='print-record-list';table.querySelectorAll('tbody tr,tfoot tr').forEach(row=>{const card=document.createElement('article'),grid=document.createElement('dl');card.className='print-record-card '+row.className;grid.className='print-record-grid';let column=0;[...row.cells].forEach(cell=>{const field=document.createElement('div'),label=document.createElement('dt'),value=document.createElement('dd'),span=cell.colSpan||1;field.className='print-record-field';label.textContent=headings.slice(column,column+span).map(h=>h.textContent.trim()).join(' / ');column+=span;value.className='print-record-value '+cell.className;[...cell.childNodes].forEach(n=>value.append(n.cloneNode(true)));field.append(label,value);grid.append(field);});card.append(grid);list.append(card);});table.replaceWith(list);});
  const issued=document.createElement('p');issued.className='print-issue-date';issued.textContent=(state.lang==='ar'?'تاريخ الطباعة: ':'Printed on: ')+(printFileName_(target).match(/\d{4}-\d{2}-\d{2}$/)?.[0]||'');(copy.querySelector('.report-head h1')?.parentElement||copy).append(issued);
  pageStyle.id='foozixPrintPageStyle';pageStyle.textContent='@page{size:A4 portrait;margin:10mm}';document.head.append(pageStyle);document.body.append(root);document.body.classList.add('single-report-print','foozix-printing');document.title=printFileName_(target);
  const cleanup=()=>{if(finished)return;finished=true;root.remove();pageStyle.remove();document.body.classList.remove('single-report-print','foozix-printing');reports.forEach(x=>x.classList.remove('print-target'));document.title=previous;window.removeEventListener('afterprint',cleanup);if(activeReportPrintCleanup_===cleanup)activeReportPrintCleanup_=null;};
  activeReportPrintCleanup_=cleanup;window.addEventListener('afterprint',cleanup,{once:true});return cleanup;
}
function printReportTarget_(target){if(!target)return printPreparedBase_();const cleanup=prepareReportPrint_(target);try{window.print()}catch(error){cleanup();throw error}}
window.addEventListener('beforeprint',()=>{if(activeReportPrintCleanup_)return;const reports=[...document.querySelectorAll('.formal-report')].filter(x=>x.textContent.trim()&&x.getClientRects().length);if(reports.length)prepareReportPrint_(reports[reports.length-1]);});
printPrepared_=function(){const reports=[...document.querySelectorAll('.formal-report')].filter(x=>x.textContent.trim());return reports.length?printReportTarget_(reports[reports.length-1]):printPreparedBase_()};

// Release 4.2: safe master-data editing, client-report privacy controls and complete statements.
state.reportOptions={showSuppliers:false,showInternalNotes:false};
state.masterEdit=null;
function masterIdField_(entity){return {client:'معرف العميل',project:'معرف المشروع',party:'معرف الطرف'}[entity]}
function masterListKey_(entity){return {client:'clients',project:'projects',party:'parties'}[entity]}
function masterEditButtonList_(entity,items){if(!canAction(entityEditModule_(entity),'edit'))return '';const idField=masterIdField_(entity);return `<div class="panel"><h2>${state.lang==='ar'?'تعديل البيانات الحالية':'Edit existing records'}</h2><div class="edit-record-list">${items.map(x=>`<button type="button" class="secondary master-edit-open" data-entity="${entity}" data-id="${esc(x[idField])}">${state.lang==='ar'?'تعديل':'Edit'} — ${esc(x['الاسم العربي']||x['الاسم الإنجليزي']||x['الاسم']||x['الوصف']||x['البند الفرعي']||x[idField])}</button>`).join('')}</div></div>`}
function masterEditPicker_(entity,items){if(!canAction(meta[masterListKey_(entity)]?.module||masterListKey_(entity),'edit'))return '';const idField=masterIdField_(entity),title=entity==='client'?(state.lang==='ar'?'اسم العميل':'Client name'):entity==='project'?(state.lang==='ar'?'اسم المشروع':'Project name'):(state.lang==='ar'?'اسم المورد أو المقاول':'Supplier or contractor');return `<div class="panel master-edit-picker"><h2>${state.lang==='ar'?'تعديل بيانات العميل أو السجل':'Edit client or record data'}</h2><label class="field">${title}<select class="master-edit-select" data-entity="${entity}"><option value=""></option>${items.map(x=>{const label=referenceName_(x),code=x[entity==='client'?'كود العميل':entity==='project'?'كود المشروع':'كود الطرف']||'';return `<option value="${esc(x[idField])}">${esc(label+(code?' — '+code:''))}</option>`}).join('')}</select></label></div><div class="master-edit-form-host">${state.masterEdit?.entity===entity?masterEditForm_():''}</div>`}
function parseJsonArray_(value){try{const out=JSON.parse(value||'[]');return Array.isArray(out)?out:[]}catch(ignore){return []}}
function selectedOptions_(items,id,value){return `<option value=""></option>${items.map(x=>referenceOption_(x,id,value)).join('')}`}
function editCapabilityRow_(c={}){return `<div class="capability-row"><label class="field">${state.lang==='ar'?'بند العمل':'Work item'}<select name="capabilityItem">${selectedOptions_(state.data.finishItems||[],'معرف البند',c.finishItemId)}</select></label><label class="field">${state.lang==='ar'?'نوع التعامل':'Supply type'}<select name="capabilityType"><option ${c.dealingType==='مصنعيات'?'selected':''}>مصنعيات</option><option ${c.dealingType==='مشتريات'?'selected':''}>مشتريات</option><option ${c.dealingType==='شامل'?'selected':''}>شامل</option></select></label><button class="secondary remove-capability" type="button">×</button></div>`}
function masterEditForm_(){const edit=state.masterEdit;if(!edit)return '';const items=state.data[masterListKey_(edit.entity)]||[],idField=masterIdField_(edit.entity),x=items.find(r=>String(r[idField])===String(edit.id));if(!x)return '';const common=`<input type="hidden" name="id" value="${esc(x[idField])}"><input type="hidden" name="version" value="${esc(x['الإصدار']||0)}"><label class="field">${t('nameAr')}<input name="الاسم العربي" value="${esc(x['الاسم العربي']||'')}" required></label><label class="field">${t('nameEn')}<input name="الاسم الإنجليزي" value="${esc(x['الاسم الإنجليزي']||'')}"></label>`;let extra='';if(edit.entity==='client')extra=`<label class="field">${t('phone')}<input name="الهاتف" value="${esc(x['الهاتف']||'')}"></label><label class="field">${t('email')}<input name="البريد" type="email" value="${esc(x['البريد']||'')}"></label><label class="field field-wide">${t('address')}<input name="العنوان" value="${esc(x['العنوان']||'')}"></label>`;if(edit.entity==='project'){const taxable=x['المعاملة الضريبية']==='TAXABLE';extra=`<label class="field">${t('client')}<select name="معرف العميل" required>${selectedOptions_(state.data.clients||[],'معرف العميل',x['معرف العميل'])}</select></label><label class="field field-wide">${state.lang==='ar'?'عنوان المشروع':'Project address'}<input name="العنوان" value="${esc(x['العنوان']||'')}"></label><label class="field">${state.lang==='ar'?'نوع المشروع':'Project type'}<input name="نوع المشروع" value="${esc(x['نوع المشروع']||'')}"></label><label class="field">${state.lang==='ar'?'نسبة المشروع %':'Project rate %'}<input name="النسبة العامة" type="number" min="0" max="100" step=".01" value="${esc(Number(x['النسبة العامة']||0)*100)}"></label><label class="field">${state.lang==='ar'?'المعاملة الضريبية':'Tax treatment'}<select name="المعاملة الضريبية"><option value="NON_TAXABLE" ${!taxable?'selected':''}>${state.lang==='ar'?'غير ضريبي':'Non-taxable'}</option><option value="TAXABLE" ${taxable?'selected':''}>${state.lang==='ar'?'ضريبي':'Taxable'}</option></select></label><label class="field">${state.lang==='ar'?'نسبة الضريبة %':'Tax rate %'}<input name="نسبة الضريبة الافتراضية" type="number" min="0" max="100" step=".01" value="${esc(Number(x['نسبة الضريبة الافتراضية']||0)*100)}"></label>`}if(edit.entity==='party'){const caps=parseJsonArray_(x['قدرات العمل']);extra=`<label class="field">${state.lang==='ar'?'النوع':'Type'}<select name="النوع"><option ${x['النوع']==='مورد'?'selected':''}>مورد</option><option ${x['النوع']==='مقاول'?'selected':''}>مقاول</option><option ${x['النوع']==='مورد ومقاول'?'selected':''}>مورد ومقاول</option></select></label><label class="field">${t('phone')}<input name="الهاتف" value="${esc(x['الهاتف']||'')}"></label><label class="field">${t('email')}<input name="البريد" value="${esc(x['البريد']||'')}"></label><div class="field-wide"><div class="section-heading"><h3>${state.lang==='ar'?'قدرات العمل':'Work capabilities'}</h3><button id="addEditCapability" class="secondary" type="button">＋</button></div><div id="editCapabilityRows">${(caps.length?caps:[{}]).map(editCapabilityRow_).join('')}</div></div>`}return `<form id="masterEdit" data-entity="${edit.entity}" class="panel"><div class="section-heading"><h2>${state.lang==='ar'?'تعديل السجل':'Edit record'}</h2><button id="cancelMasterEdit" class="secondary" type="button">${state.lang==='ar'?'إلغاء':'Cancel'}</button></div><div class="form-grid">${common}${extra}<label class="field field-wide">${state.lang==='ar'?'سبب التعديل «يُحفظ في سجل المراجعة»':'Change reason (saved in audit log)'}<input name="reason" required></label></div><div class="actions"><button class="primary">${t('save')}</button>${['client','project','party','agreement'].includes(edit.entity)&&referenceIsActive_(x)?`<button type="button" class="danger master-delete" data-entity="${esc(edit.entity)}" data-id="${esc(x[idField])}" data-version="${esc(x['الإصدار']||0)}">${state.lang==='ar'?'حذف السجل':'Delete record'}</button>`:''}</div></form>`}
const masterSmartEditBase_=masterSmart;masterSmart=function(k){const base=masterSmartEditBase_(k),entity=meta[k]?.entity,items=state.data[k]||[];if(!entity)return base;const picker=masterEditPicker_(entity,items);return base.replace('</form>',`</form>${picker}`)};
document.addEventListener('click',e=>{const open=e.target.closest('.master-edit-open');if(open){state.masterEdit={entity:open.dataset.entity,id:open.dataset.id};render();return}if(e.target.getAttribute('id')==='cancelMasterEdit'){state.masterEdit=null;const host=e.target.closest('.master-edit-form-host');if(host)host.innerHTML=''}if(e.target.getAttribute('id')==='addEditCapability')document.querySelector('#editCapabilityRows')?.insertAdjacentHTML('beforeend',editCapabilityRow_())},true);
document.addEventListener('change',e=>{if(!e.target.classList.contains('master-edit-select')||!e.target.value)return;state.masterEdit={entity:e.target.dataset.entity,id:e.target.value};const host=e.target.closest('.master-edit-picker')?.nextElementSibling;if(host?.classList.contains('master-edit-form-host'))host.innerHTML=masterEditForm_()},true);
document.addEventListener('click',async e=>{const button=e.target.closest('.master-delete');if(!button)return;const ar=state.lang==='ar';const warning=ar?'تحذير قوي: سيتم حذف هذا السجل نهائيًا إذا لم توجد له مراجع. اكتب «حذف» للتأكيد.':'Strong warning: this record will be removed from active choices while its history is retained. Type “DEACTIVATE” to confirm.';const answer=prompt(warning,'');if(answer!==(ar?'حذف':'DELETE'))return;const reason=prompt(ar?'سبب الإلغاء (إلزامي)':'Cancellation reason (required)','');if(!reason?.trim())return;try{const r=await api('master.delete',{entity:button.dataset.entity,id:button.dataset.id,version:Number(button.dataset.version||0),reason,confirmed:true});if(!r?.ok)throw new Error(msg(r));state.masterEdit=null;render()}catch(error){alert(error.message||String(error))}},true);
document.addEventListener('submit',async e=>{if(e.target.getAttribute('id')!=='masterEdit')return;e.preventDefault();e.stopImmediatePropagation();const f=e.target,host=f.closest('.master-edit-form-host');try{const p=obj(f),entity=f.dataset.entity,id=p.id,reason=p.reason;delete p.id;delete p.version;delete p.reason;if(entity==='party')p['قدرات العمل']=[...f.querySelectorAll('.capability-row')].map(r=>({finishItemId:r.querySelector('[name=capabilityItem]').value,dealingType:r.querySelector('[name=capabilityType]').value}));if(entity==='project'){p['النسبة العامة']=Number(p['النسبة العامة']||0)/100;p['نسبة الضريبة الافتراضية']=p['المعاملة الضريبية']==='TAXABLE'?Number(p['نسبة الضريبة الافتراضية']||0)/100:0}const r=await api('master.update',{entity,id,version:Number(f.elements.version.value||0),changes:p,reason});if(!r.ok)throw new Error(msg(r));const key=masterListKey_(entity),idField=masterIdField_(entity),index=(state.data[key]||[]).findIndex(x=>String(x[idField])===String(id));if(index>=0)state.data[key][index]=r.data;state.masterEdit=null;if(host)host.innerHTML=`<div class="notice ok">${state.lang==='ar'?'تم حفظ التعديل بنجاح.':'Changes saved successfully.'}</div>`;const select=host?.previousElementSibling?.querySelector('.master-edit-select'),selected=select?.selectedOptions?.[0];if(selected)selected.textContent=(r.data['الاسم العربي']||r.data['الاسم الإنجليزي']||selected.textContent);if(select)select.value='';refreshMasterReadouts_()}catch(error){if(host){let notice=host.querySelector('.master-edit-error');if(!notice){notice=document.createElement('div');notice.className='notice error master-edit-error';host.prepend(notice)}notice.textContent=error.message||String(error)}else alert(error.message||String(error))}},true);

detailTable_=function(r){const rows=r.statement||[],special=(r.statement||[]).some(x=>!x.design&&!x.companyBears&&!['CUSTOMER_RECEIPT','CUSTOMER_REFUND'].includes(x.type)),showParty=!!state.reportOptions.showSuppliers,showNotes=!!state.reportOptions.showInternalNotes,canFix=canAction('transactions','edit');const options=`<div class="panel no-print report-options"><h3>${state.lang==='ar'?'خيارات نسخة التقرير':'Report copy options'}</h3><label class="check-line"><input id="reportShowSuppliers" type="checkbox" ${showParty?'checked':''}><span>${state.lang==='ar'?'إظهار أسماء الموردين/المقاولين «نسخة داخلية فقط»':'Show suppliers/contractors (internal copy only)'}</span></label><label class="check-line"><input id="reportShowNotes" type="checkbox" ${showNotes?'checked':''}><span>${state.lang==='ar'?'إظهار الملاحظات الداخلية':'Show internal notes'}</span></label></div>`;return `${options}<div class="report-table"><table><thead><tr><th>${state.lang==='ar'?'التاريخ':'Date'}</th><th>${state.lang==='ar'?'البند':'Item'}</th><th>${state.lang==='ar'?'الوصف':'Description'}</th><th>${state.lang==='ar'?'مباشر من العميل':'Direct from client'}</th>${showParty?`<th>${state.lang==='ar'?'المورد/المقاول':'Supplier/contractor'}</th>`:''}${showNotes?`<th>${state.lang==='ar'?'ملاحظات داخلية':'Internal notes'}</th>`:''}<th>${state.lang==='ar'?'القيمة':'Amount'}</th>${special?`<th>${state.lang==='ar'?'النسبة المطبّقة على البند':'Applied item rate'}</th>`:''}<th>${state.lang==='ar'?'قيمة النسبة':'Markup value'}</th><th>${state.lang==='ar'?'قيمة العميل':'Client value'}</th>${canFix?`<th class="no-print">${state.lang==='ar'?'تصحيح':'Correct'}</th>`:''}</tr></thead><tbody>${rows.map(x=>`<tr class="${x.companyBears?'company-account-row':''}"><td>${esc(x.transactionDate||'')}</td><td>${esc(x.finishItem||'')}</td><td>${esc(x.description||'—')}${x.companyBears?`<br><small class="company-tag">${state.lang==='ar'?'على حساب الشركة':'Company account'}</small>`:''}</td><td class="direct-client-flag">${x.type==='CUSTOMER_DIRECT_PAYMENT'?(state.lang==='ar'?'نعم':'Yes'):''}</td>${showParty?`<td>${esc(x.party||'—')}</td>`:''}${showNotes?`<td>${esc(x.notes||'—')}</td>`:''}<td class="company-print-amount"><span class="screen-money">${x.type==='CUSTOMER_RECEIPT'?money(x.receipt):money(x.amount)}</span><span class="print-dash">—</span></td>${special?`<td>${(!x.companyBears&&!x.design&&!['CUSTOMER_RECEIPT','CUSTOMER_REFUND'].includes(x.type))?(Number(x.rate||0)*100).toFixed(2)+'%':'—'}</td>`:''}<td>${x.companyBears?'0.00':money(x.percentageValue)}</td><td>${x.companyBears?'0.00':money(x.clientValue)}</td>${canFix?`<td class="no-print">${x.transactionId?`<div class="reclassify-control"><button type="button" class="secondary transaction-correct" data-id="${esc(x.transactionId)}">${state.lang==='ar'?'تعديل الحركة':'Edit transaction'}</button></div>`:'—'}</td>`:''}</tr>`).join('')}</tbody></table></div>`};
document.addEventListener('change',e=>{if(e.target.getAttribute('id')==='reportShowSuppliers'){state.reportOptions.showSuppliers=e.target.checked;render()}if(e.target.getAttribute('id')==='reportShowNotes'){state.reportOptions.showInternalNotes=e.target.checked;render()}},true);

financialStatementsPanel=function(){const f=state.data.financialStatements;return `<div class="panel"><h2>${state.lang==='ar'?'القوائم المالية والتوقعات':'Financial statements and forecast'}</h2><div class="form-grid"><label class="field">${state.lang==='ar'?'من تاريخ':'From'}<input id="financialFrom" type="date"></label><label class="field">${state.lang==='ar'?'إلى تاريخ':'To'}<input id="financialTo" type="date"></label></div><div class="actions"><button id="loadFinancialStatements" class="primary" type="button">${state.lang==='ar'?'إعداد القوائم':'Build statements'}</button><button id="printFinancialStatements" class="secondary" type="button">PDF / ${state.lang==='ar'?'طباعة':'Print'}</button></div></div>${f?`<div class="formal-report"><div class="cards"><div class="card"><b>${state.lang==='ar'?'الإيرادات':'Revenue'}</b><strong>${money(f.incomeStatement.revenue)}</strong></div><div class="card"><b>${state.lang==='ar'?'المصروفات':'Expenses'}</b><strong>${money(f.incomeStatement.expenses)}</strong></div><div class="card"><b>${state.lang==='ar'?'صافي الربح':'Net profit'}</b><strong>${money(f.incomeStatement.netProfit)}</strong></div><div class="card"><b>${state.lang==='ar'?'فرق التوازن':'Balance check'}</b><strong>${money(f.financialPosition.balanceCheck)}</strong></div></div><h2>${state.lang==='ar'?'قائمة المركز المالي':'Statement of financial position'}</h2>${table([f.financialPosition])}<h2>${state.lang==='ar'?'ميزان المراجعة':'Trial balance'}</h2>${table(f.trialBalance||[])}<h2>${state.lang==='ar'?'التدفقات النقدية حسب النشاط':'Cash flow by activity'}</h2>${table(f.cashFlow?.activities||[])}<h2>${state.lang==='ar'?'التدفقات النقدية الشهرية':'Monthly cash flow'}</h2>${table(f.cashFlow?.monthly||[])}<h2>${state.lang==='ar'?'التغير في حقوق الملكية':'Changes in equity'}</h2>${table([f.changesInEquity||{}])}<h2>${state.lang==='ar'?'ملخص ضريبة القيمة المضافة':'VAT summary'}</h2>${table([f.taxSummary||{}])}<h2>${state.lang==='ar'?'توقع السيولة لثلاثة أشهر «تقديري»':'Three-month cash forecast (estimate)'}</h2>${table(f.forecast?.nextThreeMonths||[])}</div>`:''}`};

// Opening balances and accounting adjustments belong to Finance, not daily site entry.

const txDynamicSiteSaleBase_=txDynamicFields;
txDynamicFields=function(type){if(type!=='SITE_MATERIAL_SALE')return txDynamicSiteSaleBase_(type);return txClientSelectSmart()+txSelectSmart('projectId',t('project'),state.data.projects||[],'معرف المشروع','project-field')+SiteSaleFields.html(state.lang==='ar')+txSelectSmart('partyId',state.lang==='ar'?'المشتري «اختياري»':'Buyer (optional)',state.data.parties||[],'معرف الطرف')+'<label class="field field-wide">'+t('description')+'<input name="description" required></label>'+txPayment('in')+txAmountAndTail();};
const updateSmartSiteSaleBase_=updateSmartTxDependencies;
updateSmartTxDependencies=function(){updateSmartSiteSaleBase_();const f=document.querySelector('#tx');if(!f||f.type?.value!=='SITE_MATERIAL_SALE')return;SiteSaleFields.refresh(f.querySelector('[data-site-sale-fields]'),true);if(f.projectId)f.projectId.required=true;if(f.clientId)f.clientId.required=true;const selected=f.projectId?.value;if(selected){const project=(state.data.projects||[]).find(p=>String(p['معرف المشروع'])===String(selected));if(project&&f.clientId)f.clientId.value=project['معرف العميل'];}};

const txFormAdvancedBase_=txFormSmart;txFormSmart=function(){return txFormAdvancedBase_().replace(/<option value="OPENING_BALANCE"[\s\S]*?<\/option>/,'').replace(/<option value="ADJUSTMENT"[\s\S]*?<\/option>/,'')};
const financeAdvancedBase_=financeSmart;financeSmart=function(){const base=financeAdvancedBase_();if(!canAction('finance','create'))return base;const accounts=state.data.cashAccounts||[];return `${base}<details class="panel"><summary>${state.lang==='ar'?'قيود متقدمة — أرصدة افتتاحية وتسويات':'Advanced entries — opening balances and adjustments'}</summary><form id="advancedJournalForm"><div class="form-grid"><label class="field">${t('date')}<input name="transactionDate" type="date" required></label><label class="field">${t('type')}<select name="type"><option value="OPENING_BALANCE">${state.lang==='ar'?'رصيد افتتاحي':'Opening balance'}</option><option value="ADJUSTMENT">${state.lang==='ar'?'تسوية محاسبية':'Accounting adjustment'}</option></select></label>${txSelectSmart('sourceAccountId',state.lang==='ar'?'الحساب الدائن':'Credit account',accounts,'معرف الحساب النقدي')}${txSelectSmart('targetAccountId',state.lang==='ar'?'الحساب المدين':'Debit account',accounts,'معرف الحساب النقدي')}<label class="field">${t('amount')}<input name="amount" type="number" min=".01" step=".01" required></label><label class="field field-wide">${t('description')}<input name="description" required></label><label class="field field-wide">${state.lang==='ar'?'سبب القيد':'Entry reason'}<input name="notes" required></label></div><button class="primary">${t('save')}</button></form></details>`};
document.addEventListener('submit',async e=>{if(e.target.getAttribute('id')!=='advancedJournalForm')return;e.preventDefault();e.stopImmediatePropagation();try{const p=obj(e.target);p.currency='EGP';p.idempotencyKey=crypto.randomUUID();p.source='FINANCE_ADVANCED';await run('transaction.createAndSubmit',p)}catch(error){fail(error)}},true);

function accountingDateControls_(){return `<div class="form-grid"><label class="field">${state.lang==='ar'?'من تاريخ':'From'}<input id="accountingFrom" type="date"></label><label class="field">${state.lang==='ar'?'إلى تاريخ':'To'}<input id="accountingTo" type="date"></label><label class="field">${state.lang==='ar'?'الحساب «اختياري لدفتر الأستاذ»':'Account (optional for ledger)'}<select id="accountingAccount"><option value=""></option>${(state.data.ledgerAccounts||[]).map(x=>`<option value="${esc(x['معرف الحساب'])}">${esc(x['كود الحساب'])} — ${esc(state.lang==='ar'?x['الاسم العربي']:x['الاسم الإنجليزي'])}</option>`).join('')}</select></label></div><div class="actions period-presets"><button type="button" class="secondary accounting-period" data-period="MONTH">${state.lang==='ar'?'الشهر الحالي':'Current month'}</button><button type="button" class="secondary accounting-period" data-period="YEAR">${state.lang==='ar'?'السنة الحالية':'Current year'}</button><button type="button" class="secondary accounting-period" data-period="LAST_MONTH">${state.lang==='ar'?'الشهر السابق':'Last month'}</button></div>`}
function accountingReportCenter_(){const report=state.data.accountingReport;return `<div class="panel no-print"><h2>${state.lang==='ar'?'الدفاتر والتقارير المحاسبية التفصيلية':'Detailed accounting books and reports'}</h2><p class="muted">${state.lang==='ar'?'اختر أي مدة أو استخدم شهر/سنة، ثم اطبع التقرير A4. الأرقام تُنشأ من القيود المرحلة فقط.':'Choose any period or a month/year preset, then print A4. Figures come from posted journals only.'}</p>${accountingDateControls_()}<div class="actions"><button id="buildGeneralLedger" type="button" class="primary">${state.lang==='ar'?'دفتر الأستاذ العام':'General ledger'}</button><button id="buildJournalRegister" type="button" class="secondary">${state.lang==='ar'?'دفتر اليومية':'Journal register'}</button><button id="buildDetailedStatements" type="button" class="secondary">${state.lang==='ar'?'القوائم التفصيلية':'Detailed statements'}</button><button id="printAccountingReport" type="button" class="secondary">PDF / ${state.lang==='ar'?'طباعة':'Print'}</button></div></div>${report?accountingReportOutput_(report):''}`}
function accountingReportOutput_(r){const subtitle=`${r.period?.from||'—'} — ${r.period?.to||'—'}`;if(r.kind==='GENERAL_LEDGER')return `<div class="formal-report">${reportHeader_(state.lang==='ar'?'دفتر الأستاذ العام':'General ledger',subtitle)}${(r.reports||[]).map(a=>`<section class="ledger-account"><h2>${esc(a.code)} — ${esc(state.lang==='ar'?a.nameAr:a.nameEn)}</h2><div class="report-party"><span>${state.lang==='ar'?'رصيد أول المدة مدين':'Opening debit'}: ${money(a.openingDebit)}</span><span>${state.lang==='ar'?'رصيد أول المدة دائن':'Opening credit'}: ${money(a.openingCredit)}</span><span>${state.lang==='ar'?'حركة مدين':'Period debit'}: ${money(a.periodDebit)}</span><span>${state.lang==='ar'?'حركة دائن':'Period credit'}: ${money(a.periodCredit)}</span><span>${state.lang==='ar'?'رصيد آخر المدة مدين':'Closing debit'}: ${money(a.endingDebit)}</span><span>${state.lang==='ar'?'رصيد آخر المدة دائن':'Closing credit'}: ${money(a.endingCredit)}</span></div>${table(a.rows||[])}</section>`).join('')}</div>`;if(r.kind==='JOURNAL_REGISTER')return `<div class="formal-report">${reportHeader_(state.lang==='ar'?'دفتر اليومية العامة':'General journal',subtitle)}${table(r.rows||[])}<div class="report-summary"><div><span>${state.lang==='ar'?'إجمالي المدين':'Total debit'}</span><b>${money(r.totals?.debit)}</b></div><div><span>${state.lang==='ar'?'إجمالي الدائن':'Total credit'}</span><b>${money(r.totals?.credit)}</b></div><div class="grand"><span>${state.lang==='ar'?'فرق التوازن':'Balance difference'}</span><b>${money(r.totals?.difference)}</b></div></div></div>`;return `<div class="formal-report">${reportHeader_(state.lang==='ar'?'القوائم المالية التفصيلية':'Detailed financial statements',subtitle)}<h2>${state.lang==='ar'?'قائمة الربح أو الخسارة — تفصيل الحسابات':'Profit or loss — account detail'}</h2>${table(r.incomeStatement?.lines||[])}<div class="report-summary"><div><span>${state.lang==='ar'?'الإيرادات':'Revenue'}</span><b>${money(r.incomeStatement?.revenue)}</b></div><div><span>${state.lang==='ar'?'المصروفات':'Expenses'}</span><b>${money(r.incomeStatement?.expenses)}</b></div><div class="grand"><span>${state.lang==='ar'?'صافي الربح أو الخسارة':'Net profit or loss'}</span><b>${money(r.incomeStatement?.netProfit)}</b></div></div><h2>${state.lang==='ar'?'قائمة المركز المالي — تفصيل الحسابات':'Financial position — account detail'}</h2>${table(r.financialPosition?.lines||[])}<h2>${state.lang==='ar'?'ميزان المراجعة':'Trial balance'}</h2>${table(r.trialBalance||[])}<h2>${state.lang==='ar'?'الأداء الشهري والمقارنة':'Monthly performance and comparison'}</h2>${table(r.monthlyPerformance||[])}<h2>${state.lang==='ar'?'التدفقات النقدية حسب النشاط':'Cash flow by activity'}</h2>${table(r.cashFlow?.activities||[])}<h2>${state.lang==='ar'?'التغير في حقوق الملكية':'Changes in equity'}</h2>${table([r.changesInEquity||{}])}<h2>${state.lang==='ar'?'ملخص ضريبة القيمة المضافة':'VAT summary'}</h2>${table([r.taxSummary||{}])}</div>`}
const financeAccountingBase_=financeSmart;financeSmart=function(){return `${financeAccountingBase_()}${accountingReportCenter_()}`};
function accountingPayload_(){return {fromDate:document.querySelector('#accountingFrom')?.value||'',toDate:document.querySelector('#accountingTo')?.value||'',accountId:document.querySelector('#accountingAccount')?.value||''}}
function setAccountingPeriod_(kind){const now=new Date(),toIso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;let from,to;if(kind==='MONTH'){from=new Date(now.getFullYear(),now.getMonth(),1);to=new Date(now.getFullYear(),now.getMonth()+1,0)}else if(kind==='LAST_MONTH'){from=new Date(now.getFullYear(),now.getMonth()-1,1);to=new Date(now.getFullYear(),now.getMonth(),0)}else{from=new Date(now.getFullYear(),0,1);to=new Date(now.getFullYear(),11,31)}document.querySelector('#accountingFrom').value=toIso(from);document.querySelector('#accountingTo').value=toIso(to)}
document.addEventListener('click',async e=>{try{const preset=e.target.closest('.accounting-period');if(preset){setAccountingPeriod_(preset.dataset.period);return}const actions={buildGeneralLedger:'accounting.generalLedger',buildJournalRegister:'accounting.journalRegister',buildDetailedStatements:'accounting.detailedStatements'};const action=actions[e.target.getAttribute('id')];if(action){const r=await api(action,accountingPayload_());if(!r.ok)throw new Error(msg(r));state.data.accountingReport=r.data;render();return}if(e.target.getAttribute('id')==='printAccountingReport')printPrepared_()}catch(error){fail(error)}},true);

function ownerMonthlyPerformancePanel_(){
 const r=state.data.monthlyOwnerPerformance,ar=state.lang==='ar';if(!r)return '';
 if(r.scope!=='SAME_SOURCE_COMPANY_OPERATING_COMPONENTS_NOT_CERTIFIED_PROFIT')return '<section class="panel"><p role="status">'+(ar?'جارٍ تجهيز تقرير الحسابات المحدّث؛ أعد تحديث البيانات.':'Refresh data to load the updated accounting report.')+'</p></section>';
 const txt=(a,b)=>ar?a:b,amount=v=>Number.isSafeInteger(v)?money(v/100):'—';
 const columns=[['netFeeMinor','نسبة الشركة بعد المرتجعات','Company fee after returns'],['designIncomeMinor','دخل التصميم المثبت','Recorded design income'],['knownIncomeMinor','إجمالي دخل الشركة المثبت','Recorded company income'],['knownExpenseMinor','مصروفات الشركة والرواتب','Company expenses and wages'],['recordedOperatingSubtotalMinor','الفرق المبدئي قبل الاعتماد','Subtotal before certification'],['partnerCurrentNetMovementMinor','صافي حركة جاري الشركاء','Net partner current movement'],['netCashMovementMinor','صافي الداخل والخارج النقدي','Net cash movement']];
 const notices=p=>{if(!p.amounts)return txt('لم يبدأ بعد','Not started');const n=p.issues||{};return [n.unallocatedYear?txt('يوجد '+n.unallocatedYear+' قيدًا سنويًا لا يُوزع على الشهور بالتخمين',n.unallocatedYear+' year-only entries remain outside monthly totals'):'',n.payrollPeriod?txt('تسوية فترة الرواتب مطلوبة','Payroll period reconciliation needed'):'',n.incomeRecognition?txt('مراجعة تصنيف الدخل','Income classification review'):'',n.feeAllocation?txt('توزيع المرتجعات يحتاج مراجعة','Return allocation review'):'',n.siteSaleValuation?txt('قيمة المواد المباعة تحتاج إثباتًا','Site material valuation evidence needed'):'',txt('صافي الربح والإقفال لم يُعتمدا بعد','Profit and close are not certified')].filter(Boolean).map(esc).join(' · ');};
 const evidenceButtons=p=>Object.entries({unallocatedYear:'UNALLOCATED_YEAR',payrollPeriod:'PAYROLL_PERIOD',incomeRecognition:'INCOME_RECOGNITION',feeAllocation:'FEE_ALLOCATION',siteSaleValuation:'SITE_SALE_VALUATION'}).filter(([key,category])=>p.issues?.[key]>0&&(category!=='PAYROLL_PERIOD'||canAction('payroll','view'))).map(([key,category])=>'<button type="button" class="secondary company-evidence-open no-print" data-period="'+esc(p.period)+'" data-category="'+category+'">'+txt('عرض السبب','Review details')+' · '+({unallocatedYear:txt('التواريخ','Dates'),payrollPeriod:txt('الرواتب','Payroll'),incomeRecognition:txt('الدخل','Income'),feeAllocation:txt('المرتجعات','Returns'),siteSaleValuation:txt('المواد','Materials')}[key])+'</button>').join('')+(String(p.period).slice(0,4)>='2026'?'<button type="button" class="secondary company-evidence-open no-print" data-period="'+esc(p.period)+'" data-category="ASSET_INPUTS">'+txt('مراجعة الأصول','Review assets')+'</button>':'');
 const row=(p,label)=>'<tr><th scope="row" style="white-space:nowrap">'+esc(label)+'</th>'+columns.map(([key])=>'<td style="white-space:nowrap">'+amount(p.amounts?.[key])+'</td>').join('')+'<td>—</td><td style="min-width:220px;max-width:340px;white-space:normal">'+(p.amounts?'<details class="company-row-review"><summary>'+txt('قيد المراجعة — التفاصيل','Under review — details')+'</summary>'+notices(p)+evidenceButtons(p)+'</details>':notices(p))+'</td></tr>';
 const tableFor=y=>'<div class="report-table owner-performance-table"><table><caption>'+esc(txt('أداء الشركة — ','Company performance — ')+y.year)+'</caption><thead><tr><th>'+txt('الفترة','Period')+'</th>'+columns.map(([,a,b])=>'<th>'+esc(txt(a,b))+'</th>').join('')+'<th>'+txt('صافي الربح المعتمد','Certified net profit')+'</th><th>'+txt('حالة المراجعة','Review status')+'</th></tr></thead><tbody>'+row(y.annual,txt('إجمالي السنة','Annual total'))+y.months.map(p=>row(p,p.period)).join('')+'</tbody></table></div>';
 const selected=r.selectedYear,annual=selected?.annual?.amounts||{},years=r.years||[];
 const selectedDetails=selected?(selected.unallocatedJournalCount?'<p class="report-note">'+Number(selected.unallocatedJournalCount)+' '+txt('قيدًا بتاريخ السنة فقط؛ متضمنة في إجمالي السنة، وغير موزعة على الشهور.','year-only entries: included in annual totals, excluded from monthly allocation.')+'</p>':'')+tableFor(selected):'<p>'+txt('لا توجد بيانات للسنة المختارة.','No records for the selected year.')+'</p>';
 const historical=years.filter(y=>y.year!==r.year).map(y=>'<details class="owner-performance-year"><summary>'+esc(y.year)+' — '+txt('دخل الشركة المثبت','Recorded company income')+': '+amount(y.annual.amounts?.knownIncomeMinor)+' · '+(y.closedByOwner?txt('تاريخ معتمد من المالك','Owner-accepted history'):txt('عرض التفاصيل','Show details'))+'</summary>'+tableFor(y)+'</details>').join('');
 return '<section class="panel formal-report owner-monthly-performance" data-print-title="'+esc(txt('أداء الشركة','Company performance')+' - '+r.year)+'"><div class="section-heading"><h2>'+txt('أداء الشركة السنوي والشهري','Annual and monthly company performance')+'</h2><form id="ownerPerformanceYearForm" data-read-only-form class="no-print"><label>'+txt('السنة','Year')+' <select name="year">'+years.map(y=>'<option value="'+esc(y.year)+'"'+(y.year===r.year?' selected':'')+'>'+esc(y.year)+'</option>').join('')+'</select></label><button class="secondary">'+txt('عرض السنة','Show year')+'</button></form></div><p class="report-note">'+txt('دخل الشركة من النسب والتصميم والخدمات. تكلفة العميل وأمواله ليست خسارة أو ربحًا للشركة. مسحوبات الشركاء تُعرض منفصلة عن المصروفات.','Company income comes from fees, design and services. Client costs and funds are not company profit or loss. Partner drawings remain separate from expenses.')+'</p><div class="grid owner-performance-cards">'+[['knownIncomeMinor','دخل الشركة المثبت','Recorded company income'],['knownExpenseMinor','مصروفات الشركة والرواتب','Company expenses and wages'],['recordedOperatingSubtotalMinor','الفرق المبدئي — ليس صافي ربح معتمدًا','Subtotal — not certified profit'],['netCashMovementMinor','صافي حركة النقد — ليس ربحًا','Net cash movement — not profit']].map(([k,a,b])=>'<article class="card">'+esc(txt(a,b))+'<strong>'+amount(annual[k])+'</strong></article>').join('')+'</div><p class="report-note owner-profit-pending">'+txt('الأرقام من نفس مصدر الحركات والقيود. الفرق المبدئي لا يُستخدم كتوزيعات أرباح؛ يلزم إكمال مطابقة البنك والرواتب والمرتجعات والضرائب والإهلاك. المبالغ ذات السنة فقط تظهر في إجمالي السنة ولا تُنسب لشهر مُفترض.','All components share one transaction and journal snapshot. The subtotal is not distributable profit: bank, payroll, return, tax and depreciation checks are still required. Year-only amounts remain annual and are never assigned invented months.')+'</p>'+selectedDetails+historical+'<div class="actions no-print"><button type="button" id="checkPeriodIntegrity" class="secondary">'+txt('فحص إقفال شهر','Check month close')+'</button><input id="integrityPeriod" type="month" value="'+esc(r.year)+'-10"><button type="button" id="printOwnerPerformance" class="secondary">'+txt('حفظ تقرير الأداء','Save performance report')+'</button></div><div id="periodIntegrityResult" class="no-print"></div></section>';
}
function companyPerformanceEvidenceHtml_(r){
 const ar=state.lang==='ar',txt=(a,b)=>ar?a:b,labels=[txt('التاريخ المثبت','Confirmed date'),txt('البيان','Description'),txt('الحساب','Account'),txt('المبلغ المتعلق بالمراجعة','Amount under review'),txt('سبب المراجعة','Reason')];
 const assetNote=r.category==='ASSET_INPUTS'?'<p class="report-note">'+txt('المبالغ هي صافي القيمة الدفترية للأصول، وليست مصروف إهلاك. لا يُخصم أي مبلغ من الربح بهذه المراجعة. عناصر تحتاج استكمالًا: ','Amounts are recorded carrying values, not depreciation expense. This review deducts nothing from profit. Assets needing review: ')+Number(r.heldAssets||0)+'</p>':'';
 const rows=r.rows.map(x=>{const values=[esc(x.date||'—'),esc(x.description||'—'),esc(!ar&&x.accountEn?x.accountEn:x.account||'—'),Number.isSafeInteger(x.amountMinor)?esc(money(x.amountMinor/100)):'—',esc(!ar&&x.reasonEn?x.reasonEn:x.reason)];return'<tr>'+values.map((value,i)=>'<td data-label="'+esc(labels[i])+'">'+value+'</td>').join('')+'</tr>';}).join('');
 return '<div class="section-heading"><h3>'+esc(r.period)+' — '+txt('تفاصيل المراجعة','Review evidence')+'</h3><button type="button" class="secondary company-evidence-close">'+txt('إغلاق','Close')+'</button></div>'+assetNote+'<p>'+txt('عرض','Showing')+' '+(r.count?Number(r.offset)+1:0)+'–'+(Number(r.offset)+r.rows.length)+' '+txt('من','of')+' '+Number(r.count)+'</p><div class="report-table"><table><thead><tr>'+labels.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+(r.nextOffset!==null?'<button type="button" class="secondary company-evidence-open" data-period="'+esc(r.period)+'" data-category="'+esc(r.category)+'" data-offset="'+Number(r.nextOffset)+'">'+txt('الصفحة التالية','Next page')+'</button>':'');
}
async function loadCompanyPerformanceEvidence_(button){
 const panel=button.closest('.owner-monthly-performance'),report=state.data.monthlyOwnerPerformance;if(!panel||!report?.snapshotHash)return;
 let target=panel.querySelector('.company-performance-evidence');if(!target){target=document.createElement('section');target.className='company-performance-evidence no-print';target.setAttribute('aria-live','polite');panel.append(target);}const request=String(Date.now())+Math.random();target.dataset.request=request;const label=button.textContent;button.disabled=true;button.textContent=state.lang==='ar'?'جارٍ عرض المصدر…':'Loading evidence…';target.textContent=state.lang==='ar'?'جارٍ مراجعة المصدر نفسه، دون تغيير أي حركة.':'Reading the same source without changing transactions.';
 try{const response=await api('accounting.companyPerformanceEvidence',{period:button.dataset.period,category:button.dataset.category,offset:Number(button.dataset.offset||0),limit:100,snapshotHash:report.snapshotHash});if(!response.ok)throw Error(msg(response));if(response.data.snapshotHash!==report.snapshotHash)throw Error('REVIEW_SOURCE_CHANGED');if(target.isConnected&&target.dataset.request===request){target.innerHTML=companyPerformanceEvidenceHtml_(response.data);target.scrollIntoView({block:'nearest'});}}
 catch(error){if(target.isConnected&&target.dataset.request===request)target.textContent=state.lang==='ar'?'تعذر عرض المصدر. لو تغيّرت البيانات، حدّث التقرير ثم أعد المحاولة.':'Evidence could not load. Refresh the report if source data changed, then retry.';}
 finally{button.disabled=false;button.textContent=label;}
}
// COMPANY_PERFORMANCE_EVIDENCE_EVENTS_20261212
document.addEventListener('click',event=>{const close=event.target.closest('.company-evidence-close');if(close){close.closest('.company-performance-evidence')?.remove();return;}const button=event.target.closest('.company-evidence-open');if(button){event.preventDefault();loadCompanyPerformanceEvidence_(button);}},true);

let ownerPerformanceRequest_;
function ownerPerformanceLoadingText_(){
  return state.lang==='ar'?'جارٍ تحميل أداء الشركة الشهري…':'Loading monthly company performance…';
}
function deferredOwnerPerformanceMarkup_(){
  if(state.data.monthlyOwnerPerformance)return ownerMonthlyPerformancePanel_();
  return '<div class="panel" data-owner-performance-pending role="status">'+ownerPerformanceLoadingText_()+'</div>';
}
function mountOwnerPerformance_(){
  const containers=[...document.querySelectorAll('[data-owner-performance-pending]')].filter(node=>!node.dataset.bound);
  const dashboard=state.data.financeDashboard,profile=state.profile;
  if(!containers.length||!dashboard||!profile)return;
  if(ownerPerformanceRequest_?.dashboard!==dashboard||ownerPerformanceRequest_?.profile!==profile){
    const promise=api('accounting.monthlyOwnerPerformance',{}).then(response=>{
      if(!response?.ok||!response.data)throw Error('MONTHLY_PERFORMANCE_LOAD_FAILED');
      return response.data;
    });
    ownerPerformanceRequest_={dashboard,profile,promise};
  }
  const request=ownerPerformanceRequest_;
  const current=()=>ownerPerformanceRequest_===request&&state.profile===profile&&state.data.financeDashboard===dashboard;
  for(const container of containers){
    container.dataset.bound='true';
    request.promise.then(data=>{
      if(!current()||!container.isConnected)return;
      state.data.monthlyOwnerPerformance=data;
      container.insertAdjacentHTML('beforebegin',ownerMonthlyPerformancePanel_());
      container.remove();
    }).catch(()=>{
      if(!current()||!container.isConnected)return;
      container.textContent=state.lang==='ar'?'تعذر تحميل أداء الشركة الشهري. ':'Unable to load monthly company performance. ';
      const button=document.createElement('button');
      button.type='button';button.className='secondary';
      button.textContent=state.lang==='ar'?'إعادة المحاولة':'Retry';
      button.onclick=()=>{
        if(!current())return;
        ownerPerformanceRequest_=null;
        container.textContent=ownerPerformanceLoadingText_();
        for(const node of document.querySelectorAll('[data-owner-performance-pending]'))delete node.dataset.bound;
        mountOwnerPerformance_();
      };
      container.append(button);
    });
  }
}
const ownerFinanceSmartBase_=financeSmart;
financeSmart=function(){return ownerFinanceSmartBase_()+deferredOwnerPerformanceMarkup_()+companyReviewMarkup_();};
// BEGIN_GENERATED_CLOSE_COCKPIT_VIEW
var FOOZIX_CLOSE_VIEW_=(function(){
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={PASSED:'اكتملت بالأدلة',WAITING_DEPENDENCIES:'في انتظار الخطوة السابقة',NEEDS_REVIEW:'تحتاج استكمال المراجعة'};
const explanations={period:'الشهر انتهى ويمكن بدء مراجعته.',source:'لازم كل حركة يكون مصدرها وتصنيفها وتاريخها واضحين. المبلغ اللي تاريخُه سنة فقط لا يتوزع على الشهور بالتخمين.',reviews:'الحركة المسجلة تفضل موجودة، لكن اعتمادها المالي لازم يكتمل قبل الإقفال.',ledger:'نفحص توازن القيود، والحركات التي بلا قيود، والقيود التي تحتاج مصدرًا.',bankCoverage:'كل حساب بنكي نشط لازم يكون له كشف يغطي نهاية الشهر، وتسلسل أرصدته سليم.',bankReconciliation:'كل فرق يفضل ظاهرًا لحد ما يتفسر بمستند. لا يتم عمل قيد لتصفير الفرق.',payroll:'نفصل رواتب الموظفين عن مسحوبات الشركاء، ونربط الاستحقاق بالسداد الصحيح.',advances:'العهد والسلف المفتوحة تفضل واضحة بأصحابها وأرصدة سدادها.',counterparties:'مجاميع العملاء والموردين لازم تساوي حساباتهم في دفتر الأستاذ.',fees:'نفصل النسبة المكتسبة عن المحصل منها وعن المستخدم والمتبقي.',tax:'المعاملة الضريبية تعتمد على المستند والسياسة المعتمدة؛ البيانات الناقصة لا تتحول لصفر.',risk:'لا تواريخ مستقبلية فعلية ولا تكرار أو استثناء جوهري غير مفسر.',bundle:'تتولد حزمة تقارير مرتبطة بنفس البيانات، مع إثبات إمكانية الاستعادة.',approval:'الاعتماد النهائي يخص نفس حزمة التقارير ونفس بصمة البيانات. تغير البيانات يلزم مراجعة جديدة.'};
function renderCloseCockpitView({cockpit,existingLock=false,sourceLabel='',bankDetails=[]}={}){
 if(!cockpit||!Array.isArray(cockpit.stages)||cockpit.stages.length!==14||!cockpit.sourceSnapshotHash||!cockpit.ruleManifestHash)throw Error('CLOSE_VIEW_PROOF_REQUIRED');
 const done=cockpit.stages.filter(s=>s.passed).length,title=new Intl.DateTimeFormat('ar-EG',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(cockpit.period+'-01T00:00:00Z'));
 return `<section class="close-v2" dir="rtl"><style>.close-v2{font:16px/1.7 Tahoma,Arial,sans-serif;color:#173b36;max-width:1120px;margin:24px auto;padding:20px;background:#f5faf9}.close-v2 *{box-sizing:border-box}.close-v2 header,.close-v2 .close-controls{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}.close-v2 h1{font-size:27px;margin:0}.close-v2 .muted{color:#57756d;font-size:14px}.close-v2 .banner{padding:14px 18px;background:#fff5de;border:1px solid #ead6a4;border-radius:12px;margin:18px 0}.close-v2 progress{accent-color:#07846f;width:100%;height:12px}.close-v2 .close-controls{margin:18px 0}.close-v2 button{min-height:44px;border:1px solid #82ada3;color:#075d4f;background:white;border-radius:9px;padding:8px 16px;cursor:pointer;font:inherit}.close-v2 button[aria-pressed=true]{background:#006f5c;color:white}.close-v2 ol{list-style:none;counter-reset:stages;padding:0;margin:0;display:grid;grid-template-columns:1fr 1fr;gap:12px}.close-v2 li{counter-increment:stages;border:1px solid #d4e5df;background:white;border-radius:12px;padding:16px}.close-v2 li[hidden]{display:none}.close-v2 summary{cursor:pointer;min-height:44px;display:flex;gap:12px;align-items:center;list-style:none}.close-v2 summary:before{content:attr(data-step-number);background:#edf6f3;border-radius:50%;min-width:34px;height:34px;text-align:center;line-height:34px}.close-v2 .stage-title{font-size:16px}.close-v2 .badge{display:block;font-size:13px;color:#8b5b0d}.close-v2 .passed .badge{color:#006f5c}.close-v2 .passed{border-inline-start:4px solid #07846f}.close-v2 details p{margin:12px 0 0;font-size:14px}.close-v2 .evidence-facts{padding:10px;background:#f4f8f7;border-radius:8px}.close-v2 footer{margin-top:18px;font-size:14px;color:#57756d}.close-v2 :focus-visible{outline:3px solid #139d89;outline-offset:3px}@media(max-width:640px){.close-v2{margin:0;padding:14px}.close-v2 h1{font-size:22px}.close-v2 ol{grid-template-columns:1fr}}@media print{.close-v2{max-width:none;margin:0;padding:0;background:white;font-size:10pt}.close-v2 .close-controls{display:none}.close-v2 ol{display:block}.close-v2 li{margin-bottom:8px;break-inside:avoid}.close-v2 li[hidden]{display:block}.close-v2 details>*{display:block}}</style>
 <header><div><h1>مراجعة إقفال ${esc(title)}</h1><div class="muted">${esc(sourceLabel)} · بيانات المراجعة حتى ${esc(cockpit.today)}</div></div><strong>${done} من ١٤ مرحلة اكتملت</strong></header><progress value="${done}" max="14" aria-label="مراحل المراجعة المكتملة"></progress>
 <p class="banner">${existingLock?'يوجد قفل تشغيلي قديم للشهر. القفل يمنع التعديل، لكنه لا يثبت اكتمال المطابقة. ':''}${cockpit.readyForApproval?'الفحوص مكتملة وتنتظر الاعتماد على نفس حزمة البيانات.':'المراجعة لم تكتمل بعد. الأرقام الناقصة أو غير المحسومة تظل ظاهرة، ولا تُعتبر صفرًا.'}</p>
 <div class="close-controls"><span>افتح أي خطوة لمعرفة المطلوب منها.</span><div><button type="button" data-close-filter="all" aria-pressed="true">كل الخطوات</button> <button type="button" data-close-filter="open" aria-pressed="false">المطلوب استكماله</button></div></div>
 <ol>${cockpit.stages.map((s,i)=>{const d=s.details||{},facts=[];for(const [key,label]of [['pendingFinancialReviews','حركات تحتاج مراجعة'],['unresolvedDates','تواريخ تحتاج دليلًا'],['missingPostedJournals','حركات بلا قيود'],['orphanJournals','قيود تحتاج مصدرًا'],['unresolvedYearDates','حركات بتاريخ سنة فقط']])if(Number.isSafeInteger(d[key])&&d[key]>0)facts.push(label+': '+d[key]);return `<li class="${s.passed?'passed':'pending'}" data-stage="${esc(s.id)}" data-passed="${s.passed}"><details><summary data-step-number="${i+1}"><div><strong class="stage-title">${esc(s.title)}</strong><span class="badge">${esc(labels[s.status]||'تحتاج مراجعة')}</span></div></summary><p>${esc(explanations[s.id]||'')}</p>${facts.length?`<p class="evidence-facts">${facts.map(esc).join('<br>')}</p>`:''}${s.id==='bankReconciliation'?bankDetails.map(a=>`<section class="evidence-facts"><strong>${esc(a.name)}</strong><p>الكشوف المعتمدة: ${esc(a.approvedCount)} / ${esc(a.statementCount)}</p>${a.evidence?.length?a.evidence.map(e=>`<p>الفرق غير المفسر على فترة الكشف: <strong>${Number.isFinite(e.unexplainedDifference)?esc(new Intl.NumberFormat('ar-EG',{style:'currency',currency:'EGP'}).format(e.unexplainedDifference)):'غير محسوم'}</strong></p>`).join(''):'<p>لم تتوفر مطابقة معتمدة مكتملة. الفرق غير معلوم، ولا يُعتبر صفرًا.</p>'}</section>`).join(''):''}${s.blockedBy.length?`<p class="muted">تنتظر: ${s.blockedBy.map(id=>esc(cockpit.stages.find(x=>x.id===id)?.title||id)).join('، ')}</p>`:''}</details></li>`;}).join('')}</ol><footer>هذه شاشة مراجعة للأدلة. لا تنشئ حركة مالية ولا تغلق الشهر بمجرد عرضها.</footer></section>`;
}
function bindCloseCockpitView(root){const handler=event=>{const b=event.target.closest('[data-close-filter]');if(!b||!root.contains(b))return;const onlyOpen=b.dataset.closeFilter==='open';root.querySelectorAll('[data-close-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));root.querySelectorAll('[data-stage]').forEach(x=>x.hidden=onlyOpen&&x.dataset.passed==='true');};root.addEventListener('click',handler);return ()=>root.removeEventListener('click',handler);}

return {render:renderCloseCockpitView,bind:bindCloseCockpitView};})();
// END_GENERATED_CLOSE_COCKPIT_VIEW
function periodIntegrityPanel_(d){
  const ar=state.lang==='ar',checks=d.checks||{},counts=d.counts||{};
  const labels={BANK_COVERAGE_INCOMPLETE:ar?'الكشوف المعتمدة لا تغطي الشهر كاملًا':'Approved statements do not cover the full month',SOURCE_BALANCES_REQUIRED:ar?'أرصدة الكشف غير مكتملة':'Source balances are missing',SOURCE_ROWS_REQUIRED:ar?'سطور الكشف غير متاحة':'Source rows are missing',SOURCE_DOCUMENT_REQUIRED:ar?'ملف الكشف الأصلي غير مربوط':'Original source document is not linked',SOURCE_ROW_INVALID:ar?'يوجد سطر يحتاج تصحيح بياناته':'A source row needs review',SOURCE_RUNNING_BALANCE:ar?'رصيد سطر في الكشف لا يوافق الحركة السابقة':'A printed running balance does not reconcile',SOURCE_ROW_UNMATCHED:ar?'يوجد سطر لم تتم مطابقته':'A source row is unmatched',MATCHED_TRANSACTION_CHANGED:ar?'الحركة المطابقة تغيرت أو لا توافق قيمة البنك':'Matched transaction no longer agrees with the bank',MATCHED_TRANSACTION_REUSED:ar?'حركة واحدة مربوطة بأكثر من سطر':'A transaction is linked more than once',SOURCE_BALANCE_EQUATION:ar?'مجموع حركات الكشف لا يوافق رصيده الختامي':'Statement movements do not reconcile to closing balance',RECONCILING_ITEM_EVIDENCE_REQUIRED:ar?'التسويات تحتاج أدلة مرتبطة':'Reconciling items require linked evidence',STATEMENT_DATES_INVALID:ar?'فترة الكشف غير صالحة':'Statement dates are invalid',BANK_LEDGER_DATE_UNRESOLVED:ar?'توجد حركة بنكية بتاريخ غير محدد داخل السنة':'A bank ledger date is unresolved within this year',BANK_LEDGER_DIFFERENCE:ar?'رصيد البنك يختلف عن القيود الحالية':'Bank balance differs from the current ledger'};
  const tasks=[[checks.postedReviewed,ar?'مراجعة الحركات':'Transaction review',`${counts.pendingReviews||0} ${ar?'حركة تحتاج مراجعة':'pending'}`],[checks.journalsBalanced,ar?'توازن القيود':'Balanced journals',`${counts.unbalancedJournals||0} ${ar?'قيد غير متوازن':'unbalanced'}`],[checks.bankReconciliationComplete,ar?'مطابقة البنوك':'Bank reconciliation',ar?'تغطية الشهر، السطور، والرصيد الحالي':'Full coverage, rows and current balances']];
  tasks.push([checks.periodEnded,ar?'انتهاء الشهر':'Period ended',ar?'لا يُقفل شهر لم ينتهِ بعد':'An unfinished period cannot close'],[checks.postedTransactionsHaveJournals&&checks.journalsHaveTransactions&&checks.journalLinesHaveHeaders&&checks.journalLinesValid,ar?'اكتمال ترابط الحركات والقيود':'Transactions and journals are fully linked',`${counts.missingPostedJournals??'—'} / ${counts.orphanJournals??'—'} / ${counts.orphanJournalLines??'—'} ${ar?'حركات بلا قيود / قيود بلا حركة / سطور بلا قيد':'missing journals / orphan journals / orphan lines'}`],[checks.datesResolved&&checks.noFutureActuals,ar?'اكتمال تواريخ السنة':'Resolved actual dates',`${counts.undatedYearActuals??'—'} ${ar?'حركة بتاريخ سنة فقط؛ لا تُنسب لشهر افتراضي':'year-only facts; never assigned to an invented month'} · ${counts.invalidActualDates??'—'} ${ar?'تاريخ غير صالح':'invalid dates'}`]);
  const banks=(d.bankEvidence?.accounts||[]).map(a=>`<article class="close-bank-card"><h4>${esc(a.name)} <span class="period-status ${a.ready?'locked':'open'}">${a.ready?(ar?'مطابق':'Reconciled'):(ar?'يحتاج مراجعة':'Needs review')}</span></h4><p>${ar?'الكشوف المعتمدة':'Approved statements'}: ${a.approvedCount}/${a.statementCount}</p><ul>${[...new Set((a.issues||[]).map(i=>i.code))].map(code=>`<li>${esc(labels[code]||code)}</li>`).join('')}</ul>${(a.evidence||[]).map(e=>`<p>${ar?'الفرق غير المفسر':'Unexplained difference'}: <strong>${e.unexplainedDifference===null?'—':money(e.unexplainedDifference)}</strong></p>`).join('')}</article>`).join('');
  return `<section class="period-close-cockpit"><h3>${ar?'مراجعة إقفال الشهر':'Month close review'} — ${esc(d.period)}</h3><p class="report-note">${ar?'قفل الشهر يمنع التعديل، لكنه لا يعني اكتمال المطابقة. المراحل التالية تُفحص من السجلات الحالية، ولا تُعلَّم يدويًا.':'A locked month prevents edits; it does not certify reconciliation. These checks are derived from current records.'}</p><ol class="close-task-list">${tasks.map(([ok,title,detail])=>`<li class="${ok?'is-complete':'needs-review'}"><span aria-hidden="true">${ok?'✓':'!'}</span><div><strong>${title}</strong><small>${esc(detail)}</small></div></li>`).join('')}</ol><div class="close-bank-grid">${banks}</div><p class="notice ${d.status==='CLOSED'?'ok':'error'}">${d.status==='CLOSED'?(ar?'اجتازت الفحوص المتاحة؛ تُراجع بقية مراحل الإقفال قبل الاعتماد النهائي.':'Available checks passed; remaining close stages require final review.'):(ar?'الإقفال يحتاج مراجعة. الفروق تظل ظاهرة حتى تفسيرها بأدلة، ولا تُصفَّر بقيد لتجميل النتيجة.':'Close needs review. Differences remain visible until supported by evidence.')}</p></section>`;
}
document.addEventListener('submit',async event=>{if(event.target.id!=='ownerPerformanceYearForm')return;event.preventDefault();event.stopImmediatePropagation();try{const response=await api('accounting.monthlyOwnerPerformance',{year:event.target.year.value});if(!response.ok)throw new Error(msg(response));state.data.monthlyOwnerPerformance=response.data;render()}catch(error){fail(error)}},true);
let closeCockpitUnbind_=null;
async function loadCloseCockpit_(button){
  if(button.disabled)return;
  const periodInput=document.querySelector('#integrityPeriod'),target=document.querySelector('#periodIntegrityResult'),period=periodInput?.value,label=button.innerHTML;
  if(!target||!periodInput)return;
  button.disabled=true;periodInput.disabled=true;button.setAttribute('aria-busy','true');button.textContent=state.lang==='ar'?'جارٍ فحص الشهر…':'Checking month…';
  try{
    let response=await api('finance.period.closeCockpit',{period});
    if(!response.ok&&response.code==='UNKNOWN_ACTION')response=await api('finance.period.integrity',{period});
    if(!response.ok)throw new Error(msg(response));
    if(!target.isConnected||document.querySelector('#periodIntegrityResult')!==target)return;
    if(closeCockpitUnbind_){closeCockpitUnbind_();closeCockpitUnbind_=null;}
    if(response.data.cockpit&&state.lang==='ar'){target.innerHTML=FOOZIX_CLOSE_VIEW_.render({cockpit:response.data.cockpit,existingLock:response.data.existingLock,sourceLabel:'قراءة من السجلات الحالية',bankDetails:response.data.bankDetails||[]});closeCockpitUnbind_=FOOZIX_CLOSE_VIEW_.bind(target);}
    else if(response.data.runtime)target.innerHTML=periodIntegrityPanel_(response.data.runtime);
    else target.innerHTML=periodIntegrityPanel_(response.data);
  }finally{button.disabled=false;periodInput.disabled=false;button.innerHTML=label;button.removeAttribute('aria-busy');}
}
document.addEventListener('click',async event=>{try{if(event.target.closest('#printOwnerPerformance')){printReportTarget_(event.target.closest('.owner-monthly-performance'));return}const button=event.target.closest('#checkPeriodIntegrity');if(!button)return;await loadCloseCockpit_(button)}catch(error){fail(error)}},true);

document.addEventListener('click',event=>{const button=event.target.closest('button');if(!button||!/^print/i.test(button.id||''))return;const busy=beginActionButton_();setTimeout(()=>endActionButton_(busy),700)},true);




function designSummary_(r){if(!r.designOnly&&!Number(r.designReceipts||0)&&!Number(r.designExpenses||0))return '';return `<section class="report-summary"><h3>${state.lang==='ar'?'حساب التصميم — مستقل عن التنفيذ':'Design account — separate from execution'}</h3><div><span>${state.lang==='ar'?'صافي دفعات التصميم بعد المرتجعات':'Net design collections after refunds'}</span><strong>${money(r.designReceipts)}</strong></div><div><span>${state.lang==='ar'?'مدفوعات التصميم الخارجي':'Recorded design costs'}</span><strong>${money(r.designExpenses)}</strong></div><div><span>${state.lang==='ar'?'نسبة إضافية على التصميم':'Additional design markup'}</span><strong>0%</strong></div></section>`;}

function dropdownNormalize_(value){return String(value||'').toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).trim()}
function dropdownPhonetic_(value){const map={'ا':'a','ب':'b','ت':'t','ث':'th','ج':'g','ح':'h','خ':'kh','د':'d','ذ':'z','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'a','غ':'gh','ف':'f','ق':'k','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'w','ي':'y','ء':''};return dropdownNormalize_(value).replace(/[\u0621-\u064a]/g,c=>map[c]??c).replace(/ph/g,'f').replace(/p/g,'b').replace(/v/g,'f').replace(/q/g,'k').replace(/[aeiouyw\s]/g,'').replace(/(.)\1+/g,'$1');}
function dropdownMatches_(label,query){const a=dropdownNormalize_(label),q=dropdownNormalize_(query);if(!q)return true;const tokens=a.split(/\s+/);return q.split(/\s+/).every(word=>a.includes(word)||(word.length>3&&tokens.some(token=>Math.abs(token.length-word.length)<=1&&helpEditDistance_(token,word)<=1))||(word.length>=3&&dropdownPhonetic_(word).length>=(q.split(/\s+/).length>1&&q.split(/\s+/).some(part=>dropdownPhonetic_(part).length>=3)?1:2)&&tokens.some(token=>dropdownPhonetic_(token)===dropdownPhonetic_(word))))}
function installDropdowns_(){
  if(document.querySelector('#foozixDropdownStyles'))return;
  const style=document.createElement('style');style.id='foozixDropdownStyles';style.textContent=`.foozix-select{position:relative;display:block;width:100%}.foozix-select>select{position:absolute!important;width:1px!important;height:1px!important;opacity:0;pointer-events:none}.foozix-combobox{width:100%;min-height:44px;padding-inline-end:28px}.foozix-select:after{content:'▾';position:absolute;inset-inline-end:10px;top:12px;pointer-events:none;color:#177c6d}.foozix-options{position:fixed;z-index:100000;overflow:auto;max-height:min(280px,45vh);background:#fff;color:#123b35;border:1px solid #9abcb4;border-radius:8px;box-shadow:0 6px 24px #0002;padding:4px;margin:0}.foozix-options button{display:block;text-align:start;width:100%;min-height:40px;border:0;background:#fff;color:#176b5f;padding:8px}.foozix-options button:focus,.foozix-options button:hover{background:#dceee8;outline:2px solid #178b7a}.foozix-options[hidden]{display:none}`;document.head.append(style);
  style.textContent+=' .account-field[hidden]{display:none!important}';
  const popup=document.createElement('div');popup.className='foozix-options';popup.id='foozix-options';popup.setAttribute('role','listbox');popup.hidden=true;document.body.append(popup);
  let active=null,highlight=-1;
  const close=()=>{popup.hidden=true;if(active){active.input.setAttribute('aria-expanded','false');if(active.pendingQuery===null)active.input.value=active.select.selectedOptions[0]?.textContent||''}active=null};
  const place=()=>{if(!active)return;const rect=active.input.getBoundingClientRect(),below=window.innerHeight-rect.bottom,height=Math.min(280,window.innerHeight*.45);popup.style.left=Math.max(4,Math.min(rect.left,window.innerWidth-rect.width-4))+'px';popup.style.width=Math.min(rect.width,window.innerWidth-8)+'px';popup.style.top=(below>Math.min(160,height)?rect.bottom:Math.max(4,rect.top-Math.min(height,popup.scrollHeight)))+'px'};
  const show=(binding,query='')=>{active=binding;const popupHost=binding.input.closest('dialog')||document.body;if(popup.parentNode!==popupHost)popupHost.append(popup);popup.replaceChildren();highlight=-1;const options=[...binding.select.options].filter(option=>!option.disabled&&dropdownMatches_(option.dataset.search||option.textContent,query));options.forEach(option=>{const button=document.createElement('button');button.type='button';button.setAttribute('role','option');button.setAttribute('aria-selected',String(option.selected));button.textContent=option.textContent||'—';button.onpointerdown=event=>event.preventDefault();button.onclick=()=>{binding.pendingQuery=null;binding.input.setCustomValidity('');binding.select.value=option.value;binding.input.value=option.textContent||'';binding.select.dispatchEvent(new Event('change',{bubbles:true}));binding.input.focus();close()};popup.append(button)});if(!options.length){const empty=document.createElement('div');empty.textContent=state.lang==='ar'?'لا توجد نتيجة':'No match';empty.style.padding='10px';popup.append(empty)}popup.hidden=false;binding.input.setAttribute('aria-expanded','true');place()};
  const bindings=new WeakMap();
  let pendingFinishItems;
  const openOptions=async binding=>{
    show(binding,binding.pendingQuery??'');
    const select=binding.select,form=select.form;
    if(select.name!=='finishItemId'||form?.id!=='tx'||form.type?.value!=='PROJECT_EXPENSE'||select.options.length>1)return;
    const status=document.createElement('div');
    status.setAttribute('role','status');
    status.textContent=state.lang==='ar'?'جارٍ تحميل بنود التشطيب…':'Loading finishing items…';
    popup.replaceChildren(status);
    try{
      const profile=state.profile;
      pendingFinishItems||=api('transaction.finishItems',{}).finally(()=>{pendingFinishItems=null});
      const response=await pendingFinishItems;
      if(state.profile!==profile||!select.isConnected||form.finishItemId!==select)return;
      if(!response?.ok)throw new Error(response?msg(response):'Lookup failed');
      state.data.finishItems=response.data;
      refreshProjectFinishOptions_(form);
      if(active!==binding)return;
      if(select.options.length>1){show(binding,binding.input.value);return}
      if(status.isConnected)status.textContent=state.lang==='ar'?'لا توجد بنود تشطيب نشطة.':'No active finishing items.';
    }catch(error){
      if(active===binding&&status.isConnected)status.textContent=state.lang==='ar'?'تعذر تحميل بنود التشطيب. اضغط على القائمة للمحاولة تاني.':'Could not load finishing items. Open the list to retry.';
    }
  };
  const clearChoice=(select)=>{
    if(!select.value)return;
    select.value='';
    select.dataset.foozixCleared='true';
    if(select.name==='clientId'&&select.form?.id==='tx'&&select.form.projectId){
      select.form.projectId.value='';
    }
    select.dispatchEvent(new Event('change',{bubbles:true}));
  };
  const upgrade=()=>document.querySelectorAll('select:not([multiple])').forEach(select=>{
    let binding=bindings.get(select);if(binding){if(select.disabled){binding.pendingQuery=null;binding.input.setCustomValidity('');if(active?.select===select)close();}if(active?.select!==select&&binding.pendingQuery===null)binding.input.value=select.selectedOptions[0]?.textContent||'';if(binding.input.disabled!==select.disabled)binding.input.disabled=select.disabled;return}
    const wrapper=document.createElement('span');wrapper.className='foozix-select';select.before(wrapper);wrapper.append(select);select.tabIndex=-1;
    const input=document.createElement('input');input.type='text';input.className='foozix-combobox';input.autocomplete='off';input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-expanded','false');input.setAttribute('aria-controls',popup.id);input.setAttribute('aria-label',select.getAttribute('aria-label')||select.labels?.[0]?.childNodes?.[0]?.textContent?.trim()||select.name||'اختيار');wrapper.append(input);
    binding={select,input,pendingQuery:null};if(select.form?.id==='agreementForm'&&['partyId','projectId'].includes(select.name))select.required=true;bindings.set(select,binding);input.value=select.selectedOptions[0]?.textContent||'';input.disabled=select.disabled;
    input.onfocus=()=>openOptions(binding);input.onclick=()=>{input.select();openOptions(binding)};input.oninput=()=>{const query=input.value,selected=select.selectedOptions[0]?.textContent||'';binding.pendingQuery=query===selected?null:query;if(binding.pendingQuery!==null&&select.value)clearChoice(select);input.value=query;input.setCustomValidity(query.trim()&&binding.pendingQuery!==null?(state.lang==='ar'?'اختر نتيجة من القائمة أو امسح البحث.':'Choose a result or clear the search.'):'');show(binding,query)};input.onkeydown=event=>{if(event.key==='Escape'){close();return}if(['ArrowDown','ArrowUp','Enter'].includes(event.key)){event.preventDefault();if(popup.hidden)show(binding,input.value);const buttons=[...popup.querySelectorAll('button')];if(event.key==='Enter'){if(highlight>=0)buttons[highlight]?.click();else if(buttons.length===1)buttons[0].click();return}highlight=(highlight+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[highlight]?.focus()}};
    input.addEventListener('input',()=>{if(!input.value.trim()){binding.pendingQuery=null;input.setCustomValidity('');clearChoice(select);input.value='';show(binding)}});
    select.addEventListener('change',()=>{if(select.value)delete select.dataset.foozixCleared;if(select.name==='clientId'&&select.value&&select.form?.projectId?.dataset)delete select.form.projectId.dataset.foozixCleared;if(select.value){binding.pendingQuery=null;input.setCustomValidity('');}if(binding.pendingQuery===null)input.value=select.selectedOptions[0]?.textContent||''});select.addEventListener('invalid',event=>{event.preventDefault();input.focus();show(binding)});
  });
  popup.onkeydown=event=>{const buttons=[...popup.querySelectorAll('button')];if(event.key==='Escape'){event.preventDefault();const input=active?.input;input?.focus();close()}else if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();highlight=(buttons.indexOf(document.activeElement)+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[highlight]?.focus()}};
  document.addEventListener('pointerdown',event=>{if(!popup.contains(event.target)&&!event.target.closest('.foozix-select'))close()});document.addEventListener('focusin',event=>{if(active&&!popup.contains(event.target)&&event.target!==active.input)close()});window.addEventListener('resize',place);document.addEventListener('scroll',place,true);
  let queued=false;new MutationObserver(records=>{if(records.every(r=>r.type==='attributes'?!['SELECT','OPTION'].includes(r.target.tagName):popup.contains(r.target)))return;if(!queued){queued=true;queueMicrotask(()=>{queued=false;upgrade()})}}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled']});upgrade();
}

const masterEditLoadingStates_=new WeakMap();
function guardMasterEditSubmit_(event){const form=event.target;if(form.getAttribute('id')!=='masterEdit'||form.dataset.extended==='ready')return;event.preventDefault();event.stopImmediatePropagation();let notice=form.querySelector('.master-edit-loading-notice');if(!notice){notice=document.createElement('p');notice.className='notice master-edit-loading-notice';form.prepend(notice)}notice.textContent=state.lang==='ar'?'استنى اكتمال تحميل بيانات التعديل قبل الحفظ.':'Wait for the complete editing data before saving.';}
window.addEventListener('submit',guardMasterEditSubmit_,true);
async function extendMasterEditFields_(){
  const form=document.querySelector('#masterEdit');if(!form||form.dataset.extended)return;form.dataset.extended='loading';form.setAttribute('aria-busy','true');
  if(!masterEditLoadingStates_.has(form))masterEditLoadingStates_.set(form,new Map([...form.querySelectorAll('input,select,textarea,button:not([type="button"])')].map(input=>[input,input.disabled])));
  for(const input of masterEditLoadingStates_.get(form).keys()){input.disabled=true;if(input.tagName==='BUTTON'){input.classList.add('is-loading');input.setAttribute('aria-busy','true')}}
  const entity=form.dataset.entity;
  try{
    const response=await api('master.editable',{entity,id:form.elements.id.value});if(!response.ok)throw new Error(msg(response));if(!form.isConnected)return;
    const record=response.data.record,allowed=response.data.fields;
    for(const key of allowed){const input=form.elements.namedItem(key);if(!input||!('value'in input))continue;let value=record[key]??'';if(entity==='project'&&['النسبة العامة','نسبة الضريبة الافتراضية'].includes(key))value=Number(value||0)*100;if(input.type==='checkbox')input.checked=[true,1,'true','TRUE','1'].includes(value);else{if(input.tagName==='SELECT'&&value!==''&&![...input.options].some(option=>String(option.value)===String(value))){const option=document.createElement('option');option.value=value;option.textContent=value;input.append(option)}input.value=value}}
    if(form.elements.version)form.elements.version.value=String(record['الإصدار']||0);
    if(entity==='party'&&form.querySelector('#editCapabilityRows')){const capabilities=parseJsonArray_(record['قدرات العمل']);form.querySelector('#editCapabilityRows').innerHTML=(capabilities.length?capabilities:[{}]).map(editCapabilityRow_).join('')}
    if(['asset','cashAccount','agreement','expenseItem'].includes(entity))form.querySelectorAll('[name="الاسم العربي"],[name="الاسم الإنجليزي"]').forEach(input=>input.closest('label').remove());
    const relations={'معرف العميل':['clients','معرف العميل'],'معرف المشروع':['projects','معرف المشروع'],'معرف الطرف':['parties','معرف الطرف'],'معرف بند التشطيب':['finishItems','معرف البند'],'معرف المدير':['employees','معرف الموظف']};
    const group=form.querySelector('.form-grid');
    for(const key of allowed){
      if(form.elements.namedItem(key))continue;const value=record[key],label=document.createElement('label');label.className='field';label.textContent=key;let input;
      if(relations[key]&&(state.data[relations[key][0]]||[]).length){
        input=document.createElement('select');const [list,id]=relations[key];input.innerHTML=selectedOptions_(state.data[list]||[],id,value);input.value=value||'';
      }else{
        input=document.createElement('input');input.type=typeof value==='boolean'?'checkbox':typeof value==='number'?'number':/تاريخ/.test(key)&&/^\d{4}-\d{2}-\d{2}$/.test(String(value))?'date':'text';
        if(input.type==='checkbox')input.checked=value;else input.value=value??'';if(input.type==='number')input.step='any';
      }
      input.name=key;label.append(input);group.insertBefore(label,group.lastElementChild);
    }
    form.dataset.extended='ready';form.removeAttribute('aria-busy');for(const [input,disabled]of masterEditLoadingStates_.get(form))if(input.isConnected){input.disabled=disabled;if(input.tagName==='BUTTON'){input.classList.remove('is-loading');input.removeAttribute('aria-busy')}}form.querySelector('.master-edit-loading-notice')?.remove();form.querySelector('.master-edit-load-error')?.remove();
  }catch(error){if(!form.isConnected)return;form.dataset.extended='failed';form.removeAttribute('aria-busy');for(const input of masterEditLoadingStates_.get(form).keys())if(input.tagName==='BUTTON'){input.classList.remove('is-loading');input.removeAttribute('aria-busy')}form.querySelector('.master-edit-load-error')?.remove();const notice=document.createElement('div');notice.className='notice error master-edit-load-error';const text=document.createElement('p');text.textContent=error.message;const retry=document.createElement('button');retry.type='button';retry.textContent=state.lang==='ar'?'إعادة تحميل بيانات التعديل':'Reload editing data';retry.onclick=()=>{notice.remove();delete form.dataset.extended;extendMasterEditFields_()};notice.append(text,retry);form.prepend(notice)}
}
function installEditingControls_(){new MutationObserver(()=>extendMasterEditFields_()).observe(document.querySelector('#app'),{childList:true,subtree:true});extendMasterEditFields_()}
function installCashControls_(){
  const sync=()=>{
    const form=document.querySelector('#tx');if(!form)return;
    const evidence=form.querySelector('#evidence');if(evidence)evidence.required=false;
    const method=form.elements.paymentMethod;if(!method){if(['INTERNAL_TRANSFER','ADJUSTMENT','OPENING_BALANCE'].includes(form.elements.type?.value))form.querySelectorAll('select[name="sourceAccountId"],select[name="targetAccountId"]').forEach(select=>{const field=select.closest('label');if(field)field.hidden=false;select.required=true});return;}
    const cash=method.value==='CASH',bank=['BANK_TRANSFER','CHEQUE'].includes(method.value);
    const accounts=(state.data.cashAccounts||[]).filter(a=>!cash&&!bank||String(a['النوع']).toUpperCase()===(cash?'CASH':'BANK'));
    form.querySelectorAll('.account-field').forEach(field=>{
      const select=field.querySelector('select');if(!select)return;
      const fingerprint=JSON.stringify([method.value,accounts.map(a=>[a['معرف الحساب النقدي'],a['الاسم']||a['الاسم العربي']||''])]);
      if(select.dataset.paymentAccounts!==fingerprint){
        select.dataset.paymentAccounts=fingerprint;const previous=select.value,blank=document.createElement('option');blank.value='';blank.textContent='—';select.replaceChildren(blank);
        for(const account of accounts){const option=document.createElement('option');option.value=account['معرف الحساب النقدي'];option.textContent=account['الاسم']||account['الاسم العربي']||account['معرف الحساب النقدي'];select.append(option)}
        select.value=accounts.some(a=>String(a['معرف الحساب النقدي'])===String(previous))?previous:'';
      }
      if(cash){select.required=accounts.length>1;field.hidden=accounts.length<=1;if(accounts.length<=1)select.value=accounts[0]?.['معرف الحساب النقدي']||''}
      else{field.hidden=false;select.required=bank}
    });
    form.querySelector('#cashConfirm')?.classList.add('hidden');
  };
  document.addEventListener('change',()=>queueMicrotask(sync));new MutationObserver(sync).observe(document.querySelector('#app'),{childList:true,subtree:true});sync();
}
document.addEventListener('DOMContentLoaded',()=>{installDropdowns_();installEditingControls_();installCashControls_()});

// Every API failure must have a human-readable message.  A missing formatter
// previously turned a genuine validation response into the misleading browser
// error "msg is not defined" in the edit dialog.
// Every API failure must have a human-readable message.  A missing formatter
// previously turned a genuine validation response into the misleading browser
// error "msg is not defined" in the edit dialog.
function msg(response){
  if(!response)return state.lang==='ar'?'تعذر إتمام الطلب. أعد المحاولة.':'The request could not be completed. Please retry.';
  if(state.lang==='ar')return response.messageAr||response.message||response.code||'تعذر إتمام الطلب. أعد المحاولة.';
  return response.messageEn||response.message||response.code||'The request could not be completed. Please retry.';
}

// Rendering an unbounded queue made the Tasks page sluggish on long-lived
// accounts. Keep the full queue available, but add cards in small batches.
function reviewTaskCards_(rows){
  const step=20,limit=Math.max(step,Number(state.taskListLimit||step)),visible=rows.slice(0,limit),more=rows.length>visible.length;
  const cards=visible.map(row=>{const posted=row['نوع الإجراء']==='REVIEW_POSTED_TRANSACTION';return `<article class="approval-card"><h3>${esc(row['المشروع']||row['الوحدة']||'')} — ${esc(posted?(state.lang==='ar'?'حركة مُرحّلة تنتظر مراجعة لاحقة':'Posted transaction awaiting review'):row['نوع الإجراء']==='POST_TRANSACTION'?(state.lang==='ar'?'طلب ترحيل — لم يدخل الدفاتر بعد':'Posting request — not yet in the books'):row['نوع الإجراء']||'')}</h3><p>${esc(row['الوصف']||row['السبب']||'')}</p><p>${esc([row['الطرف'],row['البند'],String(row['تاريخ العملية']||row['أنشئ في']||'').slice(0,10)].filter(Boolean).join(' — '))}</p><p>${money(row['المبلغ']||0)} — ${esc(row['المنشئ']||'')}</p><button type="button" class="approval-detail-open" data-id="${esc(row['معرف الموافقة'])}">${state.lang==='ar'?'فتح التفاصيل والمراجعة':'Open details and review'}</button></article>`}).join('');
  return `<section class="panel"><h2>${state.lang==='ar'?'طلبات تحتاج موافقة':'Requests requiring approval'}${rows.length?` <small>(${visible.length}/${rows.length})</small>`:''}</h2>${cards||`<p>${state.lang==='ar'?'لا توجد طلبات معلقة':'No pending requests'}</p>`}${more?`<div class="actions"><button type="button" class="secondary" data-task-more="${step}">${state.lang==='ar'?'إظهار 20 طلبًا آخر':'Show 20 more requests'}</button></div>`:''}</section>`;
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-task-more],[data-correction-more],[data-notification-more]');if(!button)return;event.preventDefault();if(button.dataset.taskMore)state.taskListLimit=Math.max(20,Number(state.taskListLimit||20))+20;if(button.dataset.correctionMore)state.correctionListLimit=Math.max(10,Number(state.correctionListLimit||10))+10;if(button.dataset.notificationMore)state.notificationListLimit=Math.max(10,Number(state.notificationListLimit||10))+10;render()});
approvals=function(){const all=state.data.corrections||[],limit=Math.max(10,Number(state.correctionListLimit||10)),corrections=all.slice(0,limit),ar=state.lang==='ar';return `<h1>${t('tasks')}</h1><div class="task-notification-bar" style="position:sticky;top:0;z-index:5;background:var(--surface,#fff)">${notificationCards()}</div><p class="muted">${ar?'طلب الترحيل المعلّق لا يدخل الدفاتر قبل الاعتماد. أما «حركة مُرحّلة تنتظر مراجعة لاحقة» فقد سُجلت في الدفاتر بالفعل؛ المراجعة هنا تحقق مستقل أو طلب تصحيح، ولا تؤخر أثرها المالي.':'A pending posting request is not in the books until approved. A posted transaction awaiting review is already in the books; review is a separate check or correction request and does not delay its financial effect.'}</p>${reviewTaskCards_(state.data.tasks||[])}<section class="panel"><h2>${ar?'حركات مطلوب تصحيحها':'Transactions requiring correction'} <small>(${corrections.length}/${all.length})</small></h2>${corrections.length?corrections.map(row=>`<article><p>${esc(row['الوصف']||'')} — ${money(row['المبلغ الأساسي'])}</p><p>${esc(row['سبب التصحيح']||'')}</p><button type="button" class="transaction-correct" data-id="${esc(row['معرف الحركة'])}">${ar?'فتح وتعديل':'Open and correct'}</button></article>`).join(''):`<p>${ar?'لا توجد حركات مطلوب تصحيحها':'No corrections requested'}</p>`}${all.length>corrections.length?`<button type="button" class="secondary" data-correction-more="10">${ar?'إظهار 10 أخرى':'Show 10 more'}</button>`:''}</section>`};

function reviewDisplay_(value){if(value===true)return state.lang==='ar'?'نعم':'Yes';if(value===false)return state.lang==='ar'?'لا':'No';if(typeof value==='object')return JSON.stringify(value);return String(value??'')}
function notificationSummary_(notice){const summary=state.lang==='ar'?notice.summaryAr:notice.summaryEn;if(summary)return summary;const task=(state.data.tasks||[]).find(row=>String(row['معرف السجل'])===String(notice['معرف السجل'])&&String(row['الوحدة'])===String(notice['الوحدة']));if(!task)return state.lang==='ar'?notice['النص العربي']:notice['النص الإنجليزي'];return [task['المشروع'],task['الطرف'],task['البند'],task['الوصف']||task['السبب'],money(task['المبلغ']||0)].filter(Boolean).join(' — ')}
notificationCards=function(){
  const notices=(state.data.notifications||[]).filter(n=>!isTrue_(n['مقروء'])&&n['النوع']!=='ALERT');
  const transactional=n=>/^APPROVAL_/.test(String(n['النوع']))||['TRANSACTION','TRANSACTIONS','PAYROLL','LOAN','LOANS','AGREEMENT','BANK_RECONCILIATION'].includes(String(n['الوحدة']));
  const allTransactions=notices.filter(transactional),limit=Math.max(10,Number(state.notificationListLimit||10)),transactions=allTransactions.slice(0,limit),system=notices.filter(n=>!transactional(n));
  const cards=rows=>rows.map(n=>`<article class="notice-row"><h3>${esc(state.lang==='ar'?n['العنوان العربي']:n['العنوان الإنجليزي'])}</h3><p>${esc(notificationSummary_(n))}</p><div class="actions"><button type="button" class="notification-detail-open" data-id="${esc(n['معرف الإشعار'])}">${state.lang==='ar'?'فتح التفاصيل':'Open details'}</button><button type="button" class="notification-read" data-id="${esc(n['معرف الإشعار'])}">${state.lang==='ar'?'تحديد كمقروء':'Mark read'}</button></div></article>`).join('');
  return `<section class="panel"><h2>${state.lang==='ar'?'إشعارات المعاملات':'Transaction notifications'} <small>(${transactions.length}/${allTransactions.length})</small></h2><p>${state.lang==='ar'?'تحديد كمقروء لا يعتمد الحركة. المراجعة والتعديل من «فتح التفاصيل والمراجعة» أسفل التنبيهات.':'Marking read is not approval. Use Open details and review below.'}</p><button id="enableDeviceNotifications" type="button">${state.lang==='ar'?'تفعيل إشعارات هذا الجهاز':'Enable device notifications'}</button><button id="readAllNotifications" type="button">${state.lang==='ar'?'تحديد الكل كمقروء':'Mark all read'}</button>${transactions.length?cards(transactions):`<p>${state.lang==='ar'?'لا توجد إشعارات معاملات جديدة':'No new transaction notifications'}</p>`}${allTransactions.length>transactions.length?`<button type="button" class="secondary" data-notification-more="10">${state.lang==='ar'?'إظهار 10 إشعارات أخرى':'Show 10 more notifications'}</button>`:''}</section>${system.length?`<details class="panel"><summary>${state.lang==='ar'?'إشعارات السيستم الأخرى':'Other system notifications'} (${system.length})</summary>${cards(system.slice(0,10))}</details>`:''}`;
};
async function openNotificationDetails_(id){
  const response=await api('notification.detail',{id});if(!response?.ok)throw new Error(msg(response));const detail=response.data;
  if(detail.approvalId)return openApprovalDetails_(detail.approvalId);
  const n=detail.notification,dialog=document.createElement('dialog');dialog.className='panel';dialog.style.cssText='width:min(900px,95vw);max-height:90vh;overflow:auto';
  dialog.innerHTML=`<h2>${esc(state.lang==='ar'?n['العنوان العربي']:n['العنوان الإنجليزي'])}</h2><p>${esc(state.lang==='ar'?n['النص العربي']:n['النص الإنجليزي'])}</p><p>${state.lang==='ar'?'عرض أو قراءة هذا التنبيه لا يعتمد أي حركة مالية.':'Viewing or reading this notification does not approve a financial transaction.'}</p>${detail.record?`<div class="report-table"><table><tbody>${Object.entries(detail.record).filter(([key,value])=>value!==''&&value!==undefined&&value!==null).map(([key,value])=>`<tr><th>${esc(key)}</th><td>${esc(reviewDisplay_(value))}</td></tr>`).join('')}</tbody></table></div>`:''}<button type="button" id="notificationDetailClose">${state.lang==='ar'?'إغلاق':'Close'}</button>`;
  const close=()=>{dialog.close();dialog.remove()};dialog.querySelector('#notificationDetailClose').onclick=close;
  if(detail.canEdit&&detail.transactionId){const edit=document.createElement('button');edit.type='button';edit.textContent=state.lang==='ar'?'تعديل الحركة':'Edit transaction';edit.onclick=()=>openTransactionCorrection_(detail.transactionId,{onSaved:close}).catch(error=>fail(error));dialog.querySelector('h2').after(edit)}
  document.body.append(dialog);dialog.showModal();
}
document.addEventListener('click',event=>{const button=event.target.closest('.notification-detail-open');if(!button)return;event.preventDefault();openNotificationDetails_(button.dataset.id).catch(fail)});
async function openApprovalDetails_(id){
  const response=await api('approval.detail',{id});if(!response?.ok)throw new Error(msg(response));const detail=response.data;
  const dialog=document.createElement('dialog');dialog.className='panel';dialog.style.cssText='width:min(950px,95vw);max-height:90vh;overflow:auto';
  const fields=Object.entries(detail.record||{}).filter(([key,value])=>value!==''&&value!==null&&value!==undefined);
  dialog.innerHTML=`<h2>${state.lang==='ar'?'تفاصيل الطلب قبل المراجعة':'Review request details'}</h2><div class="report-table"><table><tbody>${fields.map(([key,value])=>`<tr><th>${esc(key)}</th><td>${esc(detail.labels?.[key]||reviewDisplay_(value))}</td></tr>`).join('')}</tbody></table></div><section id="reviewDocuments"></section><label class="field">${state.lang==='ar'?'ملاحظة المراجعة / سبب طلب التصحيح':'Review note / requested correction'}<textarea id="reviewNote"></textarea></label><p id="reviewResult" class="notice" role="status"></p><div class="actions">${detail.canEdit?`<button type="button" id="reviewEdit">${state.lang==='ar'?'تعديل الحركة بنفسي':'Edit transaction directly'}</button>`:''}${detail.canApprove?`<button type="button" data-review-decision="APPROVE">${state.lang==='ar'?'تمت المراجعة':'Reviewed and approved'}</button>`:`<p>${state.lang==='ar'?'اعتماد الحركة يحتاج مستخدمًا آخر مخولًا، غير منشئها أو آخر من عدّلها.':'Approval needs another authorized user, not its creator or last editor.'}</p>`}${detail.canRequestChanges?`<button type="button" data-review-decision="REQUEST_CHANGES">${state.lang==='ar'?'طلب تصحيح / استكمال':'Request correction'}</button><button type="button" data-review-decision="REJECT">${t('reject')}</button>`:''}<button type="button" id="reviewClose">${state.lang==='ar'?'إغلاق':'Close'}</button></div>`;
  for(const section of detail.sections||[]){const block=document.createElement('section');block.innerHTML=`<h3>${esc(section.title)}</h3>${(section.rows||[]).map(row=>`<div class="report-table"><table><tbody>${Object.entries(row).filter(([key,value])=>value!==''&&value!==null&&value!==undefined).map(([key,value])=>`<tr><th>${esc(key)}</th><td>${esc(reviewDisplay_(value))}</td></tr>`).join('')}</tbody></table></div>`).join('')}`;dialog.querySelector('#reviewDocuments').before(block)}
  for(const doc of detail.documents||[]){try{const url=new URL(doc.url);if(url.protocol!=='https:')continue;const link=document.createElement('a');link.href=url.href;link.target='_blank';link.rel='noopener';link.textContent=doc.name||'مستند';dialog.querySelector('#reviewDocuments').append(link,document.createElement('br'))}catch(ignore){}}
  const close=()=>{dialog.close();dialog.remove()};dialog.querySelector('#reviewClose').onclick=close;
  dialog.querySelector('#reviewEdit')?.addEventListener('click',()=>{
    const editing=detail.editEntity?openMasterReviewEditor_(detail.editEntity,detail.approval['معرف السجل'],()=>{close();openApprovalDetails_(id).catch(fail)}):openTransactionCorrection_(detail.approval['معرف السجل'],{onSaved:close});
    editing.catch(error=>dialog.querySelector('#reviewResult').textContent=error.message);
  });
  dialog.querySelectorAll('[data-review-decision]').forEach(button=>button.onclick=async()=>{
    const decision=button.dataset.reviewDecision,notes=dialog.querySelector('#reviewNote').value;
    if(decision!=='APPROVE'&&!notes.trim()){dialog.querySelector('#reviewResult').textContent=state.lang==='ar'?'اكتب المطلوب تصحيحه أو سبب الرفض':'Describe the correction or rejection reason';return}
    dialog.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{const r=await api('approval.decide',{id,decision,notes,reviewToken:detail.reviewToken});if(!r?.ok)throw new Error(msg(r));close();state.loadedAt={};await load();render()}catch(error){dialog.querySelector('#reviewResult').textContent=error.message;dialog.querySelectorAll('button').forEach(b=>b.disabled=false)}
  });
  const heading=dialog.querySelector('h2'),toolbar=document.createElement('section');toolbar.className='review-toolbar';toolbar.style.cssText='position:sticky;top:0;background:white;z-index:2;padding:10px 0;border-bottom:1px solid #d7e7e3';toolbar.append(dialog.querySelector('.actions'),dialog.querySelector('label.field'),dialog.querySelector('#reviewResult'));heading.after(toolbar);
  document.body.append(dialog);dialog.showModal();
}
document.addEventListener('click',event=>{const button=event.target.closest('.approval-detail-open');if(!button)return;event.preventDefault();openApprovalDetails_(button.dataset.id).catch(fail)});

async function openTransactionCancellationDialog_(edit,parentDialog){
  const response=await api('transaction.cancelPreview',{id:edit.id});if(!response?.ok)throw new Error(msg(response));const p=response.data,ar=state.lang==='ar';
  const dialog=document.createElement('dialog');dialog.className='panel';dialog.style.cssText='width:min(620px,94vw);max-height:90vh;overflow:auto';
  dialog.innerHTML=`<form id="transactionCancellation"><h2>${ar?'إلغاء / عكس الحركة':'Cancel / reverse transaction'}</h2><div class="notice warning"><strong>${esc(p.description||p.type)}</strong><br>${esc(p.date)} · ${money(p.amount)}${p.project?` · ${esc(p.project)}`:''}<br>${p.bankImpact?(ar?'سيُعكس أثر الحساب البنكي/الخزنة المرتبط بالحركة.':'The linked bank/cash effect will be reversed.'):(ar?'لا يوجد حساب بنكي أو خزنة مرتبطان بهذه الحركة؛ لن يتغير رصيد بنك بسبب الإلغاء.':'No bank or cash account is linked; cancellation will not change a bank balance.')}</div><label class="field">${ar?'سبب الإلغاء «إلزامي ويُحفظ في سجل المراجعة»':'Cancellation reason (required and audited)'}<textarea name="reason" required minlength="5"></textarea></label><label class="check-line"><input name="confirmed" type="checkbox" required><span>${ar?'أؤكد الإلغاء مع الاحتفاظ بالحركة الأصلية وإنشاء القيد العكسي.':'I confirm cancellation while retaining the original transaction and creating a reversing entry.'}</span></label><output class="notice" role="status"></output><div class="actions"><button type="submit" class="danger">${ar?'تأكيد الإلغاء':'Confirm cancellation'}</button><button type="button" id="closeTransactionCancellation">${ar?'رجوع':'Back'}</button></div></form>`;
  const form=dialog.querySelector('form');form.onsubmit=async event=>{event.preventDefault();const button=form.querySelector('[type=submit]');button.disabled=true;try{const r=await api('transaction.cancel',{id:p.id,version:p.version,reason:form.elements.reason.value,confirmed:form.elements.confirmed.checked});if(!r?.ok)throw new Error(msg(r));dialog.close();dialog.remove();if(parentDialog?.open){parentDialog.close();parentDialog.remove()}state.loadedAt={};await load();state.notice={type:'ok',text:ar?'تم إلغاء الحركة وحفظ أثرها العكسي وسجل القرار.':'Transaction cancelled with its reversing entry and decision log.'};render()}catch(error){form.querySelector('output').textContent=error.message;button.disabled=false}};
  form.querySelector('#closeTransactionCancellation').onclick=()=>{dialog.close();dialog.remove()};document.body.append(dialog);dialog.showModal();
}

async function openTransactionCorrection_(id,options={}){
  const response=await api('transaction.editable',{id});if(!response.ok)throw new Error(msg(response));const edit=response.data;
  const dialog=document.createElement('dialog');dialog.className='panel';dialog.style.cssText='width:min(900px,95vw);max-height:90vh;overflow:auto';
  const form=document.createElement('form');form.innerHTML=`<h2>${state.lang==='ar'?'تعديل الحركة':'Edit transaction'}</h2><p>${state.lang==='ar'?'يُحفظ التصحيح مع أثره المحاسبي وسجل التعديلات.':'Changes are saved with their accounting adjustment and audit history.'}</p><div class="form-grid"></div><label class="field">${state.lang==='ar'?'سبب التعديل':'Correction reason'}<input name="reason" required></label>${edit.legacyMigration?`<details class="panel historical-correction"><summary>${state.lang==='ar'?'تصحيح حركة تاريخية مرحّلة':'Migrated historical correction'}</summary><p>${state.lang==='ar'?'تعديل الملاحظة أو المورد أو التاريخ لا ينشئ حركة بنك جديدة. إذا عدّلت المبلغ في توزيع تاريخي متعدد، فعّل الإقرار التالي: سيُعاد احتساب أثره داخل رصيد الترحيل مع حفظ سجل المراجعة.':'Changing notes, supplier or date does not create a new bank movement. If you change an amount with a multi-part historic allocation, enable the declaration below: its impact is restated in the migrated opening balance with an audit record.'}</p><label class="check-line"><input type="checkbox" name="historicalOverride"><span>${state.lang==='ar'?'أقر أنني مدير مالي/مالك مخول وأتحمل مسؤولية التصحيح التاريخي المالي بعد مراجعة أثره.':'I confirm that I am an authorised financial manager/owner and accept responsibility for the exceptional historical financial correction after reviewing its impact.'}</span></label></details>`:''}<div class="notice" id="correctionNotice"></div><button type="submit">${state.lang==='ar'?'تأكيد وحفظ':'Confirm and save'}</button>${edit.record.type==='PROJECT_EXPENSE'?`<button type="button" id="openDuplicateCancellation">${state.lang==='ar'?'إلغاء كتسجيل مكرر':'Cancel as duplicate'}</button>`:''}<button type="button" id="cancelCorrection">${state.lang==='ar'?'إغلاق':'Close'}</button>`;
  const relations=correctionRelations_;
  const numeric=new Set(['amount','exchangeRate','quantity','markupRate','taxRate']);const booleans=new Set(['alignDesignClassification','siteSaleReclassification','directClientPayment','chargeClient','companyBears','taxable']);
  for(const [key,labelText]of Object.entries(edit.fields)){
    const label=document.createElement('label');label.className='field';label.textContent=labelText;let input;
    if(relations[key]){const [list,idField]=relations[key];input=document.createElement('select');const blank=document.createElement('option');blank.value='';input.append(blank);for(const row of edit.lookups[list]||[]){const option=document.createElement('option');option.value=row[idField];option.textContent=row['الاسم العربي']||row['الاسم الإنجليزي']||row[idField];input.append(option)}input.value=edit.record[key]||''}
    else if(key==='paymentMethod'||key==='taxInputMode'){input=document.createElement('select');const values=key==='paymentMethod'?[['','—'],['CASH','نقدي'],['BANK_TRANSFER','تحويل بنكي'],['CHEQUE','شيك']]:[['','—'],['INCLUSIVE','شامل الضريبة'],['EXCLUSIVE','غير شامل الضريبة']];for(const [value,text]of values){const option=document.createElement('option');option.value=value;option.textContent=text;input.append(option)}input.value=edit.record[key]||''}
    else {input=document.createElement('input');input.type=booleans.has(key)?'checkbox':numeric.has(key)?'number':/Date$/.test(key)&&/^\d{4}-\d{2}-\d{2}$/.test(edit.record[key])?'date':'text';if(input.type==='checkbox')input.checked=[true,1,'true','TRUE','1'].includes(edit.record[key]);else input.value=edit.record[key]??'';if(numeric.has(key))input.step='any'}
    if(input.tagName==='SELECT'&&edit.record[key]&&!Array.from(input.options).some(x=>String(x.value)===String(edit.record[key]))){const option=document.createElement('option');option.value=edit.record[key];option.textContent=edit.record[key]==='SUPPLIER_CREDIT'?(state.lang==='ar'?'رصيد دائن عند المورد':'Supplier credit'):String(edit.record[key]);input.append(option);input.value=edit.record[key];}
    input.name=key;label.dataset.editField=key;if(key==='amount'){input.required=true;input.min='0.01'}if(edit.record.editLocks?.fields?.includes(key))input.disabled=true;if(key==='directClientPayment'){label.className='field check-line direct-client-edit-field';label.textContent='';const caption=document.createElement('span');caption.textContent=state.lang==='ar'?'مباشر من العميل':'Paid directly by client';label.append(input,caption)}else label.append(input);form.querySelector('.form-grid').append(label);
  }
  const directField=form.querySelector('[data-edit-field="directClientPayment"]'),amountField=form.querySelector('[data-edit-field="amount"]');if(directField&&amountField)amountField.after(directField);
  if(form.elements.siteSaleReclassification){const toggle=form.elements.siteSaleReclassification,host=form.querySelector('[data-edit-field="saleMeta"]'),fields=host?.querySelector('[data-site-sale-fields]'),metadata=form.elements.saleMeta;toggle.addEventListener('change',()=>{if(!host||!fields||!metadata)return;host.hidden=!toggle.checked;host.style.display=toggle.checked?'':'none';metadata.disabled=!toggle.checked;SiteSaleFields.refresh(fields,toggle.checked);if(!toggle.checked)metadata.value=edit.record.saleMeta||'';const source=form.elements.sourceAccountId,target=form.elements.targetAccountId;if(source)source.disabled=toggle.checked;if(target){target.required=toggle.checked;if(toggle.checked&&!target.value)target.value=source?.value||'';const advanced=target.closest('details');if(toggle.checked&&advanced)advanced.open=true;}metadata.dispatchEvent(new Event('input',{bubbles:true}));});}
  bindCorrectionReferences_(form,edit);
  const initial=new Map([...form.elements].filter(x=>x.name&&x.name!=='reason').map(x=>[x.name,x.type==='checkbox'?x.checked:x.value]));
  const syncDirectPaymentEdit_=()=>{const direct=form.elements.directClientPayment?.checked===true;for(const name of ['sourceAccountId','targetAccountId','paymentMethod'])if(form.elements[name])form.elements[name].disabled=direct;if(direct){if(form.elements.sourceAccountId)form.elements.sourceAccountId.value='';if(form.elements.targetAccountId)form.elements.targetAccountId.value='';if(form.elements.paymentMethod)form.elements.paymentMethod.value='DIRECT_CLIENT';if(form.elements.chargeClient)form.elements.chargeClient.checked=true;if(form.elements.companyBears)form.elements.companyBears.checked=false}};
  form.elements.directClientPayment?.addEventListener('change',syncDirectPaymentEdit_);syncDirectPaymentEdit_();
  if(edit.record.editLocks?.note)form.querySelector('#correctionNotice').textContent=state.lang==='ar'?edit.record.editLocks.note:'Source-linked accounting fields are protected. Changing a return amount recalculates its original tax and markup automatically.';
  form.elements.paymentMethod?.addEventListener('change',()=>{const method=form.elements.paymentMethod.value;if(method==='CASH'){for(const name of ['sourceAccountId','targetAccountId'])if(form.elements[name])form.elements[name].value=''}const incoming=['CUSTOMER_RECEIPT','EMPLOYEE_LOAN_REPAYMENT','PARTNER_DEPOSIT','BANK_INTEREST','OTHER_INCOME','PURCHASE_RETURN_CASH','SITE_MATERIAL_SALE'].includes(edit.record.type);if(form.elements.sourceAccountId)form.elements.sourceAccountId.required=['BANK_TRANSFER','CHEQUE'].includes(method)&&!incoming;if(form.elements.targetAccountId)form.elements.targetAccountId.required=['BANK_TRANSFER','CHEQUE'].includes(method)&&incoming});
  const requestKey=crypto.randomUUID();form.onsubmit=async event=>{event.preventDefault();const button=form.querySelector('button[type=submit]');button.disabled=true;let saved=false;try{const changes={};for(const input of form.elements){if(input.name==='historicalOverride'||!initial.has(input.name)||input.closest('[data-site-sale-fields]'))continue;const value=input.type==='checkbox'?input.checked:input.value;if(value!==initial.get(input.name))changes[input.name]=value}if(!Object.keys(changes).length)throw new Error(state.lang==='ar'?'لم تغيّر أي بيانات':'No fields changed');const reason=form.elements.reason.value,currentView=state.view,projectId=state.data.reportProjectId,reportMode=state.data.reportMode;const r=await api('transaction.correct',{id:edit.id,version:edit.version,changes,reason,historicalOverride:form.elements.historicalOverride?.checked===true,idempotencyKey:requestKey});if(!r.ok)throw new Error(msg(r));saved=true;dialog.close();dialog.remove();options.onSaved?.();try{await load();if(projectId){const refreshed=await api('report.project',{projectId});if(!refreshed.ok)throw new Error(msg(refreshed));state.data.projectReport=refreshed.data;state.data.reportProjectId=projectId;state.data.reportMode=reportMode;}}catch(refreshError){state.notice={type:'error',text:state.lang==='ar'?'تم حفظ التصحيح، لكن تعذر تحديث العرض الآن. أعد فتح التقرير للتحقق.':'Correction saved, but the view could not refresh. Reopen the report to verify.'};}state.view=currentView;render()}catch(error){if(saved){state.notice={type:'error',text:state.lang==='ar'?'تم حفظ التصحيح. أعد فتح التقرير للتحقق من تحديثه.':'Correction saved. Reopen the report to verify the refreshed view.'};state.view=state.view||'reports';dialog.close();dialog.remove();render();}else{form.querySelector('#correctionNotice').textContent=error.message;button.disabled=false}}};
  const cancelButton=document.createElement('button');cancelButton.type='button';cancelButton.className='danger';cancelButton.textContent=state.lang==='ar'?'إلغاء / عكس الحركة':'Cancel / reverse transaction';cancelButton.onclick=()=>openTransactionCancellationDialog_(edit,dialog);form.querySelector('#cancelCorrection').before(cancelButton);
  form.querySelector('#cancelCorrection').onclick=()=>{dialog.close();dialog.remove()};dialog.append(form);document.body.append(dialog);dialog.showModal();
  form.querySelector('#openDuplicateCancellation')?.addEventListener('click',()=>openDuplicateCancellationDialog_(edit.id,dialog));
}
document.addEventListener('click',event=>{const button=event.target.closest('.transaction-correct');if(!button)return;event.preventDefault();openTransactionCorrection_(button.dataset.id).catch(fail)});

// Guided transaction correction: show the business meaning first, keep
// advanced fields available without overwhelming the operator, and never ask
// the operator to copy internal transaction identifiers for cancellation.
const correctionRelations_=Object.freeze({projectId:['projects','معرف المشروع'],clientId:['clients','معرف العميل'],partyId:['parties','معرف الطرف'],employeeId:['employees','معرف الموظف'],agreementId:['agreements','معرف الاتفاق'],expenseItemId:['expenseItems','معرف بند المصروف'],finishItemId:['finishItems','معرف البند'],sourceAccountId:['cashAccounts','معرف الحساب النقدي'],targetAccountId:['cashAccounts','معرف الحساب النقدي']});
function correctionLookupLabel_(edit,key,value){const relation=correctionRelations_[key];if(!relation)return value||'—';if(!value)return '—';const row=(edit.lookups?.[relation[0]]||[]).find(x=>String(x[relation[1]])===String(value));return row?referenceName_(row,edit.lookups,relation[0]):referenceMissingLabel_(relation[0],true);}
function correctionCaption_(key,fallback){const ar=state.lang==='ar',labels={projectId:['المشروع','Project'],clientId:['العميل','Client'],partyId:['المورد أو المقاول','Supplier or contractor'],employeeId:['الموظف','Employee'],agreementId:['الاتفاق','Agreement'],finishItemId:['بند الأعمال','Work item'],expenseItemId:['بند المصروف','Expense item'],sourceAccountId:['حساب الدفع','Payment account'],targetAccountId:['حساب الاستلام','Receiving account'],documentId:['المرفق','Attachment']};return labels[key]?.[ar?0:1]||fallback;}
function bindCorrectionReferences_(form,edit){
  const get=key=>form.elements.namedItem(key),agreement=get('agreementId');if(!agreement)return;
  const contextHint=document.createElement('small');contextHint.className='field-help correction-reference-context';contextHint.setAttribute('aria-live','polite');agreement.closest('label').append(contextHint);
  const compatible=a=>String(a['معرف المشروع']||'')===String(get('projectId')?.value||'')&&String(a['معرف الطرف']||'')===String(get('partyId')?.value||'');
  const changedContext=()=>['projectId','partyId'].some(key=>String(get(key)?.value||'')!==String(edit.record[key]||''));
  const refresh=()=>{const selected=agreement.value,records=edit.lookups.agreements||[],allowed=records.filter(a=>a['الحالة']==='ACTIVE'&&compatible(a));agreement.replaceChildren(new Option(state.lang==='ar'?'بدون اختيار':'No selection',''));for(const a of allowed)agreement.append(new Option(referenceName_(a,edit.lookups,'agreements'),a['معرف الاتفاق']));if(selected&&![...agreement.options].some(o=>o.value===selected)){const record=records.find(a=>String(a['معرف الاتفاق'])===String(selected));agreement.append(new Option(record?referenceName_(record,edit.lookups,'agreements')+' — '+(state.lang==='ar'?'الربط الحالي':'Current link'):referenceMissingLabel_('agreements',true),selected));}agreement.value=selected;const record=records.find(a=>String(a['معرف الاتفاق'])===String(selected)),preserved=selected===String(edit.record.agreementId||'')&&!changedContext(),valid=!selected||preserved||record?.['الحالة']==='ACTIVE'&&compatible(record);contextHint.textContent=selected?(record?referenceName_(record,edit.lookups,'agreements'):referenceMissingLabel_('agreements',true)):'';agreement.setCustomValidity(valid?'':state.lang==='ar'?'اختر اتفاقًا يخص المشروع والمقاول الحاليين، أو أزل الربط.':'Choose an agreement for the current project and contractor, or clear the link.');};
  for(const key of ['projectId','partyId','agreementId'])get(key)?.addEventListener('change',refresh);refresh();
}
function correctionMovementName_(type,ar=true){const names={SITE_MATERIAL_SALE:['بيع خامات الموقع','Site material sale'],PROJECT_EXPENSE:['مصروف مشروع / دفع مورد أو مقاول','Project expense'],CUSTOMER_RECEIPT:['تحصيل من العميل','Customer receipt'],CUSTOMER_DIRECT_PAYMENT:['دفع مباشر من العميل','Direct client payment'],OPERATING_EXPENSE:['مصروف تشغيلي','Operating expense'],INTERNAL_TRANSFER:['تحويل داخلي','Internal transfer'],BANK_FEE:['رسوم بنكية','Bank fee'],PARTNER_WITHDRAWAL:['مسحوبات شريك','Partner withdrawal'],PARTNER_DEPOSIT:['إيداع شريك','Partner deposit'],EMPLOYEE_LOAN:['سلفة موظف','Employee loan'],EMPLOYEE_LOAN_REPAYMENT:['سداد سلفة','Loan repayment'],PAYROLL_PAYMENT:['دفع رواتب','Payroll payment'],FIXED_ASSET_PURCHASE:['شراء أصل ثابت','Fixed asset purchase']};return (names[type]||[type,type])[ar?0:1]}
function correctionFieldPlan_(edit){
  const type=String(edit.record.type||''),core=new Set(['transactionDate','amount','currency','description','notes','reference']),classification=new Set(['designDirection','alignDesignClassification','siteSaleReclassification','saleMeta','projectId','clientId','partyId','employeeId','finishItemId','expenseItemId','expenseGroup','expenseSubcategory','stage','agreementId']),payment=new Set(['directClientPayment','paymentMethod','sourceAccountId','targetAccountId']),accounting=new Set(['chargeClient','companyBears','markupRate','taxable','taxRate','taxInputMode','taxInvoiceNumber','executionDate']),support=new Set(['quantity','unit','documentId','exchangeRate']);
  const relevant={PROJECT_EXPENSE:['designDirection','siteSaleReclassification','saleMeta','projectId','clientId','partyId','finishItemId','agreementId','chargeClient','companyBears','markupRate','paymentMethod','sourceAccountId','taxable'],CUSTOMER_RECEIPT:['designDirection','alignDesignClassification','siteSaleReclassification','saleMeta','projectId','clientId','finishItemId','paymentMethod','targetAccountId'],CUSTOMER_DIRECT_PAYMENT:['projectId','clientId','partyId','finishItemId','directClientPayment','chargeClient'],OPERATING_EXPENSE:['expenseItemId','expenseGroup','expenseSubcategory','paymentMethod','sourceAccountId','taxable'],INTERNAL_TRANSFER:['paymentMethod','sourceAccountId','targetAccountId'],EMPLOYEE_LOAN:['employeeId','paymentMethod','sourceAccountId'],EMPLOYEE_LOAN_REPAYMENT:['employeeId','paymentMethod','targetAccountId'],PARTNER_WITHDRAWAL:['employeeId','paymentMethod','sourceAccountId'],PARTNER_DEPOSIT:['employeeId','paymentMethod','targetAccountId'],BANK_FEE:['expenseItemId','sourceAccountId'],PAYROLL_PAYMENT:['employeeId','sourceAccountId'],FIXED_ASSET_PURCHASE:['partyId','sourceAccountId','taxable']}[type]||[];
  const shown=new Set([...core,...relevant,...Object.keys(edit.record).filter(key=>edit.record[key]!==''&&edit.record[key]!==null&&edit.record[key]!==undefined&&edit.record[key]!==false)]);
  if(edit.fields.siteSaleReclassification){shown.add('siteSaleReclassification');shown.add('saleMeta');}
  const groups=[['essential',state.lang==='ar'?'البيانات الأساسية':'Essential details',core],['classification',state.lang==='ar'?'المشروع والتصنيف والأطراف':'Project, classification and parties',classification],['payment',state.lang==='ar'?'الدفع والحسابات':'Payment and accounts',payment],['accounting',state.lang==='ar'?'تحميل التكلفة والضريبة':'Cost allocation and tax',accounting],['support',state.lang==='ar'?'تفاصيل مساندة':'Supporting details',support]];
  return {groups,shown,advanced:Object.keys(edit.fields).filter(key=>!shown.has(key))};
}
function correctionInput_(edit,key,labelText){
 if(key==='saleMeta'){
  const host=document.createElement('div');host.className='field field-wide correction-field';host.dataset.editField=key;host.innerHTML=SiteSaleFields.html(state.lang==='ar');const fields=host.querySelector('[data-site-sale-fields]'),hidden=document.createElement('input');hidden.type='hidden';hidden.name='saleMeta';hidden.value=edit.record.saleMeta||'';SiteSaleFields.hydrate(fields,hidden.value||'{}');if(edit.record.type!=='SITE_MATERIAL_SALE'){host.hidden=true;host.style.display='none';hidden.disabled=true;SiteSaleFields.refresh(fields,false);}host.append(hidden);fields.addEventListener('change',()=>{SiteSaleFields.refresh(fields,true);hidden.value=JSON.stringify(SiteSaleFields.read(fields));hidden.dispatchEvent(new Event('input',{bubbles:true}));});return host;
 }

  const relations=correctionRelations_,numeric=new Set(['amount','exchangeRate','quantity','markupRate','taxRate']),booleans=new Set(['alignDesignClassification','siteSaleReclassification','directClientPayment','chargeClient','companyBears','taxable']);
  const label=document.createElement('label');label.className='field correction-field';label.dataset.editField=key;const caption=document.createElement('span');caption.className='correction-field-label';caption.textContent=correctionCaption_(key,labelText);let input;
  if(key==='designDirection'){input=document.createElement('select');for(const [value,text]of [['','اختر اتجاه التصميم'],['CLIENT_RECEIPT','دفعة تصميم من العميل — إيراد بدون نسبة'],['EXTERNAL_PAYMENT','تصميم خارجي — مدفوع لمصمم']])input.append(new Option(text,value));input.value=edit.record[key]||'';}
  else if(relations[key]){const [list,idField]=relations[key];input=document.createElement('select');input.append(new Option(state.lang==='ar'?'بدون اختيار':'No selection',''));for(const row of edit.lookups[list]||[])input.append(new Option(referenceName_(row,edit.lookups,list),row[idField]));input.value=edit.record[key]||''}
  else if(key==='paymentMethod'||key==='taxInputMode'){input=document.createElement('select');const values=key==='paymentMethod'?[['','—'],['CASH',state.lang==='ar'?'نقدي':'Cash'],['BANK_TRANSFER',state.lang==='ar'?'تحويل بنكي':'Bank transfer'],['CHEQUE',state.lang==='ar'?'شيك':'Cheque'],['DIRECT_CLIENT',state.lang==='ar'?'مباشر من العميل':'Direct from client'],['SUPPLIER_CREDIT',state.lang==='ar'?'رصيد دائن عند المورد':'Supplier credit']]:[['','—'],['INCLUSIVE',state.lang==='ar'?'شامل الضريبة':'Tax inclusive'],['EXCLUSIVE',state.lang==='ar'?'غير شامل الضريبة':'Tax exclusive']];for(const [value,text]of values)input.append(new Option(text,value));input.value=edit.record[key]||''}
  else if(key==='description'||key==='notes'){input=document.createElement('textarea');input.rows=key==='description'?2:3;input.value=edit.record[key]??''}
  else {input=document.createElement('input');input.type=booleans.has(key)?'checkbox':numeric.has(key)?'number':/Date$/.test(key)?'date':'text';if(input.type==='checkbox')input.checked=[true,1,'true','TRUE','1'].includes(edit.record[key]);else input.value=edit.record[key]??'';if(numeric.has(key))input.step='any'}
  if(input.tagName==='SELECT'&&edit.record[key]&&!Array.from(input.options).some(x=>String(x.value)===String(edit.record[key]))){input.append(new Option(referenceMissingLabel_(relations[key]?.[0],true),edit.record[key]));input.value=edit.record[key]}
  input.name=key;if(key==='amount'){input.required=true;input.min='0.01'}if(edit.record.editLocks?.fields?.includes(key))input.disabled=true;
  if(booleans.has(key)){label.classList.add('check-line','correction-check');label.append(input,caption)}else label.append(caption,input);return label;
}
function correctionReasonControl_(preset=''){
  const ar=state.lang==='ar';return `<section class="correction-reason"><label class="field"><span>${ar?'سبب التعديل — سيظهر في سجل المراجعة':'Correction reason — saved in the audit log'}</span><select name="reasonPreset"><option value="">${ar?'اختر السبب':'Choose a reason'}</option><option value="تصحيح المشروع أو العميل">${ar?'المشروع أو العميل غير صحيح':'Wrong project or client'}</option><option value="تصحيح المورد أو المقاول">${ar?'المورد أو المقاول غير صحيح':'Wrong supplier or contractor'}</option><option value="تصحيح البند أو التصنيف">${ar?'البند أو التصنيف غير صحيح':'Wrong item or classification'}</option><option value="تصحيح المبلغ">${ar?'المبلغ غير صحيح':'Wrong amount'}</option><option value="تصحيح حساب أو طريقة الدفع">${ar?'الحساب أو طريقة الدفع غير صحيحة':'Wrong account or payment method'}</option><option value="إلغاء حركة مكررة">${ar?'حركة مكررة':'Duplicate movement'}</option><option value="سبب آخر">${ar?'سبب آخر':'Other reason'}</option></select></label><label class="field"><span>${ar?'السبب التفصيلي':'Detailed reason'}</span><input name="reason" required minlength="5" value="${esc(preset)}" placeholder="${ar?'اكتب باختصار ما الذي كان خطأ وما الذي تم تصحيحه':'Briefly describe what was wrong and what changed'}"></label></section>`;
}
openTransactionCancellationDialog_=async function(edit,parentDialog,mode='general'){
  const response=await api('transaction.cancelPreview',{id:edit.id});if(!response?.ok)throw new Error(msg(response));const p=response.data,ar=state.lang==='ar',duplicate=mode==='duplicate';
  const dialog=document.createElement('dialog');dialog.className='panel correction-dialog cancellation-dialog';
  const similar=(p.similar||[]).map(x=>`<article><b>${esc(x.date)} · ${money(x.amount)}</b><span>${esc(x.description||'—')}${x.finishItem?` · ${esc(x.finishItem)}`:''}</span></article>`).join('');
  dialog.innerHTML=`<form id="transactionCancellation"><header class="correction-dialog-head"><div><small>${duplicate?(ar?'إلغاء تسجيل مكرر':'Cancel duplicate entry'):(ar?'إلغاء حركة مالية':'Cancel financial movement')}</small><h2>${ar?'راجع الحركة التي سيُلغى أثرها':'Review the movement being cancelled'}</h2></div><button type="button" class="dialog-x" aria-label="${ar?'إغلاق':'Close'}">×</button></header><section class="cancellation-target"><span>${ar?'سيتم إلغاء هذه الحركة فقط':'Only this movement will be cancelled'}</span><strong>${money(p.amount)}</strong><div>${esc(p.date)} · ${esc(correctionMovementName_(p.type,ar))}</div><p>${esc(p.description||'—')}</p><dl><div><dt>${ar?'المشروع':'Project'}</dt><dd>${esc(p.project||'—')}</dd></div><div><dt>${ar?'الطرف':'Party'}</dt><dd>${esc(p.party||p.client||'—')}</dd></div><div><dt>${ar?'البند':'Item'}</dt><dd>${esc(p.finishItem||'—')}</dd></div></dl></section>${similar?`<section class="similar-movements"><h3>${ar?'حركات مشابهة ستظل موجودة ولن تتغير':'Similar movements that will remain unchanged'}</h3>${similar}</section>`:''}<div class="notice warning">${p.bankImpact?(ar?'سيُنشئ النظام قيدًا عكسيًا ويعكس أثر الحساب المرتبط، مع الاحتفاظ بالحركة وسجل القرار.':'The system will create a reversing entry and reverse the linked account effect while retaining the transaction and audit trail.'):(ar?'سيُنشئ النظام قيدًا عكسيًا ويحفظ الحركة وسجل القرار. لا يوجد بنك أو خزنة مرتبطان بها.':'The system will create a reversing entry and retain the audit trail. No bank or cash account is linked.')}</div>${correctionReasonControl_(duplicate?'إلغاء الحركة المحددة لأنها تسجيل مكرر؛ الإبقاء على الحركة الصحيحة الأخرى.':'')}<label class="check-line cancellation-confirm"><input name="confirmed" type="checkbox" required><span>${ar?'راجعت المبلغ والتاريخ والمشروع، وأؤكد إلغاء الحركة المعروضة فقط.':'I reviewed the amount, date and project and confirm cancelling only the displayed movement.'}</span></label><output class="notice" role="status"></output><footer class="correction-actions"><button type="button" class="secondary dialog-back">${ar?'رجوع للتعديل':'Back to edit'}</button><button type="submit" class="danger">${ar?'إلغاء الحركة بقيد عكسي':'Cancel with reversing entry'}</button></footer></form>`;
  const form=dialog.querySelector('form'),close=()=>{dialog.close();dialog.remove()};form.querySelector('.dialog-x').onclick=close;form.querySelector('.dialog-back').onclick=close;form.elements.reasonPreset.onchange=()=>{if(form.elements.reasonPreset.value!=='سبب آخر')form.elements.reason.value=form.elements.reasonPreset.value};
  form.onsubmit=async event=>{event.preventDefault();if(!form.reportValidity())return;const button=form.querySelector('[type=submit]');button.disabled=true;try{const r=await api('transaction.cancel',{id:p.id,version:p.version,reason:form.elements.reason.value.trim(),confirmed:form.elements.confirmed.checked});if(!r?.ok)throw new Error(msg(r));close();if(parentDialog?.open){parentDialog.close();parentDialog.remove()}state.loadedAt={};await load();state.notice={type:'ok',text:ar?'تم إلغاء الحركة المحددة فقط وإنشاء القيد العكسي وتحديث الأرصدة.':'Only the selected movement was cancelled; balances were refreshed.'};render()}catch(error){form.querySelector('output').textContent=error.message;button.disabled=false}};
  document.body.append(dialog);dialog.showModal();
};
openTransactionCorrection_=async function(id,options={}){
  const response=await api('transaction.editable',{id});if(!response.ok)throw new Error(msg(response));const edit=response.data,ar=state.lang==='ar',plan=correctionFieldPlan_(edit),dialog=document.createElement('dialog');dialog.className='panel correction-dialog';
  const form=document.createElement('form'),project=correctionLookupLabel_(edit,'projectId',edit.record.projectId),party=edit.record.partyId?correctionLookupLabel_(edit,'partyId',edit.record.partyId):correctionLookupLabel_(edit,'clientId',edit.record.clientId),item=correctionLookupLabel_(edit,'finishItemId',edit.record.finishItemId);
  form.innerHTML=`<header class="correction-dialog-head"><div><small>${ar?'مراجعة وتصحيح حركة مسجلة':'Review and correct a recorded movement'}</small><h2>${esc(correctionMovementName_(edit.record.type,ar))}</h2></div><button type="button" class="dialog-x" aria-label="${ar?'إغلاق':'Close'}">×</button></header><section class="correction-summary"><article><span>${ar?'المبلغ الحالي':'Current amount'}</span><strong>${money(edit.record.amount)}</strong></article><article><span>${ar?'التاريخ':'Date'}</span><strong>${esc(edit.record.transactionDate||'—')}</strong></article><article><span>${ar?'المشروع':'Project'}</span><strong>${esc(project)}</strong></article><article><span>${ar?'الطرف / العميل':'Party / client'}</span><strong>${esc(party)}</strong></article><article><span>${ar?'البند':'Item'}</span><strong>${esc(item)}</strong></article><article><span>${ar?'الحالة':'Status'}</span><strong>${esc(edit.status||'—')}</strong></article></section><p class="correction-guidance">${ar?'عدّل الخانات المطلوبة فقط. أي تغيير مالي يُحفظ بقيد تصحيح وسجل مراجعة، ولا تُحذف الحركة الأصلية.':'Change only what is needed. Financial changes create an audited correction entry; the original history is retained.'}</p><div class="correction-sections"></div>${edit.legacyMigration?`<details class="correction-advanced historical-correction"><summary>${ar?'حركة تاريخية مرحّلة — ضوابط إضافية':'Migrated historical movement — extra controls'}</summary><p>${ar?'تغيير المبلغ في توزيع تاريخي متعدد يحتاج إقرار المدير المالي بعد مراجعة الأثر.':'Changing a multi-part migrated amount requires financial-manager confirmation.'}</p><label class="check-line"><input type="checkbox" name="historicalOverride"><span>${ar?'أقر بمراجعة أثر التصحيح التاريخي':'I confirm review of the historical correction impact'}</span></label></details>`:''}${correctionReasonControl_()}<div class="correction-change-status"><b data-change-count>0</b><span>${ar?'خانات تم تعديلها':'fields changed'}</span></div><div class="notice" id="correctionNotice" role="status"></div><footer class="correction-actions"><button type="button" class="secondary dialog-close">${ar?'إغلاق':'Close'}</button><button type="button" class="danger duplicate-cancel">${ar?'إلغاء كتسجيل مكرر':'Cancel as duplicate'}</button><button type="button" class="danger general-cancel">${ar?'إلغاء / عكس الحركة':'Cancel / reverse'}</button><button type="submit" class="primary" disabled>${ar?'حفظ التصحيح':'Save correction'}</button></footer>`;
  const sections=form.querySelector('.correction-sections');for(const [group,title,keys]of plan.groups){const fields=[...keys].filter(key=>plan.shown.has(key)&&edit.fields[key]);if(!fields.length)continue;const section=document.createElement('section');section.className='correction-section';section.innerHTML=`<h3>${esc(title)}</h3><div class="form-grid"></div>`;for(const key of fields)section.querySelector('.form-grid').append(correctionInput_(edit,key,edit.fields[key]));sections.append(section)}
  if(plan.advanced.length){const advanced=document.createElement('details');advanced.className='correction-advanced';advanced.innerHTML=`<summary>${ar?'إظهار خانات إضافية غير مستخدمة حاليًا':'Show additional unused fields'}</summary><div class="form-grid"></div>`;for(const key of plan.advanced)advanced.querySelector('.form-grid').append(correctionInput_(edit,key,edit.fields[key]));sections.append(advanced)}
  if(form.elements.siteSaleReclassification){const toggle=form.elements.siteSaleReclassification,host=form.querySelector('[data-edit-field="saleMeta"]'),fields=host?.querySelector('[data-site-sale-fields]'),metadata=form.elements.saleMeta;toggle.addEventListener('change',()=>{if(!host||!fields||!metadata)return;host.hidden=!toggle.checked;host.style.display=toggle.checked?'':'none';metadata.disabled=!toggle.checked;SiteSaleFields.refresh(fields,toggle.checked);if(!toggle.checked)metadata.value=edit.record.saleMeta||'';const source=form.elements.sourceAccountId,target=form.elements.targetAccountId;if(source)source.disabled=toggle.checked;if(target){target.required=toggle.checked;if(toggle.checked&&!target.value)target.value=source?.value||'';const advanced=target.closest('details');if(toggle.checked&&advanced)advanced.open=true;}metadata.dispatchEvent(new Event('input',{bubbles:true}));});}
  bindCorrectionReferences_(form,edit);
  const initial=new Map([...form.elements].filter(x=>x.name&&!['reason','reasonPreset','historicalOverride','confirmed'].includes(x.name)).map(x=>[x.name,x.type==='checkbox'?x.checked:x.value]));
  const sync=()=>{let count=0;for(const input of form.elements){if(!initial.has(input.name))continue;const changed=(input.type==='checkbox'?input.checked:input.value)!==initial.get(input.name);input.closest('.correction-field')?.classList.toggle('changed',changed);if(changed)count++}form.querySelector('[data-change-count]').textContent=String(count);form.querySelector('[type=submit]').disabled=count===0||form.elements.reason.value.trim().length<5};
  form.addEventListener('input',sync);form.addEventListener('change',sync);form.elements.reasonPreset.onchange=()=>{if(form.elements.reasonPreset.value!=='سبب آخر')form.elements.reason.value=form.elements.reasonPreset.value;sync()};
  const direct=form.elements.directClientPayment;const syncDirect=()=>{const enabled=direct?.checked===true;for(const name of ['sourceAccountId','targetAccountId','paymentMethod'])if(form.elements[name])form.elements[name].disabled=enabled;if(enabled){if(form.elements.sourceAccountId)form.elements.sourceAccountId.value='';if(form.elements.targetAccountId)form.elements.targetAccountId.value='';if(form.elements.paymentMethod)form.elements.paymentMethod.value='DIRECT_CLIENT';if(form.elements.chargeClient)form.elements.chargeClient.checked=true;if(form.elements.companyBears)form.elements.companyBears.checked=false}sync()};direct?.addEventListener('change',syncDirect);syncDirect();
  if(edit.record.editLocks?.note)form.querySelector('#correctionNotice').textContent=ar?edit.record.editLocks.note:'Some source-linked accounting fields are protected.';
  form.onsubmit=async event=>{event.preventDefault();sync();if(form.querySelector('[type=submit]').disabled||!form.reportValidity())return;const button=form.querySelector('[type=submit]'),changes={};for(const input of form.elements){if(!initial.has(input.name)||input.disabled||input.closest('[data-site-sale-fields]'))continue;const value=input.type==='checkbox'?input.checked:input.value;if(value!==initial.get(input.name))changes[input.name]=value}button.disabled=true;try{const r=await api('transaction.correct',{id:edit.id,version:edit.version,changes,reason:form.elements.reason.value.trim(),historicalOverride:form.elements.historicalOverride?.checked===true,idempotencyKey:crypto.randomUUID()});if(!r.ok)throw new Error(msg(r));dialog.close();dialog.remove();options.onSaved?.();state.loadedAt={};await load();state.notice={type:'ok',text:ar?'تم حفظ التصحيح وتحديث الحركة والأرصدة.':'Correction saved and balances refreshed.'};render()}catch(error){form.querySelector('#correctionNotice').textContent=error.message;button.disabled=false}};
  const close=()=>{dialog.close();dialog.remove()};form.querySelector('.dialog-x').onclick=close;form.querySelector('.dialog-close').onclick=close;form.querySelector('.duplicate-cancel').onclick=()=>openTransactionCancellationDialog_(edit,dialog,'duplicate').catch(fail);form.querySelector('.general-cancel').onclick=()=>openTransactionCancellationDialog_(edit,dialog,'general').catch(fail);dialog.append(form);document.body.append(dialog);dialog.showModal();sync();
};

// All recorded movement types, including non-project entries, have one explicit edit entry point.
if(typeof reports==='function'){
  const reportsBeforeHistory_=reports;
  reports=function(){const html=reportsBeforeHistory_();if(!canAction('transactions','edit')&&!canAction('approvals','approve'))return html;return html+`<section class="panel" id="transactionHistory"><h2>${state.lang==='ar'?'البحث وتعديل حركة مسجلة':'Find and edit a recorded transaction'}</h2><p>${state.lang==='ar'?'يشمل حركات المشروعات والرواتب والمصروفات والتحويلات. ابحث بالوصف أو المرجع أو المبلغ، ثم افتح الحركة للتعديل.':'Includes project, payroll, expense and transfer entries. Search by description, reference or amount, then open the entry to edit.'}</p><form id="transactionHistorySearch" data-read-only-form><label class="field">${state.lang==='ar'?'بحث في الحركات':'Search transactions'}<input name="query" type="search"></label><button type="submit">${state.lang==='ar'?'عرض الحركات':'Show transactions'}</button></form><div id="transactionHistoryResults" role="status"></div></section>`};
}
async function loadTransactionHistory_(panel,page,search){
  const output=panel.querySelector('#transactionHistoryResults'),button=panel.querySelector('button[type="submit"]');button.disabled=true;output.textContent=state.lang==='ar'?'جارٍ تحميل الحركات…':'Loading transactions…';
  try{const response=await api('list',{module:'transactions',sheet:'الحركات اليومية',page,pageSize:50,search});if(!response.ok)throw new Error(msg(response));if(!panel.isConnected)return;const result=response.data;
    const name=(list,idField,id)=>{const row=(state.data[list]||[]).find(x=>String(x[idField])===String(id));return row?(row['الاسم العربي']||row['الاسم الإنجليزي']||id):id||'—'};
    output.innerHTML=`<p>${state.lang==='ar'?'إجمالي النتائج':'Total results'}: ${Number(result.total||0)} — ${state.lang==='ar'?'صفحة':'Page'} ${page}</p>${(result.items||[]).map(row=>`<article class="approval-card"><h3>${esc(name('projects','معرف المشروع',row['معرف المشروع']))} — ${money(row['المبلغ الأساسي']||row['المبلغ']||0)}</h3><p>${esc(row['الوصف']||row['ملاحظات']||'')} — ${esc(String(row['تاريخ العملية']||'').slice(0,10))}</p><p>${esc(row['المرجع']||'')}</p><button type="button" class="transaction-correct" data-id="${esc(row['معرف الحركة'])}">${state.lang==='ar'?'فتح وتعديل الحركة':'Open and edit transaction'}</button></article>`).join('')||`<p>${state.lang==='ar'?'لا توجد نتائج':'No results'}</p>`}<div class="actions"><button type="button" data-history-page="${page-1}" ${page<=1?'disabled':''}>${state.lang==='ar'?'السابق':'Previous'}</button><button type="button" data-history-page="${page+1}" ${page*50>=Number(result.total||0)?'disabled':''}>${state.lang==='ar'?'التالي':'Next'}</button></div>`;
    output.querySelectorAll('[data-history-page]').forEach(b=>b.onclick=()=>loadTransactionHistory_(panel,Number(b.dataset.historyPage),search));
  }catch(error){if(panel.isConnected)output.textContent=error.message}finally{if(button.isConnected)button.disabled=false}
}
document.addEventListener('submit',event=>{if(event.target.getAttribute('id')!=='transactionHistorySearch')return;event.preventDefault();event.stopImmediatePropagation();loadTransactionHistory_(event.target.closest('#transactionHistory'),1,event.target.elements.query.value.trim())},true);

function entityEditModule_(entity){return {client:'clients',project:'projects',party:'parties',employee:'employees',asset:'assets',cashAccount:'finance',agreement:'agreements',finishItem:'settings',expenseItem:'settings'}[entity]}
function refreshMasterReadouts_(){
  // Refresh derived tables without replacing open forms or navigating away.
  const main=document.querySelector('main');if(!main)return;
  const preview=document.createElement('div');preview.innerHTML=view();
  const current=[...main.querySelectorAll('table')],fresh=[...preview.querySelectorAll('table')];
  if(current.length===fresh.length)current.forEach((table,index)=>table.replaceWith(fresh[index]));
}
masterEditPicker_=function(entity,items){
  if(!canAction(entityEditModule_(entity),'edit'))return '';
  const idField=masterIdField_(entity),title={client:'العميل',project:'المشروع',party:'المورد / المقاول',employee:'الموظف',asset:'الأصل',cashAccount:'الحساب / الخزينة',agreement:'الاتفاق',finishItem:'بند التشطيب',expenseItem:'بند المصروف'}[entity]||entity;
  return `<div class="panel master-edit-picker"><h2>${state.lang==='ar'?'تعديل بيانات العميل أو السجل':'Edit client or record data'}</h2><label class="field">${esc(title)}<select class="master-edit-select" data-entity="${esc(entity)}"><option value=""></option>${items.map(row=>`<option value="${esc(row[idField])}">${esc(referenceName_(row))}</option>`).join('')}</select></label></div><div class="master-edit-form-host">${state.masterEdit?.entity===entity?masterEditForm_():''}</div>`;
};
masterIdField_=function(entity){return {client:'معرف العميل',project:'معرف المشروع',party:'معرف الطرف',employee:'معرف الموظف',asset:'معرف الأصل',cashAccount:'معرف الحساب النقدي',agreement:'معرف الاتفاق',finishItem:'معرف البند',expenseItem:'معرف بند المصروف'}[entity]};
masterListKey_=function(entity){return {client:'clients',project:'projects',party:'parties',employee:'employees',asset:'assets',cashAccount:'cashAccounts',agreement:'agreements',finishItem:'finishItems',expenseItem:'expenseItems'}[entity]};
const extendedEditorsView_=view;
view=function(){if(state.loading)return '';let html=extendedEditorsView_();const entities={parties:['agreement'],employees:['employee'],assets:['asset'],finance:['cashAccount'],settings:['finishItem','expenseItem']};for(const entity of entities[state.view]||[]){if(!canAction(entityEditModule_(entity),'edit'))continue;const panel=masterEditPicker_(entity,state.data[masterListKey_(entity)]||[]);if(['employees','assets'].includes(state.view)&&html.includes('</form>'))html=html.replace('</form>','</form>'+panel);else html+=panel}return html};

// Final-value edits and changes in cost are intentionally separate operations.
agreementTable=function(list){
  if(!list.length)return `<div class="empty">${t('none')}</div>`;
  const ar=state.lang==='ar',headers=ar?['الطرف / المشروع','قيمة الاتفاق الحالية','المدفوع','المتبقي من الاتفاق','الأعمال المعتمدة','المستحق حاليًا','القيمة الأصلية','التعديلات','الحالة','الكمية المتفق عليها','الكمية المعتمدة','سعر الوحدة']:['Party / project','Current agreement value','Paid','Remaining agreement value','Certified work','Currently due','Original value','Amendments','Status','Agreed quantity','Certified quantity','Unit rate'];
  return `<div class="table-wrap agreement-balances"><table><thead><tr>${headers.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${list.map(x=>{
    const adjusted=Number(x['القيمة المعدلة']??x['القيمة الأصلية']??0),paid=Number(x['إجمالي المدفوع']||0),remaining=x['المتبقي من الاتفاق']??adjusted-paid;
    return `<tr><td>${esc(agreementName(x))}</td><td>${money(adjusted)}</td><td>${money(paid)}</td><td>${money(remaining)}</td><td>${money(x['قيمة الأعمال المعتمدة']||0)}</td><td>${money(x['المستحق حاليًا']||0)}</td><td>${money(x['القيمة الأصلية']||0)}</td><td>${money(x['إجمالي التعديلات']||0)}</td><td>${esc(x['الحالة']||'')}</td><td>${esc(x['الكمية المتفق عليها']??'')}</td><td>${esc(x['الكمية المعتمدة']??'')}</td><td>${money(x['سعر الوحدة']||0)}</td></tr>`;
  }).join('')}</tbody></table></div>`;
};
const agreementAmendmentPanelBase_=agreementPanel;
agreementPanel=function(){
  const ar=state.lang==='ar',html=agreementAmendmentPanelBase_();
  return html.replace(/<form id="agreementAmend">[\s\S]*?<\/form>/,`<form id="agreementAmend"><div class="form-grid"><label class="field">${ar?'الاتفاق':'Agreement'}<select name="agreementId" required>${agreementOptions(state.data.agreements||[])}</select></label><label class="field">${ar?'طريقة التعديل':'Edit method'}<select name="mode"><option value="SET_TOTAL">${ar?'استبدال الإجمالي بقيمة نهائية':'Set final agreement total'}</option><option value="DELTA">${ar?'زيادة أو خصم من الإجمالي':'Add / deduct a change in cost'}</option></select></label><label class="field">${ar?'القيمة':'Value'}<input name="amount" type="number" step=".01" required></label><label class="field">${ar?'التاريخ «اختياري»':'Date (optional)'}<input name="date" type="date"></label><label class="field field-wide">${ar?'سبب التعديل':'Reason for change'}<input name="description" required></label></div><input name="version" type="hidden"><output class="amendment-preview" aria-live="polite"></output><button class="primary" disabled>${t('save')}</button></form>`);
};
function agreementAmendmentPreview_(form){
  const e=form.elements,ar=state.lang==='ar',out=form.querySelector('output'),button=form.querySelector('button');
  button.disabled=true;
  if(form.dataset.ready!=='true'){out.textContent=ar?'اختر اتفاقًا وانتظر تحميل قيمته الحالية':'Select an agreement and wait for its current value';return;}
  const current=Number(form.dataset.current),raw=e.namedItem('amount').value,value=Number(raw),next=e.namedItem('mode').value==='SET_TOTAL'?value:current+value,delta=next-current;
  if(raw===''||!Number.isFinite(next)||next<0||Math.abs(delta)<.005){out.textContent=ar?'أدخل قيمة صحيحة تختلف عن الإجمالي الحالي':'Enter a valid value different from the current total';return;}
  out.textContent=(ar?'الإجمالي الحالي: ':'Current total: ')+current.toLocaleString()+(ar?' — التغيير: ':' — Change: ')+delta.toLocaleString()+(ar?' — الإجمالي بعد الحفظ: ':' — Total after saving: ')+next.toLocaleString();
  button.disabled=form.dataset.saving==='true';
}
window.addEventListener('change',async event=>{
  const form=event.target.form;if(form?.getAttribute('id')!=='agreementAmend')return;
  form.dataset.requestId='';
  if(event.target.name!=='agreementId'){agreementAmendmentPreview_(form);return;}
  const id=event.target.value;form.dataset.ready='false';form.dataset.requestId='';agreementAmendmentPreview_(form);
  if(!id)return;
  try{
    const response=await api('master.editable',{entity:'agreement',id:id});
    if(!form.isConnected||form.elements.namedItem('agreementId').value!==id)return;
    if(!response?.ok)throw new Error(response?.messageAr||'Unable to load agreement');
    form.dataset.current=String(response.data.record['القيمة المعدلة']);
    form.elements.namedItem('version').value=response.data.record['الإصدار'];form.dataset.ready='true';agreementAmendmentPreview_(form);
  }catch(error){form.querySelector('output').textContent=error.message;}
},true);
window.addEventListener('input',event=>{const form=event.target.form;if(form?.getAttribute('id')==='agreementAmend'){form.dataset.requestId='';agreementAmendmentPreview_(form);}},true);
window.addEventListener('submit',async event=>{
  const form=event.target;if(form.getAttribute('id')!=='agreementAmend')return;
  event.preventDefault();event.stopImmediatePropagation();
  if(form.dataset.saving==='true')return;
  agreementAmendmentPreview_(form);if(form.querySelector('button').disabled||!form.reportValidity())return;
  const payload=obj(form);payload.version=Number(payload.version);payload.amount=Number(payload.amount);
  payload.idempotencyKey=form.dataset.requestId||(form.dataset.requestId=crypto.randomUUID());
  form.dataset.saving='true';agreementAmendmentPreview_(form);
  let failure='';
  try{await run('agreement.amend',payload)}catch(error){failure=error.message;}
  finally{form.dataset.saving='false';if(form.isConnected){agreementAmendmentPreview_(form);if(failure)form.querySelector('output').textContent=failure;}}
},true);

function workspaceOptions_(rows,key,selected){return '<option value=""></option>'+rows.map(x=>`<option value="${esc(x[key])}" ${String(x[key])===String(selected)?'selected':''}>${esc(x['الاسم العربي']||x['الاسم الإنجليزي']||x['الاسم']||x['الوصف']||x[key])}</option>`).join('');}
function dashboardWorkspace_(){
  const ar=state.lang==='ar',filter=state.dashboardFilter||{},clients=state.data.clients||[],clientNames=new Map(clients.map(x=>[String(x['معرف العميل']),`${x['الاسم العربي']||''} ${x['الاسم الإنجليزي']||''}`])),needle=String(filter.search||'').trim().toLocaleLowerCase('ar');
  const projects=(state.data.projects||[]).filter(x=>(!filter.client||String(x['معرف العميل'])===filter.client)&&(!needle||`${x['كود المشروع']||''} ${x['الاسم العربي']||''} ${x['الاسم الإنجليزي']||''} ${clientNames.get(String(x['معرف العميل']))||''}`.toLocaleLowerCase('ar').includes(needle)));
  const controls=`<section class="panel no-print dashboard-filters"><div class="dashboard-filter-heading"><div><h3>${ar?'ابحث أو صفِّ المشروعات':'Search or filter projects'}</h3><p>${ar?'البحث والعميل والمشروع يغيّرون قائمة المشروعات والأرقام فورًا. المورد يصفّي جدول الاتفاقات فقط.':'Search, client and project update project figures immediately. Supplier only filters agreements.'}</p></div><button type="button" id="dashboardFilterClear" class="secondary">${ar?'مسح الاختيارات':'Clear filters'}</button></div><div class="form-grid"><label class="field dashboard-search">${ar?'بحث بالعميل أو المشروع':'Search client or project'}<input id="dashboardSearch" type="search" value="${esc(filter.search||'')}" placeholder="${ar?'اكتب اسم العميل أو المشروع':'Type a client or project name'}"></label><label class="field">${ar?'العميل':'Client'}<select id="dashboardClient">${workspaceOptions_(clients,'معرف العميل',filter.client)}</select></label><label class="field">${ar?'المشروع':'Project'}<select id="dashboardProject">${workspaceOptions_(projects,'معرف المشروع',filter.project)}</select></label><label class="field">${ar?'المورد / المقاول «للاتفاقات»':'Supplier / contractor (agreements)'}<select id="dashboardParty">${workspaceOptions_(state.data.parties||[],'معرف الطرف',filter.party)}</select></label></div></section>`;
  let financial='';const original=state.data.projectFinancialSummary;
  if(original){
    const visible=new Set(projects.map(x=>String(x['معرف المشروع']))),keep=x=>visible.has(String(x['معرف المشروع']))&&(!filter.project||String(x['معرف المشروع'])===filter.project);
    const active=original.active.filter(keep),archived=original.archived.filter(keep),totals={};
    Object.keys(original.totals).forEach(k=>totals[k]=active.reduce((sum,x)=>sum+Number(x[k]||0),0));
    try{state.data.projectFinancialSummary={...original,active,archived,totals};financial=financialProjectDashboard_(controls+dashboardPdfButtons_("projects"));const unknown=(original.unclassified||[]).filter(keep);if(unknown.length)financial+=`<section class="panel"><h2>${ar?'مشروعات تحتاج مراجعة الحالة':'Projects with unclassified status'}</h2>${unknown.map(p=>`<p>${esc(p['الاسم العربي']||p['الاسم الإنجليزي']||p['معرف المشروع'])}</p>`).join('')}</section>`;}finally{state.data.projectFinancialSummary=original;}
  }
  const visibleProjects=new Set(projects.map(x=>String(x['معرف المشروع'])));
  const agreements=(state.data.agreements||[]).filter(x=>visibleProjects.has(String(x['معرف المشروع']))&&(!filter.project||String(x['معرف المشروع'])===filter.project)&&(!filter.party||String(x['معرف الطرف'])===filter.party)&&String(x['الحالة']).trim().toUpperCase()==='ACTIVE');
  const balances=canAction('agreements','view')?`<section class="panel"><h2>${ar?'الاتفاقات — المتفق عليه والمدفوع والمتبقي':'Agreements — agreed, paid and remaining'}</h2>${dashboardPdfButtons_("agreements")}${dashboardAgreementCards_(agreements)}</section>`:'';
  const alerts=(state.data.alerts||[]).filter(x=>String(x['الوحدة'])==='PROJECT'&&visibleProjects.has(String(x['معرف السجل']))&&(!filter.project||String(x['معرف السجل'])===filter.project));
  const alertExplanation=ar?'تظهر هذه القائمة وتُحدَّث وتختفي تلقائيًا من دون أي إجراء منك. يظهر المشروع عندما يصبح رصيد أموال العميل المتاح للتنفيذ 5,000 جنيه أو أقل؛ والرقم السالب يعني ببساطة أن دفعات العميل أقل من المبلغ الذي صُرف على المشروع حتى الآن. بعد أي حركة مالية يعيد النظام الحساب، فيتغير الرقم أو يختفي التنبيه تلقائيًا خلال دورة التحديث.':'This list appears, updates and clears automatically with no action required. A project appears when its available client execution funds reach EGP 5,000 or less; a negative value simply means the client has funded less than has been spent on the project to date. Every financial change is recalculated and reflected automatically on the next refresh cycle.';
  const integrity=state.data.dashboardIntegrity||{};
  const integrityNote=integrity.ok?`<p class="dashboard-integrity-ok">✓ ${ar?'تمت مطابقة التنبيهات لحظيًا مع أرصدة سجلات المشروعات':'Alerts were matched live against project ledger balances'} — ${esc(String(integrity.checkedAt||''))}</p>`:`<p class="dashboard-integrity-error">${ar?'تعذرت مطابقة التنبيهات مع المصدر الآن؛ لا تعتمد القائمة قبل إعادة التحميل.':'Alerts could not be reconciled to source records; reload before relying on this list.'}</p>`;
  const warnings=`<section class="panel project-alerts-panel"><div class="section-heading"><div><small>${ar?'قراءة آلية من أرصدة المشروعات الجارية':'Automatic reading from active-project balances'}</small><h2>${ar?'تنبيهات تمويل المشروعات':'Project funding alerts'}</h2></div><span>${integrity.ok===true?alerts.length:"—"}</span></div><p class="project-alerts-explanation">${alertExplanation}</p>${integrityNote}${integrity.ok===true?dashboardPdfButtons_("alerts"):""}${integrity.ok!==true?"":alerts.length?dashboardCards_(dashboardFundingGroups_(alerts,state.data)):`<div class="empty">${ar?'لا يوجد حاليًا مشروع وصل إلى حد التنبيه.':'No project currently meets the alert threshold.'}</div>`}</section>`;
  return `<h1>${t('dashboard')}</h1>${warnings}${financial||controls}${balances}`;
}
dash=dashboardWorkspace_;
document.addEventListener('change',event=>{
  const key={dashboardClient:'client',dashboardProject:'project',dashboardParty:'party'}[event.target.getAttribute('id')];
  if(!key)return;state.dashboardFilter={...(state.dashboardFilter||{}),[key]:event.target.value};if(key==='client')state.dashboardFilter.project='';render();
});
document.addEventListener('input',event=>{if(event.target.id!=='dashboardSearch')return;const value=event.target.value;clearTimeout(state.dashboardSearchTimer);state.dashboardSearchTimer=setTimeout(()=>{state.dashboardFilter={...(state.dashboardFilter||{}),search:value,project:''};render()},180)});
document.addEventListener('click',event=>{if(event.target.closest('#dashboardFilterClear')){state.dashboardFilter={};render();}});

function reviewedHistoryHtml_(){
  const ar=state.lang==='ar',history=state.data.reviewedHistory;
  if(state.reviewHistoryError)return `<p role="alert">${esc(state.reviewHistoryError)}</p><button type="button" id="reviewHistoryRetry">${ar?'إعادة تحميل سجل المراجعات':'Reload review history'}</button>`;
  if(!history)return `<p>${ar?'جاري تحميل سجل المراجعات':'Loading review history'}</p>`;
  return `<label class="field">${ar?'الفترة':'Period'}<select id="reviewHistoryPeriod"><option value="OPEN" ${history.period==='OPEN'?'selected':''}>${ar?'الفترات غير المقفلة':'Open periods'}</option>${history.periods.map(x=>`<option value="${esc(x.period)}" ${history.period===x.period?'selected':''}>${esc(x.period)}${x.locked?(ar?' — أرشيف مقفل':' — locked archive'):''}</option>`).join('')}</select></label>${history.items.length?history.items.map(x=>`<article class="approval-card"><h3>${esc(x['المشروع']||x['الوحدة'])} — ${esc(x['الحالة'])}</h3><p>${esc(x['الوصف']||x['السبب']||'')} — ${money(x['المبلغ']||0)}</p><p>${esc(String(x['حسم في']||'').slice(0,10))}</p><button type="button" class="approval-detail-open" data-id="${esc(x['معرف الموافقة'])}">${ar?'فتح التفاصيل / التعديل':'Open details / edit'}</button></article>`).join(''):`<p>${t('none')}</p>`}<div class="actions"><button type="button" id="reviewHistoryPrevious" ${history.page<=1?'disabled':''}>${ar?'السابق':'Previous'}</button><span>${history.page} / ${Math.max(1,Math.ceil(history.total/history.pageSize))} — ${history.total}</span><button type="button" id="reviewHistoryNext" ${history.page*history.pageSize>=history.total?'disabled':''}>${ar?'التالي':'Next'}</button></div>`;
}
const workspaceApprovalsBase_=approvals;
approvals=function(){return workspaceApprovalsBase_()+(canAction('approvals','view')?`<section class="panel"><h2>${state.lang==='ar'?'سجل المراجعات السابقة':'Previous reviews'}</h2><p>${state.lang==='ar'?'السجل محفوظ. تعديل حركة في فترة مقفلة يستلزم فك الإقفال بالصلاحية المناسبة؛ الطلبات المعلقة تظل بالأعلى حتى مراجعتها.':'History is retained. Editing a closed-period transaction requires authorized reopening; pending requests remain above until reviewed.'}</p><div id="reviewedHistory">${reviewedHistoryHtml_()}</div></section>`:'');};
let reviewHistoryRequest_=0;
async function loadReviewedHistory_(period='OPEN',page=1){
  const ticket=++reviewHistoryRequest_,tabId=state.activeWorkspaceTab;
  const current=()=>ticket===reviewHistoryRequest_&&state.view==='tasks'&&state.activeWorkspaceTab===tabId;
  const draw=()=>{const host=document.querySelector('#reviewedHistory');if(host)host.innerHTML=reviewedHistoryHtml_();};
  state.reviewHistoryError='';draw();
  try{
    const response=await api('approval.history',{period,page});
    if(!current())return;
    if(!response?.ok)throw new Error(msg(response));
    state.data.reviewedHistory=response.data;
  }catch(error){
    if(!current())return;
    state.reviewHistoryError=error.message||(state.lang==='ar'?'تعذر تحميل سجل المراجعات':'Unable to load review history');
  }
  draw();
}
function startReviewedHistory_(){if(state.view==='tasks'&&canAction('approvals','view'))void loadReviewedHistory_();}
const workspaceLoadBase_=load;
load=async function(){const freshness=await workspaceLoadBase_();startReviewedHistory_();return freshness;};
document.addEventListener('change',event=>{if(event.target.getAttribute('id')==='reviewHistoryPeriod')void loadReviewedHistory_(event.target.value);});
document.addEventListener('click',event=>{const id=event.target.closest('button')?.getAttribute('id'),h=state.data.reviewedHistory;if(id==='reviewHistoryRetry')startReviewedHistory_();if(h&&['reviewHistoryPrevious','reviewHistoryNext'].includes(id))void loadReviewedHistory_(h.period,h.page+(id==='reviewHistoryNext'?1:-1));});

const workspaceAccountingDatesBase_=accountingDateControls_;
accountingDateControls_=function(){
  const now=new Date(),year=now.getFullYear(),date=`${year}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`,years=[...new Set((state.data.financialPeriods||[]).map(x=>String(x['الفترة']).slice(0,4)).filter(x=>/^\d{4}$/.test(x)))].sort().reverse();
  return workspaceAccountingDatesBase_().replace('id="accountingFrom" type="date"',`id="accountingFrom" type="date" value="${year}-01-01"`).replace('id="accountingTo" type="date"',`id="accountingTo" type="date" value="${date}"`)+`<label class="field">${state.lang==='ar'?'أرشيف السنوات «أو اختر أي مدة أعلاه»':'Year archive (or choose any dates above)'}<select id="accountingArchiveYear"><option value=""></option>${years.map(y=>`<option value="${y}">${y}</option>`).join('')}</select></label>`;
};
document.addEventListener('change',event=>{if(event.target.getAttribute('id')!=='accountingArchiveYear'||!event.target.value)return;document.querySelector('#accountingFrom').value=event.target.value+'-01-01';document.querySelector('#accountingTo').value=event.target.value+'-12-31';});
const workspacePeriodPanelBase_=financialPeriodPanel_;
financialPeriodPanel_=function(){return workspacePeriodPanelBase_().replace('<input name="period" type="month" required>',`<select name="periodScope"><option value="MONTH">${state.lang==='ar'?'شهر':'Month'}</option><option value="YEAR">${state.lang==='ar'?'سنة كاملة':'Full year'}</option></select><input name="period" type="month" required>`);};
const workspacePeriodPagedBase_=financialPeriodPanel_;
financialPeriodPanel_=function(){const rows=state.data.financialPeriods||[],limit=Math.max(12,Number(state.financialPeriodListLimit||12)),visible=rows.slice(0,limit),html=workspacePeriodPagedBase_(),all=table(rows),paged=table(visible)+(rows.length>visible.length?`<div class="actions"><button type="button" class="secondary" data-period-more="12">${state.lang==='ar'?'إظهار 12 فترة أقدم':'Show 12 older periods'}</button><span>${visible.length} / ${rows.length}</span></div>`:'');return all?html.replace(all,paged):html};
document.addEventListener('click',event=>{const button=event.target.closest('[data-period-more]');if(!button)return;event.preventDefault();state.financialPeriodListLimit=Math.max(12,Number(state.financialPeriodListLimit||12))+12;render()});
document.addEventListener('change',event=>{
  const form=event.target.form;if(form?.getAttribute('id')!=='periodCloseForm'||event.target.name!=='periodScope')return;
  const input=form.elements.namedItem('period'),annual=event.target.value==='YEAR',now=new Date();input.type=annual?'number':'month';
  if(annual){input.min='1900';input.max='9999';input.step='1';input.value=String(now.getFullYear());}else{input.removeAttribute('min');input.removeAttribute('max');input.removeAttribute('step');input.value=String(now.getFullYear())+'-'+String(now.getMonth()+1).padStart(2,'0');}
});
function supplierAdvanceBankPanel_(){
  const ar=state.lang==='ar';
  return '<details class="panel" data-supplier-advance-bank><summary>'
    +(ar?'الدفعات المقدمة لمقدمي الخدمات':'Supplier and service advances')
    +'</summary><div data-advance-bank-results aria-live="polite"></div></details>';
}
document.addEventListener('toggle',async event=>{
  const panel=event.target;
  if(!panel.matches?.('[data-supplier-advance-bank]')||!panel.open||panel.dataset.loading)return;
  const ar=state.lang==='ar',host=panel.querySelector('[data-advance-bank-results]');
  panel.dataset.loading='true';
  host.textContent=ar?'جارٍ تحميل الدفعات المقدمة…':'Loading advances…';
  try{
    const response=await api('finance.supplierAdvances',{});
    if(!response.ok)throw new Error(msg(response));
    if(!panel.isConnected)return;
    const {rows,totalRemaining}=response.data;
    const headings=ar?['مقدم الخدمة','التاريخ','الحساب','المشروع','الدفعة الأصلية','المسوّى','المتبقي']
      :['Supplier','Date','Account','Project','Original advance','Applied','Outstanding'];
    host.innerHTML='<p>'+(ar?'إجمالي المتبقي: ':'Total outstanding: ')+esc(money(totalRemaining))+'</p>'
      +(rows.length?'<div class="table-wrap"><table><thead><tr>'+headings.map(x=>'<th>'+x+'</th>').join('')
        +'</tr></thead><tbody>'+rows.map(row=>'<tr>'+[row.party,row.date,row.account,row.project||(ar?'عام':'General'),
          money(row.original),money(row.applied),money(row.remaining)].map(x=>'<td>'+esc(x||'—')+'</td>').join('')+'</tr>').join('')
        +'</tbody></table></div>':'<p>'+(ar?'لا توجد دفعات مقدمة مسجلة.':'No advances recorded.')+'</p>');
  }catch(error){host.textContent=error.message;}
  finally{delete panel.dataset.loading;}
},true);
const workspaceFinanceBase_=finance;
finance=function(){
  const ar=state.lang==='ar',f=state.data.financeDashboard,html=workspaceFinanceBase_().replaceAll('التزامات موردين مفتوحة','احتياطي الموردين الإضافي').replaceAll('Open vendor commitments','Additional vendor funding reserve').replaceAll('التزامات الموردين المفتوحة','التزامات الموردين غير المغطاة بدفعات العملاء المحجوزة');
  if(!f)return html;
  const detail=`<section><h2>${ar?'تفصيل التزامات الموردين وتغطيتها':'Vendor commitments and funding'}</h2><p>${ar?'إجمالي الالتزامات':'Gross commitments'}: ${money(f.vendorCommitmentsGross||0)} — ${ar?'المغطى بالفعل بدفعات العملاء المحجوزة':'Already covered by reserved client funds'}: ${money(f.vendorCoveredByClientFunds||0)} — ${ar?'الحجز الإضافي فقط':'Additional reserve only'}: ${money(f.vendorReserve||0)}</p><p>${ar?'تُحجز الأموال المشتركة مرة واحدة فقط داخل نفس المشروع. لا تُستخدم أرصدة مشروع لتغطية مشروع آخر.':'Shared funding is reserved once within the same project. One project’s funds do not cover another project.'}</p><div class="table-wrap"><table><thead><tr>${(ar?['المشروع','إجمالي المتبقي للاتفاقات','المغطى بدفعات العميل','احتياطي إضافي']:['Project','Open commitments','Covered by client funds','Additional reserve']).map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${(f.vendorCommitmentDetail||[]).map(x=>`<tr><td>${esc(x.name||x.projectId)}</td><td>${money(x.gross)}</td><td>${money(x.coveredByClientFunds)}</td><td>${money(x.additionalReserve)}</td></tr>`).join('')}</tbody></table></div></section>`;
  return html.replace('<footer class="report-footer">',detail+supplierAdvanceBankPanel_()+'<footer class="report-footer">');
};

if(typeof periodReportPanel_==='function'){const workspacePeriodReportPanelBase_=periodReportPanel_;
periodReportPanel_=function(){
  const now=new Date(),year=now.getFullYear(),today=`${year}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  return workspacePeriodReportPanelBase_().replace('name="fromDate" type="date" required',`name="fromDate" type="date" value="${year}-01-01" required`).replace('name="toDate" type="date" required',`name="toDate" type="date" value="${today}" required`);
};}
if(typeof accountantPackageOutput==='function')accountantPackageOutput=function(p){
  const ar=state.lang==='ar',s=p.statements||{},section=(title,report)=>`<h2>${title}</h2>${table(report?.rows||[])}<div class="report-summary"><div><span>${ar?'الإجمالي':'Total'}</span><b>${money(report?.total||0)}</b></div></div>`;
  const amount=value=>value===null||value===undefined||value===''?(ar?'قيد المراجعة':'Under review'):money(value);
  const text=(arabic,english)=>ar?arabic:english;
  const statementRow=(label,value)=>({[text('البند','Item')]:label,[text('القيمة','Amount')]:amount(value)});
  const statementRows=(values,fields)=>fields.map(([key,a,e])=>statementRow(text(a,e),values?.[key]));
  const positionRows=statementRows(s.financialPosition,[
    ['assets','الأصول','Assets'],['liabilities','الالتزامات','Liabilities'],['equity','حقوق الملكية','Equity'],
    ['priorUnclosedProfit','نتيجة الفترات السابقة غير المقفلة','Prior unclosed result'],['currentProfit','نتيجة الفترة','Current result'],
    ['balanceCheck','فرق التوازن','Balance check']
  ]);
  const equityRows=statementRows(s.changesInEquity,[
    ['openingEquity','حقوق الملكية أول الفترة','Opening equity'],['equityMovements','حركة حقوق الملكية','Equity movements'],
    ['periodProfit','نتيجة الفترة','Period result'],['closingEquity','حقوق الملكية آخر الفترة','Closing equity']
  ]);
  const activityNames={OPERATING:text('تشغيلي','Operating'),INVESTING:text('استثماري','Investing'),FINANCING:text('تمويلي','Financing')};
  const cashRows=(s.cashFlow?.activities||[]).map(row=>statementRow(activityNames[row.activity]||row.activity||'—',row.netChange));
  const trialRows=(s.trialBalance||[]).map(row=>({
    [text('الكود','Code')]:row.code,[text('الحساب','Account')]:(ar?row.nameAr:row.nameEn)||row.nameAr||row.nameEn||'—',
    [text('افتتاحي مدين','Opening debit')]:amount(row.openingDebit),[text('افتتاحي دائن','Opening credit')]:amount(row.openingCredit),
    [text('حركة مدين','Period debit')]:amount(row.debit),[text('حركة دائن','Period credit')]:amount(row.credit),
    [text('ختامي مدين','Closing debit')]:amount(row.endingDebit),[text('ختامي دائن','Closing credit')]:amount(row.endingCredit)
  }));
  const bankRows=(p.bankReview||[]).map(row=>({
    [text('الحساب','Account')]:row.name,[text('العملة','Currency')]:row.currency,
    [text('من','From')]:row.from,[text('إلى','To')]:row.to,
    [text('رصيد البنك','Bank balance')]:amount(row.bankClosing),[text('رصيد الدفاتر','Book balance')]:amount(row.bookClosing),
    [text('الفرق قبل التسويات','Difference before adjustments')]:amount(row.grossDifference),
    [text('حالة الكشف','Statement status')]:row.status,[text('اعتمد بواسطة','Approved by')]:row.approvedBy,[text('تاريخ الاعتماد','Approved on')]:row.approvedAt
  }));
  const periodRows=(p.periodReview||[]).map(row=>({
    [text('الفترة','Period')]:row.period,[text('الحالة المسجلة','Recorded status')]:row.status,
    [text('أقفل بواسطة','Closed by')]:row.closedBy,[text('تاريخ الإقفال','Closed on')]:row.closedAt,
    [text('فُتح بواسطة','Reopened by')]:row.reopenedBy,[text('تاريخ إعادة الفتح','Reopened on')]:row.reopenedAt,[text('السبب','Reason')]:row.reason
  }));
 const balanceLabels={
    CUSTOMER_RECEIVABLE:text('ذمم العملاء','Customer receivables'),CUSTOMER_ADVANCE:text('دفعات العملاء المقدمة','Customer advances'),
    VENDOR_PAYABLE:text('ذمم الموردين والمقاولين','Vendor and contractor balances'),EMPLOYEE_LOAN:text('سلف الموظفين','Employee loans'),EMPLOYEE_CUSTODY:text('عهد الموظفين','Employee custody')
  };
  const balanceMessages={
    TIED_TO_TRIAL_BALANCE:text('مطابق لميزان المراجعة','Ties to the trial balance'),
    REVIEW_UNALLOCATED:text('مطابق للميزان، بعض الأرصدة تحتاج تحديد الطرف','Ties to the trial balance, some balances lack attribution'),
    TRIAL_BALANCE_MISMATCH:text('فرق يحتاج مراجعة','Difference requires review'),
    ACCOUNT_UNAVAILABLE:text('حساب أو رصيد الميزان غير متاح','Account or trial balance is unavailable')
  };
  const subledger=(p.bookBalances||[]).map(group=>{
    const rows=(group.rows||[]).map(row=>({
      [text('الطرف','Party')]:row.attribution==='IDENTIFIED'?row.name:row.attribution==='UNALLOCATED'?text('غير مخصص','Unallocated'):text('طرف يحتاج مراجعة','Unresolved party'),
      [text('الرصيد الدفتري','Book balance')]:amount(row.balance)
    }));
    const tie={
      [text('رصيد التفاصيل','Detail balance')]:amount(group.balance),
      [text('رصيد ميزان المراجعة','Trial balance')]:amount(group.trialBalance),
      [text('الفرق','Difference')]:amount(group.difference),
      [text('حالة المراجعة','Review status')]:balanceMessages[group.status]||''
    };
    return '<h3>'+esc(balanceLabels[group.category]||group.code)+'</h3>'+table([tie])+(rows.length?table(rows):'');
  }).join('');
  const subledgerSection=subledger?'<h2>'+text('أرصدة العملاء والموردين والسلف والعهد حسب الدفاتر','Book balances for customers, vendors, loans and custody')+'</h2><p>'+
    text('حتى نهاية فترة التقرير. الرصيد الموجب مدين والسالب دائن. الأرصدة غير المخصصة ظاهرة للمراجعة.','Through the report end date. Positive is debit and negative is credit. Unallocated balances are shown for review.')+'</p>'+subledger:'';
  const labels={
    BANK_STATEMENT_REVIEW:text('كشف بنك يحتاج مراجعة','Bank statement requires review'),
    BANK_EVIDENCE_MISSING:text('كشوف البنك غير متاحة للفترة','Bank statements unavailable for this period'),
    PERIOD_OPEN:text('فترة مفتوحة وفق السجل','Period recorded as open'),
    MISSING_DOCUMENTS:text('مستندات ناقصة','Missing supporting documents'),
    MARKUP_EVIDENCE_REVIEW:text('أدلة استخدام النسبة تحتاج مراجعة','Fee usage evidence requires review'),
    PROFIT_NOT_CERTIFIED:text('صافي الربح قيد المراجعة','Net profit under review'),
    UNDATED:text('التاريخ غير محدد','Date unresolved'),
    UNRESOLVED_PROJECT:text('المشروع غير محدد','Project unresolved'),
    INVALID_AMOUNT:text('القيمة تحتاج مراجعة','Amount requires review'),
    MISSING_POSTED_WITHDRAWAL:text('حركة السحب المرحلة غير متاحة','Posted withdrawal missing'),
    PENDING_REVIEW:text('بانتظار المراجعة','Pending review'),
    LOCK:text('إقفال','Locked'),
    REOPEN:text('إعادة فتح','Reopened'),
    APPROVED:text('معتمد','Approved'),
    RECORDED_HISTORICAL:text('تاريخي مسجل','Recorded historical'),
    ACTIVE:text('نشط','Active'),
    ...balanceMessages
  };
  const details=(title,rows)=>'<h3>'+title+'</h3>'+(rows.length?table(rows):'<p>'+text('لا توجد سجلات في هذه القائمة.','No records in this list.')+'</p>');
  const markupRows=rows=>(rows||[]).map(row=>({
    [text('المشروع','Project')]:row.project,[text('التاريخ','Date')]:row.date,[text('المبلغ','Amount')]:amount(row.amount),
    [text('الحالة','Status')]:labels[row.reason||row.status]||row.status
  }));
  const markupSection=p.markup?'<h2>'+text('استخدامات نسبة الشركة','Use of company fees')+'</h2><p>'+
    text('الأرصدة التاريخية تراكمية حتى تاريخها، والتوزيعات النشطة معروضة بتاريخ السحب داخل الفترة. قد تتداخل القائمتان.','Historical balances are cumulative through their dates. Active allocations use the withdrawal date within this period. The two lists may overlap.')+'</p>'+
    details(text('الأرصدة التاريخية المثبتة','Recorded historical balances'),markupRows(p.markup.baselines))+
    details(text('التوزيعات المرتبطة بمسحوبات الفترة','Allocations linked to withdrawals in the period'),markupRows(p.markup.allocations))+
    details(text('استخدامات وتوزيعات تحتاج مراجعة','Use and allocations requiring review'),markupRows(p.markup.holds)):'';
  const reviewItems=(p.exceptions||[]).map(row=>({
    [text('الاستثناء','Exception')]:labels[row.kind]||row.kind,[text('البند','Subject')]:row.subject,
    [text('التاريخ','Date')]:row.date||'', [text('العدد','Count')]:row.count??'',
    [text('الفرق الدفتري','Book difference')]:row.amount==null?'—':amount(row.amount)
  }));
  const closeDecisions=(p.decisions||[]).map(row=>({
    [text('الفترة','Period')]:row.period,[text('التاريخ','Date')]:row.date,[text('القرار','Decision')]:labels[row.action]||row.action,
    [text('اعتمد بواسطة','Approved by')]:row.actor,[text('السبب','Reason')]:row.reason
  }));
  const exceptionsSection=p.exceptions?'<h2>'+text('الاستثناءات وقرارات الإقفال','Exceptions and close decisions')+'</h2>'+
    details(text('استثناءات ظاهرة في الحزمة','Exceptions identified in this package'),reviewItems)+
    details(text('الإقفال وإعادة الفتح من سجل المراجعة','Locks and reopenings in the audit log'),closeDecisions):'';
  const taxSection='<h2>'+text('ضريبة القيمة المضافة حسب الدفاتر','VAT per the books')+'</h2>'+table([{
    [text('ضريبة المدخلات','Input VAT')]:amount(s.taxSummary?.inputVat),
    [text('ضريبة المخرجات','Output VAT')]:amount(s.taxSummary?.outputVat),
    [text('الصافي حسب القيود','Net per journal')]:amount(s.taxSummary?.netVatPayable)
  }]);
  const review='<h2>'+text('مراجعة كشوف البنوك','Bank statement review')+'</h2><p>'+text('الفرق هنا بين رصيد البنك والدفاتر قبل التسويات. حالة الكشف منفصلة عن الفرق الظاهر.','The difference compares the bank and book balances before adjustments. The statement status is shown separately.')+'</p>'+
    (bankRows.length?table(bankRows):'<p>'+text('مافيش كشوف متاحة في نطاق التقرير.','No statements are available for this period.')+'</p>')+
    '<h2>'+text('حالة الفترات المسجلة','Recorded period status')+'</h2>'+
    (periodRows.length?table(periodRows):'<p>'+text('مافيش حالة إقفال مسجلة في نطاق التقرير.','No close status is recorded for this period.')+'</p>')+
    (p.sourceReference?'<p>'+text('مرجع قراءة المصادر','Source revision reference')+' <code dir="ltr">'+esc(p.sourceReference)+'</code></p>':'');
  return `<div class="formal-report">${reportHeader_(ar?'حزمة المحاسب القانوني':'Statutory accountant package',`${p.period.from||'—'} — ${p.period.to||'—'}`)}<div class="report-note">${esc(ar?(p.noticeAr||''):'Review package; not a final statutory filing.')}</div><div class="grid report-totals"><article class="card">${ar?'الإيرادات':'Revenue'}<strong>${amount(s.incomeStatement?.revenue)}</strong></article><article class="card">${ar?'المصروفات':'Expenses'}<strong>${amount(s.incomeStatement?.expenses)}</strong></article><article class="card">${ar?'صافي الربح':'Net profit'}<strong>${amount(s.incomeStatement?.netProfit)}</strong></article><article class="card">${ar?'فرق التوازن':'Balance check'}<strong>${amount(s.financialPosition?.balanceCheck)}</strong></article><article class="card">${ar?'صافي ضريبة القيمة المضافة':'Net VAT payable'}<strong>${amount(s.taxSummary?.netVatPayable)}</strong></article></div><h2>${ar?'ميزان المراجعة':'Trial balance'}</h2>${table(trialRows)}<h2>${ar?'قائمة المركز المالي':'Financial position'}</h2>${table(positionRows)}<h2>${ar?'التدفقات النقدية حسب النشاط':'Cash flow by activity'}</h2>${table(cashRows)}<h2>${ar?'التغير في حقوق الملكية':'Changes in equity'}</h2>${table(equityRows)}${section(ar?'تفصيل المصروفات':'Expense detail',p.expenses)}${section(ar?'مسحوبات الشركاء':'Partner withdrawals',p.withdrawals)}${section(ar?'السلف والسداد':'Loans and repayments',p.loans)}${section(ar?'المرتبات':'Payroll',p.payroll)}<h2>${ar?'المستندات الناقصة للمراجعة':'Missing supporting documents'}</h2>${table(p.missingDocuments||[])}${subledgerSection}${review}${taxSection}${markupSection}${exceptionsSection}<footer class="report-footer">FOOZIX Live · Arte Divino · ${esc(String(p.generatedAt||'').slice(0,19))}</footer></div>`;
};
if(typeof financeSmart==='function'){const workspaceFinanceSmartBase_=financeSmart;
function manualJournalForm_(){const ar=state.lang==='ar',accounts=(state.data.ledgerAccounts||[]).filter(x=>String(x['يسمح بالترحيل']).toLowerCase()!=='false'),options='<option value=""></option>'+accounts.map(x=>`<option value="${esc(x['معرف الحساب'])}">${esc(x['كود الحساب']||'')} — ${esc(ar?(x['الاسم العربي']||x['الاسم الإنجليزي']):(x['الاسم الإنجليزي']||x['الاسم العربي']))}</option>`).join('');return `<form id="manualJournalForm"><div class="form-grid"><label class="field">${t('date')}<input name="transactionDate" type="date" required></label><label class="field">${t('type')}<select name="type"><option value="OPENING_BALANCE">${ar?'رصيد افتتاحي':'Opening balance'}</option><option value="ADJUSTMENT">${ar?'تسوية محاسبية':'Accounting adjustment'}</option></select></label><label class="field">${ar?'الحساب المدين':'Debit account'}<select name="debitAccountId" required>${options}</select></label><label class="field">${ar?'الحساب الدائن':'Credit account'}<select name="creditAccountId" required>${options}</select></label><label class="field">${t('amount')}<input name="amount" type="number" min=".01" step=".01" required></label><label class="field field-wide">${t('description')}<input name="description" required></label><label class="field field-wide">${ar?'سبب القيد «يُحفظ في سجل المراجعة»':'Entry reason (saved in audit log)'}<input name="reason" required></label></div><button class="primary">${t('save')}</button></form>`}
financeSmart=function(){const old=workspaceFinanceSmartBase_(),upgraded=old.replace(/<form id="advancedJournalForm">[\s\S]*?<\/form>/,manualJournalForm_());return `${upgraded}<section class="panel no-print"><h2>${state.lang==='ar'?'تجهيز المحاسب القانوني':'Statutory accountant handoff'}</h2><p>${state.lang==='ar'?'الحزمة موجودة في «السجلات والتقارير» وتجمع القوائم وميزان المراجعة والتدفقات والمصروفات والمسحوبات والسلف والمرتبات والمستندات الناقصة لفترة تختارها.':'The package is in Reports and combines statements, trial balance, cash flow, expenses, withdrawals, loans, payroll and missing documents for the selected period.'}</p><button type="button" id="openAccountantPackageCenter" class="secondary">${state.lang==='ar'?'فتح حزمة المحاسب القانوني':'Open statutory accountant package'}</button></section>`};}
document.addEventListener('click',event=>{if(event.target.closest('#openAccountantPackageCenter'))openView('reports');});
document.addEventListener('submit',async event=>{if(event.target.getAttribute('id')!=='manualJournalForm')return;event.preventDefault();event.stopImmediatePropagation();try{const payload=obj(event.target);payload.amount=Number(payload.amount);payload.currency='EGP';payload.idempotencyKey=crypto.randomUUID();await run('accounting.manualJournal',payload);}catch(error){fail(error)}},true);

function historicalMarkupUsagePanel_(){
  if(!canAction('finance','view'))return '';
  const ar=state.lang==='ar',data=state.data.markupUsage;
  if(!data)return `<section class="panel"><button type="button" id="loadMarkupUsage">${ar?'النسبة المستخدمة داخليًا — الأرصدة التاريخية والمراجعة':'Internal markup use — historical balances and review'}</button><output role="status"></output></section>`;
  const groups=data.groups||[],records=data.records||[],pending=records.filter(r=>r['الحالة']==='PENDING_REVIEW'),limit=Math.max(10,Number(state.markupReviewLimit||10)),visible=pending.slice(0,limit),group=key=>groups.find(g=>g.key===key),canEdit=canAction('finance','edit');
  return `<section class="panel internal-markup-usage"><h2>${ar?'أرصدة النسبة التاريخية — للمراجعة فقط':'Historical markup balances — review only'}</h2><p>${ar?'هذه إقرارات بأرصدة سابقة، وليست حركة بنك أو مصروفًا جديدًا. لن تغيّر رصيد البنك أو كشف العميل. لا تُعتمد إلا بعد مراجعة مستقلة.':'These are historical balance declarations, not bank movements or new expenses. They do not change bank balances or client statements and require independent review.'}</p><h3>${ar?'أرصدة تنتظر المراجعة':'Balances awaiting review'} (${visible.length}/${pending.length})</h3>${visible.map(r=>`<article class="card"><strong>${esc(group(r['مفتاح المجموعة'])?.name||r['مفتاح المجموعة'])} — ${money(r['المبلغ المستخدم تاريخيا'])}</strong><p>${esc(r['البيان الأصلي'])}</p><p>${esc(r['تاريخ الرصيد التراكمي'])} · ${esc(r['أنشئ بواسطة'])}</p>${canAction('finance','approve')?`<form class="markupUsageReview" data-id="${esc(r['معرف الاستخدام'])}" data-version="${Number(r['الإصدار'])}"><label>${ar?'ملاحظات المراجعة':'Review notes'}<input name="notes" required></label><button name="decision" value="APPROVE" type="submit">${ar?'اعتماد':'Approve'}</button><button name="decision" value="REJECT" type="submit">${ar?'رفض':'Reject'}</button><output role="status"></output></form>`:''}</article>`).join('')||`<p>${ar?'لا توجد أرصدة معلقة':'No pending balances'}</p>`}${pending.length>visible.length?`<button type="button" class="secondary" data-markup-review-more="10">${ar?'إظهار 10 أرصدة أخرى':'Show 10 more balances'}</button>`:''}${canEdit?`<details><summary>${ar?'تسجيل رصيد تاريخي / تعديل رصيد':'Record / revise historical balance'}</summary><form id="markupUsageForm"><label class="field">${ar?'تعديل طلب معلق «اختياري»':'Edit pending request (optional)'}<select name="id"><option value=""></option>${pending.map(r=>`<option value="${esc(r['معرف الاستخدام'])}">${esc(group(r['مفتاح المجموعة'])?.name||r['مفتاح المجموعة'])}</option>`).join('')}</select></label><label class="field">${ar?'المشروع / المجموعة':'Project / group'}<select name="projectId" required><option value=""></option>${groups.map(g=>`<option value="${esc(g.projectId)}">${esc(g.name)}</option>`).join('')}</select></label><label class="field">${ar?'إجمالي المستخدم التراكمي «يستبدل الرصيد، لا يُضاف إليه»':'Cumulative total used — replaces, not adds to, the baseline'}<input name="amount" type="number" min="0" step=".01" required></label><label class="field">${ar?'الرصيد التراكمي حتى «يمكن تركه للمراجعة؛ ليس تاريخ السحب الفعلي»':'Cumulative balance as of — optional for pending review, required for approval'}<input name="asOfDate" type="date"></label><label class="field">${ar?'النص الأصلي / مرجع الإقرار':'Original text / declaration reference'}<textarea name="sourceText" required></textarea></label><label class="field">${ar?'سبب التسجيل أو التعديل':'Reason for entry / revision'}<input name="reason" required></label><button type="submit">${ar?'حفظ وإرسال للمراجعة':'Save for review'}</button><output role="status"></output></form></details>`:''}</section>`;
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-markup-review-more]');if(!button)return;event.preventDefault();state.markupReviewLimit=Math.max(10,Number(state.markupReviewLimit||10))+10;render()});
const projectSummaryTableWithMarkupBase_=typeof projectSummaryTable_==='function'?projectSummaryTable_:()=>'';
projectSummaryTable_=function(projects){
  const html=projectSummaryTableWithMarkupBase_(projects);
  if(!canAction('finance','view')||!html.includes('<thead>'))return html;
  const ar=state.lang==='ar',groups=(state.view==='dashboard'?state.data.dashboardMarkupUsage:state.data.markupUsage)?.groups||[],groupByCode=new Map();
  groups.forEach(g=>(g.codes||[]).forEach((code,index)=>groupByCode.set(String(code),{group:g,shared:index>0,lead:(g.codes||[])[0]})));
  const headers=`<th>${ar?'النسبة المحصلة':'Markup collected'}</th><th>${ar?'المسحوب من النسبة':'Markup used'}</th><th>${ar?'المتبقي من النسبة':'Markup remaining'}</th>`;
  const rows=(projects||[]).map(p=>{
    const code=String(p['كود المشروع']||''),match=groupByCode.get(code),g=match?.group;
    const unavailable=state.view==='dashboard'&&(!state.data.dashboardMarkupUsage||state.data.dashboardMarkupUsage.unavailable);
    const pending=unavailable?(ar?'بيانات المسحوبات غير متاحة':'Withdrawal data unavailable'):
      g?.pendingReview?(ar?'البيان مسجل وقيد المراجعة':'Declaration recorded and pending review'):'0.00';
    let collected=money(p.markupCollected??p['النسبة المحصلة']??0),used=pending,remaining=unavailable?pending:money(p.markupCollected??p['النسبة المحصلة']??0);
    if(g&&match.shared){collected=used=remaining=ar?`ضمن المجموعة المشتركة ${match.lead}`:`Included in shared group ${match.lead}`;}
    else if(g){collected=money(g.collected);if(g.baselineId||Number(g.linkedAfter||0)>0){used=money(g.used);remaining=money(g.remaining);}else if(!g.pendingReview){used=money(0);remaining=money(g.collected);}}
    return `<td class="markup-collected">${esc(collected)}</td><td class="markup-used">${esc(used)}</td><td class="markup-remaining">${esc(remaining)}</td>`;
  });
  let index=0;
  return html.replace('</tr></thead>',headers+'</tr></thead>').replace(/<tbody>([\s\S]*?)<\/tbody>/,(_,body)=>'<tbody>'+body.replace(/<\/tr>/g,()=>{
    if(index>=rows.length)return '</tr>';
    return rows[index++]+'</tr>';
  })+'</tbody>');
};
const historicalMarkupViewBase_=view;
view=function(){return historicalMarkupViewBase_()+(!state.loading&&canAction('finance','view')&&state.view==='tasks'?`<div id="markupUsageWorkspace">${historicalMarkupUsagePanel_()}</div>`:'');};
if(typeof load==='function'){const markupUsageLoadBase_=load;load=async function(){const freshness=await markupUsageLoadBase_();if(state.view==='projects'&&canAction('finance','view')&&!state.data.markupUsage){const response=await api('markup.usageOverview',{});if(!response?.ok)throw new Error(msg(response));state.data.markupUsage=response.data;}return freshness;};}
async function refreshMarkupUsage_(host){const response=await api('markup.usageOverview',{});if(!response?.ok)throw new Error(msg(response));state.data.markupUsage=response.data;if(host?.isConnected)host.innerHTML=historicalMarkupUsagePanel_();if(['dashboard','projects'].includes(state.view))render();}
document.addEventListener('click',async event=>{const button=event.target.closest('#loadMarkupUsage');if(!button)return;button.disabled=true;const host=button.closest('#markupUsageWorkspace');try{await refreshMarkupUsage_(host);}catch(error){if(host?.isConnected){host.querySelector('output').textContent=error.message;button.disabled=false;}}});
document.addEventListener('change',event=>{
  const form=event.target.form;if(form?.getAttribute('id')!=='markupUsageForm')return;form.dataset.key='';
  if(event.target.name==='projectId'&&!form.elements.namedItem('id').value){
    const selected=state.data.markupUsage.groups.find(g=>g.projectId===event.target.value),previous=selected&&state.data.markupUsage.records.find(r=>r['معرف الاستخدام']===selected.baselineId);
    for(const [key,value]of Object.entries({amount:previous?previous['المبلغ المستخدم تاريخيا']:'',asOfDate:previous?previous['تاريخ الرصيد التراكمي']:'',sourceText:previous?previous['البيان الأصلي']:'',reason:''}))form.elements.namedItem(key).value=value;
    return;
  }
  if(event.target.name!=='id')return;
  const row=state.data.markupUsage.records.find(r=>r['معرف الاستخدام']===event.target.value),group=row&&state.data.markupUsage.groups.find(g=>g.key===row['مفتاح المجموعة']);
  for(const [key,value]of Object.entries({projectId:group?.projectId||'',amount:row?row['المبلغ المستخدم تاريخيا']:'',asOfDate:row?String(row['تاريخ الرصيد التراكمي']).slice(0,10):'',sourceText:row?row['البيان الأصلي']:'',reason:row?row['السبب']:''}))form.elements.namedItem(key).value=value;
  form.dataset.version=row?String(row['الإصدار']):'';
});
document.addEventListener('input',event=>{if(event.target.form?.getAttribute('id')==='markupUsageForm')event.target.form.dataset.key='';});
window.addEventListener('submit',async event=>{
  const form=event.target;if(form.getAttribute('id')!=='markupUsageForm'&&!form.classList.contains('markupUsageReview'))return;event.preventDefault();event.stopImmediatePropagation();if(form.dataset.saving==='true'||!form.reportValidity())return;
  const review=form.classList.contains('markupUsageReview'),values=obj(form),payload=review?{id:form.dataset.id,version:Number(form.dataset.version),decision:event.submitter?.value,notes:values.notes}:{...values,amount:Number(values.amount),version:Number(form.dataset.version||0),idempotencyKey:form.dataset.key||(form.dataset.key=crypto.randomUUID())};
  const buttons=Array.from(form.querySelectorAll('button')),output=form.querySelector('output');form.dataset.saving='true';buttons.forEach(b=>b.disabled=true);
  try{const response=await api(review?'markup.usageDecide':'markup.usageSave',payload);if(!response?.ok)throw new Error(msg(response));await refreshMarkupUsage_(form.closest('#markupUsageWorkspace'));}catch(error){output.textContent=error.message;}finally{form.dataset.saving='false';buttons.forEach(b=>b.disabled=false);}
},true);
const markupUsageIndividualPanel_=historicalMarkupUsagePanel_;
historicalMarkupUsagePanel_=function(){
  const single=markupUsageIndividualPanel_(),ar=state.lang==='ar';if(!state.data.markupUsage||!canAction('finance','edit'))return single;
  const result=state.data.markupUsageBatchResult;
  return single+`<section class="panel"><details><summary>${ar?'تسجيل مجموعة أرصدة تاريخية من ملف للمراجعة':'Stage historical balances from a file for review'}</summary><p>${ar?'يتم التحقق من كل المشاريع والأرقام أولًا، ثم حفظ الدفعة كاملة أو رفضها كاملة. لا تُسجّل أرصدة «باقي» كتوزيعات نسبة، ولا يحدث أي خصم مالي. التاريخ غير المعروف يظل فارغًا ولا يُختلق.':'All projects and amounts are validated before one all-or-nothing save. Settlement balances are excluded. No cash is posted. Unknown cutoff dates remain blank.'}</p><form id="markupUsageBatchForm"><label class="field">${ar?'ملف الأرصدة المعد للمراجعة JSON':'Prepared historical balances JSON'}<input type="file" name="declarations" accept="application/json,.json"></label><label class="field">${ar?'أو الصق بيانات الأرصدة بدل الملف':'Or paste declaration data instead of a file'}<textarea name="declarationsText"></textarea></label><button type="button" id="previewMarkupUsageText">${ar?'معاينة البيانات الملصقة':'Preview pasted data'}</button><label class="field">${ar?'تاريخ الرصيد التراكمي إن كان مؤكدًا «اختياري للمراجعة»':'Confirmed cumulative cutoff (optional while pending)'}<input type="date" name="asOfDate"></label><label class="field">${ar?'سبب التسجيل / مرجع الإقرار':'Reason / declaration reference'}<input name="reason" required></label><div class="markupUsageBatchPreview"></div><button type="submit" disabled>${ar?'حفظ الدفعة للمراجعة بدون أثر مالي':'Save batch for review — no cash effect'}</button><output role="status"></output></form></details>${result?`<p role="status">${ar?'تم تسجيل':'Registered'} ${Number(result.saved)} ${ar?'رصيدًا للمراجعة، بدون خصم مالي أو تغيير كشف العميل':'balances for review, without changing cash or client statements'}</p>`:''}</section>`;
};
document.addEventListener('change',async event=>{
  const form=event.target.form;if(form?.getAttribute('id')!=='markupUsageBatchForm')return;form.dataset.key='';if(event.target.name!=='declarations')return;
  const button=form.querySelector('button[type="submit"]'),output=form.querySelector('output'),preview=form.querySelector('.markupUsageBatchPreview');button.disabled=true;form._markupItems=null;preview.textContent='';output.textContent='';
  try{
    const file=form.elements.namedItem('declarations').files[0];if(!file||file.size>1000000)throw new Error(state.lang==='ar'?'اختر ملف JSON لا يزيد عن ميجابايت':'Choose a JSON file up to 1 MB');
    previewMarkupUsageBatchText_(form,await file.text());
  }catch(error){output.textContent=error.message;}
});
function previewMarkupUsageBatchText_(form,text){
    const button=form.querySelector('button[type="submit"]'),preview=form.querySelector('.markupUsageBatchPreview');
    form._markupItems=null;button.disabled=true;
    const parsed=JSON.parse(text);if(!Array.isArray(parsed.items)||parsed.items.length<1||parsed.items.length>100)throw new Error('INVALID_FIELD_VALUE');
    const seen=new Set(),items=parsed.items.map(row=>{
      if(!Array.isArray(row)||row.length!==3||typeof row[0]!=='string'||typeof row[1]!=='string'||typeof row[2]!=='number'||!Number.isFinite(row[2])||row[2]<0)throw new Error('INVALID_FIELD_VALUE');
      const code=row[1].split('+').map(s=>s.trim()).sort().join('+'),group=state.data.markupUsage.groups.find(g=>(g.codes||[]).join('+')===code);
      if(!group||seen.has(group.key))throw new Error('MARKUP_BATCH_DUPLICATE_OR_INVALID_GROUP');seen.add(group.key);return {projectCode:code,amount:row[2],sourceText:row[0],name:group.name};
    });
    form._markupItems=items;preview.innerHTML=`<p>${items.length} ${state.lang==='ar'?'رصيدًا، الإجمالي':'balances, total'} ${money(items.reduce((s,r)=>s+r.amount,0))}</p><div class="table-wrap"><table><thead><tr><th>${state.lang==='ar'?'المشروع':'Project'}</th><th>${state.lang==='ar'?'المستخدم تاريخيًا':'Historical use'}</th><th>${state.lang==='ar'?'النص الأصلي':'Original text'}</th></tr></thead><tbody>${items.map(r=>`<tr><td>${esc(r.name)}</td><td>${money(r.amount)}</td><td>${esc(r.sourceText)}</td></tr>`).join('')}</tbody></table></div>`;button.disabled=false;
}
document.addEventListener('click',event=>{
  if(!event.target.closest('#previewMarkupUsageText'))return;const form=event.target.closest('form'),output=form.querySelector('output');output.textContent='';form.dataset.key='';try{previewMarkupUsageBatchText_(form,form.elements.namedItem('declarationsText').value);}catch(error){output.textContent=error.message;}
});
document.addEventListener('input',event=>{const form=event.target.form;if(form?.getAttribute('id')!=='markupUsageBatchForm')return;form.dataset.key='';if(event.target.name==='declarationsText'){form._markupItems=null;form.querySelector('button[type="submit"]').disabled=true;form.querySelector('.markupUsageBatchPreview').textContent='';}});
window.addEventListener('submit',async event=>{
  const form=event.target;if(form.getAttribute('id')!=='markupUsageBatchForm')return;event.preventDefault();event.stopImmediatePropagation();if(form.dataset.saving==='true'||!form._markupItems||!form.reportValidity())return;
  const values=obj(form),button=form.querySelector('button[type="submit"]'),output=form.querySelector('output');form.dataset.saving='true';button.disabled=true;
  try{
    const response=await api('markup.usageBatchSave',{items:form._markupItems.map(r=>({projectCode:r.projectCode,amount:r.amount,sourceText:r.sourceText})),asOfDate:values.asOfDate||'',reason:values.reason,idempotencyKey:form.dataset.key||(form.dataset.key=crypto.randomUUID())});if(!response?.ok)throw new Error(msg(response));state.data.markupUsageBatchResult={saved:response.data.saved};await refreshMarkupUsage_(form.closest('#markupUsageWorkspace'));
  }catch(error){output.textContent=error.message;}finally{form.dataset.saving='false';button.disabled=false;}
},true);

function returnSearchControls_(rows,ar){
  const select=(key,label)=>`<label class="field">${label}<select name="filter_${key}"><option value=""></option></select></label>`;
  return `<fieldset class="field-wide return-search-controls"><legend>${ar?'تضييق البحث عن الحركة الأصلية':'Find the original transaction'}</legend><div class="form-grid"><label class="field">${ar?'نوع العملية':'Operation'}<select name="filter_type"><option value="">${ar?'اختر النوع':'Choose type'}</option><option value="PURCHASE">${ar?'مرتجع مشتريات':'Purchase return'}</option><option value="CUSTOMER">${ar?'رد أموال للعميل':'Customer refund'}</option></select></label>${select('project',ar?'المشروع أولًا':'Project first')}${select('client',ar?'العميل «يتحدد تلقائيًا»':'Client (automatic)')}${select('item',ar?'البند':'Item')}${select('party',ar?'المورد / المقاول المرتبط':'Related supplier / contractor')}<label class="field">${ar?'من تاريخ':'From'}<input type="date" name="filter_from"></label><label class="field">${ar?'إلى تاريخ':'To'}<input type="date" name="filter_to"></label><label class="field field-wide">${ar?'بحث بالوصف أو المرجع أو المبلغ':'Description, reference or amount'}<input name="filter_query" type="search"></label></div><p class="return-search-count" role="status"></p></fieldset>`;
}
function syncReturnFilters_(form,changed=''){
  const all=(state.data.returnOptions||[]).filter(x=>Number(x.remaining)>.005),type=form.elements.namedItem('filter_type')?.value||'',matchesType=x=>!type||(type==='CUSTOMER'?x.type==='CUSTOMER_RECEIPT':x.type!=='CUSTOMER_RECEIPT'),rows=all.filter(matchesType);
  const rebuild=(key,candidates,automatic=false)=>{const select=form.elements.namedItem('filter_'+key),old=select.value,values=new Map();candidates.forEach(x=>{const id=x[key+'Id'];if(id)values.set(String(id),x[key+'Name']||id)});select.innerHTML='<option value=""></option>'+[...values].sort((a,b)=>String(a[1]).localeCompare(String(b[1]))).map(([id,name])=>`<option value="${esc(id)}">${esc(name)}</option>`).join('');select.value=values.has(old)?old:automatic&&values.size===1?[...values.keys()][0]:'';select.disabled=automatic&&values.size===1;return select.value};
  const project=rebuild('project',rows),projectRows=rows.filter(x=>!project||String(x.projectId)===project),client=rebuild('client',projectRows,true),clientRows=projectRows.filter(x=>!client||String(x.clientId)===client),item=rebuild('item',clientRows),itemRows=clientRows.filter(x=>!item||String(x.itemId)===item);rebuild('party',itemRows);
}
function returnSearchRows_(rows,filters){
  const normalize=s=>String(s||'').normalize('NFKD').replace(/[\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).toLowerCase();
  return rows.filter(x=>x.remaining>.005&&(!filters.type||(filters.type==='CUSTOMER'?x.type==='CUSTOMER_RECEIPT':x.type!=='CUSTOMER_RECEIPT'))&&['client','project','party','item'].every(k=>!filters[k]||String(x[k+'Id'])===filters[k])&&(!filters.from||String(x.date).slice(0,10)>=filters.from)&&(!filters.to||String(x.date).slice(0,10)<=filters.to)&&normalize([x.description,x.reference,x.gross,x.remaining,x.projectName,x.clientName,x.partyName,x.itemName].join(' ')).includes(normalize(filters.query))).sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(a.id).localeCompare(String(b.id)));
}
function refreshReturnSearch_(form){
  const filters={};for(const key of ['type','client','project','party','item','from','to','query'])filters[key]=form.elements.namedItem('filter_'+key)?.value||'';
  const narrowed=Object.values(filters).some(Boolean),rows=narrowed?returnSearchRows_(state.data.returnOptions||[],filters):[],shown=rows.slice(0,100),select=form.elements.namedItem('originalId'),old=select.value,ar=state.lang==='ar';
  select.innerHTML='<option value=""></option>'+shown.map(x=>`<option value="${esc(x.id)}">${esc(String(x.date).slice(0,10))} — ${esc(x.projectName||'')} — ${esc(x.partyName||x.clientName||'')} — ${esc(x.itemName||'')} — ${esc(x.description||x.reference||x.id)} — ${esc(x.currency)} ${Number(x.gross).toLocaleString()} / ${ar?'مرتجع سابق':'Returned'} ${Number(x.returned||0).toLocaleString()} / ${ar?'متاح':'Available'} ${Number(x.remaining).toLocaleString()}</option>`).join('');select.value=shown.some(x=>String(x.id)===old)?old:'';
  select.dispatchEvent(new Event('input',{bubbles:true}));
  form.querySelector('.return-search-count').textContent=!narrowed?(ar?'حدد نوع العملية أو أي فلتر لعرض الحركات، بدل تحميل كل التاريخ.':'Choose an operation or filter to show matching transactions.'):(ar?`عدد النتائج ${rows.length}؛ المعروض ${shown.length}. ضيّق البحث إن زادت النتائج عن 100.`:`${rows.length} matches; showing ${shown.length}. Narrow the search if more than 100.`);
}
function linkedReturnsPanelRaw_(){
  if(!canAction('transactions','create'))return '';const rows=state.data.returnOptions;if(!rows)return `<section class="panel"><button id="loadLinkedReturnOptions" type="button">${state.lang==='ar'?'فتح تسجيل المرتجعات ورد دفعات العملاء':'Open returns and customer refunds'}</button><output role="status"></output></section>`;
  const ar=state.lang==='ar',today=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
  return `<details class="panel return-workspace"><summary>${ar?'تسجيل مرتجع مشتريات / رد مبلغ للعميل':'Purchase return / customer refund'}</summary><p class="return-help">${ar?'ابدأ باختيار الحالة المناسبة؛ سيعرض النظام الحقول المطلوبة فقط ولن يطلب حركة أصلية عندما لا تعرفها.':'Choose the situation first. Only the required fields will appear, and an original transaction is not required when it is unknown.'}</p><form id="linkedReturnForm"><div class="form-grid"><label class="field field-wide return-original-field">${ar?'الحركة الأصلية':'Original transaction'}<select name="originalId" required><option value=""></option>${rows.filter(x=>x.remaining>.005).map(x=>`<option value="${esc(x.id)}">${esc(String(x.date).slice(0,10))} — ${esc(x.description)} — ${esc(x.currency)} ${Number(x.remaining).toLocaleString()}</option>`).join('')}</select></label><label class="field">${ar?'معالجة المرتجع':'Return treatment'}<select name="kind" required><option value="CASH">${ar?'استرداد نقدي من المورد':'Cash refund from supplier'}</option><option value="CREDIT">${ar?'رصيد دائن عند المورد «بدون حركة نقدية»':'Supplier credit (no cash movement)'}</option><option value="CUSTOMER_REFUND">${ar?'رد أموال للعميل':'Refund to customer'}</option></select></label><label class="field">${ar?'تاريخ المرتجع':'Return date'}<input name="date" type="date" value="${today}" required></label><label class="field">${ar?'المبلغ':'Amount'}<input name="amount" type="number" min=".01" step=".01" required></label><label class="field">${ar?'طريقة الاستلام / الدفع':'Receipt / payment method'}<select name="paymentMethod"><option value="CASH">${ar?'نقدي':'Cash'}</option><option value="BANK_TRANSFER">${ar?'تحويل بنكي':'Bank transfer'}</option><option value="CHEQUE">${ar?'شيك':'Cheque'}</option></select></label><label class="field return-account">${ar?'الصندوق / الحساب البنكي':'Cash box / bank account'}<select name="accountId"><option value=""></option></select></label><label class="field field-wide">${ar?'السبب / التفاصيل':'Reason / details'}<input name="reason" required placeholder="${ar?'مثال: مرتجع خامات واستلام المبلغ نقدًا':'Example: returned materials and received cash'}"></label><label class="field">${ar?'مرفق «اختياري»':'Attachment (optional)'}<input name="returnDocument" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></label></div><p class="return-mode-guidance" role="status"></p><output role="status"></output><button type="submit" disabled>${ar?'تسجيل المرتجع':'Record return'}</button></form></details>`;
}
function linkedReturnsPanel_(){
  const html=linkedReturnsPanelRaw_();if(!state.data.returnOptions)return html;
  const ar=state.lang==='ar',group=`<fieldset class="field-wide"><legend>${ar?'رد أموال العميل من عدة دفعات':'Refund customer from multiple receipts'}</legend><label><input type="checkbox" name="groupedRefund">${ar?'رد واحد موزّع على عدة دفعات لنفس العميل والمشروع والعملة وسعر الصرف':'One refund allocated across receipts of the same client, project, currency and FX rate'}</label><button type="button" id="addRefundSource">${ar?'إضافة التحصيل المختار للتوزيع':'Add selected receipt to allocation'}</button><div id="refundAllocationRows"></div><p>${ar?'حدد مبلغ كل دفعة؛ الإجمالي يُحسب تلقائيًا. التصحيح اللاحق للمبلغ يعيد توزيعه بنفس النسب، مع فحص المتبقي لكل أصل.':'Enter each allocation; the total is automatic. Later amount corrections preserve allocation proportions and recheck each source cap.'}</p></fieldset>`;
  const result=html.replace('<div class="form-grid">','<div class="form-grid">'+returnSearchControls_(state.data.returnOptions,ar)+group).replace(/(<select name="originalId" required>)[\s\S]*?(<\/select>)/,'$1<option value=""></option>$2');
  const clients=[...new Map((state.data.clients||[]).map(x=>[String(x['معرف العميل']),x])).values()],projects=state.data.projects||[];
  const balance=`<fieldset class="return-mode-picker field-wide"><legend>${ar?'ما الحالة التي تسجلها؟':'What are you recording?'}</legend><label class="return-mode-card"><input type="radio" name="returnMode" value="LINKED" checked><span><b>${ar?'أعرف الحركة الأصلية':'I know the original transaction'}</b><small>${ar?'الأدق: يعكس التكلفة والضريبة والنسبة من أصلها تلقائيًا.':'Most accurate: reverses original cost, tax and markup automatically.'}</small></span></label><label class="return-mode-card"><input type="radio" name="returnMode" value="UNLINKED"><span><b>${ar?'لا أعرف الحركة الأصلية':'I do not know the original transaction'}</b><small>${ar?'اختر العميل والمشروع فقط؛ لا تختَر حركة قديمة عشوائيًا.':'Choose client and project only; never select a random old transaction.'}</small></span></label><label class="return-mode-card"><input type="radio" name="returnMode" value="BALANCE"><span><b>${ar?'رد مبلغ من رصيد العميل':'Refund from customer balance'}</b><small>${ar?'عندما ترد للعميل جزءًا من رصيده المتاح.':'Use when returning part of the customer available balance.'}</small></span></label></fieldset><label class="field return-balance-context">${ar?'العميل':'Client'}<select name="balanceClientId"><option value=""></option>${clients.map(x=>`<option value="${esc(x['معرف العميل'])}">${esc(x['الاسم العربي']||x['الاسم الإنجليزي'])}</option>`).join('')}</select></label><label class="field return-balance-context">${ar?'المشروع':'Project'}<select name="balanceProjectId"><option value=""></option>${projects.map(x=>`<option value="${esc(x['معرف المشروع'])}" data-client="${esc(x['معرف العميل'])}">${esc(x['الاسم العربي']||x['الاسم الإنجليزي'])}</option>`).join('')}</select></label>`;
  const withBalance=result.replace('<form id="linkedReturnForm">','<form id="linkedReturnForm">'+balance);
  setTimeout(()=>{const form=document.querySelector('#linkedReturnForm');if(form){syncReturnFilters_(form);syncLinkedReturnForm_(form)}},0);return withBalance;
}
function groupedRefundParts_(form){return [...form.querySelectorAll('input[data-refund-source]')].map(x=>({originalId:x.dataset.refundSource,version:Number(x.dataset.version),amount:Number(x.value)}));}
function syncGroupedRefund_(form){
  const grouped=form.elements.namedItem('groupedRefund')?.checked;if(!grouped)return false;
  const parts=groupedRefundParts_(form),amount=form.elements.namedItem('amount'),kind=form.elements.namedItem('kind');kind.value='CUSTOMER_REFUND';amount.value=String(Math.round(parts.reduce((s,x)=>s+x.amount,0)*100)/100);amount.removeAttribute('max');amount.readOnly=true;form.elements.namedItem('originalId').required=false;
  form.querySelector('button[type="submit"]').disabled=form.dataset.saving==='true'||parts.length<2||parts.some(x=>!Number.isFinite(x.amount)||x.amount<=0);return true;
}
document.addEventListener('click',event=>{
  const add=event.target.closest('#addRefundSource'),remove=event.target.closest('[data-remove-refund]');if(!add&&!remove)return;
  const form=event.target.closest('form');if(!form)return;const host=form.querySelector('#refundAllocationRows'),output=form.querySelector('output');
  if(remove){remove.closest('.refund-allocation-row').remove();form.dataset.key='';syncLinkedReturnForm_(form);return;}
  const source=(state.data.returnOptions||[]).find(x=>String(x.id)===form.elements.namedItem('originalId').value),ar=state.lang==='ar';
  if(!source||source.type!=='CUSTOMER_RECEIPT'){output.textContent=ar?'اختر تحصيل عميل أصلي أولًا.':'Select an original customer receipt first.';return;}
  if(groupedRefundParts_(form).some(x=>x.originalId===String(source.id))){output.textContent=ar?'الدفعة مضافة بالفعل.':'Receipt already added.';return;}
  const first=groupedRefundParts_(form)[0],original=first&&(state.data.returnOptions||[]).find(x=>String(x.id)===first.originalId);
  if(original&&['projectId','clientId','currency','exchangeRate','designExempt'].some(k=>String(source[k]??'')!==String(original[k]??''))){output.textContent=ar?'اختر دفعات لنفس العميل والمشروع والعملة وسعر الصرف والمعاملة.':'Receipts must share client, project, currency, FX rate and treatment.';return;}
  host.insertAdjacentHTML('beforeend',`<div class="refund-allocation-row"><label class="field">${esc(source.date)} — ${esc(source.description||source.reference||source.id)} — ${ar?'متاح':'Available'} ${esc(source.remaining)} ${esc(source.currency)}<input type="number" min=".01" step=".01" max="${esc(source.remaining)}" required value="${esc(source.remaining)}" data-refund-source="${esc(source.id)}" data-version="${esc(source.version)}"></label><button type="button" data-remove-refund="${esc(source.id)}">${ar?'إزالة':'Remove'}</button></div>`);
  form.elements.namedItem('groupedRefund').checked=true;form.dataset.key='';output.textContent='';syncLinkedReturnForm_(form);
});
function ensureUnlinkedReturnFields_(form){
  if(!form.elements.namedItem('returnDisposition')){const label=document.createElement('label');label.className='field return-disposition';label.innerHTML=`مصير مبلغ المرتجع<select name="returnDisposition"><option value="">اختر مصير المبلغ…</option><option value="KEEP_IN_COMPANY">يبقى في خزينة الشركة لصالح المشروع</option><option value="REFUND_CLIENT">استرداد ثم رد المبلغ للعميل</option></select>`;form.querySelector('.return-account')?.after(label);}
  let party=form.elements.namedItem('partyId');
  if(!party){const label=document.createElement('label');label.className='field return-unlinked-party';label.innerHTML=`${state.lang==='ar'?'المورد / المقاول «للرصيد الدائن»':'Supplier / contractor (for credit)'}<select name="partyId"><option value=""></option>${(state.data.parties||[]).map(x=>`<option value="${esc(x['معرف الطرف'])}">${esc(x['الاسم العربي']||x['الاسم الإنجليزي'])}</option>`).join('')}</select>`;form.querySelector('.return-account')?.after(label);party=label.querySelector('select');}
  let impact=form.querySelector('.return-impact-preview');if(!impact){impact=document.createElement('div');impact.className='return-impact-preview field-wide';impact.setAttribute('role','status');form.querySelector('.return-mode-guidance')?.before(impact);}
  return {party,impact};
}
function syncLinkedReturnForm_(form){
  const e=form.elements,groupFirst=e.namedItem('groupedRefund')?.checked&&groupedRefundParts_(form)[0],source=(state.data.returnOptions||[]).find(x=>String(x.id)===String(groupFirst?groupFirst.originalId:e.namedItem('originalId').value)),kind=e.namedItem('kind');
  const mode=e.namedItem('returnMode')?.value||'LINKED',balance=mode==='BALANCE',unlinked=mode==='UNLINKED';
  if(balance||unlinked){if(balance)kind.value='CUSTOMER_REFUND';else if(!['CASH','CREDIT'].includes(kind.value))kind.value='CASH';e.namedItem('originalId').required=false;e.namedItem('groupedRefund').checked=false;e.namedItem('originalId').disabled=true;form.classList.add('return-compact-mode');}
  else e.namedItem('originalId').disabled=false;
  if(!balance&&!unlinked)form.classList.remove('return-compact-mode');
  for(const option of kind.options)option.disabled=balance?option.value!=='CUSTOMER_REFUND':source?(source.type==='CUSTOMER_RECEIPT'?option.value!=='CUSTOMER_REFUND':option.value==='CUSTOMER_REFUND'):false;
  if(kind.selectedOptions[0]?.disabled)kind.value=source?.type==='CUSTOMER_RECEIPT'?'CUSTOMER_REFUND':'CASH';
  const credit=kind.value==='CREDIT',method=e.namedItem('paymentMethod'),account=e.namedItem('accountId'),extra=ensureUnlinkedReturnFields_(form);method.disabled=credit;const cash=method.value==='CASH';
  method.closest('label').hidden=credit;kind.closest('label').hidden=Boolean(balance);method.required=!credit;
  const accounts=(state.data.cashAccounts||[]).filter(x=>(!x['الحالة']||String(x['الحالة']).toUpperCase()==='ACTIVE')&&String(x['معرف حساب الأستاذ']||'')&&String(x['النوع']).toUpperCase()===(cash?'CASH':'BANK')&&(!source||!x['العملة']||x['العملة']===source.currency));
  const fingerprint=JSON.stringify([method.value,credit,source?.currency,accounts.map(x=>x['معرف الحساب النقدي'])]);
  if(account.dataset.fingerprint!==fingerprint){account.dataset.fingerprint=fingerprint;const old=account.value;account.innerHTML='<option value=""></option>'+accounts.map(x=>`<option value="${esc(x['معرف الحساب النقدي'])}">${esc(x['الاسم'])}</option>`).join('');account.value=accounts.some(x=>String(x['معرف الحساب النقدي'])===old)?old:cash&&accounts.length===1?accounts[0]['معرف الحساب النقدي']:'';account.dispatchEvent(new Event('input',{bubbles:true}));}
  account.closest('label').hidden=credit||(cash&&accounts.length<=1);account.required=!credit&&!cash||(!credit&&cash&&accounts.length>1);
  e.namedItem('amount').max=!balance&&source?String(source.remaining):'';
  const grouped=e.namedItem('groupedRefund')?.checked;
  if(!grouped){e.namedItem('amount').readOnly=false;e.namedItem('originalId').required=!balance&&!unlinked;}
  e.namedItem('balanceClientId').required=Boolean(balance||unlinked);e.namedItem('balanceProjectId').required=Boolean(balance||unlinked);extra.party.closest('label').hidden=!(unlinked&&credit);extra.party.required=Boolean(unlinked&&credit);
  const selectedProject=e.namedItem('balanceProjectId').selectedOptions[0];if((balance||unlinked)&&selectedProject?.dataset.client)e.namedItem('balanceClientId').value=selectedProject.dataset.client;
  for(const input of form.querySelectorAll('input[data-refund-source]'))input.disabled=!grouped;
  const guidance=form.querySelector('.return-mode-guidance');if(guidance)guidance.textContent=unlinked?(credit?(state.lang==='ar'?'لن تتحرك سيولة: يُخفض رصيد المورد وتكلفة المشروع بقيمة الإشعار الدائن.':'No cash moves: supplier payable and project cost are reduced by the credit note.'):(state.lang==='ar'?'يُسجل استلام المبلغ ثم رده للعميل على نفس المشروع؛ اختر هل الاستلام نقدي أم بنكي.':'The amount is received then refunded to the customer for the same project; choose cash or bank.')):balance?(state.lang==='ar'?'لا تختَر حركة قديمة؛ سيُخصم المبلغ من رصيد العميل المتاح للمشروع.':'Do not choose an old transaction; the amount is taken from the customer available project balance.'):(state.lang==='ar'?'اختر الحركة الصحيحة؛ سيمنع النظام تجاوز المبلغ المتاح للمرتجع.':'Choose the correct source; the system prevents returning more than the available amount.');
  const amountLabel=e.namedItem('amount')?.closest('label');if(amountLabel?.childNodes?.[0])amountLabel.childNodes[0].textContent=credit?(state.lang==='ar'?'قيمة الرصيد الدائن ':'Credit-note amount '):(kind.value==='CUSTOMER_REFUND'?(state.lang==='ar'?'المبلغ المردود للعميل ':'Amount refunded to customer '):(state.lang==='ar'?'المبلغ المستلم ':'Amount received '));extra.impact.textContent=credit?(state.lang==='ar'?'الأثر: لا يزيد الكاش · يقل رصيد المورد · تقل تكلفة المشروع.':'Impact: no cash increase · supplier balance decreases · project cost decreases.'):(kind.value==='CUSTOMER_REFUND'?(state.lang==='ar'?'الأثر: يقل رصيد العميل وتخرج القيمة من الحساب المختار.':'Impact: customer balance decreases and cash leaves the selected account.'):(state.lang==='ar'?'الأثر: تدخل القيمة إلى الحساب المختار؛ في الوضع غير المرتبط تُرد للعميل في نفس العملية.':'Impact: cash enters the selected account; in unlinked mode it is refunded to the customer in the same operation.'));
  form.querySelector('button[type="submit"]').disabled=(!source&&!balance&&!unlinked)||form.dataset.saving==='true';
  const disposition=e.namedItem('returnDisposition');if(disposition){disposition.disabled=!unlinked||credit;disposition.required=unlinked&&!credit;disposition.closest('label').hidden=!unlinked||credit;
  if(unlinked&&!credit){const keep=disposition.value==='KEEP_IN_COMPANY',refund=disposition.value==='REFUND_CLIENT';if(guidance)guidance.textContent=keep?'يُستلم المرتجع في خزينة الشركة ويظل لصالح المشروع، دون رد للعميل.':refund?'يُستلم المرتجع ثم يُصرف للعميل في نفس العملية.':'اختر مصير المبلغ: بقاؤه في الشركة أو رده للعميل.';extra.impact.textContent=keep?'الأثر: تزيد الخزينة وتقل تكلفة المشروع؛ لا يخرج مبلغ للعميل.':refund?'الأثر: استلام المرتجع ثم صرفه للعميل؛ صافي حركة الخزينة صفر.':'لن يتم التسجيل قبل اختيار مصير المبلغ.';}}
  syncGroupedRefund_(form);
}
const linkedReturnViewBase_=view;
view=function(){return linkedReturnViewBase_()+(!state.loading&&state.view==='transaction'?`<div id="linkedReturnsWorkspace">${linkedReturnsPanel_()}</div>`:'');};
document.addEventListener('click',async event=>{
  const button=event.target.closest('#loadLinkedReturnOptions');if(!button)return;button.disabled=true;const host=button.closest('#linkedReturnsWorkspace');
  try{const response=await api('return.options',{});if(!response?.ok)throw new Error(msg(response));state.data.returnOptions=response.data;if(host?.isConnected){host.innerHTML=linkedReturnsPanel_();const details=host.querySelector('details');if(details)details.open=true;}}
  catch(error){if(host?.isConnected){host.querySelector('output').textContent=error.message;button.disabled=false;}}
});
document.addEventListener('change',event=>{const form=event.target.form;if(form?.getAttribute('id')==='linkedReturnForm'){form.dataset.key='';if(event.target.name==='balanceProjectId'){const project=event.target.selectedOptions[0],client=form.elements.namedItem('balanceClientId');if(project?.dataset.client)client.value=project.dataset.client;}if(event.target.name.startsWith('filter_')){syncReturnFilters_(form,event.target.name);refreshReturnSearch_(form)}syncLinkedReturnForm_(form);}});
document.addEventListener('input',event=>{const form=event.target.form;if(form?.getAttribute('id')==='linkedReturnForm'){form.dataset.key='';if(event.target.name==='filter_query'){refreshReturnSearch_(form);syncLinkedReturnForm_(form);}if(event.target.dataset.refundSource)syncGroupedRefund_(form);}});
window.addEventListener('submit',async event=>{
  const form=event.target;if(form.getAttribute('id')!=='linkedReturnForm')return;event.preventDefault();event.stopImmediatePropagation();
  if(form.dataset.saving==='true'||!form.reportValidity())return;
  const payload=obj(form),mode=form.elements.namedItem('returnMode')?.value||'LINKED',balance=mode==='BALANCE',unlinked=mode==='UNLINKED',grouped=!balance&&!unlinked&&form.elements.namedItem('groupedRefund')?.checked,source=state.data.returnOptions.find(x=>String(x.id)===payload.originalId);if(!balance&&!unlinked&&!grouped&&!source)return;
  if(balance||unlinked){payload.scope=unlinked?'UNLINKED_PURCHASE_RETURN':'BALANCE';payload.projectId=payload.balanceProjectId;payload.clientId=payload.balanceClientId;payload.accountId=payload.accountId||'';payload.currency='EGP';delete payload.originalId;delete payload.version;delete payload.allocations;delete payload.balanceClientId;delete payload.balanceProjectId;}
  delete payload.returnDocument;payload.amount=Number(payload.amount);payload.version=source?.version;payload.idempotencyKey=form.dataset.key||(form.dataset.key=crypto.randomUUID());if(grouped)payload.allocations=groupedRefundParts_(form);
  form.dataset.saving='true';syncLinkedReturnForm_(form);let failure='';
  try{payload.documentId=await uploadOptionalFile(form,'returnDocument');const response=await api(grouped?'return.customerGrouped':'return.create',payload);if(!response?.ok)throw new Error(msg(response));const fresh=await api('return.options',{});if(!fresh?.ok)throw new Error(msg(fresh));state.data.returnOptions=fresh.data;const host=form.closest('#linkedReturnsWorkspace');if(host?.isConnected){host.innerHTML=linkedReturnsPanel_();host.querySelector('details').open=true;host.querySelector('output').textContent=t('success');}}
  catch(error){failure=error.message;}finally{form.dataset.saving='false';if(form.isConnected){syncLinkedReturnForm_(form);if(failure)form.querySelector('output').textContent=failure;}}
},true);

async function openMasterReviewEditor_(entity,id,onClose){
  const response=await api('master.editable',{entity,id});if(!response?.ok)throw new Error(msg(response));
  const key=masterListKey_(entity),idField=masterIdField_(entity);state.data[key]=state.data[key]||[];
  const at=state.data[key].findIndex(x=>String(x[idField])===String(id));if(at<0)state.data[key].push(response.data.record);else state.data[key][at]=response.data.record;
  state.masterEdit={entity,id};const dialog=document.createElement('dialog');dialog.className='panel';dialog.style.cssText='width:min(950px,95vw);max-height:90vh;overflow:auto';
  dialog.innerHTML=`<div class="master-edit-form-host">${masterEditForm_()}</div><button type="button" class="close-master-review">${state.lang==='ar'?'إغلاق والعودة للتفاصيل':'Close and return to details'}</button>`;
  dialog.querySelector('.close-master-review').onclick=()=>{state.masterEdit=null;dialog.close();dialog.remove();if(onClose)onClose();};
  document.body.append(dialog);dialog.showModal();await extendMasterEditFields_();
}

const helpStartSix_=HELP_TOPICS.find(x=>x.id==='start');
Object.assign(helpStartSix_,{stepsAr:['افتح رابط FOOZIX المعتمد. كتابة البريد اختيارية.','اضغط «الدخول بحساب Google» واختر حسابك المسجل في النظام من حساباتك لدى Google، أو استخدم «حساب آخر». لا تظهر لك قائمة موظفي الشركة.','بعد نجاح الدخول يتذكر المتصفح الجلسة. الجهاز الجديد يحتاج تسجيل الدخول بحسابك، دون رمز بريد من النظام.','استخدم القائمة الجانبية وعلامة المساعدة للبحث عن المهمة.'],stepsEn:['Open the approved FOOZIX link; email entry is optional.','Choose Sign in with Google and select your own authorized Google account, or Use another account. Company user lists are never displayed.','The browser retains the signed session. On another device sign in to your Google account; the ERP does not send an email code.','Use navigation and Help to find any task.']});
const helpErrorsSix_=HELP_TOPICS.find(x=>x.id==='errors');
Object.assign(helpErrorsSix_,{stepsAr:['اقرأ رسالة الخطأ واحتفظ بمعرف الطلب إن ظهر.','تأكد من الإنترنت وأعد محاولة القراءة. بعد خطأ أثناء الحفظ تحقّق من نتيجة الحركة قبل إنشاء حركة جديدة.','افتح رابط البرنامج المعتمد، وليس رابط Google Script القديم. عند انتهاء الجلسة اختر حساب Google المسجل في النظام.','إذا استمرت المشكلة أرسل للمسؤول نص الرسالة ومعرف الطلب والوقت، دون كلمة سر أو رمز دخول.'],stepsEn:['Read the error and keep the request ID.','Check connectivity and retry reads. After a save error verify the record before creating another transaction.','Use the approved application link, not an old Google Script link. If the session expires choose your authorized Google account.','If it continues, send the message, request ID and time to the administrator, never a password or sign-in code.']});
HELP_TOPICS.push(
 {id:'return',view:'transaction',titleAr:'مرتجع مشتريات أو رد أموال عميل',titleEn:'Purchase return or customer refund',keys:'مرتجع مرتجعات ارجاع رجعت فلوس رد العميل رصيد دائن مورد refund return supplier credit',stepsAr:['افتح «تسجيل حركة جديدة» ثم «فتح تسجيل المرتجعات ورد دفعات العملاء».','اختر الحركة الأصلية. أدخل مبلغًا موجبًا شامل الضريبة بعملتها، لا يتجاوز المتبقي بعد المرتجعات السابقة.','للمشتريات اختر استردادًا نقديًا أو رصيدًا دائنًا عند المورد؛ الرصيد الدائن لا يزيد السيولة. لتحصيل العميل اختر رد أموال للعميل.','حدد التاريخ والسبب. للنقدي يُختار الصندوق، وللتحويل أو الشيك اختر البنك؛ المرفق اختياري.','احفظ. يُثبت المرتجع ويظهر للمراجعة المستقلة، وتنعكس تكلفته وضريبته ونسبته الأصلية تلقائيًا.'],stepsEn:['Open New transaction, then Open returns and customer refunds.','Select the original transaction and enter a positive tax-inclusive amount in its currency, within its remaining return limit.','For purchases choose cash refund or supplier credit; credit does not increase cash. For a customer receipt choose customer refund.','Enter date and reason, choose cash or bank as appropriate, and optionally attach evidence.','Save. The return posts for independent review and reverses the original cost, VAT and markup proportionally.']},
 {id:'agreementValue',view:'parties',titleAr:'استبدال قيمة اتفاق أو زيادة تكلفته',titleEn:'Replace agreement value or add a cost change',keys:'اتفاق عقد مقاول مورد تعديل قيمة جمع زيادة خصم نهائي total agreement amendment replace delta',stepsAr:['افتح «الموردون والمقاولون» ثم «تعديل الاتفاق».','اختر الاتفاق وانتظر تحميل قيمته الحالية.','«استبدال الإجمالي بقيمة نهائية» يضع المبلغ الذي تكتبه كإجمالي جديد. «زيادة أو خصم» يضيف المبلغ إلى الإجمالي؛ السالب خصم.','راجع معاينة الإجمالي الحالي والتغيير والإجمالي النهائي، واكتب السبب ثم احفظ.','المدفوع والمتبقي يعتمد على الحركات المرحلة المرتبطة صراحة بالاتفاق؛ لا يربط النظام دفعات قديمة بالتخمين.'],stepsEn:['Open Suppliers & contractors, then Amend agreement.','Select the agreement and wait for its current value.','Set final total replaces the total. Add / deduct changes it by the entered amount; a negative change deducts.','Check current value, change and final total, enter a reason and save.','Paid and remaining use posted entries explicitly linked to the agreement; historical links are never guessed.']},
 {id:'reviewHistory',view:'tasks',titleAr:'تعديل حركة ومراجعتها أو الرجوع لمراجعة سابقة',titleEn:'Edit and review an entry or revisit a previous review',keys:'تفاصيل تعديل مراجعة تمت اعتماد شهور ارشيف افتح approved history review edit',stepsAr:['افتح «المهام والموافقات». الطلبات المعلقة تظل في الأعلى حتى لو تغير الشهر.','اضغط «فتح التفاصيل والمراجعة». راجع كل البيانات والمرفقات، وعدّل بنفسك إن كانت صلاحيتك تسمح أو اطلب التصحيح من صاحب الحركة.','بعد التصحيح تحتاج الحركة مراجعة مستقلة؛ المنشئ وآخر من عدّلها لا يعتمدانها بأنفسهما.','استخدم «سجل المراجعات السابقة» للفترات غير المقفلة، أو اختر شهرًا مؤرشفًا. السجلات لا تُحذف عند الإقفال.','تصحيح حركة في فترة مقفلة يحتاج فك الإقفال أولًا بالصلاحية المناسبة وسبب مسجل.'],stepsEn:['Open Tasks & approvals. Pending requests remain above even when the month changes.','Open details and review all fields and attachments. Edit directly if authorized or request correction from the creator.','Corrections require independent review; the creator and last editor cannot self-approve.','Use Previous reviews for open periods or choose an archived month. Closing never deletes records.','Editing a closed-period entry requires authorized reopening with an audited reason.']},
 {id:'markupAttribution',view:'projects',titleAr:'معرفة النسبة المحصلة والمسحوبة داخليًا',titleEn:'Track collected markup and internal withdrawals',keys:'نسبة ربح مكسب مسحوب سحب فلوس الشركة محصل متبقي داخلي profit markup withdrawal allocation',stepsAr:['من الرئيسية أو المشروعات افتح «عرض تفاصيل النسبة والمسحوبات الداخلية».','راجع المستحق والمحصّل وغير المحصّل والمسحوب الموزع والمتبقي من المحصّل لكل مشروع.','لتوزيع مبلغ اختر سحب شريك مسجلًا بالفعل، ثم المشروع والمبلغ والسبب. لا تختَر تحويلًا بين حسابات الشركة.','هذا توزيع داخلي فقط: لا ينفذ سحبًا جديدًا، ولا يضيف مصروفًا، ولا يخصم النسبة مرة ثانية من رصيد العميل، ولا يظهر في كشف العميل.','يمكن تعديل توزيع سابق؛ لا يتجاوز مجموع التوزيعات مبلغ السحب أو النسبة المحصلة المتاحة.'],stepsEn:['From Home or Projects open internal markup and withdrawal details.','Review earned, collected, uncollected, attributed withdrawals and remaining collected markup by project.','Select an already posted partner withdrawal, project, amount and reason; internal bank transfers are not profit withdrawals.','Attribution does not move cash, add expenses, deduct markup again from client funds or appear on customer statements.','Edit an earlier allocation if needed, within the withdrawal and collected-markup limits.']},
 {id:'accountingArchive',view:'finance',titleAr:'السنة الحالية وأرشيف الدفاتر وإقفال شهر أو سنة',titleEn:'Current-year books, archive and period closing',keys:'دفتر استاذ يومية تقفيل اقفال سنة شهر سنوات قديمة ارشيف opening ledger archive close year month',stepsAr:['الدفاتر المحاسبية تبدأ افتراضيًا بالسنة الحالية. اختر أي تاريخ من وإلى أو سنة من الأرشيف.','حركات السنوات السابقة لا تُحذف: تظهر ضمن الأرشيف وتُحمل أرصدتها الافتتاحية في الفترة المختارة.','من البنوك والسيولة اختر إقفال شهر أو سنة كاملة واكتب السبب. يمنع الإقفال مع وجود حركات غير مراجعة أو قيد غير متوازن.','فك الإقفال متاح للصلاحيات المخولة فقط وبسبب مسجل.','اطبع التقرير بعد اختياره؛ إعداد الطباعة A4، والبيانات تعكس القيود المرحلة.'],stepsEn:['Accounting books default to the current year. Choose any from/to dates or an archived year.','Prior entries are retained and contribute opening balances to the chosen period.','In Banks & liquidity select month or full-year closing and enter a reason. Unreviewed entries or an unbalanced journal block closing.','Reopening is restricted to authorized roles with an audited reason.','Build and print the selected posted-journal report in A4.']}
);

const duplicateCancellationReportBase_=reports;
function openDuplicateCancellationDialog_(id,sourceDialog){
  const dialog=document.createElement('dialog');dialog.className='panel';dialog.style.cssText='width:min(700px,95vw);max-height:90vh;overflow:auto';
  dialog.innerHTML=`<h2>${state.lang==='ar'?'إلغاء حركة كتسجيل مكرر':'Cancel a duplicate movement'}</h2><p>${state.lang==='ar'?'لن تُحذف الحركة. إذا ثبت أنها تكرار، سينشئ النظام قيد عكس ويحفظ سجل المراجعة.':'The movement will not be deleted. Once confirmed as a duplicate, the system creates an audited reversing entry.'}</p><form id="duplicateDialogForm"><label class="field">${state.lang==='ar'?'معرف الحركة الأصلية التي ستبقى':'ID of the movement to retain'}<input name="retainedId" required></label><button type="button" id="duplicateDialogPreview">${state.lang==='ar'?'فحص التطابق':'Check match'}</button><output role="status"></output><label class="field">${state.lang==='ar'?'سبب الإلغاء':'Cancellation reason'}<input name="reason" required></label><label class="check-line"><input name="confirmed" type="checkbox" required><span>${state.lang==='ar'?'أؤكد أنها نفس الدفعة وليست دفعتين منفصلتين':'I confirm these are the same payment, not two separate payments'}</span></label><div class="actions"><button type="submit" disabled>${state.lang==='ar'?'إلغاء الأثر بقيد عكسي':'Reverse duplicate effect'}</button><button type="button" id="duplicateDialogClose">${state.lang==='ar'?'إغلاق':'Close'}</button></div></form>`;
  const form=dialog.querySelector('form'),close=()=>{dialog.close();dialog.remove()};dialog.querySelector('#duplicateDialogClose').onclick=close;
  dialog.querySelector('#duplicateDialogPreview').onclick=async()=>{const output=form.querySelector('output');try{const response=await api('transaction.duplicatePreview',{id,retainedId:form.elements.retainedId.value.trim()});if(!response?.ok)throw new Error(msg(response));form._duplicatePreview=response.data;output.textContent=[response.data.project,response.data.date,money(response.data.amount),response.data.account].filter(Boolean).join(' — ');form.querySelector('button[type=submit]').disabled=response.data.status!=='POSTED';}catch(error){output.textContent=error.message;}};
  form.onsubmit=async event=>{event.preventDefault();if(!form._duplicatePreview||!form.reportValidity())return;const output=form.querySelector('output'),button=form.querySelector('button[type=submit]');try{button.disabled=true;const response=await api('transaction.cancelDuplicate',{...form._duplicatePreview,reason:form.elements.reason.value,confirmed:form.elements.confirmed.checked});if(!response?.ok)throw new Error(msg(response));output.textContent=(state.lang==='ar'?'تم الإلغاء بقيد عكسي: ':'Cancelled with reversing entry: ')+response.data.journalId;sourceDialog?.close();sourceDialog?.remove();}catch(error){output.textContent=error.message;button.disabled=false;}};
  document.body.append(dialog);dialog.showModal();
}
reports=function(){return duplicateCancellationReportBase_();};
document.addEventListener('input',event=>{const form=event.target.form;if(form?.getAttribute('id')==='duplicateCancellation'&&['id','retainedId'].includes(event.target.name)){form._duplicatePreview=null;form.querySelector('button[type=submit]').disabled=true;}});
document.addEventListener('click',async event=>{const button=event.target.closest('#previewDuplicateCancellation');if(!button)return;const form=button.form;try{button.disabled=true;const response=await api('transaction.duplicatePreview',{id:form.elements.namedItem('id').value.trim(),retainedId:form.elements.namedItem('retainedId').value.trim()});if(!response?.ok)throw new Error(msg(response));form._duplicatePreview=response.data;form.querySelector('output').textContent=[response.data.project,response.data.date,money(response.data.amount),response.data.account,'المكرر: '+response.data.description,'الأصلية: '+response.data.retainedDescription,'مستند الأصلية: '+response.data.retainedDocument].join(' — ');form.querySelector('button[type=submit]').disabled=response.data.status!=='POSTED';}catch(error){form.querySelector('output').textContent=error.message;}finally{button.disabled=false;}});
window.addEventListener('submit',async event=>{const form=event.target;if(form.getAttribute('id')!=='duplicateCancellation')return;event.preventDefault();event.stopImmediatePropagation();if(!form._duplicatePreview||form.dataset.saving==='true'||!form.reportValidity())return;const button=form.querySelector('button[type=submit]');form.dataset.saving='true';button.disabled=true;try{const response=await api('transaction.cancelDuplicate',{...form._duplicatePreview,reason:form.elements.namedItem('reason').value,confirmed:form.elements.namedItem('confirmed').checked});if(!response?.ok)throw new Error(msg(response));form.querySelector('output').textContent='تم إلغاء أثر السطر المكرر بقيد عكسي '+response.data.journalId+'؛ الحركة الأصلية لم تتغير.';form._duplicatePreview=null;}catch(error){form.querySelector('output').textContent=error.message;button.disabled=false;}finally{form.dataset.saving='false';}},true);

// Preserve the existing editing controls while separating cash from work charges.
// Preserve the existing editing controls while separating cash from work charges.
// Preserve the existing editing controls while separating cash from work charges.
// Preserve the existing editing controls while separating cash from work charges.
// Preserve the existing editing controls while separating cash from work charges.
const financialDetailBase_=detailTable_;
// Switching between the already-loaded summary and detail views is a local
// render only. Re-querying the same project made the detailed statement appear
// to freeze even though its data was already present.
let projectReportRequest_=null,projectReportRequestId_='';
async function loadProjectReportOnce_(projectId){
  if(state.data.projectReport&&String(state.data.reportProjectId||'')===String(projectId))return state.data.projectReport;
  if(projectReportRequest_&&projectReportRequestId_===String(projectId))return projectReportRequest_;
  projectReportRequestId_=String(projectId);
  projectReportRequest_=(async()=>{const response=await api('report.project',{projectId});if(!response?.ok)throw new Error(msg(response));return response.data})().finally(()=>{projectReportRequest_=null;projectReportRequestId_=''});
  return projectReportRequest_;
}
function syncSelectedProjectReport_(selection) {
  const loaded = String(state.data.reportProjectId || '');
  const matches = Boolean(state.data.projectReport && loaded && selection.value === loaded);
  const report = document.getElementById('reportOutput');
  if (report) report.hidden = !matches;
  for (const button of document.querySelectorAll('#printReport,[data-download-report-for="printReport"]')) {
    button.disabled = !matches;
  }
}
document.addEventListener('change',event=>{
  if(event.target.matches?.('select[name="reportProject"]'))syncSelectedProjectReport_(event.target);
},true);
document.addEventListener('click',async event=>{
  const button=event.target.closest?.('#summaryReport,#detailReport');if(!button)return;
  event.preventDefault();event.stopImmediatePropagation();
  const selection=document.querySelector('[name=reportProject]');
  const projectId=selection?.value||state.data.reportProjectId;
  if(selection)syncSelectedProjectReport_(selection);
  if(!projectId)return;
  const mode=button.id==='detailReport'?'detail':'summary',buttons=[...document.querySelectorAll('#summaryReport,#detailReport')];
  buttons.forEach(x=>{x.disabled=true;x.setAttribute('aria-busy','true')});
  const current=()=>!selection||(selection.isConnected&&selection.value===projectId);
  try{
    const report=await loadProjectReportOnce_(projectId);
    if(current()){state.data.projectReport=report;state.data.reportProjectId=projectId;state.data.reportMode=mode;render()}
  }catch(error){if(current())fail(error)}
  finally{buttons.forEach(x=>{x.disabled=false;x.removeAttribute('aria-busy')})}
},true);
function orderCustomerReceiptsBySource_(rows){
  return [...rows].sort((a,b)=>{
    const x=Number(a.migrationSourceOrder),y=Number(b.migrationSourceOrder),hasX=a.migrationSourceOrder!==null&&a.migrationSourceOrder!==undefined,hasY=b.migrationSourceOrder!==null&&b.migrationSourceOrder!==undefined;
    if(hasX&&hasY)return x-y;
    if(hasX!==hasY)return hasX?-1:1;
    return String(a.transactionDate||'').localeCompare(String(b.transactionDate||''))||String(a.transactionId||'').localeCompare(String(b.transactionId||''));
  });
}
detailTable_=function(report){
  const ar=state.lang==='ar',cash=orderCustomerReceiptsBySource_((report.statement||[]).filter(x=>['CUSTOMER_RECEIPT','CUSTOMER_REFUND'].includes(x.type))),work=(report.statement||[]).filter(x=>!['CUSTOMER_RECEIPT','CUSTOMER_REFUND'].includes(x.type));
  const notes=!!state.reportOptions?.showInternalNotes,editable=canAction('transactions','edit');
  const payments=cash.length?`<section class="report-receipts"><h2>${ar?'دفعات العملاء والمبالغ المردودة — ليست مصروفات':'Customer receipts and refunds — not expenses'}</h2><div class="report-table"><table><thead><tr>${(ar?['التاريخ','نوع الحركة','البيان','المتحصل','المردود للعميل']:['Date','Movement','Description','Received','Refunded to customer']).map(x=>`<th>${x}</th>`).join('')}${notes?`<th>${ar?'ملاحظات داخلية':'Internal notes'}</th>`:''}${editable?`<th class="no-print">${ar?'التفاصيل':'Details'}</th>`:''}</tr></thead><tbody>${cash.map(x=>`<tr><td>${esc(formatDateValue_(x.transactionDate))}</td><td>${esc(x.type==='CUSTOMER_REFUND'?(ar?'رد مبلغ للعميل':'Customer refund'):(x.design?(ar?'دفعة تصميم':'Design receipt'):(ar?'دفعة من العميل':'Customer receipt')))}</td><td>${esc(x.description||'—')}</td><td>${x.type==='CUSTOMER_RECEIPT'?money(Math.abs(Number(x.receipt||x.amount||0))):'—'}</td><td>${x.type==='CUSTOMER_REFUND'?money(Math.abs(Number(x.receipt||x.amount||0))):'—'}</td>${notes?`<td>${esc(x.notes||'—')}</td>`:''}${editable?`<td class="no-print"><button type="button" class="secondary transaction-correct" data-id="${esc(x.transactionId||'')}">${ar?'فتح التفاصيل / التعديل':'Open details / edit'}</button></td>`:''}</tr>`).join('')}</tbody></table></div></section>`:'';
  const internal=!!state.reportOptions?.internalCopy;
  const copyOption=`<label class="check-line"><input id="reportInternalCopy" type="checkbox" ${internal?'checked':''}><span>${ar?'نسخة داخلية — إظهار قيم البنود التي تتحملها الشركة عند الطباعة':'Internal copy — print company-account amounts'}</span></label>`;
  const detail=financialDetailBase_({...report,statement:work}).replace('</div><div class="report-table">',copyOption+'</div><div class="report-table">');
  return payments+`<h2>${ar?'تفاصيل الأعمال والمصروفات والمرتجعات':'Work, expenses and purchase returns'}</h2>`+detail;
};
document.addEventListener('change',event=>{if(event.target.id!=='reportInternalCopy')return;state.reportOptions.internalCopy=event.target.checked;render()},true);
let companyPrintRestore_=[];
function prepareCompanyPrintAmounts_(){
  restoreCompanyPrintAmounts_();
  document.body.classList.toggle('internal-report-copy',!!state.reportOptions?.internalCopy);
  if(state.reportOptions?.internalCopy)return;
  companyPrintRestore_=[...document.querySelectorAll('.company-account-row .company-print-amount')].map(cell=>({cell,html:cell.innerHTML}));
  companyPrintRestore_.forEach(x=>{x.cell.textContent='—'});
}
function restoreCompanyPrintAmounts_(){for(const x of companyPrintRestore_)if(x.cell?.isConnected)x.cell.innerHTML=x.html;companyPrintRestore_=[];document.body.classList.remove('internal-report-copy')}
window.addEventListener('beforeprint',prepareCompanyPrintAmounts_);
window.addEventListener('afterprint',restoreCompanyPrintAmounts_);

const txDynamicFieldsEmployeeBase_=txDynamicFields;
txDynamicFields=function(type){const html=txDynamicFieldsEmployeeBase_(type);return type==='PAYROLL_PAYMENT'?txSelectSmart('employeeId',t('employee'),state.data.employees||[],'معرف الموظف')+html:html};
const CLIENT_BUILD_='5.0.125';
let financialRefreshBusy_=false,financialStale_=false,financialVersionMismatch_=false,financialRefreshFailed_=false,financialAutoRefreshTimer_=0;
const financialWorkspaceRevisions_=new WeakMap();
function financialWorkspaceRevision_(){return financialWorkspaceRevisions_.get(state.data)?.get(state.view)||null;}
function rememberFinancialWorkspaceRevision_(revision){
  const revisions=financialWorkspaceRevisions_.get(state.data)||new Map();
  revisions.set(state.view,revision);financialWorkspaceRevisions_.set(state.data,revisions);
}
function copyWorkspaceData_(data){
  const copy={...data},revisions=financialWorkspaceRevisions_.get(data);
  if(revisions)financialWorkspaceRevisions_.set(copy,new Map(revisions));
  return copy;
}
const financialReadViews_=new Set(['dashboard','projects','finance','reports','parties','tasks','clients','employees','loans','assets','audit']);
const financialDirtyForms_=new WeakSet();
let financialChangeGeneration_=0;
function financialWriteForm_(form){return Boolean(form&&!form.hasAttribute('data-read-only-form'));}
function trackFinancialDraft_(event){if(financialWriteForm_(event.target.form))financialDirtyForms_.add(event.target.form);}
document.addEventListener('input',trackFinancialDraft_);
document.addEventListener('change',trackFinancialDraft_);
function financialUnsaved_(){return [...document.querySelectorAll('form')].some(form=>{
  if(!financialWriteForm_(form)||!financialDirtyForms_.has(form))return false;
  const initial=form.dataset.workspaceInitial;
  return initial?initial!==workspaceFormSignature_(form):financialDirtyForms_.has(form);
});}
function financialMarkStale_(){
  financialStale_=true;state.loadedAt={};
  const html=financialFreshnessHtml_(),existing=document.querySelector('#financialFreshness');if(existing){if(html)existing.outerHTML=html;else existing.remove()}else if(html)(document.querySelector('.content')||document.querySelector('main'))?.insertAdjacentHTML('afterbegin',html);
}
function financialFreshnessHtml_(){
  const unsaved=financialUnsaved_();
  if((!financialVersionMismatch_&&!financialRefreshFailed_&&!unsaved)||(!financialVersionMismatch_&&!financialStale_))return '';
  const ar=state.lang==='ar',message=financialVersionMismatch_?(ar?'يوجد إصدار أحدث وسيُطبّق تلقائيًا بعد حفظ النموذج المفتوح.':'A newer version will be applied automatically after the open form is saved.'):(financialRefreshFailed_?(ar?'تعذر التحديث التلقائي. اضغط لتحديث الصفحة الحالية فقط.':'Automatic refresh failed. Refresh the current page only.'):(ar?'احفظ النموذج المفتوح ليظهر التحديث تلقائيًا.':'Save the open form to apply the update automatically.'));
  return `<aside id="financialFreshness" class="panel no-print" role="status"><span>${esc(message)}</span> <button type="button" id="refreshFinancialData" class="secondary">${ar?'تحديث البيانات':'Refresh data'}</button></aside>`;
}
const financialViewBase_=view;
view=function(){const html=financialViewBase_();return state.profile&&financialReadViews_.has(state.view)?financialFreshnessHtml_()+html:html;};
async function financialReadRevision_(){
  const response=await financialApiBase_('app.freshness',{});if(!response?.ok)throw new Error(msg(response));
  financialVersionMismatch_=response.data.version!==CLIENT_BUILD_;return response.data;
}
const financialApiBase_=api;
const financialChangeActions_=new Set([
  'transaction.create','transaction.createAndSubmit','transaction.submit','transaction.post','transaction.correct',
  'transaction.reclassify','transaction.cancelDuplicate','transaction.cancel','transaction.directPaymentBatchApply',
  'return.create','return.customerGrouped','master.create','master.update','master.deactivate','master.delete',
  'approval.decide','agreement.create','agreement.amend','agreement.certify','employee.change',
  'loan.create','loan.repay','loan.edit','payroll.ensure','payroll.calculate','payroll.saveDetail','payroll.submit','payroll.lock',
  'markup.allocate','markup.usageSave','markup.usageBatchSave','markup.usageDecide','project.closing.request',
  'finance.period.close','finance.period.reopen','accounting.manualJournal','asset.classification.apply',
  'settings.safeWithdrawalBuffer.update','permission.set','projectAccounting.designDirection.apply',
  'projectAccounting.designRepairs.apply','bank.statement.create','bank.statement.importRows','bank.statement.allocate',
  'bank.statement.matchRows','bank.statement.releaseMatch','bank.statement.review','bank.statement.submitFee'
]);
function financialInvalidateAfterWrite_(){
  financialChangeGeneration_++;
  financialMarkStale_();
  financialQueueRefresh_();
}
function financialQueueRefresh_(delay=50){clearTimeout(financialAutoRefreshTimer_);financialAutoRefreshTimer_=setTimeout(()=>refreshFinancialData_(),delay);}
api=async function(action,payload){
  const form=document.activeElement?.form||document.activeElement?.closest?.('form');
  const formSignature=financialWriteForm_(form)?workspaceFormSignature_(form):null;
  const response=await financialApiBase_(action,payload);
  if(response?.ok&&financialChangeActions_.has(action)){
    if(formSignature!==null&&formSignature===workspaceFormSignature_(form)){
      financialDirtyForms_.delete(form);
      form.dataset.workspaceInitial=formSignature;
    }
    financialInvalidateAfterWrite_();
    try{localStorage.setItem('foozix.dataChanged',String(Date.now()));}catch(error){}
  }
  return response;
};
const financialLoadBase_=load;
function acceptViewFreshness_(freshness){
  if(!freshness?.revision||typeof freshness.stable!=='boolean')return false;
  rememberFinancialWorkspaceRevision_(freshness.stable?freshness.revision:null);
  financialVersionMismatch_=freshness.version!==CLIENT_BUILD_;
  financialStale_=financialVersionMismatch_||!freshness.stable;
  financialRefreshFailed_=false;
  return true;
}
load=async function(){
  const viewName=state.view;
  if(!financialReadViews_.has(viewName))return financialLoadBase_();
  const previousRevision=financialWorkspaceRevision_(),tabId=state.activeWorkspaceTab;
  const freshness=await financialLoadBase_();
  if(state.view!==viewName||state.activeWorkspaceTab!==tabId)return;
  if(state.initialViewStatus?.view===viewName&&state.initialViewStatus.tabId===state.activeWorkspaceTab)state.initialViewStatus=null;
  if(viewName==='dashboard'&&Array.isArray(state.data.projects)){
    state.data.projectFinancialSummary=buildProjectFinancialSummary_(state.data.projects);
  }
  if(!acceptViewFreshness_(freshness)){
    const current=await financialReadRevision_().catch(()=>null);
    if(state.view!==viewName||state.activeWorkspaceTab!==tabId)return;
    if(!current){financialRefreshFailed_=true;financialStale_=true;return;}
    acceptViewFreshness_({...current,stable:previousRevision===current.revision});
  }
};
const financialOpenBase_=openView;
function financialSavedView_(){try{const saved=localStorage.getItem('foozix.view');return financialReadViews_.has(saved)||['transaction','settings'].includes(saved)?saved:'dashboard'}catch(error){return 'dashboard'}}
openView=async function(next){try{localStorage.setItem('foozix.view',next)}catch(error){}const cached=Date.now()-Number(state.loadedAt[next]||0)<300000,result=await financialOpenBase_(next);if(cached&&financialReadViews_.has(next))financialQueueRefresh_(0);return result;};
async function refreshFinancialData_(){
  if(financialRefreshBusy_||state.loading||initialViewPendingHere_()||!state.profile||!financialReadViews_.has(state.view)||document.visibilityState==='hidden')return;
  const viewName=state.view,tabId=state.activeWorkspaceTab,generation=financialChangeGeneration_;
  const sameView=()=>state.view===viewName&&state.activeWorkspaceTab===tabId;
  financialRefreshBusy_=true;
  try{
    if(!financialStale_||financialVersionMismatch_){
      const current=await financialReadRevision_();
      if(!sameView())return;
      if(financialVersionMismatch_){financialMarkStale_();return;}
      if(current.revision!==financialWorkspaceRevision_())financialMarkStale_();
    }
    if(!financialStale_||financialUnsaved_())return;
    await load();
    if(!sameView()||generation!==financialChangeGeneration_)return;
    if(financialUnsaved_()){financialMarkStale_();return;}
    // A report must be rebuilt explicitly after changes to its source.
    workspaceCaptureSnapshot_();
    state.workspaceRestorePending=tabId;
    for(const key of ['projectReport','accountingReport','financialStatements','vendorStatement','periodReport','accountantPackage'])delete state.data[key];
    render();
  }catch(error){
    if(sameView()){financialRefreshFailed_=true;financialMarkStale_();}
  }finally{
    financialRefreshBusy_=false;
    if(generation!==financialChangeGeneration_){
      financialMarkStale_();
      financialQueueRefresh_();
    }
  }
}
let pullRefreshStartY_=0,pullRefreshDistance_=0,pullRefreshTracking_=false,pullRefreshRunning_=false;
function pullRefreshIndicator_(){
  let indicator=document.querySelector('#pullRefreshIndicator');
  if(!indicator){indicator=document.createElement('div');indicator.id='pullRefreshIndicator';indicator.className='pull-refresh-indicator no-print';indicator.setAttribute('role','status');indicator.textContent=state.lang==='ar'?'اسحب للتحديث':'Pull to refresh';document.body.append(indicator);}
  return indicator;
}
function pullRefreshReset_(delay=0){
  const finish=()=>{const indicator=document.querySelector('#pullRefreshIndicator');if(indicator){indicator.classList.remove('visible','ready','refreshing');indicator.style.removeProperty('--pull-distance');}pullRefreshDistance_=0;pullRefreshTracking_=false;};
  delay?setTimeout(finish,delay):finish();
}
async function pullRefreshCurrentView_(){
  if(initialViewPendingHere_()){await loadInitialWorkspaceView_();return Boolean(state.loadedAt[state.view]);}
  if(pullRefreshRunning_||financialRefreshBusy_||state.loading||!state.profile)return false;
  const indicator=pullRefreshIndicator_(),ar=state.lang==='ar';
  if(financialUnsaved_()){indicator.textContent=ar?'احفظ أو أغلق التعديل أولًا':'Save or close the edit first';indicator.classList.add('visible');pullRefreshReset_(1800);return false;}
  pullRefreshRunning_=true;indicator.textContent=ar?'جارٍ تحديث الصفحة الحالية…':'Refreshing this page…';indicator.classList.add('visible','refreshing');
  try{
    if(financialReadViews_.has(state.view)){financialMarkStale_();await refreshFinancialData_();}
    else{const currentView=state.view;state.loading=true;render();try{await load();state.loadedAt[currentView]=Date.now();financialRefreshFailed_=false;}catch(error){financialRefreshFailed_=true;state.notice={type:'error',text:error.message||String(error)};}finally{state.view=currentView;state.loading=false;render();}}
    indicator.textContent=financialRefreshFailed_?(ar?'تعذر التحديث؛ حاول مرة أخرى':'Refresh failed; try again'):(ar?'تم تحديث الصفحة':'Page refreshed');return !financialRefreshFailed_;
  }
  finally{pullRefreshRunning_=false;pullRefreshReset_(financialRefreshFailed_?1800:700);}
}
document.addEventListener('touchstart',event=>{
  if(event.touches.length!==1||window.scrollY>0||state.loading||pullRefreshRunning_||event.target.closest('dialog,.help-center,.sidebar'))return;
  pullRefreshStartY_=event.touches[0].clientY;pullRefreshDistance_=0;pullRefreshTracking_=true;
},{passive:true});
document.addEventListener('touchmove',event=>{
  if(!pullRefreshTracking_||event.touches.length!==1)return;
  const distance=event.touches[0].clientY-pullRefreshStartY_;
  if(distance<=0){pullRefreshReset_();return;}
  pullRefreshDistance_=Math.min(110,distance*.55);if(distance>8)event.preventDefault();
  const indicator=pullRefreshIndicator_();indicator.textContent=pullRefreshDistance_>=68?(state.lang==='ar'?'اترك للتحديث':'Release to refresh'):(state.lang==='ar'?'اسحب للتحديث':'Pull to refresh');indicator.style.setProperty('--pull-distance',pullRefreshDistance_+'px');indicator.classList.add('visible');indicator.classList.toggle('ready',pullRefreshDistance_>=68);
},{passive:false});
document.addEventListener('touchend',()=>{if(!pullRefreshTracking_)return;const refresh=pullRefreshDistance_>=68;pullRefreshTracking_=false;if(refresh)pullRefreshCurrentView_();else pullRefreshReset_();},{passive:true});
document.addEventListener('touchcancel',()=>pullRefreshReset_(),{passive:true});
document.addEventListener('pointerdown',event=>{
  if(event.pointerType==='touch'||event.button!==0||window.scrollY>0||state.loading||pullRefreshRunning_||event.target.closest('input,textarea,select,button,a,[contenteditable],dialog,.help-center,.sidebar'))return;
  pullRefreshStartY_=event.clientY;pullRefreshDistance_=0;pullRefreshTracking_=true;
},{passive:true});
document.addEventListener('pointermove',event=>{
  if(!pullRefreshTracking_||event.pointerType==='touch'||(event.buttons&1)!==1)return;
  const distance=event.clientY-pullRefreshStartY_;
  if(distance<=0){pullRefreshReset_();return;}
  pullRefreshDistance_=Math.min(110,distance*.55);if(distance>8)event.preventDefault();
  const indicator=pullRefreshIndicator_();indicator.textContent=pullRefreshDistance_>=68?(state.lang==='ar'?'اترك للتحديث':'Release to refresh'):(state.lang==='ar'?'اسحب للتحديث':'Pull to refresh');indicator.style.setProperty('--pull-distance',pullRefreshDistance_+'px');indicator.classList.add('visible');indicator.classList.toggle('ready',pullRefreshDistance_>=68);
},{passive:false});
document.addEventListener('pointerup',event=>{if(!pullRefreshTracking_||event.pointerType==='touch')return;const refresh=pullRefreshDistance_>=68;pullRefreshTracking_=false;if(refresh)pullRefreshCurrentView_();else pullRefreshReset_();},{passive:true});
document.addEventListener('pointercancel',event=>{if(event.pointerType!=='touch')pullRefreshReset_();},{passive:true});
const pageRefreshRenderBase_=render;
render=function(){
  pageRefreshRenderBase_();const help=document.querySelector('#helpOpen');if(!help||document.querySelector('#pageRefresh'))return;
  const button=document.createElement('button');button.id='pageRefresh';button.type='button';button.className='help-button page-refresh-button';button.setAttribute('aria-label',state.lang==='ar'?'تحديث الصفحة الحالية':'Refresh current page');button.title=button.getAttribute('aria-label');button.textContent='↻';button.onclick=async()=>{button.disabled=true;button.classList.add('is-refreshing');try{await pullRefreshCurrentView_();}finally{if(button.isConnected){button.disabled=false;button.classList.remove('is-refreshing');}}};help.insertAdjacentElement('afterend',button);
};
document.addEventListener('click',event=>{
  if(!event.target.closest('#refreshFinancialData'))return;
  if(financialUnsaved_()){const banner=document.querySelector('#financialFreshness span');if(banner)banner.textContent=state.lang==='ar'?'احفظ أو أغلق النموذج المعدل أولًا؛ لن يتم مسح مدخلاتك تلقائيًا.':'Save or close the edited form first; your input will not be discarded.';return;}
  if(financialVersionMismatch_){financialMarkStale_();return;}
  financialMarkStale_();refreshFinancialData_();
});
window.addEventListener('storage',event=>{if(event.key==='foozix.dataChanged')financialInvalidateAfterWrite_();});
window.addEventListener('focus',()=>financialQueueRefresh_());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden')financialQueueRefresh_();});
// Changes in another browser still arrive through the periodic freshness check.
setInterval(()=>financialQueueRefresh_(),30000);
const financialBootstrapBase_=applyBootstrap_;
applyBootstrap_=function(data,initialRead){state.view=financialSavedView_();financialBootstrapBase_(data,initialRead);if(data?.initialViewDeferred===true){financialStale_=false;financialRefreshFailed_=false;financialVersionMismatch_=Boolean(data.freshness&&data.freshness.version!==CLIENT_BUILD_);return;}if(Array.isArray(data?.data?.projects)&&typeof buildProjectFinancialSummary_==='function'){state.data.projectFinancialSummary=buildProjectFinancialSummary_(data.data.projects);render()}if(state.view==='dashboard'){financialReadRevision_().then(current=>{rememberFinancialWorkspaceRevision_(null);financialMarkStale_();financialQueueRefresh_(0)}).catch(()=>{financialRefreshFailed_=true;financialMarkStale_()});return}financialMarkStale_();refreshFinancialData_();};
const financialPrintBase_=printPrepared_;
printPrepared_=async function(){
  try{const tabId=state.activeWorkspaceTab,viewName=state.view,current=await financialReadRevision_();if(state.activeWorkspaceTab!==tabId||state.view!==viewName)return;if(current.revision!==financialWorkspaceRevision_()||financialVersionMismatch_||financialStale_){financialMarkStale_();throw new Error(state.lang==='ar'?'تغيرت البيانات أو الإصدار. حدّث البيانات وأعد إعداد التقرير قبل الطباعة.':'Data or version changed. Refresh and rebuild the report before printing.');}financialPrintBase_();}catch(error){fail(error);}
};
const safeWithdrawalFinanceBase_=finance;
finance=function(){
  const f=state.data.financeDashboard,ar=state.lang==='ar',baseHtml=safeWithdrawalFinanceBase_();
  if(!f)return baseHtml;
  const ready=f.safeWithdrawalReady===true;
  const value=(field,key)=>Number(f[field]??(f.reserveBreakdown||{})[key]??0);
  const cash=Number(f.bookBalance||0),client=value('clientFundsReserve','clientFunds'),vendor=value('vendorReserve','vendor'),payroll=value('payrollReserve','payroll'),rent=value('rentReserve','rent'),recurring=value('recurringExpenseReserve','recurring'),tax=value('taxReserve','tax'),emergency=value('buffer','emergency');
  const rows=[
    [ar?'السيولة الدفترية المسجلة':'Recorded book liquidity',cash],
    [ar?'أموال العملاء غير المكتسبة':'Unearned client funds',-client],
    [ar?'التزامات الموردين غير المغطاة':'Unfunded vendor commitments',-vendor],
    [ar?'مرتبات الشهر القادم':'Next month payroll',-payroll],
    [ar?'إيجار الشهر القادم':'Next month rent',-rent],
    [ar?'مصروفات تشغيل دورية':'Recurring operating costs',-recurring],
    [ar?'احتياطي الضرائب':'Tax reserve',-tax],
    [ar?'احتياطي الطوارئ':'Emergency buffer',-emergency],
    [ar?'إجمالي الحجوزات':'Total reserves',-Number(f.totalReserves??client+vendor+payroll+rent+recurring+tax+emergency)],
    [ar?'الرصيد بعد الحجوزات':'Balance after reserves',Number(f.netAfterReserves||0)],
    [ready?(ar?'الحد الأقصى الآمن للسحب':'Safe withdrawal limit'):(ar?'الحد الحسابي الأولي غير المعتمد للسحب':'Calculated amount, not approved for withdrawal'),Number(f.safeWithdrawal||0)],
    [ar?'عجز التغطية':'Funding gap',Number(f.fundingGap||0)]
  ];
  const reserveRows=rows.map(([label,amount])=>`<tr><td>${label}</td><td>${money(amount)}</td></tr>`).join('');
  const clientRows=(f.clientFundsDetail||[]).map(x=>`<tr><td>${esc(x.code||'—')}</td><td>${esc(x.name||'—')}</td><td>${money(x.receipts)}</td><td>${money(x.expenses)}</td><td>${money(x.markup)}</td><td>${money(x.reserve)}</td></tr>`).join('');
  const shortfallRows=(f.clientFundsShortfalls||[]).map(x=>`<tr><td>${esc(x.code||'—')}</td><td>${esc(x.name||'—')}</td><td>${money(x.receipts)}</td><td>${money(x.expenses)}</td><td>${money(x.markup)}</td><td>${money(x.shortfall??Math.abs(Number(x.available||0)))}</td><td>${esc((x.reasons||[]).join('، '))}</td></tr>`).join('');
  const payrollRows=(f.payrollDetail||[]).map(x=>`<tr><td>${esc(x.name||'—')}</td><td>${money(x.salary)}</td></tr>`).join('');
  const oldLabel=ar?'الحد الأقصى الآمن للسحب الآن':'Maximum safe withdrawal now',newLabel=ready?oldLabel:(ar?'السحب المعتمد الآن':'Approved withdrawal now'),oldCard=`<article class="card">${oldLabel}<strong>${money(f.safeWithdrawal)}</strong></article>`,newCard=`<article class="card">${newLabel}<strong>${ready?money(f.safeWithdrawal):(ar?'غير متاح':'Unavailable')}</strong></article>`;
  const detail=`<details class="panel finance-breakdown"><summary>${ar?'تفصيل حد السحب والحجوزات وأسباب العجز':'Withdrawal limit, reserves and shortfall details'}</summary><p>${ar?'المعادلة: السيولة الدفترية − أموال العملاء غير المكتسبة − التزامات الموردين غير المغطاة − المرتبات والإيجار والتشغيل والضرائب واحتياطي الطوارئ. الرصيد بعد الحجوزات إذا كان سالبًا يظهر كعجز تغطية، والسحب لا يقل عن صفر.':'Formula: book liquidity minus unearned client funds, unfunded vendor commitments, payroll, rent, operating costs, tax and emergency buffer. A negative residual is a funding gap; the withdrawal limit cannot be below zero.'}</p>${!ready?`<div class="notice error">${ar?'المبلغ الحسابي أدناه غير معتمد للسحب حتى استكمال المطابقة البنكية والاحتياطي وبقية شروط الجاهزية.':'The calculated amount below is not approved for withdrawal until bank reconciliation, the buffer and all readiness checks are complete.'} ${(f.warnings||[]).map(esc).join('<br>')}</div>`:''}<h3>${ar?'مسار احتساب السيولة والحجوزات':'Liquidity and reserve waterfall'}</h3><div class="table-wrap"><table><thead><tr><th>${ar?'البند':'Item'}</th><th>${ar?'الأثر على الرصيد':'Impact'}</th></tr></thead><tbody>${reserveRows}</tbody></table></div><p>${ar?'رصيد البنك هنا محسوب من الأرصدة الافتتاحية والقيود المرحلة؛ ليس بديلًا عن رصيد كشف البنك.':'Bank figures here are computed from opening balances and posted journal entries; they are not a substitute for bank-statement balances.'}</p><h3>${ar?'أسباب الأرصدة السالبة في المشروعات':'Negative project balance indicators'}</h3><p>${ar?'المؤشرات حسابية من إجمالي التحصيلات والمصروفات والنسبة، وليست أسبابًا مثبتة بمستند. المعادلة: التحصيلات − المصروفات − النسبة المستحقة.':'These are arithmetic indicators from total receipts, costs and markup, not document-verified causes. Formula: receipts minus costs minus earned markup.'}</p><div class="table-wrap"><table><thead><tr><th>${ar?'الكود':'Code'}</th><th>${ar?'المشروع':'Project'}</th><th>${ar?'التحصيل':'Receipts'}</th><th>${ar?'المصروف':'Costs'}</th><th>${ar?'النسبة':'Markup'}</th><th>${ar?'العجز':'Shortfall'}</th><th>${ar?'المؤشر الحسابي':'Arithmetic indicator'}</th></tr></thead><tbody>${shortfallRows||`<tr><td colspan="7">${ar?'لا توجد أرصدة سالبة في البيانات المعروضة':'No negative balances in the displayed data'}</td></tr>`}</tbody></table></div><h3>${ar?'تفاصيل أموال العملاء المحجوزة حسب المشروع':'Reserved client funds by project'}</h3><div class="table-wrap"><table><thead><tr><th>${ar?'الكود':'Code'}</th><th>${ar?'المشروع':'Project'}</th><th>${ar?'التحصيل':'Receipts'}</th><th>${ar?'المصروف':'Costs'}</th><th>${ar?'النسبة':'Markup'}</th><th>${ar?'المحجوز':'Reserved'}</th></tr></thead><tbody>${clientRows||`<tr><td colspan="6">${t('none')}</td></tr>`}</tbody></table></div><h3>${ar?'تفاصيل احتياطي المرتبات':'Payroll reserve detail'}</h3><div class="table-wrap"><table><thead><tr><th>${ar?'الموظف':'Employee'}</th><th>${ar?'الراتب الشهري':'Monthly salary'}</th></tr></thead><tbody>${payrollRows||`<tr><td colspan="2">${canAction('payroll','view')?t('none'):(ar?'تفاصيل الأفراد متاحة بصلاحية المرتبات':'Individual details require payroll access')}</td></tr>`}</tbody></table></div></details>`;
  const bufferEditor=canAction('finance','edit')?`<form id="safeWithdrawalBufferForm" class="panel no-print"><h3>${ar?'تعديل احتياطي الطوارئ':'Edit emergency reserve'}</h3><div class="form-grid"><label class="field">${ar?'القيمة بالجنيه':'Amount in EGP'}<input name="amount" type="number" min="0" step="0.01" value="${esc(emergency)}" required></label><label class="field">${ar?'سبب التعديل':'Reason'}<input name="reason" value="${ar?'تحديث احتياطي الطوارئ المعتمد':'Update approved emergency reserve'}" required></label></div><button class="primary" type="submit">${ar?'حفظ الاحتياطي':'Save reserve'}</button><output role="status"></output></form>`:'';
  return baseHtml.replace(oldCard,newCard).replace('<div class="actions no-print">',detail+bufferEditor+'<div class="actions no-print">');
};
document.addEventListener('submit',async event=>{const form=event.target;if(form.getAttribute('id')!=='safeWithdrawalBufferForm')return;event.preventDefault();event.stopImmediatePropagation();const output=form.querySelector('output'),button=form.querySelector('button');try{button.disabled=true;const response=await api('settings.safeWithdrawalBuffer.update',{amount:Number(form.elements.amount.value),reason:form.elements.reason.value});if(!response.ok)throw new Error(msg(response));output.textContent=state.lang==='ar'?'تم حفظ الاحتياطي وتحديث الحسبة.':'Reserve saved and calculation refreshed.';financialMarkStale_();await refreshFinancialData_();}catch(error){output.textContent=error.message;button.disabled=false;}},true);
function fundingGapReportHtml_(f){const ar=state.lang==='ar',clients=(f.clientFundsDetail||[]).map(x=>`<tr><td>${esc(x.clientName||'—')}</td><td>${esc(x.name||'—')}</td><td>${money(x.receipts)}</td><td>${money(x.expenses)}</td><td>${money(x.markup)}</td><td>${money(x.reserve)}</td></tr>`).join(''),vendors=(f.vendorCommitmentDetail||[]).flatMap(group=>{let cover=Number(group.coveredByClientFunds||0);return (group.agreements||[]).map(a=>{const covered=Math.min(Number(a.remaining||0),cover);cover-=covered;return `<tr><td>${esc(a.vendorName||'—')}</td><td>${esc(group.name||'—')}</td><td>${esc(a.description||'—')}</td><td>${money(a.total)}</td><td>${money(a.paid)}</td><td>${money(a.remaining)}</td><td>${money(covered)}</td><td>${money(Number(a.remaining||0)-covered)}</td></tr>`})}).join(''),payroll=(f.payrollDetail||[]).map(x=>`<tr><td>${esc(x.name||'—')}</td><td>${money(x.salary)}</td></tr>`).join('');return `<div id="fundingGapReport" class="formal-report funding-gap-report">${reportHeader_(ar?'تقرير الحد الآمن للسحب':'Safe withdrawal report',(ar?'محدّث في ':'Updated ')+esc(String(f.generatedAt||'').slice(0,16)))}<h2>${ar?'أموال العملاء المحجوزة للمشروعات':'Reserved customer funds by project'}</h2><p class="report-note">${ar?'المبلغ المحجوز هو الرصيد المتاح المعتمد الموجب من حساب المشروع بعد تطبيق تسوياته':'The reserve is the positive approved available project balance after adjustments'}</p><div class="report-table"><table><thead><tr><th>${ar?'العميل':'Client'}</th><th>${ar?'المشروع':'Project'}</th><th>${ar?'الدفعات':'Receipts'}</th><th>${ar?'المصروفات':'Costs'}</th><th>${ar?'النسبة':'Markup'}</th><th>${ar?'المحجوز':'Reserved'}</th></tr></thead><tbody>${clients}</tbody></table></div><h2>${ar?'التزامات الموردين':'Vendor commitments'}</h2><div class="report-table"><table><thead><tr><th>${ar?'المورد':'Vendor'}</th><th>${ar?'المشروع':'Project'}</th><th>${ar?'الاتفاق':'Agreement'}</th><th>${ar?'القيمة':'Value'}</th><th>${ar?'المدفوع':'Paid'}</th><th>${ar?'المتبقي':'Remaining'}</th><th>${ar?'مغطى من العميل':'Client-funded'}</th><th>${ar?'غير مغطى':'Unfunded'}</th></tr></thead><tbody>${vendors}</tbody></table></div><h2>${ar?'مرتبات الشهر القادم':'Next-month payroll'}</h2><div class="report-table"><table><thead><tr><th>${ar?'الموظف':'Employee'}</th><th>${ar?'الراتب':'Salary'}</th></tr></thead><tbody>${payroll}${canAction('payroll','view')?'':`<tr><td colspan="2">${ar?'تفاصيل الأفراد متاحة بصلاحية المرتبات':'Individual details require payroll access'}</td></tr>`}<tr><th>${ar?'الإجمالي':'Total'}</th><th>${money(f.payrollReserve)}</th></tr></tbody></table></div><h2>${ar?'النتيجة النهائية':'Final result'}</h2><div class="report-summary"><div><span>${ar?'السيولة الدفترية':'Book liquidity'}</span><b>${money(f.bookBalance)}</b></div><div><span>${ar?'إجمالي الحجوزات':'Total reserves'}</span><b>${money(f.totalReserves)}</b></div><div class="grand"><span>${ar?'عجز التغطية':'Funding gap'}</span><b>${money(f.fundingGap)}</b></div></div><footer class="report-footer">FOOZIX Live · Arte Divino</footer></div><div class="actions no-print"><button id="printFundingGapReport" class="secondary" type="button">PDF / ${ar?'طباعة تقرير الحد الآمن للسحب':'Print safe withdrawal report'}</button></div>`}
function installFundingGapReport_(){const host=document.querySelector('#financeOutput');if(!host||document.querySelector('#fundingGapReport'))return;const f=state.data.financeDashboard;if(!f)return;host.insertAdjacentHTML('afterend',fundingGapReportHtml_(f))}
new MutationObserver(()=>installFundingGapReport_()).observe(document.querySelector('#app'),{childList:true,subtree:true});
document.addEventListener('click',event=>{if(!event.target.closest('#printFundingGapReport'))return;printReportTarget_(document.querySelector('#fundingGapReport'))},true);
/* V5 SUPER FOOZI: private session-only assistant over the existing live runtime. */
function superFooziGreeting_(){const n=(state.lang==='ar'?(state.profile?.nameAr||state.profile?.nameEn):(state.profile?.nameEn||state.profile?.nameAr))||'';return state.lang==='ar'?`إزيك${n?' يا '+n:''}؟ أقدر أساعدك إزاي؟`:`Hi${n?' '+n:''}. How can I help?`}
function superFooziResult_(data){
 let html=`<div class="super-foozi-message bot">${esc(data.text||'')}`;
 for(const card of data.cards||[])html+=`<div class="super-foozi-result"><b>${esc(card.title||'')}</b>${(card.rows||[]).map(row=>`<div><span>${esc(row[0])}</span><strong>${esc(row[1])}</strong></div>`).join('')}</div>`;
 html+=(data.actions||[]).map(action=>`<button class="super-foozi-action" type="button" data-action="${esc(action.type)}" data-view="${esc(action.view||'')}" data-project="${esc(action.projectId||'')}" data-client="${esc(action.clientId||'')}" data-movement="${esc(action.movementType||'')}" data-entity-kind="${esc(action.kind||'')}" data-entity-id="${esc(action.id||'')}" data-question="${esc(data.selectionQuestion||'')}">${esc(action.label||'')}</button>`).join('');
 return html+'</div>';
}
function superFooziMarkup_(){return `<button id="superFooziLauncher" class="super-foozi-launcher" type="button" aria-label="SUPER FOOZI"><span></span></button><div id="superFooziShade" class="super-foozi-shade"></div><section id="superFooziChat" class="super-foozi-chat"><button id="superFooziClose" class="super-foozi-close" type="button">×</button><div id="superFooziMessages" class="super-foozi-messages"></div><form id="superFooziForm" data-read-only-form class="super-foozi-form"><input name="question" autocomplete="off" placeholder="${state.lang==='ar'?'اكتب طلبك…':'Write your request…'}"><button type="submit">➤</button></form></section>`}
let superFooziResizeHandler_=null;
function removeSuperFoozi_(){
 if(superFooziResizeHandler_)window.removeEventListener('resize',superFooziResizeHandler_);
 superFooziResizeHandler_=null;
 document.querySelectorAll('#superFooziLauncher,#superFooziChat,#superFooziShade').forEach(node=>node.remove());
}
function mountSuperFoozi_(){
 document.querySelector('#helpOpen')?.remove();document.querySelector('#helpCenter')?.remove();document.querySelector('#helpShade')?.remove();
 if(!document.querySelector('#superFooziLauncher')){
  removeSuperFoozi_();
  document.body.insertAdjacentHTML('beforeend',superFooziMarkup_());
 }
 const launcher=document.querySelector('#superFooziLauncher'),chat=document.querySelector('#superFooziChat'),shade=document.querySelector('#superFooziShade'),close=document.querySelector('#superFooziClose'),form=document.querySelector('#superFooziForm'),messages=document.querySelector('#superFooziMessages');
 if(!launcher||launcher.dataset.wired)return;launcher.dataset.wired='1';let context={},busy=false,generation=0;
 const send=form.querySelector('button[type="submit"]'),sendText=send.textContent;
 const setBusy=value=>{busy=value;send.disabled=value;send.textContent=value?'…':sendText;form.setAttribute('aria-busy',String(value));messages.querySelectorAll('[data-action="SELECT_ENTITY"]').forEach(button=>button.disabled=value);};
 const shut=()=>{generation++;chat.classList.remove('open');shade.classList.remove('open');launcher.classList.remove('active');const drawer=document.querySelector('.sidebar');if(drawer)drawer.insertBefore(launcher,drawer.querySelector(':scope > .v5-drawer-actions'));messages.innerHTML='';context={};setBusy(false);};
 launcher.onclick=()=>{if(chat.classList.contains('open'))return shut();chat.classList.add('open');shade.classList.add('open');launcher.classList.add('active');document.body.appendChild(launcher);setSidebar(false);messages.innerHTML=`<div class="super-foozi-message bot">${esc(superFooziGreeting_())}</div>`;form.question.focus();};
 close.onclick=shut;shade.onclick=shut;
 const ask=async(question,requestContext,label)=>{
  if(busy||!question.trim())return;const currentGeneration=generation;setBusy(true);
  messages.insertAdjacentHTML('beforeend',`<div class="super-foozi-message user">${esc(label||question)}</div>`);
  try{
   const result=await api('foozi.query',{question,context:requestContext});if(currentGeneration!==generation)return;
   if(!result?.ok)messages.insertAdjacentHTML('beforeend',`<div class="super-foozi-message bot">${esc((state.lang==='ar'?result?.messageAr:result?.messageEn)||(state.lang==='ar'?'تعذر الحصول على الرد. حاول مرة أخرى.':'Unable to get a response. Please retry.'))}</div>`);
   else{context=result.data.context||{};messages.insertAdjacentHTML('beforeend',superFooziResult_(result.data));}
  }catch(error){if(currentGeneration===generation)messages.insertAdjacentHTML('beforeend',`<div class="super-foozi-message bot">${esc(error.message||'تعذر الاتصال. حاول مرة أخرى.')}</div>`);}
  finally{if(currentGeneration===generation){setBusy(false);messages.scrollTop=messages.scrollHeight;form.question.focus();}}
 };
 form.onsubmit=event=>{event.preventDefault();const question=form.question.value.trim();if(busy||!question)return;form.reset();return ask(question,{...context});};
 messages.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-action="SELECT_ENTITY"]');if(!button||busy)return;
  const key={project:'projectId',client:'clientId',party:'partyId'}[button.dataset.entityKind];if(!key||!button.dataset.entityId||!button.dataset.question)return;
  event.preventDefault();return ask(button.dataset.question,{...context,[key]:button.dataset.entityId,selectionQuestion:button.dataset.question},button.textContent);
 });
}
const superFooziRenderBase_=render;render=function(){superFooziRenderBase_();mountSuperFoozi_()};
async function openFooziDraft_(button){
  const type=button.dataset.movement,projectId=button.dataset.project,clientId=button.dataset.client;
  const ar=state.lang==='ar';
  if(!canAction('transactions','create')||!['PROJECT_EXPENSE','CUSTOMER_RECEIPT'].includes(type)||!projectId)throw Error(ar?'المسودة غير متاحة لحسابك.':'This draft is unavailable.');
  if(state.view!=='transaction')await openView('transaction');
  if(state.view!=='transaction')return;
  const form=document.querySelector('#tx'),typeInput=form?.elements.namedItem('type');
  if(!form||!typeInput||typeInput.value||workspaceHasUnsavedChanges_())throw Error(ar?'أكمل الحركة المفتوحة أو امسحها قبل فتح المسودة.':'Finish or clear the open transaction before opening the draft.');
  const projectRow=(state.data.projects||[]).find(row=>String(row['معرف المشروع'])===projectId);
  if(!projectRow||!referenceIsActive_(projectRow)||!Array.from(typeInput.options).some(option=>option.value===type))throw Error(ar?'المشروع أو نوع الحركة غير متاح.':'The project or movement type is unavailable.');
  typeInput.value=type;
  typeInput.dispatchEvent(new Event('change',{bubbles:true}));
  const client=form.elements.namedItem('clientId'),project=form.elements.namedItem('projectId');
  if(client&&clientId&&Array.from(client.options).some(option=>option.value===clientId)){
    client.value=clientId;
    client.dispatchEvent(new Event('change',{bubbles:true}));
  }
  if(!project||!Array.from(project.options).some(option=>option.value===projectId))throw Error(ar?'اختر المشروع من النموذج.':'Choose the project in the form.');
  project.value=projectId;
  project.dispatchEvent(new Event('change',{bubbles:true}));
  document.querySelector('#superFooziClose')?.click();
  form.elements.namedItem('amount')?.focus();
}
let fooziProjectReportRequest_=0;
async function openFooziProjectReport_(button){
  const request=++fooziProjectReportRequest_;
  const {action,project:projectId}=button.dataset;
  const originView=state.view,originTab=state.activeWorkspaceTab,profile=state.profile;
  const response=await api('report.project',{projectId});
  if(request!==fooziProjectReportRequest_||state.profile!==profile||state.activeWorkspaceTab!==originTab||state.view!==originView)return;
  if(!response?.ok)throw new Error(msg(response));

  await openView('reports');
  if(request!==fooziProjectReportRequest_||state.profile!==profile||state.view!=='reports'||state.loading)return;
  state.data.projectReport=response.data;
  state.data.reportProjectId=projectId;
  state.data.reportMode=action==='PROJECT_INVOICE'?'summary':'detail';
  render();
  if(['PRINT_PROJECT','PROJECT_INVOICE'].includes(action))printPrepared_();
}
document.addEventListener('click',async e=>{const b=e.target.closest?.('.super-foozi-action');if(!b)return;try{if(b.dataset.action==='TRANSACTION_DRAFT')return await openFooziDraft_(b);if(b.dataset.action==='OPEN_VIEW')return openView(b.dataset.view);if(['PROJECT_REPORT','PRINT_PROJECT','PROJECT_INVOICE'].includes(b.dataset.action))return await openFooziProjectReport_(b);if(b.dataset.action==='PRINT_SAFE_WITHDRAWAL'){await openView('finance');setTimeout(()=>printPrepared_(),250)}if(b.dataset.action==='ACCOUNTANT_PACKAGE')await openView('finance')}catch(error){fail(error)}},true);
mountSuperFoozi_();

/* V5 production shell: responsive drawer, sticky identity bar and functional project alerts. */
function v5ProfileImage_(){const p=state.profile||{},name=`${p.nameAr||''} ${p.nameEn||''}`.toLowerCase(),base='https://foozix-erp.github.io/foozix-live-arte-divino/assets/profiles/';if(/خالد|khaled/.test(name))return base+'khaled.png';if(/شريف|sherif|shereef/.test(name))return base+'sherif.png';return ''}
function v5ProfileTitle_(){const role=String(state.profile?.role||'');const ar=state.lang==='ar';return ({SUPER_ADMIN:ar?'المدير المالي':'Financial administrator',ADMIN:ar?'مدير النظام':'System administrator',PROJECT_MANAGER:ar?'مدير المشاريع':'Project manager',ACCOUNTANT:ar?'المحاسب المالي':'Financial accountant'})[role]||(ar?'مستخدم النظام':'System user')}
function v5AlertMarkup_(){if(state.data.dashboardIntegrity?.ok!==true)return '';const ar=state.lang==='ar',filter=state.dashboardFilter||{},visible=new Set((state.data.projects||[]).filter(p=>!filter.client||String(p['معرف العميل'])===filter.client).map(p=>String(p['معرف المشروع']))),alerts=(state.data.alerts||[]).filter(x=>String(x['الوحدة'])==='PROJECT'&&(!filter.client||visible.has(String(x['معرف السجل'])))&&(!filter.project||String(x['معرف السجل'])===filter.project));if(!alerts.length)return '';return `<section class="panel v5-alerts"><div class="section-heading"><h2>${ar?'تنبيهات المشروعات':'Project alerts'}</h2><span class="v5-alert-count">${alerts.length}</span></div>${alerts.map((x,i)=>{const level=String(x['مستوى الخطورة']||'MEDIUM').toLowerCase(),message=ar?x['الرسالة العربية']:x['الرسالة الإنجليزية'],created=x['تاريخ الإنشاء']||x['أنشئ في']||x['التاريخ والوقت']||'',age=created?String(created).slice(0,16):(ar?'يحتاج متابعة':'Needs attention');return `<details class="v5-alert-row ${esc(level)}"><summary><span class="v5-alert-icon">${level==='critical'?'!':level==='high'?'▲':'●'}</span><span class="v5-alert-copy"><b>${esc(message||'')}</b><small>${esc(age)}</small></span><span class="v5-alert-chevron">‹</span></summary><div class="v5-alert-detail"><p>${esc(message||'')}</p><button type="button" data-alert-project="${esc(x['معرف السجل']||'')}">${ar?'فتح المشروع والتفاصيل':'Open project details'}</button></div></details>`}).join('')}</section>`}
function v5EnhanceShell_(){const top=document.querySelector('.topbar'),side=document.querySelector('.sidebar');if(!top||!side||!state.profile)return;document.body.classList.add('v5-shell');document.body.dataset.view=state.view;const name=state.lang==='ar'?(state.profile.nameAr||state.profile.nameEn):(state.profile.nameEn||state.profile.nameAr),photo=v5ProfileImage_();if(!top.querySelector('.v5-profile'))top.insertAdjacentHTML('afterbegin',`<button class="v5-profile" type="button" title="${state.lang==='ar'?'تحديث صورة الحساب':'Update account photo'}"><span class="v5-avatar">${photo?`<img src="${photo}" alt="">`:`<i>${esc(String(name||'?').slice(0,1))}</i>`}<em>⌁</em></span><span><b>${esc(name||'')}</b><small>${esc(v5ProfileTitle_())}</small></span></button>`);if(!top.querySelector('.v5-bell'))top.insertAdjacentHTML('beforeend',`<button class="v5-bell" type="button" aria-label="${state.lang==='ar'?'الإشعارات':'Notifications'}">♧<span>${(state.data.alerts||[]).length}</span></button>`);if(!side.querySelector('.v5-drawer-close'))side.insertAdjacentHTML('afterbegin','<button class="v5-drawer-close" type="button" aria-label="إغلاق">×</button>');side.querySelector('.brand-logo')?.setAttribute('src','https://foozix-erp.github.io/foozix-live-arte-divino/assets/brand/arte-divino-logo-transparent-v2.png');const brand=side.querySelector('.sidebar-brand');if(brand&&!brand.querySelector('.v5-foozix-mark'))brand.insertAdjacentHTML('beforeend','<span class="v5-foozix-mark" aria-label="FOOZIX"></span><small class="v5-powered">Powered by FOOZIX</small>');const launcher=document.querySelector('#superFooziLauncher'),anchor=launcher?.parentElement===side?launcher:null;[top.querySelector('#lang'),top.querySelector('#logout')].filter(Boolean).forEach(button=>{button.classList.add('v5-drawer-action');side.insertBefore(button,anchor)});if(launcher&&!launcher.classList.contains('active')&&launcher.parentElement!==side)side.appendChild(launcher);const old=[...document.querySelectorAll('.content>.panel')].find(x=>x.querySelector('h2')?.textContent.includes(state.lang==='ar'?'تنبيهات المشروعات':'Project alerts'));if(old){const fresh=document.createElement('div');fresh.innerHTML=v5AlertMarkup_();old.replaceWith(fresh.firstElementChild)}top.querySelector('.v5-profile').onclick=()=>top.querySelector('.v5-profile-file')?.click();if(!top.querySelector('.v5-profile-file')){const input=document.createElement('input');input.type='file';input.accept='image/*';input.className='v5-profile-file';input.hidden=true;input.onchange=()=>{if(!input.files?.[0])return;const url=URL.createObjectURL(input.files[0]),img=top.querySelector('.v5-avatar img');if(img)img.src=url};top.append(input)}side.querySelector('.v5-drawer-close').onclick=()=>setSidebar(false);document.querySelectorAll('[data-alert-project]').forEach(b=>b.onclick=()=>{state.dashboardFilter={...(state.dashboardFilter||{}),project:b.dataset.alertProject};openView('projects')})}
const v5ShellRenderBase_=render;render=function(){v5ShellRenderBase_();v5EnhanceShell_()};
v5EnhanceShell_();


// Keep the smart operating-expense fields complete even when cached master data
// is incomplete, and preserve the approved authenticated drawer behavior.
const txDynamicFieldsExpenseBase_=txDynamicFields;
txDynamicFields=function(type){if(type==='OPERATING_EXPENSE'){const desc=`<label class="field field-wide">${t('description')}<input name="description"></label>`;return `${txOperatingExpenseFields()}${desc}${txPayment('out')}${txTaxFields()}${txAmountAndTail()}`}return txDynamicFieldsExpenseBase_(type)};
const mountSuperFooziProfileBase_=mountSuperFoozi_;
mountSuperFoozi_=function(){if(!state.profile){removeSuperFoozi_();return}return mountSuperFooziProfileBase_()};
mountSuperFoozi_();
function v5FinalizeDrawer_(){
  const side=document.querySelector('.sidebar'),nav=side?.querySelector('.nav'),top=document.querySelector('.topbar');
  if(!side||!nav||!state.profile)return;
  side.querySelector('.v5-drawer-close')?.remove();
  top?.querySelector('#menuToggle')?.setAttribute('aria-hidden','true');
  let toggle=document.querySelector('#drawerEdgeToggle');
  if(!toggle){side.insertAdjacentHTML('afterend','<button id="drawerEdgeToggle" class="drawer-edge-toggle" type="button" aria-label="فتح أو إغلاق القائمة" aria-expanded="false"></button>');toggle=document.querySelector('#drawerEdgeToggle')}
  toggle.disabled=false;toggle.removeAttribute('disabled');
  toggle.setAttribute('aria-expanded',String(side.classList.contains('open')));toggle.classList.toggle('drawer-open',side.classList.contains('open'));
  toggle.onclick=()=>setSidebar(!side.classList.contains('open'));
  const launcher=document.querySelector('#superFooziLauncher'),lang=top?.querySelector('#lang')||side.querySelector('#lang'),logout=top?.querySelector('#logout')||side.querySelector('#logout');
  // Keep the assistant anchored to the drawer itself.  Anchoring it inside
  // the scrolling nav can clip it or make it disappear after a render.
  if(launcher&&!launcher.classList.contains('active')&&launcher.parentElement!==side)side.appendChild(launcher);
  let actions=side.querySelector('.v5-drawer-actions');if(!actions){actions=document.createElement('div');actions.className='v5-drawer-actions'}
  if(side.lastElementChild!==actions)side.appendChild(actions);
  const settingsButton=side.querySelector('button[data-view="settings"]');
  if(lang){
    lang.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg><span></span>';
    lang.lastElementChild.textContent=t('language');
  }
  [settingsButton,lang,logout].filter(Boolean).forEach(button=>{
    button.classList.add('v5-drawer-action');
    actions.appendChild(button);
  });
  const mark=side.querySelector('.v5-foozix-mark'),powered=side.querySelector('.v5-powered');if(powered)powered.innerHTML='Powered by <b>FOOZIX</b>';
  if(mark&&powered&&!mark.parentElement.classList.contains('v5-foozix-lockup')){const lockup=document.createElement('span');lockup.className='v5-foozix-lockup';mark.before(lockup);lockup.append(mark,powered)}
  const avatar=top?.querySelector('.v5-avatar i'),name=state.lang==='ar'?(state.profile?.nameAr||state.profile?.nameEn):(state.profile?.nameEn||state.profile?.nameAr);
  if(avatar&&name)avatar.textContent=String(name).trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('');
}
const v5DrawerRenderBase_=render;render=function(){v5DrawerRenderBase_();v5FinalizeDrawer_();workspaceCaptureFormDefaults_();workspaceRestoreSnapshot_()};v5FinalizeDrawer_();workspaceCaptureFormDefaults_();
document.addEventListener('click',event=>{const toggle=event.target.closest('#menuToggle,#drawerEdgeToggle');if(toggle){event.preventDefault();event.stopPropagation();setSidebar(!document.querySelector('.sidebar')?.classList.contains('open'));return}if(event.target.closest('.sidebar-backdrop')){event.preventDefault();setSidebar(false)}},true);
function workspaceCaptureSnapshot_(){const secondary=document.querySelector('.workspace-split-secondary');if(secondary&&state.splitPeerId&&state.workspaceSnapshots?.[state.splitPeerId])state.workspaceSnapshots[state.splitPeerId].contentScroll=secondary.scrollTop;const host=document.querySelector('.workspace-split-primary')||document.querySelector('.content');if(!host||!state.activeWorkspaceTab)return;const fields={};host.querySelectorAll('form').forEach(form=>{fields[form.id||'form']=[...form.elements].filter(x=>x.name||x.id).map(x=>({key:x.name||x.id,value:x.type==='checkbox'||x.type==='radio'?x.checked:String(x.value??''),checked:x.checked}))});state.workspaceSnapshots=state.workspaceSnapshots||{};state.workspaceSnapshots[state.activeWorkspaceTab]={scrollTop:window.scrollY||0,contentScroll:host.scrollTop,details:[...host.querySelectorAll('details')].map(x=>x.open),fields,html:host.innerHTML,data:copyWorkspaceData_(state.data)};workspaceTabsSave_()}
function workspaceRestoreSnapshot_(){
  if(state.loading||state.workspaceRestorePending!==state.activeWorkspaceTab)return;
  state.workspaceRestorePending='';const snap=state.workspaceSnapshots?.[state.activeWorkspaceTab];if(!snap)return;
  const host=document.querySelector('.workspace-split-primary')||document.querySelector('.content');if(!host)return;
  const tx=host.querySelector('#tx'),type=snap.fields?.tx?.find(x=>x.key==='type');
  if(tx&&type){tx.elements.namedItem('type').value=type.value;const dynamic=host.querySelector('#txDynamic');if(dynamic)dynamic.innerHTML=txDynamicFields(type.value);host.querySelector('#txSubmit')?.classList.toggle('hidden',!type.value);tx.onsubmit=event=>{event.preventDefault();submitSmartTx(tx)}}
  for(const [id,fields]of Object.entries(snap.fields||{})){const form=host.querySelector('#'+CSS.escape(id));if(!form)continue;for(const saved of fields){const el=form.elements.namedItem(saved.key)||form.querySelector('#'+CSS.escape(saved.key));if(!el||el.type==='file')continue;if(el.type==='checkbox'||el.type==='radio')el.checked=Boolean(saved.value);else el.value=saved.value;}}
  if(tx)updateSmartTxDependencies();const returns=host.querySelector('#linkedReturnForm');if(returns)syncLinkedReturnForm_(returns);
  const secondary=document.querySelector('.workspace-split-secondary');if(secondary)secondary.scrollTop=state.workspaceSnapshots?.[state.splitPeerId]?.contentScroll||0;host.querySelectorAll('details').forEach((el,i)=>{el.open=Boolean(snap.details?.[i])});if(Number.isFinite(snap.contentScroll))host.scrollTop=snap.contentScroll;if(Number.isFinite(snap.scrollTop))window.scrollTo?.(0,snap.scrollTop);
}
function workspaceSplitToggle_(){if(state.loading)return;workspaceCaptureSnapshot_();state.workspaceRestorePending=state.activeWorkspaceTab;if(state.splitView){state.splitView=false;state.splitPeerId='';state.workspaceSelectedTabs=[];render();return}const selected=state.workspaceSelectedTabs||[];if(selected.length!==2)return;state.splitView=true;const id=selected.includes(state.activeWorkspaceTab)?state.activeWorkspaceTab:selected[0];state.splitPeerId=selected.find(x=>x!==id)||'';workspaceTabActivate_(id,true)}
function workspaceComparisonHtml_(snap){if(!snap?.html)return '';const template=document.createElement('template');template.innerHTML=snap.html;template.content.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));template.content.querySelectorAll('button,input,select,textarea').forEach(el=>{el.disabled=true});return '<div inert>'+template.innerHTML+'</div>'}
function workspaceContentMarkup_(){if(!state.workspaceTabs.length)return '';const current=view();if(!state.splitView)return current;const peer=state.workspaceTabs.find(x=>x.id===state.splitPeerId),snap=peer&&state.workspaceSnapshots[peer.id];return '<div class="workspace-split-grid"><section class="workspace-split-pane workspace-split-primary">'+current+'</section><section class="workspace-split-pane workspace-split-secondary"><header class="workspace-split-head"><b>'+esc(peer?t(peer.view):'')+'</b><button type="button" class="secondary workspace-split-activate" data-workspace-tab="'+esc(peer?.id||'')+'">'+(state.lang==='ar'?'تفعيل':'Activate')+'</button></header>'+(workspaceComparisonHtml_(snap)||'<div class="empty">'+(state.lang==='ar'?'افتح التبويب مرة واحدة لعرضه هنا':'Open this tab once to compare it here')+'</div>')+'</section></div>'}
function superFooziFloating_(){
 const launcher=document.querySelector('#superFooziLauncher'),chat=document.querySelector('#superFooziChat'),shade=document.querySelector('#superFooziShade');
 if(!launcher||launcher.dataset.floating)return;launcher.dataset.floating='1';
 const original=launcher.onclick;const close=chat.querySelector('#superFooziClose');let minimized=false,dragged=false,origin=null,position=null;
 const place=()=>{if(!position||!launcher.classList.contains('active'))return;const w=launcher.offsetWidth||120,h=launcher.offsetHeight||150;position.x=Math.max(0,Math.min(position.x,innerWidth-w));position.y=Math.max(60,Math.min(position.y,innerHeight-h));launcher.style.setProperty('inset','auto','important');launcher.style.setProperty('left',position.x+'px','important');launcher.style.setProperty('top',position.y+'px','important');chat.classList.toggle('foozi-dock-left',position.x>innerWidth/2);chat.classList.toggle('foozi-dock-right',position.x<=innerWidth/2)};
 try{position=JSON.parse(localStorage.getItem('foozix.assistant.position')||'null')}catch(ignore){}if(position&&(!Number.isFinite(position.x)||!Number.isFinite(position.y)))position=null;
 const minimize=()=>{if(!chat.classList.contains('open'))return;minimized=true;chat.classList.remove('open');shade.classList.remove('open');launcher.classList.add('active');launcher.setAttribute('aria-expanded','false')};
 const restore=()=>{minimized=false;chat.classList.add('open');shade.classList.remove('open');launcher.classList.add('active');document.body.appendChild(launcher);launcher.setAttribute('aria-expanded','true');place()};
 launcher.onclick=e=>{if(dragged){dragged=false;return}if(minimized)return restore();if(chat.classList.contains('open'))return minimize();original?.call(launcher,e);shade.classList.remove('open');launcher.setAttribute('aria-expanded','true');place()};
 chat.querySelectorAll('.super-foozi-minimize').forEach(x=>x.remove());const button=document.createElement('button');button.type='button';button.className='super-foozi-minimize';button.textContent='−';button.setAttribute('aria-label',state.lang==='ar'?'تصغير مع الاحتفاظ بالمحادثة':'Minimize and keep conversation');button.onclick=minimize;chat.prepend(button);
 const closeChat=close.onclick;
 close.onclick=event=>{
   minimized=false;origin=null;dragged=false;
   for(const property of ['inset','left','top'])launcher.style.removeProperty(property);
   launcher.setAttribute('aria-expanded','false');
   closeChat.call(close,event);
 };
 launcher.onpointerdown=e=>{if(e.button!==0||!launcher.classList.contains('active'))return;const r=launcher.getBoundingClientRect();origin={x:e.clientX,y:e.clientY,left:r.left,top:r.top};dragged=false};
 launcher.onpointermove=e=>{if(!origin)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y;if(Math.hypot(dx,dy)<6&&!dragged)return;if(!dragged)launcher.setPointerCapture(e.pointerId);dragged=true;document.body.appendChild(launcher);position={x:origin.left+dx,y:origin.top+dy};place()};
 launcher.onpointerup=()=>{origin=null;if(dragged)try{localStorage.setItem('foozix.assistant.position',JSON.stringify(position))}catch(ignore){}};
 launcher.onpointercancel=()=>{origin=null};
 superFooziResizeHandler_=place;
 window.addEventListener('resize',place);
}
const superFooziFloatingBase_=mountSuperFoozi_;mountSuperFoozi_=function(){superFooziFloatingBase_();superFooziFloating_()};superFooziFloating_();

// Keep project/customer relationships consistent in every transaction type.
const dependencySyncBeforeProjectClient_=updateSmartTxDependencies;
updateSmartTxDependencies=function(){
  const form=document.querySelector('#tx');
  const linkedCustomerProject=Boolean(form?.clientId&&form?.projectId&&['CUSTOMER_RECEIPT','PROJECT_EXPENSE','CUSTOMER_REFUND','PROJECT_INVOICE','CUSTOMER_DIRECT_PAYMENT'].includes(form.type?.value));
  if(linkedCustomerProject){
    const customerId=String(form.clientId.value||'');
    const projects=(state.data.projects||[]).filter(project=>!customerId||String(project['معرف العميل'])===customerId);
    const selected=(state.data.projects||[]).find(project=>String(project['معرف المشروع'])===String(form.projectId.value||''));
    form.projectId.innerHTML=txOptions(projects,'معرف المشروع',selected?.['معرف المشروع']||'');
    if(customerId&&(!selected||String(selected['معرف العميل'])!==customerId)){
      form.projectId.value=projects.length===1&&!form.projectId.dataset?.foozixCleared?String(projects[0]['معرف المشروع']):'';
    }
  }
  dependencySyncBeforeProjectClient_();
  if(!form)return;
  if(form.projectId?.value&&form.clientId){
    const project=(state.data.projects||[]).find(x=>String(x['معرف المشروع'])===String(form.projectId.value));
    const customerId=project?.['معرف العميل'];
    if(customerId){
      form.clientId.value=customerId;
      const customer=(state.data.clients||[]).find(x=>String(x['معرف العميل'])===String(customerId));
      const name=document.querySelector('#projectClientName');
      if(name)name.value=customer?((state.lang==='ar'?customer['الاسم العربي']:customer['الاسم الإنجليزي'])||customer['الاسم العربي']||customer['الاسم الإنجليزي']||''):'';
    }
  }
  if(linkedCustomerProject){
    const selectedProjectId=String(form.projectId?.value||'');
    const customerId=String(form.clientId?.value||'');
    const customerProjects=(state.data.projects||[]).filter(project=>!customerId||String(project['معرف العميل'])===customerId);
    form.projectId.innerHTML=txOptions(customerProjects,'معرف المشروع',selectedProjectId);
  }
};
const masterDataApiBefore_=api;
const confirmedSaveActions_=new Set([
  'transaction.create','transaction.createAndSubmit','transaction.submit','transaction.post','transaction.correct','transaction.reclassify','transaction.cancel','transaction.cancelDuplicate','transaction.directPaymentBatchApply',
  'master.create','master.update','master.deactivate','master.delete','agreement.create','agreement.amend','agreement.certify',
  'return.create','return.customerGrouped','approval.decide','project.closing.request','employee.change','loan.create','loan.repay','loan.edit',
  'payroll.ensure','payroll.calculate','payroll.saveDetail','payroll.submit','payroll.lock','markup.allocate','markup.usageSave','markup.usageBatchSave','markup.usageDecide',
  'accounting.manualJournal','finance.period.close','finance.period.reopen','bank.statement.create','bank.statement.review',
  'notification.preferences.update','permission.set','settings.safeWithdrawalBuffer.update','drive.setup','backup.create','backup.schedule','backup.disable','backup.restore','alerts.refresh','alerts.schedule','alerts.disable'
]);
let confirmedSaveTimer_;
function showConfirmedSave_(){
  let banner=document.querySelector('#confirmedSaveBanner');
  if(!banner){
    banner=document.createElement('div');
    banner.id='confirmedSaveBanner';
    banner.setAttribute('role','status');
    banner.style.cssText='position:fixed;inset-block-start:12px;inset-inline:16px;z-index:100001;padding:12px;border-radius:8px;background:#14664e;color:#fff;text-align:center;pointer-events:none';
  }
  document.body.append(banner);
  banner.textContent=t('success');
  clearTimeout(confirmedSaveTimer_);
  confirmedSaveTimer_=setTimeout(()=>banner.remove(),4500);
}
function masterCacheTargets_(action, payload){
  if(action==='agreement.create'||action==='agreement.amend'||action==='agreement.certify')return [['agreements','معرف الاتفاق']];
  if(action!=='master.create'&&action!=='master.update')return [];
  const map={client:['clients','معرف العميل'],party:['parties','معرف الطرف'],project:['projects','معرف المشروع'],finishItem:['finishItems','معرف البند'],expenseItem:['expenseItems','معرف بند المصروف'],employee:['employees','معرف الموظف'],asset:['assets','معرف الأصل'],cashAccount:['cashAccounts','معرف الحساب النقدي'],agreement:['agreements','معرف الاتفاق']};
  const target=map[payload?.entity];return target?[target]:[];
}
function broadcastMasterCacheChange_(action,payload,record){
  const targets=masterCacheTargets_(action,payload);if(!targets.length||!record)return;
  for(const [key,id] of targets){
    if(!record[id])continue;
    const merge=list=>[...(list||[]).filter(item=>String(item[id])!==String(record[id])),record];
    state.data[key]=merge(state.data[key]);
    Object.values(state.workspaceSnapshots||{}).forEach(snapshot=>{if(snapshot?.data)snapshot.data[key]=merge(snapshot.data[key])});
  }
  // Any view that derives a dropdown from master data must revalidate before its next navigation.
  ['transaction','projects','parties','reports','settings','dashboard'].forEach(view=>{state.loadedAt[view]=0});
  try{localStorage.setItem('foozix.masterDataChanged',String(Date.now()))}catch(ignore){}
}
async function refreshLiveReferenceView_(){
  if(!state.profile||state.loading)return;
  const view=state.view;
  try{
    workspaceCaptureSnapshot_();
    const response=await masterDataApiBefore_('view.load',{view});
    if(!response?.ok||state.view!==view)return;
    Object.assign(state.data,response.data||{});
    Object.values(state.workspaceSnapshots||{}).forEach(snapshot=>{if(snapshot?.data)Object.assign(snapshot.data,response.data||{})});
    state.loadedAt[view]=Date.now();
    state.workspaceRestorePending=state.activeWorkspaceTab;
  }catch(ignore){
    // The created record remains in the local cache; the next navigation retries the read.
  }
}
api=async function(action,payload={}){
  const response=await masterDataApiBefore_(action,payload);
  if(!response?.ok)return response;
  if(confirmedSaveActions_.has(action))showConfirmedSave_();
  const record=response.data?.record||response.data;
  broadcastMasterCacheChange_(action,payload,record);
  if(['master.create','master.update','agreement.create','agreement.amend','agreement.certify'].includes(action))await refreshLiveReferenceView_();
  return response;
};
window.addEventListener('storage',async event=>{
  if(event.key!=='foozix.masterDataChanged'||!state.profile)return;
  Object.keys(state.loadedAt).forEach(view=>{state.loadedAt[view]=0});
  const currentView=state.view,profile=state.profile;
  try{
    const response=await api('view.load',{view:currentView});
    if(!response?.ok||state.profile!==profile)return;
    for(const key of ['clients','projects','parties','finishItems','expenseItems','employees','assets','cashAccounts','agreements']){
      if(!Array.isArray(response.data?.[key]))continue;
      state.data[key]=response.data[key];
      Object.values(state.workspaceSnapshots||{}).forEach(snapshot=>{if(snapshot?.data)snapshot.data[key]=response.data[key]});
    }
    if(state.view===currentView&&!state.loading){workspaceCaptureSnapshot_();state.workspaceRestorePending=state.activeWorkspaceTab;render()}
  }catch(ignore){/* Keep the current draft intact; normal navigation can retry the read. */}
});
document.addEventListener('click',event=>{
  const button=event.target.closest('.project-detail-toggle');
  if(!button)return;
  const detail=document.getElementById(button.getAttribute('aria-controls'));
  if(!detail)return;
  const expanded=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!expanded));
  detail.hidden=expanded;
});

// 5.0.99: fast, read-only statement search and filters. The financial source
// remains the server report; this layer only chooses and orders visible rows.
function statementFilterDefaults_(projectId=''){
  return {projectId:String(projectId||''),query:'',from:'',to:'',movement:'ALL',item:'',party:'',scope:'ALL',amountMin:'',amountMax:'',sortBy:'date',sortDir:'asc',panelOpen:false};
}
function statementFilterState_(){
  const projectId=String(state.data.reportProjectId||'');
  if(!state.reportFilter||state.reportFilter.projectId!==projectId)state.reportFilter=statementFilterDefaults_(projectId);
  return state.reportFilter;
}
function statementArabicDigits_(value){return String(value??'').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))}
function statementNormalize_(value){return statementArabicDigits_(value).toLowerCase().normalize('NFKD').replace(/[\u064b-\u065f\u0670]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه').replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim()}
function statementDateKey_(value){
  const text=statementArabicDigits_(value).trim(),iso=text.match(/^(\d{4})-(\d{2})-(\d{2})/);if(iso)return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy=text.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);if(dmy)return `${dmy[3]}-${String(dmy[2]).padStart(2,'0')}-${String(dmy[1]).padStart(2,'0')}`;
  const parsed=new Date(value);return Number.isNaN(parsed.getTime())?'':`${parsed.getFullYear()}-${String(parsed.getMonth()+1).padStart(2,'0')}-${String(parsed.getDate()).padStart(2,'0')}`;
}
function statementAmount_(row){return Math.abs(Number(row.type==='CUSTOMER_REFUND'?(row.receipt||row.amount):row.type==='CUSTOMER_RECEIPT'?(row.receipt||row.amount):row.amount)||0)}
function statementMovementLabel_(row,ar=state.lang==='ar'){
  if(row.type==='SITE_MATERIAL_SALE')return row.siteSaleClientFunding>0?(ar?'حصيلة بيع خامات لحساب العميل':'Site sale proceeds held for client'):(ar?'بيع خامات لصالح الشركة':'Site sale for company');
  const map={CUSTOMER_RECEIPT:[row.design?'دفعة تصميم':'دفعة من العميل',row.design?'Design receipt':'Customer receipt'],CUSTOMER_REFUND:['رد مبلغ للعميل','Customer refund'],CUSTOMER_DIRECT_PAYMENT:['دفع مباشر من العميل','Direct client payment'],PURCHASE_RETURN_CASH:['مرتجع مشتريات نقدي','Cash purchase return'],PURCHASE_RETURN_CREDIT:['مرتجع مشتريات آجل','Credit purchase return'],PROJECT_EXPENSE:['مصروف مشروع','Project expense'],SUPPLIER_PAYMENT:['دفعة مورد أو مقاول','Supplier / contractor payment'],OPERATING_EXPENSE:['مصروف تشغيل','Operating expense'],FIXED_ASSET_PURCHASE:['شراء أصل ثابت','Fixed asset purchase'],PAYROLL_PAYMENT:['صرف مرتب','Payroll payment']};
  return (map[row.type]||[row.finishItem||row.type||'حركة',row.finishItem||row.type||'Movement'])[ar?0:1];
}
function statementSearchText_(row){return statementNormalize_([statementDateKey_(row.transactionDate),formatDateValue_(row.transactionDate),statementMovementLabel_(row,true),statementMovementLabel_(row,false),row.finishItem,row.description,row.party,row.notes,row.transactionId,row.amount,row.receipt,row.percentageValue,row.clientValue,row.companyBears?'على حساب الشركة company account':'',row.type==='CUSTOMER_DIRECT_PAYMENT'?'دفع مباشر direct client':''].join(' '))}
function statementMovementMatches_(row,kind){
  if(kind==='ALL')return true;if(kind==='RECEIPTS')return row.type==='CUSTOMER_RECEIPT';if(kind==='CUSTOMER_REFUNDS')return row.type==='CUSTOMER_REFUND';
  if(kind==='DIRECT')return row.type==='CUSTOMER_DIRECT_PAYMENT';if(kind==='RETURNS')return ['PURCHASE_RETURN_CASH','PURCHASE_RETURN_CREDIT'].includes(row.type);
  if(kind==='DESIGN')return !!row.design;if(kind==='WORK')return !['CUSTOMER_RECEIPT','CUSTOMER_REFUND','SITE_MATERIAL_SALE'].includes(row.type);return row.type===kind;
}
function statementScopeMatches_(row,scope){if(scope==='COMPANY')return row.type==='SITE_MATERIAL_SALE'?row.saleMeta?.beneficiary==='COMPANY':!!row.companyBears;if(scope==='CLIENT')return row.type==='SITE_MATERIAL_SALE'?row.saleMeta?.beneficiary==='CLIENT':!row.companyBears;if(scope==='DIRECT')return row.type==='CUSTOMER_DIRECT_PAYMENT';return true}
function statementFilteredRows_(rows){
  const f=statementFilterState_(),query=statementNormalize_(f.query),terms=query.split(/\s+/).filter(Boolean),min=f.amountMin===''?null:Number(statementArabicDigits_(f.amountMin)),max=f.amountMax===''?null:Number(statementArabicDigits_(f.amountMax));
  const filtered=(rows||[]).filter(row=>{
    const date=statementDateKey_(row.transactionDate),haystack=statementSearchText_(row);
    return (!terms.length||terms.every(term=>haystack.includes(term)))&&(!f.from||date>=f.from)&&(!f.to||date<=f.to)&&statementMovementMatches_(row,f.movement)&&statementScopeMatches_(row,f.scope)&&(!f.item||statementNormalize_(row.finishItem)===statementNormalize_(f.item))&&(!f.party||statementNormalize_(row.party)===statementNormalize_(f.party))&&(min===null||statementAmount_(row)>=min)&&(max===null||statementAmount_(row)<=max);
  });
  const direction=f.sortDir==='desc'?-1:1,compareText=(a,b)=>String(a||'').localeCompare(String(b||''),state.lang==='ar'?'ar':'en',{numeric:true,sensitivity:'base'});
  return filtered.sort((a,b)=>direction*(f.sortBy==='amount'?(statementAmount_(a)-statementAmount_(b)):f.sortBy==='item'?compareText(a.finishItem,b.finishItem):f.sortBy==='party'?compareText(a.party,b.party):f.sortBy==='description'?compareText(a.description,b.description):compareText(statementDateKey_(a.transactionDate),statementDateKey_(b.transactionDate)))||compareText(a.transactionId,b.transactionId));
}
function statementUniqueOptions_(rows,key){return [...new Set((rows||[]).map(x=>String(x[key]||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,state.lang==='ar'?'ar':'en',{numeric:true,sensitivity:'base'}))}
function statementSelectOptions_(values,selected){return `<option value=""></option>${values.map(value=>`<option value="${esc(value)}" ${value===selected?'selected':''}>${esc(value)}</option>`).join('')}`}
function statementFilterCount_(f){return ['query','from','to','movement','item','party','scope','amountMin','amountMax'].reduce((n,key)=>n+(key==='movement'||key==='scope'?f[key]!=='ALL':String(f[key]||'')!==''),0)}
function statementSortIcon_(key){const f=statementFilterState_();return f.sortBy===key?(f.sortDir==='asc'?' ↑':' ↓'):' ↕'}
function statementSortButton_(key,label){return `<button type="button" class="statement-column-sort no-print-control" data-statement-sort="${key}" title="${state.lang==='ar'?'ترتيب العمود':'Sort column'}">${esc(label)}<span>${statementSortIcon_(key)}</span></button><span class="print-only">${esc(label)}</span>`}
function statementFilterChips_(f){
  const ar=state.lang==='ar',movement={RECEIPTS:ar?'دفعات العملاء':'Customer receipts',CUSTOMER_REFUNDS:ar?'المردود للعميل':'Customer refunds',DIRECT:ar?'دفع مباشر':'Direct payments',RETURNS:ar?'مرتجعات المشتريات':'Purchase returns',DESIGN:ar?'التصميم':'Design',WORK:ar?'الأعمال والمصروفات':'Work and expenses'},scope={CLIENT:ar?'على العميل':'Client account',COMPANY:ar?'على الشركة':'Company account',DIRECT:ar?'دفع مباشر':'Direct payment'},chips=[];
  const add=(key,label,value)=>{if(String(value||'')!=='')chips.push(`<button type="button" class="statement-filter-chip" data-statement-clear="${key}"><span>${esc(label)}: ${esc(value)}</span><b>×</b></button>`)};
  add('query',ar?'بحث':'Search',f.query);add('from',ar?'من':'From',f.from);add('to',ar?'إلى':'To',f.to);if(f.movement!=='ALL')add('movement',ar?'الحركة':'Movement',movement[f.movement]||f.movement);add('item',ar?'البند':'Item',f.item);add('party',ar?'الطرف':'Party',f.party);if(f.scope!=='ALL')add('scope',ar?'التحمل':'Account',scope[f.scope]||f.scope);add('amountMin',ar?'الحد الأدنى':'Minimum',f.amountMin);add('amountMax',ar?'الحد الأقصى':'Maximum',f.amountMax);return chips.join('');
}
function statementTools_(allRows,visibleRows){
  const ar=state.lang==='ar',f=statementFilterState_(),active=statementFilterCount_(f),items=statementUniqueOptions_(allRows,'finishItem'),parties=statementUniqueOptions_(allRows,'party'),receipts=visibleRows.filter(x=>x.type==='CUSTOMER_RECEIPT').reduce((s,x)=>s+statementAmount_(x),0),refunds=visibleRows.filter(x=>x.type==='CUSTOMER_REFUND').reduce((s,x)=>s+statementAmount_(x),0),work=visibleRows.filter(x=>!['CUSTOMER_RECEIPT','CUSTOMER_REFUND','SITE_MATERIAL_SALE'].includes(x.type)).reduce((s,x)=>s+Number(x.amount||0),0),chips=statementFilterChips_(f);
  return `<section class="statement-tools no-print" aria-label="${ar?'بحث وفلترة كشف الحساب':'Statement search and filters'}"><div class="statement-tools-head"><label class="statement-search"><span aria-hidden="true">⌕</span><input id="statementSearch" type="search" autocomplete="off" value="${esc(f.query)}" placeholder="${ar?'ابحث في التاريخ أو البند أو البيان أو الطرف أو المبلغ…':'Search date, item, description, party or amount…'}"></label><button id="statementFiltersToggle" type="button" class="secondary statement-filter-button ${f.panelOpen?'is-open':''}" aria-expanded="${f.panelOpen}"><span>☷</span>${f.panelOpen?(ar?'إغلاق الفلاتر':'Close filters'):(ar?'الفلاتر':'Filters')}${active?`<b>${active}</b>`:''}</button>${active?`<button type="button" class="statement-clear" data-statement-reset>${ar?'إلغاء الفلاتر':'Clear filters'}</button>`:''}<span class="statement-result-count"><b>${visibleRows.length}</b> ${ar?'من':'of'} ${allRows.length} ${ar?'حركة':'movements'}</span></div>${chips?`<div class="statement-filter-chips">${chips}</div>`:''}<div class="statement-filter-panel ${f.panelOpen?'open':''}" ${f.panelOpen?'':'hidden'}><div class="statement-filter-panel-head"><div><strong>${ar?'اختيار الفلاتر والترتيب':'Choose filters and sorting'}</strong><small>${ar?'يمكنك إغلاق اللوحة دون إلغاء النتائج، أو إعادة الكشف بالكامل للوضع الأصلي.':'Close the panel without changing results, or reset the full statement.'}</small></div><div><button id="statementFiltersClose" type="button" class="secondary">${ar?'إغلاق':'Close'}</button><button type="button" class="statement-clear" data-statement-reset>${ar?'إلغاء الكل وإظهار كل الحركات':'Reset and show all'}</button></div></div><div class="statement-filter-grid"><label>${ar?'من تاريخ':'From date'}<input data-statement-filter="from" type="date" value="${esc(f.from)}"></label><label>${ar?'إلى تاريخ':'To date'}<input data-statement-filter="to" type="date" value="${esc(f.to)}"></label><label>${ar?'نوع الحركة':'Movement'}<select data-statement-filter="movement"><option value="ALL">${ar?'كل الحركات':'All movements'}</option><option value="RECEIPTS" ${f.movement==='RECEIPTS'?'selected':''}>${ar?'دفعات العملاء':'Customer receipts'}</option><option value="CUSTOMER_REFUNDS" ${f.movement==='CUSTOMER_REFUNDS'?'selected':''}>${ar?'المردود للعميل':'Customer refunds'}</option><option value="SITE_MATERIAL_SALE" ${f.movement==='SITE_MATERIAL_SALE'?'selected':''}>${ar?'بيع خامات الموقع':'Site material sales'}</option><option value="WORK" ${f.movement==='WORK'?'selected':''}>${ar?'الأعمال والمصروفات':'Work and expenses'}</option><option value="DIRECT" ${f.movement==='DIRECT'?'selected':''}>${ar?'الدفع المباشر':'Direct payments'}</option><option value="RETURNS" ${f.movement==='RETURNS'?'selected':''}>${ar?'مرتجعات المشتريات':'Purchase returns'}</option><option value="DESIGN" ${f.movement==='DESIGN'?'selected':''}>${ar?'حركات التصميم':'Design movements'}</option></select></label><label>${ar?'البند':'Item'}<select data-statement-filter="item">${statementSelectOptions_(items,f.item)}</select></label><label>${ar?'المورد أو المقاول':'Supplier / contractor'}<select data-statement-filter="party">${statementSelectOptions_(parties,f.party)}</select></label><label>${ar?'طريقة التحمل':'Account'}<select data-statement-filter="scope"><option value="ALL">${ar?'الكل':'All'}</option><option value="CLIENT" ${f.scope==='CLIENT'?'selected':''}>${ar?'على العميل':'Client account'}</option><option value="COMPANY" ${f.scope==='COMPANY'?'selected':''}>${ar?'على الشركة':'Company account'}</option><option value="DIRECT" ${f.scope==='DIRECT'?'selected':''}>${ar?'دفع مباشر من العميل':'Direct client payment'}</option></select></label><label>${ar?'المبلغ من':'Amount from'}<input data-statement-filter="amountMin" inputmode="decimal" type="number" min="0" step=".01" value="${esc(f.amountMin)}"></label><label>${ar?'المبلغ إلى':'Amount to'}<input data-statement-filter="amountMax" inputmode="decimal" type="number" min="0" step=".01" value="${esc(f.amountMax)}"></label><label>${ar?'الترتيب':'Sort by'}<select data-statement-filter="sortBy"><option value="date" ${f.sortBy==='date'?'selected':''}>${ar?'الترتيب الأصلي حسب التاريخ':'Original date order'}</option><option value="amount" ${f.sortBy==='amount'?'selected':''}>${ar?'المبلغ':'Amount'}</option><option value="item" ${f.sortBy==='item'?'selected':''}>${ar?'البند':'Item'}</option><option value="party" ${f.sortBy==='party'?'selected':''}>${ar?'الطرف':'Party'}</option><option value="description" ${f.sortBy==='description'?'selected':''}>${ar?'البيان':'Description'}</option></select></label><label>${ar?'اتجاه الترتيب':'Direction'}<select data-statement-filter="sortDir"><option value="asc" ${f.sortDir==='asc'?'selected':''}>${ar?'تصاعدي':'Ascending'}</option><option value="desc" ${f.sortDir==='desc'?'selected':''}>${ar?'تنازلي':'Descending'}</option></select></label></div></div><div class="statement-filter-totals"><article><span>${ar?'الحركات الظاهرة':'Visible movements'}</span><b>${visibleRows.length}</b></article><article><span>${ar?'دفعات العميل قبل المردود':'Receipts before refunds'}</span><b>${money(receipts)}</b></article><article><span>${ar?'المردود للعميل':'Customer refunds'}</span><b>${money(refunds)}</b></article><article><span>${ar?'صافي الدفعات الظاهرة':'Net visible receipts'}</span><b>${money(receipts-refunds)}</b></article><article><span>${ar?'قيم الأعمال الظاهرة — ليست رصيد العميل':'Visible work values — not client balance'}</span><b>${money(work)}</b></article></div></section>`;
}
function statementEmpty_(ar){return `<div class="statement-empty"><span>⌕</span><b>${ar?'لا توجد حركات مطابقة':'No matching movements'}</b><small>${ar?'غيّر البحث أو امسح أحد الفلاتر لعرض النتائج.':'Change the search or clear a filter to see results.'}</small></div>`}
function statementMobileCards_(rows,kind){
  const ar=state.lang==='ar',editable=canAction('transactions','edit'),showParty=!!state.reportOptions?.showSuppliers,showNotes=!!state.reportOptions?.showInternalNotes;
  return `<div class="statement-mobile-cards no-print">${rows.map(row=>{const amount=statementAmount_(row),cash=kind==='cash',refund=row.type==='CUSTOMER_REFUND';return `<article class="statement-mobile-card"><header><span>${esc(formatDateValue_(row.transactionDate))}</span><b>${money(amount)}</b></header><div class="statement-mobile-card-title"><strong>${esc(cash?statementMovementLabel_(row,ar):(row.finishItem||statementMovementLabel_(row,ar)))}</strong>${row.companyBears?`<span class="company-tag">${ar?'على حساب الشركة':'Company account'}</span>`:''}</div><p>${esc(row.description||'—')}</p>${showParty&&row.party?`<dl><div><dt>${ar?'المورد/المقاول':'Supplier/contractor'}</dt><dd>${esc(row.party)}</dd></div></dl>`:''}${showNotes&&row.notes?`<small>${esc(row.notes)}</small>`:''}${cash?`<footer><span>${refund?(ar?'مردود للعميل':'Customer refund'):(ar?'متحصل':'Received')}</span><b>${money(amount)}</b></footer>`:`<footer><span>${ar?'قيمة النسبة':'Markup'} <b>${money(row.companyBears?0:row.percentageValue)}</b></span><span>${ar?'قيمة العميل':'Client value'} <b>${money(row.companyBears?0:row.clientValue)}</b></span></footer>`}${editable&&row.transactionId?`<button type="button" class="secondary transaction-correct" data-id="${esc(row.transactionId)}">${ar?'فتح التفاصيل / التعديل':'Open details / edit'}</button>`:''}</article>`}).join('')}</div>`;
}
function statementDecorateWorkTable_(html){
  const labels=state.lang==='ar'?{date:'التاريخ',item:'البند',description:'الوصف',party:'المورد/المقاول',amount:'القيمة'}:{date:'Date',item:'Item',description:'Description',party:'Supplier/contractor',amount:'Amount'};
  for(const [key,label] of Object.entries(labels))html=html.replace(`<th>${label}</th>`,`<th>${statementSortButton_(key,label)}</th>`);return html;
}
detailTable_=function(report){
  const ar=state.lang==='ar',all=report.statement||[],visible=statementFilteredRows_(all),cash=visible.filter(x=>['CUSTOMER_RECEIPT','CUSTOMER_REFUND'].includes(x.type)),work=visible.filter(x=>!['CUSTOMER_RECEIPT','CUSTOMER_REFUND','SITE_MATERIAL_SALE'].includes(x.type)),notes=!!state.reportOptions?.showInternalNotes,editable=canAction('transactions','edit');
  const payments=cash.length?`<section class="report-receipts statement-section"><h2>${ar?'دفعات العملاء والمبالغ المردودة':'Customer receipts and refunds'}<small>${ar?'حركات تمويل منفصلة عن مصروفات المشروع':'Funding movements, separate from project expenses'}</small></h2><div class="report-table statement-table"><table><thead><tr><th>${statementSortButton_('date',ar?'التاريخ':'Date')}</th><th>${ar?'نوع الحركة':'Movement'}</th><th>${statementSortButton_('description',ar?'البيان':'Description')}</th><th>${statementSortButton_('amount',ar?'المتحصل':'Received')}</th><th>${ar?'المردود للعميل':'Refunded to customer'}</th>${notes?`<th>${ar?'ملاحظات داخلية':'Internal notes'}</th>`:''}${editable?`<th class="no-print">${ar?'التفاصيل':'Details'}</th>`:''}</tr></thead><tbody>${cash.map(x=>`<tr><td>${esc(formatDateValue_(x.transactionDate))}</td><td><span class="movement-pill ${x.type==='CUSTOMER_REFUND'?'refund':'receipt'}">${esc(statementMovementLabel_(x,ar))}</span></td><td>${esc(x.description||'—')}</td><td class="money-cell">${x.type==='CUSTOMER_RECEIPT'?money(statementAmount_(x)):'—'}</td><td class="money-cell">${x.type==='CUSTOMER_REFUND'?money(statementAmount_(x)):'—'}</td>${notes?`<td>${esc(x.notes||'—')}</td>`:''}${editable?`<td class="no-print"><button type="button" class="secondary transaction-correct" data-id="${esc(x.transactionId||'')}">${ar?'فتح التفاصيل / التعديل':'Open details / edit'}</button></td>`:''}</tr>`).join('')}</tbody></table></div>${statementMobileCards_(cash,'cash')}</section>`:'';
  const internal=!!state.reportOptions?.internalCopy,copyOption=`<label class="check-line"><input id="reportInternalCopy" type="checkbox" ${internal?'checked':''}><span>${ar?'نسخة داخلية — إظهار قيم البنود التي تتحملها الشركة عند الطباعة':'Internal copy — print company-account amounts'}</span></label>`;
  let detail=work.length?financialDetailBase_({...report,statement:work}).replace('</div><div class="report-table">',copyOption+'</div><div class="report-table statement-table">'):'';detail=statementDecorateWorkTable_(detail);
  const body=(payments||detail)?`${payments}${work.length?`<section class="statement-section statement-work-section"><h2>${ar?'تفاصيل الأعمال والمصروفات والمرتجعات':'Work, expenses and purchase returns'}<small>${ar?'القيم المحملة على المشروع مع النسبة وقيمة العميل':'Project charges with markup and client value'}</small></h2>${detail}${statementMobileCards_(work,'work')}</section>`:''}`:statementEmpty_(ar);
  return statementTools_(all,visible)+body;
};
const statementReportOutputBase_=reportOutput;
reportOutput=function(report){let html=statementReportOutputBase_(report);const ar=state.lang==='ar',direct=Number(report.directClientPayments||0),funding=Number(report.totalClientFunding??(Number(report.receipts||0)+direct));const fundingSummary=`<section class="report-summary direct-funding-summary"><h3>${ar?'تمويل العميل':'Client funding'}</h3><div><span>${ar?'صافي دفعات العميل بعد المردود':'Net client receipts after refunds'}</span><strong>${money(report.receipts)}</strong></div><div><span>${ar?'دفع مباشر من العميل للموردين والمقاولين':'Client payments directly to suppliers and contractors'}</span><strong>${money(direct)}</strong></div>${Number(report.siteSaleClientFunding||0)?`<div><span>${ar?'حصيلة بيع خامات لحساب العميل — ليست دفعات منه':'Site sale proceeds held for client — not paid by the client'}</span><strong>${money(report.siteSaleClientFunding)}</strong></div>`:''}<div class="grand"><span>${ar?'إجمالي تمويل العميل':'Total client funding'}</span><strong>${money(funding)}</strong></div></section>`;html=html.replace('<div class="report-rate">',fundingSummary+'<div class="report-rate">');return state.data.reportMode==='detail'?html.replace('id="reportOutput" class="formal-report"','id="reportOutput" class="formal-report project-statement-report"'):html};
function statementRenderFocus_(id,selectionStart){render();requestAnimationFrame(()=>{const input=document.getElementById(id);if(!input)return;input.focus({preventScroll:true});if(Number.isFinite(selectionStart)&&input.setSelectionRange)input.setSelectionRange(selectionStart,selectionStart)})}
let statementSearchTimer_=null;
document.addEventListener('input',event=>{
  if(event.target.id!=='statementSearch')return;const value=event.target.value,position=event.target.selectionStart;clearTimeout(statementSearchTimer_);statementSearchTimer_=setTimeout(()=>{statementFilterState_().query=value;statementRenderFocus_('statementSearch',position)},140);
},true);
document.addEventListener('change',event=>{
  const key=event.target.dataset?.statementFilter;if(!key)return;statementFilterState_()[key]=event.target.value;render();
},true);
document.addEventListener('click',event=>{
  const toggle=event.target.closest('#statementFiltersToggle');if(toggle){statementFilterState_().panelOpen=!statementFilterState_().panelOpen;render();return}
  if(event.target.closest('[data-statement-reset]')){state.reportFilter=statementFilterDefaults_(state.data.reportProjectId);render();return}
  if(event.target.closest('#statementFiltersClose')){statementFilterState_().panelOpen=false;render();return}
  const clear=event.target.closest('[data-statement-clear]');if(clear){const key=clear.dataset.statementClear;statementFilterState_()[key]=['movement','scope'].includes(key)?'ALL':'';render();return}
  const sort=event.target.closest('[data-statement-sort]');if(sort){const f=statementFilterState_(),key=sort.dataset.statementSort;if(f.sortBy!==key){f.sortBy=key;f.sortDir='asc'}else if(f.sortDir==='asc')f.sortDir='desc';else{f.sortBy='date';f.sortDir='asc'}render();}
},true);
var bankImportState_={file:null,result:null,accountId:'',documentId:'',reading:false,saving:false,error:'',coverageConfirmed:false,generation:0};
function bankSourceImportPanel_(){
  if(!canAction('finance','create'))return '';
  const ar=state.lang==='ar',r=bankImportState_.result,accounts=(state.data.cashAccounts||[]).filter(a=>a['النوع']==='BANK'&&(!r||String(a['البنك']||a['الاسم']).toUpperCase().includes(r.bank))),blocked=!r||r.extractionErrors.length>0||bankImportState_.reading||bankImportState_.saving;
  const options=accounts.map(a=>`<option value="${esc(a['معرف الحساب النقدي'])}" ${String(a['معرف الحساب النقدي'])===bankImportState_.accountId?'selected':''}>${esc(a['الاسم'])}</option>`).join('');
  const sourceIssues=r?.sourceIssues||[];
  return `<form id="bankSourceImportForm" class="panel bank-source-import no-print"><h2>${ar?'رفع وقراءة كشف البنك':'Upload and read bank statement'}</h2><p>${ar?'اختر ملف CIB بصيغة PDF أو كشف QNB بصيغة Excel. تُقرأ السطور على جهازك أولًا، ثم تحفظ الكشف للمطابقة.':'Choose a CIB PDF or QNB Excel file. Rows are read on your device before saving the source for reconciliation.'}</p><div class="form-grid"><label class="field">${ar?'ملف الكشف':'Statement file'}<span class="bank-file-picker"><input id="bankSourceFile" type="file" accept=".pdf,.xls,.xlsx,.csv" ${bankImportState_.reading||bankImportState_.saving?'disabled':''}><span aria-hidden="true">${ar?(bankImportState_.file?'تغيير الملف':'اختيار ملف الكشف'):(bankImportState_.file?'Change file':'Choose statement file')}</span></span><small>${esc(bankImportState_.file?.name||'')}</small></label><label class="field">${ar?'حساب البنك':'Bank account'}<select id="bankSourceAccount" required ${bankImportState_.saving?'disabled':''}><option value="">${ar?'اختر الحساب':'Choose account'}</option>${options}</select></label></div>${bankImportState_.reading?`<p class="notice" role="status">${ar?'جارٍ قراءة الملف والتحقق من السطور…':'Reading and validating source rows…'}</p>`:''}${bankImportState_.error?`<p class="notice error" role="alert">${esc(bankImportState_.error)}</p>`:''}${r?`<div class="bank-source-summary"><article><small>${ar?'عدد السطور':'Source rows'}</small><strong>${r.rows.length}</strong></article><article><small>${ar?'الرصيد الافتتاحي':'Opening balance'}</small><strong>${r.openingMinor===null?'—':money(r.openingMinor/100)}</strong></article><article><small>${ar?'الرصيد الختامي':'Closing balance'}</small><strong>${r.closingMinor===null?'—':money(r.closingMinor/100)}</strong></article></div><div class="form-grid"><label class="field">${ar?'من تاريخ':'From'}<input id="bankSourceFrom" type="date" value="${esc(r.fromDate)}" ${r.coverageIsInferred?'':'readonly'} ${bankImportState_.saving?'disabled':''} required></label><label class="field">${ar?'إلى تاريخ':'To'}<input id="bankSourceTo" type="date" value="${esc(r.toDate)}" ${r.coverageIsInferred?'':'readonly'} ${bankImportState_.saving?'disabled':''} required></label></div>${r.coverageIsInferred?`<label class="check-line"><input id="bankSourceCoverageConfirmed" type="checkbox" required ${bankImportState_.saving?'disabled':''} ${bankImportState_.coverageConfirmed?'checked':''}>${ar?'تواريخ Excel مستخرجة من أول وآخر حركة. راجعت فترة البحث الأصلية وأؤكد نطاق الكشف أعلاه.':'Excel dates come from first and last movements. I checked the original search period and confirm the range above.'}</label>`:''}${r.extractionErrors.length?`<p class="notice error">${ar?'القراءة غير مكتملة: يوجد سطر أو رصيد أساسي لم يظهر بوضوح. لن يُحفظ كشف ناقص كأنه كامل.':'Extraction is incomplete: a row or boundary balance is unreadable. An incomplete statement cannot be saved as complete.'}</p>`:`<p class="notice ${sourceIssues.length?'error':'ok'}">${sourceIssues.length?(ar?`تمت قراءة كل السطور ومراجعة الإجماليات، مع ${sourceIssues.length} ملاحظة على تسلسل الأرصدة. سيُحفظ الكشف تحت المراجعة وتظل الفروق ظاهرة.`:`All rows and totals were read; ${sourceIssues.length} balance checks need review. Differences remain visible.`):(ar?'اكتملت قراءة السطور وفحص تتابع الأرصدة. الخطوة التالية مطابقتها بالحركات المسجلة.':'Rows and source balances were read. Next, reconcile them to recorded transactions.')}</p>`}`:''}<button type="submit" class="primary" ${blocked?'disabled':''}>${ar?'حفظ الكشف وفتح المطابقة':'Save source and open reconciliation'}</button></form>`;
}
async function readBankSourceFile_(file){
  if(bankImportState_.saving)return;
  const generation=++bankImportState_.generation;Object.assign(bankImportState_,{file:file,result:null,documentId:'',reading:true,error:'',coverageConfirmed:false});render();
  try{
    const base=/googleusercontent\.com|script\.google\.com/.test(location.hostname)?'https://foozix-erp.github.io/foozix-live-arte-divino/':new URL('.',location.href).href;
    const reader=await import(new URL('bank-parser/reader.mjs?v='+encodeURIComponent(CLIENT_BUILD_+'-cards.36'),base).href),result=await reader.parseBankFile(file);if(generation!==bankImportState_.generation)return;
    bankImportState_.result=result;const accounts=(state.data.cashAccounts||[]).filter(a=>a['النوع']==='BANK'&&String(a['البنك']||a['الاسم']).toUpperCase().includes(result.bank));if(!accounts.some(a=>a['معرف الحساب النقدي']===bankImportState_.accountId))bankImportState_.accountId=accounts.length===1?accounts[0]['معرف الحساب النقدي']:'';
  }catch(error){if(generation===bankImportState_.generation)bankImportState_.error=state.lang==='ar'?'تعذرت قراءة الكشف بصورة موثوقة. استخدم PDF نصيًا واضحًا من CIB أو ملف Excel الأصلي من QNB.':'The statement could not be read reliably. Use a readable CIB PDF or the original QNB Excel file.';}
  finally{if(generation===bankImportState_.generation){bankImportState_.reading=false;render();}}
}
document.addEventListener('change',event=>{
  if(event.target.id==='bankSourceFile'&&event.target.files[0]){readBankSourceFile_(event.target.files[0]);return;}
  if(event.target.id==='bankSourceAccount')bankImportState_.accountId=event.target.value;
  if(event.target.id==='bankSourceCoverageConfirmed')bankImportState_.coverageConfirmed=event.target.checked;
  if(['bankSourceFrom','bankSourceTo'].includes(event.target.id)&&bankImportState_.result){bankImportState_.result[event.target.id==='bankSourceFrom'?'fromDate':'toDate']=event.target.value;bankImportState_.coverageConfirmed=false;const checkbox=document.querySelector('#bankSourceCoverageConfirmed');if(checkbox)checkbox.checked=false;}
},true);
document.addEventListener('submit',async event=>{
  if(event.target.id!=='bankSourceImportForm')return;event.preventDefault();event.stopImmediatePropagation();if(bankImportState_.saving)return;const form=event.target,button=form.querySelector('button[type="submit"]'),busy=beginActionButton_(button);bankImportState_.saving=true;render();
  try{
    const r=bankImportState_.result,file=bankImportState_.file;if(!r||r.extractionErrors.length||!file||!bankImportState_.accountId||r.coverageIsInferred&&!bankImportState_.coverageConfirmed)return;
    const saved=await saveBankSourceState_(bankImportState_);
    const statement=saved.data.statement,id=statement['معرف الكشف'];state.data.bankStatements=[statement,...(state.data.bankStatements||[]).filter(s=>s['معرف الكشف']!==id)];const review=await api('bank.statement.matches',{id:id});if(review.ok){bankReviewState_.data=review.data;bankReviewState_.page=0;}state.notice={type:'ok',text:state.lang==='ar'?'الكشف محفوظ للمطابقة. لم تُسجَّل المصروفات مرة ثانية.':'Statement saved for reconciliation. Expenses were not recorded again.'};Object.assign(bankImportState_,{file:null,result:null,documentId:'',error:'',coverageConfirmed:false});render();
  }catch(error){bankImportState_.error=error.message;}finally{bankImportState_.saving=false;endActionButton_(busy);render();}
},true);
var bankReviewState_={data:null,page:0,pending:{}};
function bankReconciliationReportHtml_(r){
  const ar=state.lang==='ar',title=`${ar?'مطابقة بنك':'Bank reconciliation'} ${r.account} - ${r.fromDate} - ${r.toDate}`;
  const cells=r.rows.map(row=>`<tr><td><bdi>${esc(row.date)}</bdi></td><td>${esc(row.description)}</td><td><bdi>${esc(row.reference)}</bdi></td><td>${money(row.debit)}</td><td>${money(row.credit)}</td><td>${row.balance===null||row.balance===''?'—':money(row.balance)}${row.sourceIssue?`<small class="bank-print-source-issue">${ar?'فرق تتابع الرصيد المسجل':'Recorded running-balance difference'}: ${row.balanceDifference===null?'—':money(row.balanceDifference)}</small>`:''}</td><td>${row.matched?(ar?'مطابق':'Matched'):(ar?'غير مطابق':'Unmatched')}</td></tr>`).join('');
  return `<section class="formal-report bank-reconciliation-report" data-print-title="${esc(title)}">${reportHeader_(esc(title),ar?'كامل سطور الكشف — من السجلات الحالية':'All statement rows — current records')}<p class="notice ${r.certified?'ok':'error'}">${r.certified?(ar?'الكشف معتمد والمطابقة الحالية اجتازت فحوص المصدر والقيود.':'Approved statement; current source and ledger checks passed.'):(ar?'تقرير تحت المراجعة؛ لا يمثل اعتمادًا نهائيًا للرصيد أو إقفال الشهر.':'Under review; this report does not certify the balance or month close.')}</p><div class="grid report-totals"><article class="card">${ar?'رصيد بداية الكشف':'Statement opening'}<strong>${money(r.openingBalance)}</strong></article><article class="card">${ar?'رصيد نهاية الكشف':'Statement closing'}<strong>${money(r.bankClosingBalance)}</strong></article><article class="card">${ar?'رصيد القيود الحالي':'Current ledger balance'}<strong>${money(r.bookClosingBalance)}</strong></article><article class="card">${ar?'الفرق غير المفسر':'Unexplained difference'}<strong>${r.unexplainedDifference===null?'—':money(r.unexplainedDifference)}</strong></article></div><p>${ar?'الملف الأصلي':'Original file'}: ${esc(r.sourceFileName||'—')} · ${ar?'السطور المطابقة':'Matched rows'}: <bdi>${r.counts.matched} / ${r.counts.rows}</bdi></p><div class="report-table"><table><thead><tr>${(ar?['التاريخ','وصف البنك','المرجع','خصم','إضافة','الرصيد','المطابقة']:['Date','Bank description','Reference','Debit','Credit','Balance','Match']).map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${cells}</tbody></table></div><footer class="report-footer">FOOZIX — Arte Divino · ${esc(r.generatedAt)}</footer></section>`;
}
function bankSourceReviewPanel_(){
  const ar=state.lang==='ar',data=bankReviewState_.data,statements=state.data.bankStatements||[],accounts=new Map((state.data.cashAccounts||[]).map(a=>[String(a['معرف الحساب النقدي']),a['الاسم']]));
  const options=statements.map(s=>`<option value="${esc(s['معرف الكشف'])}" ${data?.statement?.['معرف الكشف']===s['معرف الكشف']?'selected':''}>${esc(accounts.get(String(s['معرف الحساب النقدي']))||s['البنك'])} · ${esc(String(s['من تاريخ']).slice(0,10))} — ${esc(String(s['إلى تاريخ']).slice(0,10))}</option>`).join('');
  const rows=data?.rows||[],page=bankReviewState_.page,totalPages=Math.max(1,Math.ceil(rows.length/50)),visible=rows.slice(page*50,(page+1)*50),editable=canAction('finance','edit')&&data?.statement?.['الحالة']!=='APPROVED';
  const body=visible.map(r=>`<tr><td><bdi>${esc(r.date)}</bdi></td><td>${esc(r.description)}<small class="bank-source-reference"><bdi>${esc(r.reference||'')}</bdi></small></td><td>${money(r.debit||r.credit)}<small>${r.debit?(ar?'خرج من البنك':'Bank outflow'):(ar?'دخل البنك':'Bank inflow')}</small><small>${ar?'رصيد الكشف':'Statement balance'}: ${r.balance===null||r.balance===''?'—':money(r.balance)}</small>${r.sourceIssue?`<details class="bank-source-row-issue"><summary>${ar?'ملاحظة على رصيد السطر':'Source balance needs review'}</summary>${ar?'الرصيد المتوقع':'Expected balance'}: ${r.expectedBalance===null?'—':money(r.expectedBalance)}<br>${ar?'الفرق داخل الكشف':'Difference within source'}: ${r.balanceDifference===null?'—':money(r.balanceDifference)}</details>`:''}</td><td>${r.allocationVerified?`<span class="period-status locked">${ar?'مطابقة بتوزيع موثق':'Matched through reviewed allocations'}</span>`:r.matchedTransactionId?`<span class="period-status locked">${ar?'مربوطة بحركة مسجلة':'Linked to posted transaction'}</span>`:editable&&!r.allocatedMinor&&r.candidates.length?`<select data-bank-match-line="${esc(r.lineId)}" aria-label="${ar?'الحركة المطابقة':'Matching transaction'}"><option value="">${ar?'راجع واختر الحركة':'Review and select'}</option>${r.candidates.map(c=>`<option value="${esc(c.transactionId)}" ${bankReviewState_.pending[data.statement['معرف الكشف']]?.[r.lineId]===c.transactionId?'selected':''}>${esc(c.description)} — ${money(c.amount)}</option>`).join('')}</select>`:`<span class="period-status open">${ar?'لا توجد حركة مطابقة مؤكدة':'No confirmed matching transaction'}</span>`}${editable&&!r.allocationVerified?`<button type="button" class="secondary bank-allocation-open" data-bank-allocate="${esc(r.lineId)}">${r.matchedTransactionId?(ar?'مراجعة الربط':'Review link'):(ar?'توزيع على حركات':'Allocate to transactions')}</button>${r.allocatedMinor?`<small>${ar?'تم ربط':'Allocated'}: ${money(r.allocatedMinor/100)}</small>`:''}`:''}</td></tr>`).join('');
  return `<section class="panel bank-source-review"><h2>${ar?'مراجعة سطور كشف البنك':'Review bank statement rows'}</h2><p>${ar?'اربط السطر بحركة مسجلة بدل تسجيل المصروف مرة ثانية. المطابقة التلقائية تتطلب مرجعًا بنكيًا مطابقًا مع الحساب والتاريخ والقيمة والاتجاه، وسلامة رصيد السطر. وجود فرق داخل الكشف يوقف الربط التلقائي لهذا السطر حتى مراجعته.':'Link source rows to existing entries. Automatic matching requires an identical reference, account, date, amount and direction, plus a verified row balance. A source balance issue stops automatic linking of that row until reviewed.'}</p><div class="actions no-print"><label class="field">${ar?'كشف البنك':'Bank statement'}<select id="bankReviewStatement"><option value="">${ar?'اختر الكشف':'Choose statement'}</option>${options}</select></label><button type="button" id="loadBankSourceReview" class="secondary">${ar?'فتح المراجعة':'Open review'}</button></div>${data?`<div class="notice">${ar?'تمت مطابقة':'Matched'} <bdi dir="ltr">${rows.filter(r=>r.matchedTransactionId||r.allocationVerified).length} / ${rows.length}</bdi> · ${ar?'مطابقات تلقائية مؤكدة متاحة':'Confirmed automatic matches available'}: ${data.automaticCount}</div><div class="report-table bank-source-table"><table><thead><tr><th>${ar?'التاريخ':'Date'}</th><th>${ar?'وصف البنك':'Bank description'}</th><th>${ar?'القيمة والاتجاه':'Amount and direction'}</th><th>${ar?'الحركة في النظام':'System transaction'}</th></tr></thead><tbody>${body||`<tr><td colspan="4">${ar?'لا توجد سطور مصدر لهذا الكشف بعد':'No source rows have been imported yet'}</td></tr>`}</tbody></table></div><div class="actions no-print"><button type="button" data-bank-page="-1" ${page===0?'disabled':''} class="secondary">${ar?'السابق':'Previous'}</button><span><bdi dir="ltr">${page+1} / ${totalPages}</bdi></span><button type="button" data-bank-page="1" ${page+1>=totalPages?'disabled':''} class="secondary">${ar?'التالي':'Next'}</button><button type="button" id="printBankSourceReport" class="secondary">PDF / ${ar?'طباعة كامل الكشف':'Print full statement'}</button>${editable?`<button type="button" id="saveBankPageMatches" class="primary">${ar?'حفظ المطابقات المختارة':'Save selected matches'}</button><button type="button" id="autoMatchBankRows" class="secondary" ${data.automaticCount?'':'disabled'}>${ar?'ربط المطابقات المؤكدة تلقائيًا':'Link confirmed automatic matches'}</button>`:''}</div>`:''}</section>`;
}
const bankReviewFinanceBase_=financeSmart;financeSmart=function(){return `${bankReviewFinanceBase_().replace(/<form id="bankStatementForm"[\s\S]*?<\/form>/,bankSourceImportPanel_())}${bankSourceReviewPanel_()}`;};
document.addEventListener('click',async event=>{
  const button=event.target.closest('#loadBankSourceReview,#saveBankPageMatches,#autoMatchBankRows,#printBankSourceReport,[data-bank-page]');if(!button)return;
  const busy=beginActionButton_(button);
  try{
    if(button.id==='printBankSourceReport'){const response=await api('bank.statement.report',{id:bankReviewState_.data?.statement?.['معرف الكشف']});if(!response.ok)throw new Error(msg(response));document.querySelector('#bankReportStaging')?.remove();const container=document.createElement('div');container.innerHTML=bankReconciliationReportHtml_(response.data);const staging=container.firstElementChild;staging.id='bankReportStaging';(document.querySelector('.content')||document.body).append(staging);printReportTarget_(staging);window.addEventListener('afterprint',()=>staging.remove(),{once:true});setTimeout(()=>staging.remove(),31000);return;}
    if(button.dataset.bankPage){bankReviewState_.page=Math.max(0,bankReviewState_.page+Number(button.dataset.bankPage));render();return;}
    const id=button.id==='loadBankSourceReview'?document.querySelector('#bankReviewStatement')?.value:bankReviewState_.data?.statement?.['معرف الكشف'];if(!id)return;
    if(button.id!=='loadBankSourceReview'){
      const matches=Object.entries(bankReviewState_.pending[id]||{}).map(([lineId,transactionId])=>({lineId,transactionId}));
      if(button.id==='saveBankPageMatches'&&!matches.length)return;
      const saved=await api('bank.statement.matchRows',{id:id,mode:button.id==='autoMatchBankRows'?'AUTO':'REVIEWED',matches:matches});if(!saved.ok)throw new Error(msg(saved));if(button.id==='saveBankPageMatches')delete bankReviewState_.pending[id];
    }else bankReviewState_.page=0;
    const response=await api('bank.statement.matches',{id:id});if(!response.ok)throw new Error(msg(response));bankReviewState_.data=response.data;render();
  }catch(error){fail(error)}finally{endActionButton_(busy)}
},true);
document.addEventListener('change',event=>{const select=event.target.closest('[data-bank-match-line]'),id=bankReviewState_.data?.statement?.['معرف الكشف'];if(!select||!id)return;const pending=bankReviewState_.pending[id]||(bankReviewState_.pending[id]={});if(select.value)pending[select.dataset.bankMatchLine]=select.value;else delete pending[select.dataset.bankMatchLine];},true);
function bankAllocationErrorText_(code){
  if(state.lang!=='ar')return code;
  return ({BANK_ALLOCATION_SETUP_REQUIRED:'تجهيز سجل توزيعات البنك لم يكتمل بعد.',BANK_ALLOCATION_CAPACITY_OR_LEDGER_CHANGED:'المبلغ المتاح أو الحركة تغيرت. أغلق النافذة وافتحها لمراجعة الأرقام الحالية.',BANK_ALLOCATION_REVIEW_REQUIRED:'المصدر أو الربط السابق يحتاج مراجعة قبل توزيع المبلغ.',BANK_ALLOCATION_STATEMENT_LOCKED:'الكشف معتمد؛ لا يمكن تغيير روابطه قبل إعادة فتح مراجعته.',BANK_ALLOCATION_REQUEST_CONFLICT:'هذا الطلب محفوظ ببيانات مختلفة؛ افتح المراجعة من جديد قبل التغيير.'})[code]||code;
}
function bankAllocationSelected_(form,data){
  return [...form.querySelectorAll('[data-allocation-index]')].filter(input=>input.value!=='').map(input=>({lineId:data.lineId,transactionId:data.candidates[Number(input.dataset.allocationIndex)].transactionId,amountMinor:Math.round(Number(input.value)*100)})).filter(part=>part.amountMinor>0);
}
function bankAllocationFormState_(form,data){
  const selected=bankAllocationSelected_(form,data),total=selected.reduce((sum,part)=>sum+part.amountMinor,0),valid=selected.length>0&&Number.isSafeInteger(total)&&total<=data.remainingMinor&&[...form.querySelectorAll('[data-allocation-index]')].every(input=>input.value===''||(Number.isFinite(Number(input.value))&&Number(input.value)>=0&&Math.abs(Number(input.value)*100-Math.round(Number(input.value)*100))<.00001&&Math.round(Number(input.value)*100)<=data.candidates[Number(input.dataset.allocationIndex)].remainingMinor));
  form.querySelector('[data-allocation-total]').textContent=money(total/100);
  form.querySelector('button[type="submit"]').disabled=!valid||!form.checkValidity();
}
function bankAllocationDialog_(data,statementId){
  const ar=state.lang==='ar',allowed=data.sourceReady&&!data.legacyReviewRequired&&data.remainingMinor>0;
  document.querySelector('#bankAllocationDialog')?.remove();const dialog=document.createElement('dialog');dialog.id='bankAllocationDialog';dialog.className='bank-allocation-dialog';
  const rows=data.candidates.map((candidate,index)=>`<article class="bank-allocation-candidate"><div><strong>${esc(candidate.description)}</strong><small>${esc([candidate.projectName,candidate.clientName].filter(Boolean).join(' · '))}</small><small>${ar?'متاح للربط':'Available to link'}: ${money(candidate.remainingMinor/100)}</small></div><label class="field">${ar?'المبلغ من هذه الدفعة':'Amount from this payment'}<input type="number" inputmode="decimal" min="0" step="0.01" max="${candidate.remainingMinor/100}" data-allocation-index="${index}" aria-label="${esc(candidate.description)}" placeholder="0.00" ${allowed?'':'disabled'}></label></article>`).join('');
  dialog.innerHTML=`<form id="bankAllocationForm"><header><h2>${ar?'توزيع دفعة البنك':'Allocate bank payment'}</h2><button type="button" class="secondary" data-allocation-close>${ar?'إغلاق':'Close'}</button></header><p>${ar?'اربط المبلغ بالحركات المسجلة التي دفعتها هذه العملية. لن تُسجَّل المصروفات مرة أخرى.':'Link this bank payment to its existing transactions. Expenses are not recorded again.'}</p><div class="bank-allocation-summary"><span>${ar?'المتاح من دفعة البنك':'Bank payment available'}<strong>${money(data.remainingMinor/100)}</strong></span><span>${ar?'التوزيع المحدد':'Selected allocation'}<strong data-allocation-total>${money(0)}</strong></span></div>${allowed?'':`<p class="notice error">${ar?'هذا السطر يحتاج مراجعة مصدره أو ربطه السابق قبل التوزيع.':'Review the original source or previous link before allocating.'}</p>`}<div class="bank-allocation-candidates">${rows||`<p class="notice">${ar?'لا توجد حركات بنكية متاحة بنفس الحساب والتاريخ والاتجاه. راجع الحركة المسجلة؛ لا تضف المصروف مرة أخرى لمجرد الربط.':'No available posted bank effect has the same account, date and direction. Review the existing entry rather than duplicating the expense.'}</p>`}</div><label class="field">${ar?'دليل التوزيع أو ملاحظته':'Allocation evidence or note'}<textarea name="evidence" required minlength="3" maxlength="2000" rows="2" ${allowed?'':'disabled'}></textarea></label><label class="check-line"><input type="checkbox" name="reviewed" required ${allowed?'':'disabled'}>${ar?'راجعت أن هذه الحركات تخص دفعة البنك نفسها.':'I checked that these transactions belong to this bank payment.'}</label><p class="notice error" data-allocation-error role="alert" hidden></p><footer><button type="submit" class="primary" disabled>${ar?'حفظ الربط فقط':'Save links only'}</button></footer></form>`;
  document.body.append(dialog);const form=dialog.querySelector('form');form.dataset.operationKey=crypto.randomUUID();dialog.querySelector('[data-allocation-close]').onclick=()=>{dialog.close();dialog.remove();};
  if(data.legacyTransactionId){
    const review=document.createElement('section');review.className='bank-allocation-legacy notice';review.innerHTML=`<strong>${ar?'مراجعة الربط القديم':'Review existing link'}</strong><p>${ar?'لو الربط السابق غير صحيح، يمكنك فكه وإعادة مراجعته. هذا لا يلغي الحركة المالية ولا يغيّر قيمتها.':'Release an incorrect source link for review. The financial transaction and its amount stay intact.'}</p><label class="field">${ar?'سبب فك الربط':'Reason for releasing link'}<textarea data-allocation-release-reason rows="2" maxlength="2000"></textarea></label><label class="check-line"><input type="checkbox" data-allocation-release-confirm>${ar?'أريد فك ربط الكشف فقط؛ لا أريد إلغاء الحركة المالية.':'Release only the source link; do not cancel the financial transaction.'}</label><button type="button" class="secondary" data-allocation-release>${ar?'فك الربط وإعادة المراجعة':'Release link and review again'}</button><p data-allocation-release-error class="notice error" hidden></p>`;form.querySelector('.bank-allocation-summary').after(review);
    review.querySelector('[data-allocation-release]').onclick=async()=>{
      const button=review.querySelector('[data-allocation-release]'),error=review.querySelector('[data-allocation-release-error]'),reason=review.querySelector('textarea').value.trim();
      if(button.disabled)return;if(reason.length<3||!review.querySelector('input').checked){error.textContent=ar?'اكتب السبب وأكد أن المطلوب فك الربط فقط.':'Enter a reason and confirm release of the link only.';error.hidden=false;return;}
      const busy=beginActionButton_(button);button.disabled=true;error.hidden=true;
      try{const released=await api('bank.statement.releaseMatch',{id:statementId,lineId:data.lineId,transactionId:data.legacyTransactionId,version:data.statementVersion,reason:reason});if(!released.ok)throw Error(bankAllocationErrorText_(released.code||msg(released)));const sourceRow=bankReviewState_.data?.rows?.find(row=>row.lineId===data.lineId);if(sourceRow){sourceRow.matchedTransactionId='';sourceRow.status='UNMATCHED';sourceRow.allocatedMinor=0;sourceRow.allocationVerified=false;}const fresh=await api('bank.statement.allocations',{id:statementId,lineId:data.lineId});if(!fresh.ok)throw Error(msg(fresh));dialog.close();dialog.remove();render();bankAllocationDialog_(fresh.data,statementId);}
      catch(failure){error.textContent=failure.message;error.hidden=false;}
      finally{endActionButton_(busy);button.disabled=false;}
    };
  }
  form.addEventListener('input',()=>bankAllocationFormState_(form,data));form.addEventListener('change',()=>bankAllocationFormState_(form,data));
  form.onsubmit=async event=>{
    event.preventDefault();event.stopPropagation();if(form.dataset.saving==='true')return;const button=form.querySelector('button[type="submit"]'),error=form.querySelector('[data-allocation-error]');
    if(!form._allocationPayload){bankAllocationFormState_(form,data);if(button.disabled||!form.checkValidity())return;form._allocationPayload={id:statementId,allocations:bankAllocationSelected_(form,data),evidence:form.elements.evidence.value.trim(),idempotencyKey:form.dataset.operationKey};}
    const busy=beginActionButton_(button);form.dataset.saving='true';error.hidden=true;form.querySelectorAll('input,textarea').forEach(input=>input.disabled=true);
    try{const response=await api('bank.statement.allocate',form._allocationPayload);if(!response.ok)throw Error(bankAllocationErrorText_(response.code||msg(response)));if(response.data.status!=='ACTIVE')throw Error(ar?'الربط السابق لم يعد فعالًا. أعد فتح المراجعة.':'The previous allocation is no longer active. Reopen the review.');const fresh=await api('bank.statement.matches',{id:statementId});if(fresh.ok)bankReviewState_.data=fresh.data;state.notice={type:'ok',text:ar?'تم حفظ توزيع دفعة البنك على الحركات الموجودة، دون تسجيل مصروف جديد.':'Bank allocation saved against existing transactions; no new expense created.'};dialog.close();dialog.remove();render();}
    catch(failure){error.textContent=failure.message+(ar?' يمكنك إعادة التحقق بنفس الطلب، أو إغلاق النافذة وفتح المراجعة من جديد.':' Retry the same request or close and reopen the review.');error.hidden=false;button.textContent=ar?'إعادة التحقق من نفس التوزيع':'Retry the same allocation';}
    finally{form.dataset.saving='false';endActionButton_(busy);button.disabled=false;}
  };
  dialog.showModal();
}
document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-bank-allocate]');if(!button)return;const busy=beginActionButton_(button);
  try{const id=bankReviewState_.data?.statement?.['معرف الكشف'];if(!id)return;const response=await api('bank.statement.allocations',{id:id,lineId:button.dataset.bankAllocate});if(!response.ok)throw Error(bankAllocationErrorText_(response.code||msg(response)));bankAllocationDialog_(response.data,id);}catch(error){fail(error);}finally{endActionButton_(busy);}
},true);
// A named browser download is independent of the OS PDF printer's save dialog.
const namedPdfPrintIds_=new Set(['printAudit','printFinance','printReport','printAgreements','printFinancialStatements','printPeriodReport','printAccountingReport','printVendorStatement','printOwnerPerformance','printFundingGapReport','printBankSourceReport']);
if(typeof periodReportOutput==='function'){const base=periodReportOutput;periodReportOutput=function(r){return base(r).replace('class="formal-report"','class="formal-report" data-pdf-report="period"');};}
if(typeof accountantPackageOutput==='function'){const base=accountantPackageOutput;accountantPackageOutput=function(r){return base(r).replace('class="formal-report"','class="formal-report" data-pdf-report="accountant-package"');};}
if(typeof vendorStatementOutput==='function'){const base=vendorStatementOutput;vendorStatementOutput=function(r){return base(r).replace('class="formal-report"','class="formal-report" data-pdf-report="vendor"');};}
if(typeof accountingReportOutput_==='function'){const base=accountingReportOutput_;accountingReportOutput_=function(r){return base(r).replace('class="formal-report"','class="formal-report" data-pdf-report="accounting"');};}
let namedPdfBusy_=false;
function namedPdfStyles_(){let base='',print='';for(const sheet of document.styleSheets){try{for(const rule of sheet.cssRules){base+=rule.cssText+'\n';if(rule.type===CSSRule.MEDIA_RULE&&/(^|\W)print(\W|$)/.test(rule.conditionText))print+=[...rule.cssRules].map(r=>r.cssText).join('\n')+'\n';}}catch(ignore){}}if(!print)throw Error(state.lang==='ar'?'تعذر تحميل تنسيق التقرير. حدّث الصفحة وحاول مرة أخرى.':'Report styles unavailable. Refresh and retry.');return base+'\n'+print;}
function installNamedPdfButtons_(){for(const id of namedPdfPrintIds_){const paper=document.getElementById(id);if(!paper||paper.dataset.namedPdfReady||paper.closest('#foozixPrintRoot'))continue;paper.dataset.namedPdfReady='true';paper.hidden=true;paper.setAttribute('aria-hidden','true');paper.style.setProperty('display','none','important');const save=document.createElement('button');save.type='button';save.className='primary named-pdf-save';save.dataset.downloadReportFor=id;save.title=state.lang==='ar'?'تنزيل التقرير':'Download report';save.setAttribute('aria-label',save.title);save.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>'; paper.before(save);}}
function dashboardPdfButtons_(kind){
 const ar=state.lang==='ar';
 const options=kind==='projects'?[
  ['dashboard-project-summary',ar?'تنزيل ملخص المشروعات':'Download project summary'],
  ['dashboard-project-detail',ar?'تنزيل المشروعات بالتفاصيل':'Download project details']
 ]:kind==='alerts'?[['dashboard-funding-alerts',ar?'تنزيل تنبيهات التمويل':'Download funding alerts']]:[['dashboard-agreements',ar?'تنزيل الاتفاقيات':'Download agreements']];
 return `<div class="actions no-print">${options.map(([id,label])=>`<button type="button" class="secondary" data-download-report-for="${id}">${esc(label)}</button>`).join('')}</div>`;
}
function dashboardAgreementRows_(agreements,data){
 const ar=state.lang==='ar',label=(a,e)=>ar?a:e;
 const byId=(rows,key)=>new Map((rows||[]).map(row=>[String(row[key]),row]));
 const projects=byId(data.projects,'معرف المشروع'),parties=byId(data.parties,'معرف الطرف'),items=byId(data.finishItems,'معرف البند');
 const name=(row,kind)=>row?referenceName_(row,data,kind):'—';
 const fields=[['قيمة الاتفاق','Agreement value','القيمة المعدلة'],['الأعمال المعتمدة','Certified work','قيمة الأعمال المعتمدة'],['المدفوع','Paid','إجمالي المدفوع'],['المتبقي','Remaining','المتبقي من الاتفاق'],['المستحق','Due','المستحق حاليًا']];
 return agreements.map(a=>{
  const item=items.get(String(a['معرف بند التشطيب'])),work=(item&&name(item,'finishItems'))||readableReferenceText_(a['الوصف']);
  const agreed=Number(a['الكمية المتفق عليها']),done=Number(a['الكمية المعتمدة']),value=Number(a['القيمة المعدلة']),certified=Number(a['قيمة الأعمال المعتمدة']);
  const ratio=agreed>0&&done>0?done/agreed:value>0&&certified>0?certified/value:null;
  const metrics=fields.map(([arabic,english,key])=>[label(arabic,english),dashboardReportMoney_(a[key],a['العملة'])]);
  return {title:[name(parties.get(String(a['معرف الطرف'])),'parties'),work].filter(Boolean).join(' — '),project:name(projects.get(String(a['معرف المشروع'])),'projects'),progress:ratio===null?'—':new Intl.NumberFormat(ar?'ar-EG':'en',{style:'percent',maximumFractionDigits:1}).format(ratio),ratio,metrics};
 });
}
function dashboardReportMoney_(value,currency='EGP'){
 return value==null||value===''||!Number.isFinite(Number(value))?'—':!currency||currency==='EGP'?money(value):`${Number(value).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})} ${currency}`;
}

function dashboardCards_(groups){
 const cell=([label,value,tone='',weight=1,progress])=>'<div data-dashboard-cell data-tone="'+tone+'" data-weight="'+weight+'" style="flex:'+weight+' 1 0"><small>'+esc(label)+'</small><strong dir="auto">'+esc(value)+'</strong>'+(progress==null?'':'<progress max="100" value="'+Math.min(100,Math.max(0,progress))+'"></progress>')+'</div>';
 return groups.length?'<div class="dashboard-report-cards">'+groups.map(group=>'<article data-dashboard-card>'+group.map(row=>'<div data-dashboard-row>'+row.map(cell).join('')+'</div>').join('')+'</article>').join('')+'</div>':'<p class="empty">'+esc(t('none'))+'</p>';
}
function dashboardAgreementGroups_(rows){
 return rows.map(r=>[[[r.project,r.title,'funding',2],...r.metrics.map(([label,value],i)=>[label,value,i===4?'warning':'']),[state.lang==='ar'?'الإنجاز المعتمد':'Certified progress',r.progress,'funding',1,r.ratio===null?null:r.ratio*100]]]);
}
function dashboardAgreementCards_(agreements){
 return dashboardCards_(dashboardAgreementGroups_(dashboardAgreementRows_(agreements,state.data)));
}
function dashboardFundingGroups_(alerts,data){
 const ar=state.lang==='ar',projects=new Map((data.projects||[]).map(p=>[String(p['معرف المشروع']),p]));
 return alerts.map(x=>{
  const p=projects.get(String(x['معرف السجل'])),name=p?referenceName_(p,data,'projects'):'—';
  const level=String(x['مستوى الخطورة']||'').toUpperCase(),critical=level==='CRITICAL';
  const severity=critical?(ar?'حرج':'Critical'):level==='HIGH'?(ar?'مرتفع':'High'):level||'—';
  const message=(ar?x['الرسالة العربية']:x['الرسالة الإنجليزية'])||x['الرسالة العربية']||x['الرسالة الإنجليزية']||'—';
  return [[[ar?'المشروع':'Project',name,'funding',2],[ar?'مستوى التنبيه':'Severity',severity,critical?'danger':'warning'],[ar?'التنبيه':'Alert',message.replace(/^(?:مشروع\s+|Project\s+)/iu,'').replace(name,'').replace(/^[\s:،—–-]+/u,'')||message,'',3]]];
 });
}
function dashboardPdfTarget_(id,data){
 const ar=state.lang==='ar', label=(arabic,english)=>ar?arabic:english;
 const amount=dashboardReportMoney_;
 const host=document.createElement('article');host.className='formal-report';
 let title,rows,body;
 if(id==='dashboard-funding-alerts'){
  title=label('تنبيهات تمويل المشروعات','Project funding alerts');
  if(data.dashboardIntegrity?.ok!==true)throw Error(label('تعذرت مطابقة التنبيهات مع المصدر. حدّث الصفحة ثم أعد المحاولة.','Alerts could not be verified. Refresh and try again.'));
  const projects=new Map((data.projects||[]).map(p=>[String(p['معرف المشروع']),p]));
  rows=(data.alerts||[]).filter(x=>String(x['الوحدة'])==='PROJECT'&&projects.has(String(x['معرف السجل'])));
  body=dashboardCards_(dashboardFundingGroups_(rows,data));
 }else if(id==='dashboard-agreements'){
  if(!canAction('agreements','view')||!Array.isArray(data.agreements))return null;
  title=label('الاتفاقيات الجارية','Active agreements');
  rows=dashboardAgreementRows_(data.agreements.filter(a=>String(a['الحالة']).trim().toUpperCase()==='ACTIVE'),data);
  body=dashboardCards_(dashboardAgreementGroups_(rows));
 }else{
  const details=id==='dashboard-project-detail';
  title=details?label('المشروعات الجارية — بالتفاصيل','Active projects — details'):label('المشروعات الجارية — ملخص','Active projects — summary');
  if(!Array.isArray(data.projects))return null;
  rows=buildProjectFinancialSummary_(data.projects).active;
  const heading=p=>referenceName_(p,data,'projects');
  const fields=[['تحصيلات التنفيذ في حسابات الشركة','Execution receipts','receipts'],['دفعات مباشرة من العميل','Direct client payments','directClientPayments'],['النسبة المستحقة','Due markup','percentageDue'],['النسبة المحصلة','Collected markup','markupCollected'],['المتبقي من النسبة','Uncollected markup','markupOutstanding'],['رصيد تمويل التنفيذ المتاح','Available execution funding','availableClientFunds'],['دفعات التصميم','Design receipts','designReceipts'],['مدفوعات التصميم الخارجي','Design costs','designExpenses'],['فرق التصميم','Design net','designNet']];
  body=dashboardCards_(rows.map(p=>{
   const usage=projectFundingUsage_(p),balance=clientBalanceAmount_(p);
   const summary=[[projectStatusLabel_(p),heading(p),'funding',2],[label('استهلاك التمويل','Funding usage'),usage===null?'—':usage+'%',usage>=100?'danger':usage>=80?'warning':'funding',1,usage],[label('قيمة أعمال التنفيذ','Execution value'),amount(p.clientValue),'execution'],[label('إجمالي تمويل التنفيذ','Execution funding'),amount(p.totalClientFunding),'funding'],[label('مصروفات التنفيذ','Execution expenses'),amount(p.expenses),'expense'],[clientBalanceLabel_(state.lang),amount(balance),balance<0?'danger':'design']];
   const groups=[summary];
   if(details)for(let i=0;i<fields.length;i+=3)groups.push(fields.slice(i,i+3).map(([a,e,k])=>[label(a,e),amount(p[k]),i===6?'design':i===3?'expense':'funding']));
   if(details&&Number(p['تمويل من مرتجعات العميل'])>0)groups.push([[label('رصيد مرتجعات لصالح العميل','Returns held for the client'),amount(p['تمويل من مرتجعات العميل']),'funding']]);
   return groups;
  }));
 }
 const count=label(`الإجمالي ${rows.length}`,`Total ${rows.length}`);
 host.dataset.printTitle=title;
 host.innerHTML=reportHeader_(title,count)+body;
 return host;
}
async function namedPdfTarget_(id){
 if(['dashboard-project-summary','dashboard-project-detail','dashboard-agreements','dashboard-funding-alerts'].includes(id)){
  const response=await api('view.load',{view:'dashboard',includeFreshness:true});
  if(!response?.ok||response.data?.viewFreshness?.stable!==true)throw Error(state.lang==='ar'?'تعذرت قراءة بيانات الرئيسية الحديثة. أعد المحاولة.':'Current dashboard data could not be verified. Please retry.');
  return dashboardPdfTarget_(id,response.data);
 }
 const selectors={printReport:'#reportOutput',printFinance:'#financeOutput',printPeriodReport:'[data-pdf-report="period"],[data-pdf-report="accountant-package"]',printVendorStatement:'[data-pdf-report="vendor"]',printAccountingReport:'[data-pdf-report="accounting"]'};
 if(selectors[id])return document.querySelector(selectors[id]);
 if(id==='printOwnerPerformance')return document.getElementById(id)?.closest('.owner-monthly-performance');
 if(id==='printFundingGapReport')return document.getElementById('fundingGapReport');
 if(id==='printBankSourceReport'){const response=await api('bank.statement.report',{id:bankReviewState_.data?.statement?.['معرف الكشف']});if(!response.ok)throw Error(msg(response));const host=document.createElement('div');host.innerHTML=bankReconciliationReportHtml_(response.data);return host.firstElementChild;}
 if(id==='printFinancialStatements'&&state.data.financialStatements){const f=state.data.financialStatements,host=document.createElement('article'),value=n=>n===null||n===undefined?(state.lang==='ar'?'قيد المراجعة':'Under review'):money(n);host.className='formal-report';host.innerHTML=reportHeader_(state.lang==='ar'?'القوائم المالية':'Financial statements',`${f.period?.from||'—'} — ${f.period?.to||'—'}`)+`<div class="grid report-totals"><article class="card">الإيرادات<strong>${value(f.incomeStatement?.revenue)}</strong></article><article class="card">المصروفات<strong>${value(f.incomeStatement?.expenses)}</strong></article><article class="card">صافي الربح<strong>${value(f.incomeStatement?.netProfit)}</strong></article><article class="card">فرق التوازن<strong>${value(f.financialPosition?.balanceCheck)}</strong></article></div><h2>ميزان المراجعة</h2>${table(f.trialBalance||[])}<h2>التدفقات النقدية</h2>${table(f.cashFlow?.monthly||[])}<h2>ملخص الضريبة</h2>${table([f.taxSummary||{}])}`;return host;}
 const reports=[...document.querySelectorAll('.formal-report')].filter(r=>r.textContent.trim()&&r.getClientRects().length&&!r.closest('#foozixPrintRoot'));return reports.at(-1)||null;
}
document.addEventListener('click',async event=>{
 const button=event.target.closest('[data-download-report-for]');if(!button)return;event.preventDefault();if(namedPdfBusy_)return;namedPdfBusy_=true;button.disabled=true;const label=button.innerHTML;button.setAttribute('aria-busy','true');let cleanup=null;
 try{button.textContent=state.lang==='ar'?'جارٍ تجهيز PDF…':'Preparing PDF…';const target=await namedPdfTarget_(button.dataset.downloadReportFor);if(!target)throw Error(state.lang==='ar'?'جهّز التقرير أولًا ثم اضغط حفظ PDF.':'Build the report before saving PDF.');const filename=printFileName_(target);cleanup=prepareReportPrint_(target);if(typeof prepareCompanyPrintAmounts_==='function')prepareCompanyPrintAmounts_();const html=document.querySelector('#foozixPrintRoot').firstElementChild.outerHTML,css=namedPdfStyles_();const base=location.origin==='https://foozix-erp.github.io'?document.baseURI:PWA_URL,module=await import(new URL('report-pdf/exporter.mjs?v='+encodeURIComponent(CLIENT_BUILD_+'-cards.37'),base).href);if(target.querySelector('[data-dashboard-card]')&&module.dashboardCardsSupported!==true)throw Error(state.lang==='ar'?'نسخة الطباعة غير متوافقة. حدّث الصفحة وأعد التنزيل.':'Refresh the page to update the report exporter.');const result=await module.downloadReportPdf({reportHtml:html,cssText:css,filename,lang:state.lang,internalCopy:!!state.reportOptions?.internalCopy});button.title=result.filename;button.dataset.lastPdfFilename=result.filename;
 }catch(error){const code=String(error.message||'');fail(code.startsWith('PDF_')?Error(state.lang==='ar'?'تعذر تجهيز ملف PDF. أعد المحاولة.':'Could not prepare PDF. Retry.'):error);}finally{if(cleanup)cleanup();if(typeof restoreCompanyPrintAmounts_==='function')restoreCompanyPrintAmounts_();namedPdfBusy_=false;button.disabled=false;button.innerHTML=label;button.removeAttribute('aria-busy');}
},true);
let namedPdfScanPending_=false;new MutationObserver(()=>{if(namedPdfScanPending_)return;namedPdfScanPending_=true;queueMicrotask(()=>{namedPdfScanPending_=false;installNamedPdfButtons_();});}).observe(document.body,{childList:true,subtree:true});installNamedPdfButtons_();


// BEGIN_GENERATED_COMPANY_REVIEW
var FOOZIX_COMPANY_REVIEW_VIEW_=(function(){
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderCompanyReview({today, accounts = []}) {
  return `<section class="panel company-review" dir="rtl"><style>
  .company-review{margin-top:20px;font:16px/1.7 Tahoma,Arial,sans-serif;color:#173b36}.company-review form{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.company-review label{display:grid;gap:5px}.company-review input,.company-review select,.company-review button{min-height:44px;font:inherit;max-width:100%}.company-review .review-actions{display:flex;gap:10px;align-items:end}.company-review .review-status{padding:12px 0}.company-review .review-table{overflow:auto}.company-review table{width:100%;border-collapse:collapse;font-size:15px}.company-review th,.company-review td{padding:12px;text-align:right;border-bottom:1px solid #d6e6e0}.company-review th{background:#eaf5f1;color:#173b36}.company-review .review-amount{white-space:nowrap;direction:ltr;text-align:right;font-variant-numeric:tabular-nums}.company-review .review-totals{display:flex;gap:24px;flex-wrap:wrap;padding:12px;background:#f0f8f5}.company-review [hidden]{display:none!important}.company-review button:disabled{opacity:.6;cursor:wait}@media(max-width:700px){.company-review form{grid-template-columns:1fr 1fr}.company-review th,.company-review td{padding:8px}}@media print{.company-review form,.company-review .review-pagination{display:none}.company-review .review-table{overflow:visible}.company-review{font-size:10pt}.company-review th,.company-review td{padding:5px}}
  .company-review{padding:24px;background:#fff;border:1px solid #d8e8e4;border-radius:18px;box-shadow:0 8px 24px #173b3608}.company-review *{box-sizing:border-box}.company-review h2{margin:0;font-size:23px}.company-review>p{color:#52746b;margin:8px 0 22px}.company-review label{font-size:14px;font-weight:600}.company-review input,.company-review select{width:100%;border:1px solid #bcd7cf;border-radius:9px;background:#fbfdfc;padding:8px 10px;color:#173b36;min-width:0}.company-review button{border:1px solid #087968;border-radius:9px;background:#087968;color:white;padding:8px 16px;cursor:pointer;white-space:nowrap}.company-review button.secondary{background:white;color:#087968}.company-review :focus-visible{outline:3px solid #69cfbb;outline-offset:2px}.company-review .review-totals{border-radius:10px;margin-bottom:12px}.company-review tbody tr:nth-child(even){background:#f7fbfa}.company-review .review-status{font-size:14px;color:#52746b}.company-review .review-pagination{margin-top:16px}@media(max-width:700px){.company-review{padding:14px}.company-review .review-actions{grid-column:1/-1}.company-review label{font-size:13px}.company-review input,.company-review select{font-size:15px}}
  </style><h2>مراجعة حركة الحسابات</h2><p>اعرض الداخل والخارج من حسابات الشركة. حركة النقد ليست صافي الربح.</p>
  <form class="no-print"><label>الفترة<select name="mode"><option value="MONTH">شهر كامل</option><option value="DAY">يوم محدد</option><option value="RANGE">من — إلى</option></select></label>
  <label data-mode="MONTH">الشهر<input name="month" type="month" value="${escape(today.slice(0,7))}" required></label>
  <label data-mode="DAY" hidden>اليوم<input name="day" type="date" value="${escape(today)}" disabled></label>
  <label data-mode="RANGE" hidden>من<input name="from" type="date" value="${escape(today.slice(0,7)+'-01')}" disabled></label>
  <label data-mode="RANGE" hidden>إلى<input name="to" type="date" value="${escape(today)}" disabled></label>
  <label>الحساب<select name="accountId"><option value="">كل الحسابات</option>${accounts.map(a=>`<option value="${escape(a.id)}">${escape(a.name)}</option>`).join('')}</select></label>
  <label>المورد أو الطرف<input name="party" placeholder="اكتب الاسم أو جزءًا منه"></label>
  <label>نوع الحركة<select name="category"><option value="">كل الحركات</option><option value="OPERATING_EXPENSE">مصروفات الشركة والمرتبات</option><option value="BANK_FEE">رسوم البنوك</option><option value="PARTNER_WITHDRAWAL">مسحوبات الشركاء</option></select></label>
  <label>بحث في البيان<input name="text" placeholder="مثال: رسوم، نقل، نقاشة"></label>
  <div class="review-actions"><button type="submit">عرض الحركات</button><button type="reset" class="secondary">مسح الفلاتر</button></div></form>
  <div class="review-status" role="status" aria-live="polite">اختر الفترة ثم اضغط عرض الحركات.</div><div class="review-export no-print" hidden><button type="button" id="printCompanyReview">تنزيل التقرير</button></div><div class="review-results"></div>
  <div class="review-pagination no-print" hidden><button type="button" data-page="prev">السابق</button> <button type="button" data-page="next">التالي</button></div></section>`;
}
function bindCompanyReview(root, load) {
  const form=root.querySelector('form'), status=root.querySelector('.review-status'), results=root.querySelector('.review-results'), pagination=root.querySelector('.review-pagination');
  let busy=false, query=null, offset=0, generation=0;
  const number=value=>new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(value/100);
  const exportHost=root.querySelector('.review-export');
  root.prepareReviewReport_=async()=>{
    if(busy||!query?.snapshotHash)throw Error('اعرض الحركات أولًا قبل تنزيل التقرير.');
    const exportQuery={...query},exportGeneration=generation;
    busy=true;root.setAttribute('aria-busy','true');
    try{
      const data=await load({...exportQuery,offset:0,exportAll:true});
      if(exportGeneration!==generation||!root.isConnected)throw Error('أُلغيت المراجعة؛ اعرض الحركات مجددًا.');
      if(data.snapshotHash!==exportQuery.snapshotHash)throw Error('البيانات اتحدثت. اعرض الحركات مجددًا قبل تنزيل التقرير.');
      if(data.rows.length!==data.count||new Set(data.rows.map(row=>row.id)).size!==data.count)throw Error('تعذر تجهيز التقرير الكامل. أعد المحاولة.');
      const sums={};for(const row of data.rows){const sum=sums[row.currency]??={inMinor:0,outMinor:0};sum.inMinor+=row.inMinor;sum.outMinor+=row.outMinor;}
      for(const [currency,total]of Object.entries(data.totalsByCurrency))if((sums[currency]?.inMinor||0)!==total.inMinor||(sums[currency]?.outMinor||0)!==total.outMinor)throw Error('تعذر التحقق من إجماليات التقرير.');
      const account=data.accounts?.find(row=>row.id===exportQuery.accountId)?.name||'كل الحسابات';
      const report=document.createElement('article');report.className='formal-report company-review';report.dir='rtl';
      report.dataset.printTitle=`مراجعة حركة الحسابات - ${account} - ${data.from} - ${data.to}`;
      const categories={BANK_FEE:'رسوم البنوك',OPERATING_EXPENSE:'مصروفات الشركة والمرتبات',PARTNER_WITHDRAWAL:'مسحوبات الشركاء'};
      const filters=[account,exportQuery.party&&`الطرف: ${exportQuery.party}`,exportQuery.text&&`البحث: ${exportQuery.text}`,exportQuery.category&&`نوع الحركة: ${categories[exportQuery.category]||''}`].filter(Boolean).join(' — ');
      report.innerHTML=`<header class="report-head"><div><h1>مراجعة حركة الحسابات</h1><p>${escape(data.from)} — ${escape(data.to)}</p><p>${escape(filters)}</p></div></header><p>عدد الحركات: ${data.count}. حركة النقد ليست صافي الربح. هذا التقرير لا يثبت اكتمال المطابقة البنكية.</p>${data.issues?.length?'<p>توجد سجلات تحتاج استكمال الربط في هذه الفترة.</p>':''}<div class="report-totals">${Object.entries(data.totalsByCurrency).map(([currency,total])=>`<p>إجمالي الداخل: ${number(total.inMinor)} ${escape(currency)} — إجمالي الخارج: ${number(total.outMinor)} ${escape(currency)}</p>`).join('')}</div><table><thead><tr>${['التاريخ','البيان','الطرف','الحساب','داخل','خارج'].map(label=>`<th>${label}</th>`).join('')}</tr></thead><tbody>${data.rows.map(row=>`<tr><td>${escape(row.date)}</td><td>${escape(row.description)}</td><td>${escape(row.party||'—')}</td><td>${escape(row.accountName)}</td><td>${row.inMinor?number(row.inMinor):'—'}</td><td>${row.outMinor?number(row.outMinor):'—'}</td></tr>`).join('')}</tbody></table>`;
      return report;
    }finally{busy=false;root.removeAttribute('aria-busy');}
  };
  function modes(){for(const label of form.querySelectorAll('[data-mode]')){const active=label.dataset.mode===form.elements.mode.value;label.hidden=!active;for(const input of label.querySelectorAll('input')){input.disabled=!active;input.required=active;}}}
  function read(){const data=Object.fromEntries(new FormData(form));let from,to;
    if(data.mode==='DAY')from=to=data.day;
    else if(data.mode==='MONTH'){from=data.month+'-01';const [year,month]=data.month.split('-').map(Number);to=data.month+'-'+new Date(Date.UTC(year,month,0)).getUTCDate();}
    else {from=data.from;to=data.to;}
    if(!from||!to||from>to)throw Error('اختر فترة صحيحة؛ تاريخ البداية يجب أن يسبق النهاية.');
    return {from,to,accountId:data.accountId,party:data.party,text:data.text,category:data.category,limit:100};
  }
  async function show(nextOffset){if(busy)return;busy=true;const run=++generation;
    for(const button of root.querySelectorAll('button'))button.disabled=true;
    status.textContent='جارٍ تحميل الحركات…';root.setAttribute('aria-busy','true');
    try{const data=await load({...query,offset:nextOffset});if(run!==generation||!root.isConnected)return;offset=nextOffset;
      if(query.snapshotHash&&data.snapshotHash!==query.snapshotHash)throw Error('REVIEW_SOURCE_CHANGED');
      query={...query,snapshotHash:data.snapshotHash};
      exportHost.hidden=false;
      status.textContent=`${data.from} إلى ${data.to} — ${data.count} حركة${data.count?`؛ عرض ${offset+1}–${Math.min(offset+data.rows.length,data.count)}`:''}.`;
      results.innerHTML=`<div class="review-totals">${Object.entries(data.totalsByCurrency).map(([currency,t])=>`<span>إجمالي الداخل: <strong>${number(t.inMinor)} ${escape(currency)}</strong></span><span>إجمالي الخارج: <strong>${number(t.outMinor)} ${escape(currency)}</strong></span>`).join('')}</div>${data.issues?.length?'<p>توجد سجلات في هذه الفترة تحتاج استكمال الربط؛ هذا العرض لا يثبت اكتمال المطابقة البنكية.</p>':''}${data.excludedUndatedCount?`<p>${data.excludedUndatedCount} حركة بلا يوم محدد؛ لم نوزعها بالتخمين.</p>`:''}<div class="review-table"><table><thead><tr>${['التاريخ','البيان','الطرف','الحساب','داخل','خارج'].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${data.rows.map(row=>`<tr><td>${escape(row.date)}</td><td>${escape(row.description)}</td><td>${escape(row.party||'—')}</td><td>${escape(row.accountName)}</td><td class="review-amount">${row.inMinor?number(row.inMinor):'—'}</td><td class="review-amount">${row.outMinor?number(row.outMinor):'—'}</td></tr>`).join('')||'<tr><td colspan="6">لا توجد حركات تطابق الاختيارات.</td></tr>'}</tbody></table></div>`;
      pagination.hidden=data.count<=data.limit;
      pagination.querySelector('[data-page="prev"]').dataset.unavailable=String(offset===0);
      pagination.querySelector('[data-page="next"]').dataset.unavailable=String(offset+data.rows.length>=data.count);
    }catch(error){if(run===generation&&root.isConnected){status.textContent=error.message==='REVIEW_SOURCE_CHANGED'?'البيانات اتحدثت أثناء المراجعة. اضغط عرض الحركات لتحميل نسخة محدثة كاملة.':'تعذّر تحميل المراجعة: '+error.message;results.innerHTML='';pagination.hidden=true;exportHost.hidden=true;}}
    finally{busy=false;if(run===generation&&root.isConnected){root.removeAttribute('aria-busy');for(const button of root.querySelectorAll('button'))button.disabled=button.dataset.unavailable==='true';}}
  }
  form.addEventListener('change',event=>{if(event.target.name==='mode')modes();});
  form.addEventListener('submit',event=>{event.preventDefault();if(busy)return;try{query=read();show(0);}catch(error){status.textContent=error.message;}});
  form.addEventListener('reset',()=>{generation++;query=null;offset=0;results.innerHTML='';pagination.hidden=true;exportHost.hidden=true;status.textContent='تم مسح الفلاتر. اختر الفترة ثم اعرض الحركات.';setTimeout(modes,0);});
  pagination.addEventListener('click',event=>{const button=event.target.closest('[data-page]');if(button&&query)show(Math.max(0,offset+(button.dataset.page==='next'?100:-100)));});
  modes();
}

return {render:renderCompanyReview,bind:bindCompanyReview};})();

function companyReviewMarkup_(){const accounts=(state.data.cashAccounts||[]).map(row=>({id:String(row['معرف الحساب النقدي']),name:row['الاسم']}));return FOOZIX_COMPANY_REVIEW_VIEW_.render({today:new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),accounts});}
const companyReviewRenderBase_=render;
function bindCompanyReview_(root){
  if(root.dataset.bound)return;
  root.dataset.bound='true';
  FOOZIX_COMPANY_REVIEW_VIEW_.bind(root,async payload=>{
    const response=await api('accounting.companyReview',payload);
    if(!response.ok)throw new Error(msg(response));
    return response.data;
  });
}
render=function(){
  companyReviewRenderBase_();
  document.querySelectorAll('.company-review').forEach(bindCompanyReview_);
  mountOwnerPerformance_();
};
namedPdfPrintIds_.add('printCompanyReview');
const companyReviewPdfTargetBase_=namedPdfTarget_;
namedPdfTarget_=async function(id){if(id==='printCompanyReview'){const root=document.getElementById(id)?.closest('.company-review');if(!root?.prepareReviewReport_)throw Error('اعرض الحركات أولًا.');return root.prepareReviewReport_();}return companyReviewPdfTargetBase_(id);};
// END_GENERATED_COMPANY_REVIEW
// Staged UI: all controls scoped to the selected source statement.
var bankFeeReviewState_={};
function bankFeeReviewHtml_(){
 const id=String(bankReviewState_.data?.statement?.['معرف الكشف']||'');if(!id)return '';
 const ar=state.lang==='ar',s=bankFeeReviewState_[id]||{},data=s.data;
 const labels={NO_EXISTING_CHARGE_CANDIDATE:ar?'يحتاج تأكيد المصدر قبل التسجيل':'Review source before recording',EXISTING_POSTED_CHARGE:ar?'مسجل بالفعل':'Already recorded',COMBINED_PAYMENT_SPLIT_REVIEW:ar?'قد يكون داخل دفعة أكبر؛ يحتاج فصلًا':'May be included in a larger payment',SOURCE_OR_LEDGER_REVIEW_REQUIRED:ar?'المصدر أو القيود تحتاج مراجعة':'Source or ledger needs review',EXISTING_BANK_ALLOCATION_REVIEW:ar?'يوجد ربط بنكي سابق؛ راجعه':'Existing bank allocation needs review'};
 const rows=(data?.rows||[]).map((r,i)=>`<tr><td><bdi>${esc(r.date)}</bdi><small><bdi>${esc(r.reference)}</bdi></small></td><td>${money(r.amountMinor/100)}</td><td>${esc(labels[r.status]||(ar?'يوجد تسجيل محتمل؛ راجعه لتجنب التكرار':'Possible existing expense; review to avoid duplication'))}</td><td>${r.status==='NO_EXISTING_CHARGE_CANDIDATE'&&canAction('finance','create')?`<label class="check-line"><input type="checkbox" data-fee-confirm="${i}">${ar?'راجعت المصدر وعدم التكرار':'Source and duplicates reviewed'}</label><button type="button" class="primary" data-fee-save="${i}" ${s.saving?'disabled':''}>${ar?'تسجيل الرسم':'Record fee'}</button>`:''}</td></tr>`).join('');
 return `<section class="panel bank-fee-review no-print"><h2>${ar?'رسوم البنك في الكشف':'Bank charges in this statement'}</h2><p>${ar?'الرسوم المسجلة أو المحتمل دخولها ضمن دفعة أخرى لا تُسجل مرة ثانية. إقفال الشهر له مراجعة مستقلة.':'Existing or combined charges must not be recorded again. Month close requires separate reconciliation.'}</p><button type="button" class="secondary" id="loadBankFeeReview" ${s.loading||s.saving?'disabled':''}>${s.loading?(ar?'جارٍ الفحص…':'Checking…'):(ar?'فحص رسوم الكشف':'Review statement charges')}</button>${s.error?`<p class="notice error" role="alert">${esc(s.error)}</p>`:''}${data?`<div class="report-table"><table><thead><tr>${(ar?['التاريخ والمرجع','الرسم','نتيجة المراجعة','الإجراء']:['Date and reference','Charge','Review result','Action']).map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="4">${ar?'لا توجد رسوم مؤهلة للتسجيل ضمن قواعد المصدر الحالية.':'No eligible charges under the current source rules.'}</td></tr>`}</tbody></table></div>${data.sourceReviewEvents?.length?`<p class="notice error">${ar?'سطور مصدر تحتاج مراجعة قبل التصنيف:':'Source rows needing review before classification:'} ${data.sourceReviewEvents.length}</p>`:''}<label class="field">${ar?'ملاحظة المراجعة المطلوبة للتسجيل':'Required review evidence'}<textarea id="bankFeeEvidence" rows="2" minlength="3" maxlength="2000">${esc(s.evidence||'')}</textarea></label>`:''}</section>`;
}
const bankFeePreviousReviewPanel_=bankSourceReviewPanel_;
bankSourceReviewPanel_=function(){const panel=bankFeePreviousReviewPanel_(),fee=bankFeeReviewHtml_(),position=panel.indexOf('<div class="notice">');return position<0?panel+fee:panel.slice(0,position)+fee+panel.slice(position);};
document.addEventListener('input',function(event){if(event.target.id!=='bankFeeEvidence')return;const id=String(bankReviewState_.data?.statement?.['معرف الكشف']||'');if(id)(bankFeeReviewState_[id]||(bankFeeReviewState_[id]={})).evidence=event.target.value;},true);
document.addEventListener('click',async function(event){
 const button=event.target.closest('#loadBankFeeReview,[data-fee-save]');if(!button)return;event.preventDefault();
 const id=String(bankReviewState_.data?.statement?.['معرف الكشف']||'');if(!id)return;const s=bankFeeReviewState_[id]||(bankFeeReviewState_[id]={});if(s.loading||s.saving)return;
 const saving=button.hasAttribute('data-fee-save'),row=s.data?.rows?.[Number(button.dataset.feeSave)];
 if(saving&&(!row||row.status!=='NO_EXISTING_CHARGE_CANDIDATE'||!document.querySelector('[data-fee-confirm="'+button.dataset.feeSave+'"]')?.checked||!s.evidence?.trim()||s.evidence.trim().length<3)){s.error=state.lang==='ar'?'أكد مراجعة المصدر واكتب ملاحظة المراجعة أولًا.':'Confirm the source and enter review evidence first.';render();return;}
 s.loading=!saving;s.saving=saving;s.error='';const busy=beginActionButton_(button);render();
 try{
  if(saving){const result=await api('bank.statement.submitFee',{id,eventKey:row.eventKey,sourceFingerprint:row.sourceFingerprint,reviewed:true,evidence:s.evidence.trim()});if(!result.ok)throw Error(msg(result));state.notice={type:'ok',text:state.lang==='ar'?'تم تسجيل الرسم؛ المراجعة المالية المعتادة باقية.':'Fee recorded; normal financial review remains pending.'};}
  const response=await api('bank.statement.feePreview',{id});if(!response.ok)throw Error(msg(response));s.data=response.data;
 }catch(error){s.error=String(error.message||error);}finally{s.loading=false;s.saving=false;endActionButton_(busy);render();}
},true);


// GENERATED_SHARED_EVIDENCE_START
// Evidence stays in this browser profile, scoped to the authenticated user.
// File blobs are never converted to localStorage strings or sent to a third party.
class EvidenceDraftStore {
  static database=null;
  static pending=new Map();
  constructor(scope){this.scope=String(scope||'');}
  static open(){
    if(!this.database)this.database=new Promise((resolve,reject)=>{
      if(typeof indexedDB==='undefined'){reject(Error('DRAFT_STORAGE_UNAVAILABLE'));return;}
      const request=indexedDB.open('foozix-private-evidence-v1',1);
      request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('drafts'))request.result.createObjectStore('drafts',{keyPath:'key'});};
      request.onerror=()=>reject(Error('DRAFT_STORAGE_UNAVAILABLE'));
      request.onblocked=()=>reject(Error('DRAFT_STORAGE_BUSY'));
      request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();EvidenceDraftStore.database=null;};resolve(db);};
    }).catch(error=>{EvidenceDraftStore.database=null;throw error;});
    return this.database;
  }
  key(name){return this.scope+'|'+String(name);}
  async operation(name,mode,value){
    if(!this.scope||!name)return mode==='read'?null:false;
    const key=this.key(name),previous=EvidenceDraftStore.pending.get(key)||Promise.resolve();
    const task=previous.catch(()=>{}).then(async()=>{
      const db=await EvidenceDraftStore.open();
      return new Promise((resolve,reject)=>{
        const tx=db.transaction('drafts',mode==='read'?'readonly':'readwrite'),store=tx.objectStore('drafts');let result;
        const request=mode==='read'?store.get(key):mode==='remove'?store.delete(key):store.put({key,value,updatedAt:Date.now()});
        request.onsuccess=()=>{result=mode==='read'?(request.result?.value??null):true;};
        tx.oncomplete=()=>resolve(result);tx.onerror=tx.onabort=()=>reject(Error('DRAFT_STORAGE_UNAVAILABLE'));
      });
    });
    EvidenceDraftStore.pending.set(key,task);
    try{return await task;}finally{if(EvidenceDraftStore.pending.get(key)===task)EvidenceDraftStore.pending.delete(key);}
  }
  read(name){return this.operation(name,'read');}
  write(name,value){return this.operation(name,'write',value);}
  remove(name){return this.operation(name,'remove');}
}

// Shared browser-side queue. Uploads evidence only; never posts financial events.
class UploadQueue {
  constructor({upload, fingerprint, key = () => crypto.randomUUID(), maxFiles = 30,
    maxFileBytes = 5 * 1024 * 1024, maxTotalBytes = 50 * 1024 * 1024,
    allowedTypes = ['image/jpeg','image/png','image/webp','application/pdf'], onChange = () => {}}) {
    if (typeof upload !== 'function' || typeof fingerprint !== 'function') throw Error('UPLOAD_ADAPTER_REQUIRED');
    this.upload = upload; this.fingerprint = fingerprint; this.key = key;
    this.maxFiles = maxFiles; this.maxFileBytes = maxFileBytes; this.maxTotalBytes = maxTotalBytes;
    this.allowedTypes = new Set(allowedTypes); this.onChange = onChange;
    this.items = []; this.selection = Promise.resolve(); this.running = null;
  }
  snapshot() {
    return this.items.map(({file, ...item}) => ({...item, recordIds:[...item.recordIds]}));
  }
  notify() { this.onChange(this.snapshot()); }
  serialize(){return this.items.map(item=>({...item,recordIds:[...item.recordIds]}));}
  restore(records){
    const work=this.selection.then(async()=>{
      if(this.items.length)throw Error('DRAFT_QUEUE_NOT_EMPTY');
      if(!Array.isArray(records)||records.length>this.maxFiles)throw Error('INVALID_EVIDENCE_DRAFT');
      const pending=[],ids=new Set(),hashes=new Set();let total=0;
      for(const saved of records){
        if(!saved||!/^[A-Za-z0-9_-]{12,120}$/.test(saved.id)||ids.has(saved.id)||!saved.file||typeof saved.file.arrayBuffer!=='function'||
          !this.allowedTypes.has(saved.type)||!Number.isSafeInteger(saved.size)||saved.size<=0||saved.size>this.maxFileBytes||
          saved.file.size!==saved.size||typeof saved.name!=='string'||!saved.name||saved.name.length>1000||
          !['queued','uploading','failed','uploaded'].includes(saved.status))throw Error('INVALID_EVIDENCE_DRAFT');
        const file=new File([saved.file],saved.name,{type:saved.type,lastModified:saved.file.lastModified||Date.now()}),fingerprint=await this.fingerprint(file);
        if(fingerprint!==saved.fingerprint||hashes.has(fingerprint))throw Error('INVALID_EVIDENCE_DRAFT');
        if(saved.status==='uploaded'&&(typeof saved.documentId!=='string'||!saved.documentId.trim()))throw Error('INVALID_EVIDENCE_DRAFT');
        total+=saved.size;if(total>this.maxTotalBytes)throw Error('ATTACHMENTS_TOO_LARGE');ids.add(saved.id);hashes.add(fingerprint);
        pending.push({id:saved.id,fingerprint,name:saved.name,type:saved.type,size:saved.size,
          status:saved.status==='uploaded'?'uploaded':'queued',documentId:saved.status==='uploaded'?saved.documentId:'',
          error:'',recordIds:Array.isArray(saved.recordIds)?saved.recordIds.filter(x=>typeof x==='string').slice(0,100):[],file});
      }
      this.items=pending;this.notify();return this.snapshot();
    });
    this.selection=work.catch(()=>{});return work;
  }
  add(files) {
    // Serialize selections so two simultaneous file-picker/drop events cannot bypass limits.
    const selection = Array.from(files || []);
    const work = this.selection.then(async () => {
      const pending = [], seen = new Set(this.items.map(x => x.fingerprint));
      let total = this.items.reduce((n,x) => n+x.size,0);
      for (const file of selection) {
        if (!this.allowedTypes.has(file.type)) throw Error('UNSUPPORTED_FILE_TYPE');
        if (!Number.isSafeInteger(file.size) || file.size <= 0) throw Error('INVALID_FILE_SIZE');
        if (file.size > this.maxFileBytes) throw Error('FILE_TOO_LARGE');
        const hash = await this.fingerprint(file);
        if (typeof hash !== 'string' || !hash) throw Error('INVALID_FILE_FINGERPRINT');
        if (seen.has(hash)) continue;
        if (this.items.length + pending.length >= this.maxFiles) throw Error('TOO_MANY_FILES');
        if (total + file.size > this.maxTotalBytes) throw Error('ATTACHMENTS_TOO_LARGE');
        seen.add(hash); total += file.size;
        pending.push({id:this.key(), fingerprint:hash, name:file.name, type:file.type,
          size:file.size, status:'queued', documentId:'', error:'', recordIds:[], file});
      }
      // Invalid selection adds nothing; previous successful selections remain intact.
      this.items.push(...pending); this.notify(); return this.snapshot();
    });
    this.selection = work.catch(() => {});
    return work;
  }
  remove(id) {
    const item = this.items.find(x => x.id === id);
    if (!item) return false;
    if (item.status === 'uploading') throw Error('UPLOAD_IN_PROGRESS');
    // Removes only the pending association, never deletes evidence from private storage.
    this.items = this.items.filter(x => x.id !== id); this.notify(); return true;
  }
  assign(id, recordIds) {
    const item = this.items.find(x => x.id === id);
    if (!item) throw Error('ATTACHMENT_NOT_FOUND');
    if (!Array.isArray(recordIds) || recordIds.some(x => typeof x !== 'string' || !x.trim()))
      throw Error('INVALID_RECORD_IDS');
    item.recordIds = [...new Set(recordIds)]; this.notify();
  }
  async flush(onlyIds) {
    await this.selection;
    if (this.running) return this.running;
    if(onlyIds!==undefined&&(!Array.isArray(onlyIds)||onlyIds.some(id=>!this.items.some(x=>x.id===id))))throw Error('ATTACHMENT_NOT_FOUND');
    this.running = this.run(onlyIds);
    try { return await this.running; } finally { this.running = null; }
  }
  async run(onlyIds) {
    // One file per request keeps payloads bounded and retries isolated.
    for (const item of [...this.items]) {
      if (!this.items.includes(item) || item.status === 'uploaded'||(onlyIds!==undefined&&!onlyIds.includes(item.id))) continue;
      item.status = 'uploading'; item.error = ''; this.notify();
      try {
        const result = await this.upload(item.file, {
          idempotencyKey:item.id, fingerprint:item.fingerprint
        });
        if (!result || typeof result.documentId !== 'string' || !result.documentId.trim())
          throw Error('UPLOAD_NOT_CONFIRMED');
        item.documentId = result.documentId; item.status = 'uploaded';
      } catch (error) {
        item.status = 'failed'; item.error = String(error?.message || 'UPLOAD_FAILED');
      }
      this.notify();
    }
    const files = this.snapshot().filter(item=>onlyIds===undefined||onlyIds.includes(item.id));
    return {ok:files.every(x => x.status === 'uploaded'), files};
  }
  referencesFor(recordId) {
    const linked = this.items.filter(x => x.recordIds.includes(recordId));
    if (linked.some(x => x.status !== 'uploaded')) throw Error('ATTACHMENTS_NOT_READY');
    return [...new Set(linked.map(x => x.documentId))];
  }
}

async function sha256File(file) {
  const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2,'0')).join('');
}


class EvidencePicker {
  constructor({upload,language=()=> 'ar',scope=()=>'',draftKey=()=>''}){this.uploadAdapter=upload;this.language=language;this.inputs=new WeakMap();this.scope=scope;this.draftKey=draftKey;}
  mount(input){
    if(!input)return null;
    if(this.inputs.has(input))return this.inputs.get(input);
    input.multiple=true;
    const box=document.createElement('section');box.className='evidence-collection no-print';
    box.setAttribute('aria-label',this.language()==='ar'?'المرفقات المختارة':'Selected attachments');
    const list=document.createElement('ul'),status=document.createElement('p');status.setAttribute('role','status');
    box.append(list,status);input.after(box);
    const item={ready:Promise.resolve(),error:'',warning:'',queue:null,urls:new Map(),store:new EvidenceDraftStore(this.scope()),draftKey:this.draftKey(input)};
    const render=files=>{
      const ar=this.language()==='ar',present=new Set(files.map(x=>x.id));
      for(const [id,url]of item.urls)if(!present.has(id)){URL.revokeObjectURL(url);item.urls.delete(id);}
      list.replaceChildren();
      for(const file of files){
        const row=document.createElement('li'),name=document.createElement('span');
        const labels={queued:ar?'في الانتظار':'Queued',uploading:ar?'جارٍ الرفع':'Uploading',uploaded:ar?'تم الرفع':'Uploaded',failed:ar?'تعذر الرفع؛ يمكن إعادة المحاولة':'Failed; retry available'};
        name.textContent=file.name+' — '+labels[file.status];row.append(name);
        const raw=item.queue.items.find(x=>x.id===file.id)?.file;
        if(raw){
          const preview=document.createElement('button');preview.type='button';preview.textContent=ar?'معاينة':'Preview';
          preview.onclick=()=>{if(!item.urls.has(file.id))item.urls.set(file.id,URL.createObjectURL(raw));window.open(item.urls.get(file.id),'_blank','noopener,noreferrer');};row.append(preview);
        }
        const remove=document.createElement('button');remove.type='button';remove.textContent=ar?'إزالة':'Remove';remove.disabled=file.status==='uploading';
        remove.setAttribute('aria-label',(ar?'إزالة ':'Remove ')+file.name);remove.onclick=async()=>{item.queue.remove(file.id);await item.persist();};row.append(remove);list.append(row);
      }
      status.textContent=item.error||item.warning||(files.length?(ar?`${files.length} مرفق — حتى 30 ملفًا، 5 ميجابايت للملف`:`${files.length} attachments — up to 30 files, 5 MB per file`):(ar?'مرفقات اختيارية: صور أو PDF، ويمكن إضافة ملفات أخرى.':'Optional images or PDFs; more files can be added.'));
      const form=input.form,cash=form?.querySelector('#cashConfirm');
      if(cash)cash.classList.toggle('hidden',form.elements.namedItem('paymentMethod')?.value!=='CASH'||files.length>0);
    };
    const bank=input.name==='statementFile';
    item.assertOwner=()=>{if(String(this.scope())!==item.store.scope)throw Error('AUTH_CONTEXT_CHANGED');};
    item.queue=new UploadQueue({upload:async(file,meta)=>{item.assertOwner();const result=await this.uploadAdapter(file,meta,input);item.assertOwner();return result;},fingerprint:sha256File,onChange:render,
      ...(bank?{allowedTypes:['application/pdf','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','text/csv','image/jpeg','image/png','image/webp']}: {})});
    this.inputs.set(input,item);
    item.tombstone='foozix.evidence.cleared.'+item.store.key(item.draftKey);
    item.persist=async()=>{
      try{await item.store.write(item.draftKey,{version:1,items:item.queue.serialize()});try{sessionStorage.removeItem(item.tombstone);}catch{}item.warning='';}
      catch{item.warning=this.language()==='ar'?'تعذر حفظ مسودة المرفقات على هذا الجهاز؛ أبقِ الصفحة مفتوحة حتى التسجيل.':'Evidence draft could not be saved on this device; keep this page open until recording.';}
      render(item.queue.snapshot());
    };
    item.ready=(async()=>{
      try{
        let cleared=false;try{cleared=sessionStorage.getItem(item.tombstone)==='1';}catch{}
        if(cleared){await item.store.remove(item.draftKey);try{sessionStorage.removeItem(item.tombstone);}catch{}return;}
        const saved=await item.store.read(item.draftKey);
        if(saved){if(saved.version!==1)throw Error('INVALID_EVIDENCE_DRAFT');await item.queue.restore(saved.items);}
      }catch{item.warning=this.language()==='ar'?'تعذر استرجاع مسودة المرفقات؛ اختر الملفات من جديد قبل التسجيل.':'Evidence draft could not be restored; select the files again before recording.';render(item.queue.snapshot());}
    })();
    const capture=()=>{
      const mime={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',csv:'text/csv'};
      const files=Array.from(input.files||[],file=>file.type?file:new File([file],file.name,{type:mime[file.name.split('.').at(-1).toLowerCase()]||'',lastModified:file.lastModified}));input.value='';
      if(!files.length)return item.ready;
      item.error='';item.ready=item.ready.then(()=>item.queue.add(files)).then(async()=>{item.error='';await item.persist();},error=>{item.error=this.errorText(error);render(item.queue.snapshot());});
      return item.ready;
    };
    item.capture=capture;input.addEventListener('change',capture);render([]);return item;
  }
  errorText(error){
    const ar=this.language()==='ar',code=String(error?.message||error);
    const messages={UNSUPPORTED_FILE_TYPE:'اختر صورة JPEG/PNG/WebP أو PDF.',FILE_TOO_LARGE:'الملف أكبر من 5 ميجابايت.',TOO_MANY_FILES:'الحد 30 مرفقًا للحركة.',ATTACHMENTS_TOO_LARGE:'إجمالي المرفقات أكبر من 50 ميجابايت.',INVALID_FILE_SIZE:'الملف فارغ أو غير صالح.'};
    return ar?(messages[code]||'تعذر رفع المرفقات: '+code):code;
  }
  count(input){return this.inputs.get(input)?.queue.snapshot().length||input?.files?.length||0;}
  async upload(input,onlyIds){
    if(!input)return [];
    const item=this.mount(input);
    item.assertOwner();
    if(input.files?.length)await item.capture();
    await item.ready;if(item.error)throw Error(item.error);
    const result=await item.queue.flush(onlyIds);
    item.assertOwner();
    await item.persist();
    if(!result.ok)throw Error(this.language()==='ar'?'بعض المرفقات لم تُرفع. أعد المحاولة؛ الملفات الناجحة محفوظة.':'Some attachments failed. Retry; successful files are retained.');
    return result.files.map(x=>x.documentId);
  }
  async clearDraft(input){
    const item=this.inputs.get(input);if(!item||!item.store.scope||!item.draftKey)return;
    try{sessionStorage.setItem(item.tombstone,'1');}catch{}
    try{await item.store.remove(item.draftKey);try{sessionStorage.removeItem(item.tombstone);}catch{}}
    catch{item.warning=this.language()==='ar'?'تم التسجيل؛ تعذر تنظيف المسودة المحلية.':'Recorded; local draft cleanup could not complete.';}
  }
}

function evidenceBase64(file){
  return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(Error('FILE_READ_FAILED'));reader.readAsDataURL(file);});
}

// One sale form contract for individual, batch and correction hosts.
class SiteSaleFields {
 static html(ar=true){const t=(a,e)=>ar?a:e;return '<fieldset data-site-sale-fields class="field-wide"><legend>'+t('بيع خامات الموقع','Site material sale')+'</legend><p>'+t('حصيلة البيع تدخل الحساب المختار. البيع لصالح العميل يزيد رصيده ولا يعكس نسبة الشركة.','Proceeds enter the selected account. Client-beneficiary proceeds increase client funds without reversing the company fee.')+'</p><div class="form-grid details-grid">'+
 '<label>'+t('حصيلة البيع لصالح','Proceeds belong to')+'<select name="saleBeneficiary" required><option value=""></option><option value="CLIENT">'+t('العميل — تزيد رصيده','Client — increase client funds')+'</option><option value="COMPANY">'+t('الشركة — لا تزيد رصيد العميل','Company — no client credit')+'</option></select></label>'+
 '<label>'+t('مالك الخامات قبل البيع','Owner before the sale')+'<select name="saleMaterialOwner" required><option value=""></option><option value="CLIENT">'+t('العميل','Client')+'</option><option value="COMPANY">'+t('الشركة','Company')+'</option></select></label>'+
 '<label class="check-line"><input name="saleOwnershipConfirmed" type="checkbox" required><span>'+t('أؤكد ملكية الخامات المحددة حسب مستندات الموقع','I confirm the stated ownership using the site records')+'</span></label>'+
 '<label class="check-line" data-sale-assignment><input name="saleAssignmentConfirmed" type="checkbox"><span>'+t('العميل وافق أن حصيلة خاماته لصالح الشركة','The client authorized the company to retain the proceeds as its own income')+'</span></label>'+
 '<label data-sale-cost>'+t('حالة تكلفة خامات الشركة','Company material carrying value')+'<select name="saleCostBasis"><option value="UNKNOWN">'+t('غير محددة — تسجيل المبلغ قيد التقييم، دون اعتباره ربحًا','Unknown — hold proceeds pending valuation, do not assume profit')+'</option><option value="ZERO">'+t('سبق تحميل تكلفتها بالكامل — خردة بلا قيمة دفترية','Previously fully expensed — scrap with no carrying value')+'</option><option value="INVENTORY">'+t('مخزون مسجل وله تكلفة مثبتة','Recorded inventory with evidenced cost')+'</option></select></label>'+
 '<label class="check-line" data-sale-zero><input name="saleZeroCostConfirmed" type="checkbox"><span>'+t('أؤكد أن التكلفة سبق احتسابها بالكامل ولا توجد قيمة مخزون أو أصل متبقية','The cost was already fully expensed; no inventory or asset carrying value remains')+'</span></label>'+
 '<label data-sale-value>'+t('القيمة الدفترية للخامات المباعة بالجنيه','Carrying value of sold materials in EGP')+'<input name="saleCarryingValue" type="number" min="0" step=".01"></label>'+
 '<label data-sale-reference>'+t('مرجع إثبات تكلفة المخزون','Inventory cost evidence reference')+'<input name="saleCostReference" type="text"></label>'+
 '<label class="check-line"><input name="saleTaxConfirmed" type="checkbox" required><span>'+t('أؤكد أن البيع غير خاضع لضريبة حسب مستنداته؛ المعاملة الضريبية تحتاج مراجعة منفصلة','I confirm that tax is not applicable under the supporting records; taxable sales require separate review')+'</span></label></div></fieldset>';}
 static refresh(root,enabled=true){if(!root)return;const doc=root.ownerDocument;if(!doc.getElementById('site-sale-field-styles')){const style=doc.createElement('style');style.id='site-sale-field-styles';style.textContent='[data-site-sale-fields]{grid-column:1/-1;min-width:0;box-sizing:border-box;margin:.5rem 0;padding:.75rem;border:1px solid #d4e7e2;border-radius:12px;background:#f6fbf9}[data-site-sale-fields]>.details-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}#rows [data-site-sale-fields] label.check-line,[data-site-sale-fields] label.check-line{display:flex;grid-column:1/-1;align-items:flex-start;gap:.5rem;min-width:0;white-space:normal;line-height:1.6}[data-site-sale-fields] input[type=checkbox]{width:1.1rem;min-width:1.1rem;height:1.1rem;flex:0 0 1.1rem}[data-site-sale-fields] [hidden]{display:none!important}@media(max-width:600px){[data-site-sale-fields]>.details-grid{grid-template-columns:minmax(0,1fr)}}';doc.head.append(style);}root.hidden=!enabled;root.style.display=enabled?'':'none';for(const field of root.querySelectorAll('input,select'))field.disabled=!enabled;if(!enabled)return;
 const get=name=>root.querySelector('[name="'+name+'"]'),company=get('saleMaterialOwner').value==='COMPANY',assignment=!company&&get('saleBeneficiary').value==='COMPANY',mode=get('saleCostBasis').value;
 if(root.dataset.saleOwner!==undefined&&root.dataset.saleOwner!==get('saleMaterialOwner').value){get('saleOwnershipConfirmed').checked=false;get('saleAssignmentConfirmed').checked=false;}if(root.dataset.saleBeneficiary!==undefined&&root.dataset.saleBeneficiary!==get('saleBeneficiary').value)get('saleAssignmentConfirmed').checked=false;if(root.dataset.saleCostMode!==undefined&&root.dataset.saleCostMode!==mode)get('saleZeroCostConfirmed').checked=false;root.dataset.saleOwner=get('saleMaterialOwner').value;root.dataset.saleBeneficiary=get('saleBeneficiary').value;root.dataset.saleCostMode=mode;
 const show=(selector,visible)=>{const label=root.querySelector(selector);label.hidden=!visible;label.style.display=visible?'':'none';for(const field of label.querySelectorAll('input,select'))field.disabled=!visible;};
 show('[data-sale-assignment]',assignment);get('saleAssignmentConfirmed').required=assignment;show('[data-sale-cost]',company);show('[data-sale-zero]',company&&mode==='ZERO');get('saleZeroCostConfirmed').required=company&&mode==='ZERO';show('[data-sale-value]',company&&mode==='INVENTORY');show('[data-sale-reference]',company&&mode==='INVENTORY');get('saleCarryingValue').required=get('saleCostReference').required=company&&mode==='INVENTORY';
 get('saleBeneficiary').setCustomValidity(company&&get('saleBeneficiary').value==='CLIENT'?'نقل خامات الشركة لصالح العميل يحتاج معالجة منفصلة، راجع الملكية والمستفيد.':'');
 }
 static read(root){const get=name=>root.querySelector('[name="'+name+'"]'),value=name=>get(name).value,checked=name=>get(name).checked,company=value('saleMaterialOwner')==='COMPANY',mode=value('saleCostBasis');return {version:1,beneficiary:value('saleBeneficiary'),materialOwner:value('saleMaterialOwner'),ownershipEvidenceRef:checked('saleOwnershipConfirmed')?'USER_CONFIRMED_SITE_OWNERSHIP':'',benefitAssignmentEvidenceRef:!company&&value('saleBeneficiary')==='COMPANY'&&checked('saleAssignmentConfirmed')?'OWNER_CONFIRMED_ASSIGNMENT':'',taxStatus:checked('saleTaxConfirmed')?'NOT_APPLICABLE':'UNKNOWN',taxPolicyRef:checked('saleTaxConfirmed')?'USER_DECLARED_NOT_APPLICABLE':'',materialClass:company&&mode==='ZERO'?'EXPENSED_SCRAP':company&&mode==='INVENTORY'?'INVENTORY':'',carryingAmountMinor:company&&mode==='ZERO'&&checked('saleZeroCostConfirmed')?0:company&&mode==='INVENTORY'&&value('saleCarryingValue')!==''?Math.round(Number(value('saleCarryingValue'))*100):null,carryingValueEvidenceRef:company&&mode==='ZERO'&&checked('saleZeroCostConfirmed')?'USER_CONFIRMED_ALREADY_EXPENSED':company&&mode==='INVENTORY'?value('saleCostReference').trim():''};}
 static hydrate(root,data){if(typeof data==='string')data=JSON.parse(data);const set=(name,value)=>{const field=root.querySelector('[name="'+name+'"]');if(field.type==='checkbox')field.checked=Boolean(value);else field.value=value??'';};set('saleBeneficiary',data.beneficiary);set('saleMaterialOwner',data.materialOwner);set('saleOwnershipConfirmed',data.ownershipEvidenceRef);set('saleAssignmentConfirmed',data.benefitAssignmentEvidenceRef);set('saleTaxConfirmed',data.taxStatus==='NOT_APPLICABLE'&&data.taxPolicyRef);set('saleCostBasis',data.materialClass==='EXPENSED_SCRAP'?'ZERO':data.materialClass==='INVENTORY'?'INVENTORY':'UNKNOWN');set('saleZeroCostConfirmed',data.carryingAmountMinor===0&&data.materialClass==='EXPENSED_SCRAP'&&data.carryingValueEvidenceRef);set('saleCarryingValue',data.carryingAmountMinor===null||data.carryingAmountMinor===undefined?'':data.carryingAmountMinor/100);set('saleCostReference',data.carryingValueEvidenceRef);delete root.dataset.saleOwner;delete root.dataset.saleBeneficiary;delete root.dataset.saleCostMode;this.refresh(root,true);}
}

const evidenceGroups_=new Map();
const evidencePicker_=new EvidencePicker({language:()=>state.lang,upload:async(file,meta,input)=>{
  const response=await api('document.upload',{module:input?.name==='statementFile'?'BANK_STATEMENT':'TRANSACTION',name:file.name,mimeType:file.type,base64:await evidenceBase64(file),idempotencyKey:meta.idempotencyKey});
  if(!response?.ok)throw Error(msg(response));return {documentId:response.data['معرف المستند']};
}});
evidencePicker_.scope=()=>String(state.profile?.userId||'');
evidencePicker_.draftKey=input=>input.dataset.evidenceDraftKey||[state.activeWorkspaceTab||'main',input.form?.id||'record',input.id||input.name||'file'].join('|');
const evidenceDraftInputs_=new Map();
uploadOptionalFile=async function(form,name){
  const input=form.elements.namedItem(name),ids=await evidencePicker_.upload(input);
  if(ids[0]){evidenceGroups_.set(ids[0],ids);evidenceDraftInputs_.set(ids[0],input);}return ids[0]||'';
};
const evidenceApiBase_=api;
api=async function(action,payload){
  if(['agreement.create','agreement.amend','return.create','return.customerGrouped','bank.statement.create'].includes(action)&&payload?.documentId&&evidenceGroups_.has(payload.documentId))
    payload={...payload,documentIds:evidenceGroups_.get(payload.documentId)};
  const response=await evidenceApiBase_(action,payload);
  if(response?.ok&&['agreement.create','agreement.amend','return.create','return.customerGrouped','bank.statement.create'].includes(action)&&evidenceDraftInputs_.has(payload?.documentId))await evidencePicker_.clearDraft(evidenceDraftInputs_.get(payload.documentId));
  return response;
};
function enhanceEvidencePickers_(){
  document.querySelectorAll('#evidence,input[name="returnDocument"],input[name="agreementDocument"],input[name="amendDocument"],input[name="statementFile"]').forEach(input=>evidencePicker_.mount(input));
  document.querySelectorAll('.transaction-correct').forEach(edit=>{
    if(edit.parentElement?.querySelector('[data-evidence-record="'+CSS.escape(edit.dataset.id)+'"]'))return;
    const button=document.createElement('button');button.type='button';button.className='secondary no-print';button.dataset.evidenceRecord=edit.dataset.id;
    button.textContent=state.lang==='ar'?'المرفقات':'Attachments';edit.after(button);
  });
}
const evidenceRenderBase_=render;
render=function(){const result=evidenceRenderBase_();enhanceEvidencePickers_();return result;};
const evidenceCorrectionBase_=openTransactionCorrection_;
openTransactionCorrection_=async function(id,options){
  await evidenceCorrectionBase_(id,options);
  const host=[...document.querySelectorAll('.correction-dialog')].at(-1)?.querySelector('.correction-summary');
  if(host){const button=document.createElement('button');button.type='button';button.className='secondary no-print';button.dataset.evidenceRecord=id;button.textContent=state.lang==='ar'?'عرض وإضافة مرفقات الحركة':'View / add movement attachments';host.after(button);}
};
async function openEvidenceCollection_(recordId){
  const dialog=document.createElement('dialog');dialog.className='panel evidence-dialog';
  const title=document.createElement('h2');title.textContent=state.lang==='ar'?'مرفقات الحركة':'Movement attachments';
  const close=document.createElement('button');close.type='button';close.textContent=state.lang==='ar'?'إغلاق':'Close';
  const links=document.createElement('ul'),input=document.createElement('input');input.dataset.evidenceDraftKey='record:'+recordId;input.type='file';input.accept='image/jpeg,image/png,image/webp,application/pdf';
  const save=document.createElement('button');save.type='button';save.className='primary';save.textContent=state.lang==='ar'?'إضافة المرفقات':'Add attachments';
  const status=document.createElement('p');status.setAttribute('role','status');
  dialog.append(title,links,input,save,status,close);document.body.append(dialog);evidencePicker_.mount(input);dialog.showModal();
  close.onclick=()=>{dialog.close();dialog.remove();};
  const load=async()=>{
    const response=await api('document.list',{module:'TRANSACTION',recordId});if(!response.ok)throw Error(msg(response));links.replaceChildren();
    for(const file of response.data.documents){const row=document.createElement('li'),link=document.createElement('a');link.textContent=file['اسم الملف'];const url=String(file['الرابط']||'');if(/^https:\/\//i.test(url)){link.href=url;link.target='_blank';link.rel='noopener noreferrer';}row.append(link);links.append(row);}
  };
  try{await load();}catch(error){status.textContent=error.message;input.disabled=true;save.disabled=true;}
  save.onclick=async()=>{save.disabled=true;try{
    const documentIds=await evidencePicker_.upload(input);if(!documentIds.length)throw Error(state.lang==='ar'?'اختر مرفقًا أولًا.':'Choose an attachment first.');
    const response=await api('document.attach',{module:'TRANSACTION',recordId,documentIds});if(!response.ok)throw Error(msg(response));
    await evidencePicker_.clearDraft(input);await load();status.textContent=state.lang==='ar'?'تم حفظ المرفقات؛ لم تتغير قيمة الحركة.':'Attachments saved; movement value unchanged.';
  }catch(error){status.textContent=error.message;}finally{if(save.isConnected)save.disabled=false;}};
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-evidence-record]');if(button){event.preventDefault();openEvidenceCollection_(button.dataset.evidenceRecord).catch(fail);}});
enhanceEvidencePickers_();
// GENERATED_SHARED_EVIDENCE_END


async function saveBankSourceState_(operation){
 const actor=String(state.profile?.userId||'');if(operation.ownerId&&operation.ownerId!==actor)throw Error('AUTH_CONTEXT_CHANGED');
 const r=operation.result,file=operation.file;
 if(!r||r.extractionErrors.length||!file||!operation.accountId)throw Error('BANK_SOURCE_REVIEW_REQUIRED');
 if(r.coverageIsInferred&&!operation.coverageConfirmed)throw Error('BANK_SOURCE_COVERAGE_CONFIRMATION_REQUIRED');
     if(!operation.documentId){const base64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file)}),mime=file.type||(/\.pdf$/i.test(file.name)?'application/pdf':/\.xlsx$/i.test(file.name)?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':/\.csv$/i.test(file.name)?'text/csv':'application/vnd.ms-excel');const uploaded=await api('document.upload',{module:'BANK_STATEMENT',name:file.name,mimeType:mime,base64:base64,idempotencyKey:operation.uploadKey||(operation.uploadKey=crypto.randomUUID())});if(!uploaded.ok)throw new Error(msg(uploaded));operation.documentId=uploaded.data['معرف المستند'];}
    if(String(state.profile?.userId||'')!==actor)throw Error('AUTH_CONTEXT_CHANGED');
    if(!bankFileQueueBusy_)captureBankQueueActive_();await persistBankQueueDraft_();
    const saved=await api('bank.statement.importRows',{accountId:operation.accountId,bank:r.bank,documentId:operation.documentId,fromDate:r.fromDate,toDate:r.toDate,openingBalance:r.openingMinor/100,closingBalance:r.closingMinor/100,extractor:r.extractor,coverageIsInferred:r.coverageIsInferred,coverageConfirmed:operation.coverageConfirmed,lines:r.rows.map(row=>({date:row.date,debit:row.debitMinor/100,credit:row.creditMinor/100,balance:row.balanceMinor===null?null:row.balanceMinor/100,description:row.description,reference:row.reference}))});if(!saved.ok)throw new Error(msg(saved));

 if(String(state.profile?.userId||'')!==actor)throw Error('AUTH_CONTEXT_CHANGED');
 return saved;
}

// Shared statement queue: files remain separate sources, never financial posts.
var bankFileQueue_=[],bankFileQueueActive_='',bankFileQueueBusy_=false;
function captureBankQueueActive_(){
 const item=bankFileQueue_.find(x=>x.id===bankFileQueueActive_);if(!item||bankImportState_.file!==item.file)return;
 for(const field of ['result','documentId','accountId','coverageConfirmed','error','uploadKey'])item[field]=bankImportState_[field];
}
const bankQueueReadBase_=readBankSourceFile_;
readBankSourceFile_=async function(file){
 const item=bankFileQueue_.find(x=>x.file===file);if(item)bankFileQueueActive_=item.id;
 if(item)bankImportState_.uploadKey=item.uploadKey;
 await bankQueueReadBase_(file);if(item){captureBankQueueActive_();item.status=item.error?'failed':'ready';}
};
const bankQueuePanelBase_=bankSourceImportPanel_;
bankSourceImportPanel_=function(){
 ensureBankQueueDraft_();if(!bankFileQueueBusy_)captureBankQueueActive_();
 let html=bankQueuePanelBase_().replace('id="bankSourceFile" type="file"','id="bankSourceFile" type="file" multiple '+(bankFileQueueBusy_?'disabled':''));
 if(!html)return html;
 const ar=state.lang==='ar',active=bankFileQueue_.find(x=>x.id===bankFileQueueActive_);
 const list=bankFileQueue_.map(item=>'<li><button type="button" class="secondary" data-bank-file-select="'+esc(item.id)+'" '+(bankFileQueueBusy_?'disabled':'')+'>'+esc(item.file.name)+'</button><span>'+esc(item.status==='saved'?(ar?'محفوظ للمطابقة':'Saved for reconciliation'):item.error||(item.result?(ar?'جاهز للمراجعة':'Ready for review'):(ar?'في انتظار القراءة':'Awaiting reading')))+'</span><button type="button" class="secondary" data-bank-file-remove="'+esc(item.id)+'" '+(bankFileQueueBusy_?'disabled':'')+'>'+(ar?'إزالة من القائمة':'Remove from list')+'</button></li>').join('');
 if(active?.status==='saved')html=html.replace(/<button type="submit"[\s\S]*?<\/button>/,'<button disabled type="button" class="secondary">'+(ar?'الكشف محفوظ للمطابقة':'Statement saved for reconciliation')+'</button>');
 return html.replace('<div class="form-grid">','<section class="bank-file-queue"><p>'+(ar?'يمكن اختيار عدة كشوف معًا. كل ملف يحتفظ بحسابه وفترته ومراجعته، ولا تُسجّل أي مصروفات أثناء الرفع.':'Select multiple statements. Each file keeps its own account, period and review. Uploading creates no expenses.')+'</p><ul>'+list+'</ul><button type="button" class="secondary" id="saveBankFileQueue" '+(bankFileQueueBusy_||!bankFileQueue_.some(x=>x.status!=='saved')?'disabled':'')+'>'+(ar?'حفظ كل الكشوف الجاهزة للمطابقة':'Save all ready statements for reconciliation')+'</button></section><div class="form-grid">');
};
async function addBankQueueFiles_(files){
 if(bankFileQueueBusy_||bankImportState_.saving)return;
 captureBankQueueActive_();const selected=Array.from(files),pending=[];let total=bankFileQueue_.reduce((n,x)=>n+x.file.size,0);bankFileQueueBusy_=true;
 try{
  for(const file of selected){
   if(!/\.(pdf|xls|xlsx|csv)$/i.test(file.name)||file.size<=0)throw Error(state.lang==='ar'?'اختر كشف PDF أو Excel أو CSV صالحًا.':'Choose a valid PDF, Excel or CSV statement.');
   if(file.size>5*1024*1024)throw Error(state.lang==='ar'?'الحد 5 ميجابايت للملف.':'Maximum file size is 5 MB.');
   const fingerprint=await sha256File(file);if([...bankFileQueue_,...pending].some(x=>x.fingerprint===fingerprint))continue;
   if(bankFileQueue_.length+pending.length>=30||total+file.size>50*1024*1024)throw Error(state.lang==='ar'?'الحد 30 كشفًا و50 ميجابايت إجمالًا.':'Maximum 30 statements and 50 MB total.');
   total+=file.size;pending.push({id:crypto.randomUUID(),ownerId:String(state.profile?.userId||''),uploadKey:crypto.randomUUID(),file,fingerprint,result:null,documentId:'',accountId:'',coverageConfirmed:false,status:'queued',error:''});
  }
  bankFileQueue_.push(...pending);await persistBankQueueDraft_();
  for(const item of pending){bankFileQueueActive_=item.id;item.status='reading';await readBankSourceFile_(item.file);}
 }catch(error){bankImportState_.error=error.message;}finally{bankFileQueueBusy_=false;await persistBankQueueDraft_();render();}
}
window.addEventListener('change',event=>{
 if(event.target.id==='bankSourceFile'){event.stopImmediatePropagation();addBankQueueFiles_(event.target.files).catch(fail);}
},true);
document.addEventListener('click',async event=>{
 const select=event.target.closest('[data-bank-file-select]'),save=event.target.closest('#saveBankFileQueue');if(!select&&!save)return;event.preventDefault();if(bankFileQueueBusy_||bankImportState_.saving)return;
 captureBankQueueActive_();
 if(select){const item=bankFileQueue_.find(x=>x.id===select.dataset.bankFileSelect);if(!item)return;bankFileQueueActive_=item.id;Object.assign(bankImportState_,item,{reading:false,saving:false});if(!item.result)await readBankSourceFile_(item.file);render();return;}
 bankFileQueueBusy_=true;bankImportState_.saving=true;render();let saved=0,skipped=0;
 try{
  for(const item of bankFileQueue_){
   if(item.status==='saved')continue;
   if(!item.result||item.result.extractionErrors.length||!item.accountId||item.result.coverageIsInferred&&!item.coverageConfirmed){skipped++;continue;}
   try{const response=await saveBankSourceState_(item);item.status='saved';item.error='';item.statementId=response.data.statement['معرف الكشف'];state.data.bankStatements=[response.data.statement,...(state.data.bankStatements||[]).filter(x=>x['معرف الكشف']!==item.statementId)];saved++;}
   catch(error){item.status='failed';item.error=error.message;skipped++;}render();
  }
  const ar=state.lang==='ar';state.notice={type:skipped?'error':'ok',text:ar?'حُفظ '+saved+' كشفًا للمطابقة؛ '+skipped+' يحتاج مراجعة أو إعادة محاولة. لم تُسجّل حركات مالية.':saved+' statements saved; '+skipped+' need review or retry. No financial postings were created.'};
 }finally{bankFileQueueBusy_=false;bankImportState_.saving=false;const active=bankFileQueue_.find(x=>x.id===bankFileQueueActive_);if(active)Object.assign(bankImportState_,active,{reading:false,saving:false});await persistBankQueueDraft_();render();}
},true);
const bankQueueApiBase_=api;
api=async function(action,payload){
 const response=await bankQueueApiBase_(action,payload);
 if(action==='bank.statement.importRows'&&response?.ok){const item=bankFileQueue_.find(x=>x.documentId&&x.documentId===payload.documentId)||(!bankFileQueueBusy_&&payload.documentId===bankImportState_.documentId?bankFileQueue_.find(x=>x.id===bankFileQueueActive_):null);if(item){if(!bankFileQueueBusy_)captureBankQueueActive_();item.status='saved';item.statementId=response.data.statement['معرف الكشف'];await persistBankQueueDraft_();}}
 return response;
};

// DURABLE_EVIDENCE_HOST_V1

// BANK_QUEUE_DRAFT_RECOVERY_V1
var bankDraftOwner_='',bankDraftStore_=null,bankDraftTimer_;
async function persistBankQueueDraft_(){
 const owner=String(state.profile?.userId||'');if(!owner||owner!==bankDraftOwner_||!bankDraftStore_)return;
 try{
  const pending=bankFileQueue_.filter(x=>x.status!=='saved').map(x=>({...x,name:x.file.name,mime:x.file.type}));
  if(pending.length)await bankDraftStore_.write('bank-source-files',{version:1,active:bankFileQueueActive_,items:pending});else await bankDraftStore_.remove('bank-source-files');
 }catch{bankImportState_.error=state.lang==='ar'?'تعذر حفظ مسودة الملفات محليًا؛ أبق الصفحة مفتوحة حتى الحفظ.':'Could not save the file draft locally; keep this page open until saving.';}
}
function ensureBankQueueDraft_(){
 const owner=String(state.profile?.userId||'');if(!owner||owner===bankDraftOwner_)return;
 bankDraftOwner_=owner;bankDraftStore_=new EvidenceDraftStore(owner);clearTimeout(bankDraftTimer_);
 bankFileQueue_=[];bankFileQueueActive_='';bankFileQueueBusy_=true;
 Object.assign(bankImportState_,{file:null,result:null,documentId:'',accountId:'',error:'',reading:false,saving:false,coverageConfirmed:false,generation:bankImportState_.generation+1});
 const store=bankDraftStore_;
 (async()=>{
  try{
   const saved=await store.read('bank-source-files');if(owner!==String(state.profile?.userId||''))return;
   if(saved){
    if(saved.version!==1||!Array.isArray(saved.items)||saved.items.length>30)throw Error('INVALID_BANK_DRAFT');
    const restored=[],hashes=new Set();let total=0;
    for(const item of saved.items){
     if(item.ownerId!==owner||!item.file||typeof item.file.arrayBuffer!=='function'||item.file.size<=0||item.file.size>5*1024*1024||!/^[a-z0-9-]{36}$/i.test(item.id)||!/^[a-z0-9-]{36}$/i.test(item.uploadKey))throw Error('INVALID_BANK_DRAFT');
     const file=new File([item.file],item.name,{type:item.mime||item.file.type,lastModified:item.file.lastModified||Date.now()}),fingerprint=await sha256File(file);
     if(fingerprint!==item.fingerprint||hashes.has(fingerprint)||(total+=file.size)>50*1024*1024)throw Error('INVALID_BANK_DRAFT');hashes.add(fingerprint);
     if(item.result&&(!['CIB','QNB'].includes(item.result.bank)||!Array.isArray(item.result.rows)||item.result.rows.length>3000))throw Error('INVALID_BANK_DRAFT');
     restored.push({...item,file,status:item.result?(item.error?'failed':'ready'):'queued'});
    }
    if(owner!==String(state.profile?.userId||''))return;bankFileQueue_=restored;bankFileQueueActive_=restored.some(x=>x.id===saved.active)?saved.active:(restored[0]?.id||'');
    const active=restored.find(x=>x.id===bankFileQueueActive_);if(active)Object.assign(bankImportState_,active,{reading:false,saving:false});
    for(const item of restored.filter(x=>!x.result)){if(owner!==String(state.profile?.userId||''))return;await readBankSourceFile_(item.file);}
   }
  }catch{if(owner===String(state.profile?.userId||''))bankImportState_.error=state.lang==='ar'?'تعذر استرجاع مسودة كشوف البنك؛ اختر الملفات من جديد.':'Bank statement draft could not be restored; select the files again.';}
  finally{if(owner===String(state.profile?.userId||'')){bankFileQueueBusy_=false;render();}}
 })();
}
document.addEventListener('change',event=>{
 if(['bankSourceAccount','bankSourceCoverageConfirmed','bankSourceFrom','bankSourceTo'].includes(event.target.id)){
  captureBankQueueActive_();clearTimeout(bankDraftTimer_);bankDraftTimer_=setTimeout(()=>persistBankQueueDraft_(),100);
 }
},true);
document.addEventListener('click',async event=>{
 const remove=event.target.closest('[data-bank-file-remove]');if(!remove)return;event.preventDefault();if(bankFileQueueBusy_||bankImportState_.saving)return;
 bankFileQueue_=bankFileQueue_.filter(x=>x.id!==remove.dataset.bankFileRemove);
 if(bankFileQueueActive_===remove.dataset.bankFileRemove){const next=bankFileQueue_[0];bankFileQueueActive_=next?.id||'';Object.assign(bankImportState_,next||{file:null,result:null,documentId:'',accountId:'',coverageConfirmed:false,error:''},{reading:false,saving:false,generation:bankImportState_.generation+1});}
 await persistBankQueueDraft_();render();
},true);

const priorityReportOutputBase_=reportOutput;reportOutput=function(r){const review=r&&r.calculationReview;const warning=review&&review.required?'<div class="notice warning report-calculation-review">تحتاج حسبة هذا المشروع مراجعة مصدر جديد أو مرتجع غير محدد. المعروض هو الحسبة السابقة، ولا يعتمد كمطالبة نهائية حتى إكمال المراجعة.</div>':'';return warning+priorityReportOutputBase_(r);};

const detailSiteSaleBase_=detailTable_;
detailTable_=function(report){const html=detailSiteSaleBase_(report),ar=state.lang==='ar',sales=statementFilteredRows_(report.statement||[]).filter(row=>row.type==='SITE_MATERIAL_SALE');if(!sales.length)return html;return html+'<section class="statement-section site-sale-statement"><h2>'+ (ar?'بيع خامات الموقع — منفصل عن الدفعات والمصروفات':'Site material sales — separate from receipts and expenses')+'</h2><div class="report-table statement-table"><table><thead><tr>'+[ar?'التاريخ':'Date',ar?'البيان':'Description',ar?'المستفيد':'Beneficiary',ar?'حصيلة البيع':'Proceeds',ar?'المضاف لرصيد العميل':'Added to client funds',ar?'حالة التكلفة':'Valuation status'].map(title=>'<th>'+title+'</th>').join('')+'</tr></thead><tbody>'+sales.map(row=>'<tr><td>'+esc(formatDateValue_(row.transactionDate))+'</td><td>'+esc(row.description||'')+'</td><td>'+esc(row.saleMeta?.beneficiary==='CLIENT'?(ar?'العميل':'Client'):(ar?'الشركة':'Company'))+'</td><td class="money-cell">'+money(row.amount)+'</td><td class="money-cell">'+money(row.siteSaleClientFunding||0)+'</td><td>'+esc(row.siteSaleValuationPending?(ar?'قيد التقييم — لم تعتبر ربحًا':'Pending valuation — not assumed profit'):(ar?'مثبتة حسب بيانات البيع':'Supported by recorded sale data'))+'</td></tr>').join('')+'</tbody></table></div></section>';};
// Design-only projects cannot accept execution funding.
const designReceiptDependenciesBase_=updateSmartTxDependencies;
updateSmartTxDependencies=function(){designReceiptDependenciesBase_();const f=document.querySelector('#tx');if(f?.type?.value!=='CUSTOMER_RECEIPT'||!f.receiptPurpose)return;const project=(state.data.projects||[]).find(x=>String(x['معرف المشروع'])===String(f.projectId?.value));if(String(project?.['نوع المشروع']||'').toUpperCase()==='DESIGN_ONLY')f.receiptPurpose.value='DESIGN';};

// UNIFIED_PROJECT_FINANCIAL_PRESENTATION_20261211
const unifiedProjectDashboardBase_=financialProjectDashboard_;
financialProjectDashboard_=function(controls=''){const html=unifiedProjectDashboardBase_(controls),s=buildProjectFinancialSummary_(state.data.projects||[]);if(!s.totals.heldCount)return html;const ar=state.lang==='ar',message=ar?'الملخص المالي إجمالي جزئي للمشروعات المحسوبة فقط: '+s.totals.calculatedCount+' من '+s.totals.totalProjectCount+'. يوجد '+s.totals.heldCount+' مشروع قيد مراجعة مصدر الرصيد، وتظهر أرقامه غير المحسومة بشرطة، ولا يعتبر صفرًا.':'Partial financial summary: '+s.totals.calculatedCount+' of '+s.totals.totalProjectCount+' projects calculated. Unresolved balances are unavailable, not zero.';return '<div class="notice warning project-financial-coverage" role="status">'+esc(message)+'</div>'+html;};
const unifiedProjectKpiBase_=dashboardKpi_;
dashboardKpi_=function(label,value,tone,scope,help){const s=buildProjectFinancialSummary_(state.data.projects||[]);if(s.totals.heldCount)scope=(state.lang==='ar'?'المحسوب فقط: ':'Calculated only: ')+s.totals.calculatedCount+'/'+s.totals.totalProjectCount;return unifiedProjectKpiBase_(label,value,tone,scope,help);};
const unifiedProjectReportBase_=reportOutput;
const unifiedProjectSummaryTableBase_=projectSummaryTable_;
projectSummaryTable_=function(projects){const host=document.createElement('div');host.innerHTML=unifiedProjectSummaryTableBase_(projects);host.querySelectorAll('.project-finance-detail').forEach((detail,index)=>{const p=projects[index],v=p&&p['تمويل من مرتجعات العميل'];if(Number(v)>0)detail.insertAdjacentHTML('beforeend',projectMetric_(state.lang==='ar'?'رصيد مرتجعات لصالح العميل':'Returns held for the client',Number(v),'funding'));});return host.innerHTML;};
reportOutput=function(report){
 if(!report||report.financialSource!=='UNIFIED_RECORDED_PROJECT_EVENTS_V1')return unifiedProjectReportBase_(report);
 const ar=state.lang==='ar';let note='';
 if(report.calculationComplete===false)note=ar?'لم يتم تأكيد الرصيد بسبب تعارض في البيانات المرجعية. الأرقام غير المحسومة غير متاحة وليست صفرًا؛ هذا الكشف للمراجعة وليس مطالبة مالية.':'The source balance is unresolved. Missing figures are unavailable, not zero. Review copy, not a payment demand.';
 else if(Number(report.pendingReturnAllocation)>0)note=ar?'يوجد مرتجع نقدي مثبت برصيد العميل بقيمة '+money(report.pendingReturnAllocation)+'، وينتظر تحديد أثره على التكلفة والنسبة. الرصيد المسجل مبدئي لحين حسم هذه النقطة.':'A cash return of '+money(report.pendingReturnAllocation)+' is held for this client. Cost and fee allocation is pending; the recorded balance is provisional.';
 else if(report.designOnly)note=ar?'مشروع تصميم فقط: تحصيلات التصميم وتكاليفه منفصلة، ورصيد تمويل التنفيذ غير منطبق.':'Design-only project: design receipts and costs are separate; execution funding does not apply.';
 else if(report.openingKind==='APPROVED_BALANCES')note=ar?'يشمل الملخص رصيد الأعمال السابقة المعتمد والحركات المضافة بعده. تفاصيل السجلات التاريخية محفوظة في الكشف التفصيلي ولا تضاف على الرصيد مرة ثانية.':'The summary includes the accepted historical opening and subsequent entries. Historical details remain in the detailed statement and are not added twice.';
 let html=unifiedProjectReportBase_({...report,calculationReview:null});
 const warning='<section class="notice '+(report.calculationComplete===false||Number(report.pendingReturnAllocation)>0?'warning':'info')+' unified-financial-source-note" role="status">'+esc(note)+'</section>';
 const host=document.createElement('div');host.innerHTML=html;
 if(note){const output=host.querySelector('#reportOutput');if(!output)throw Error('Report output is unavailable');output.insertAdjacentHTML('afterbegin',warning);}
 if(report.calculationComplete===false)host.querySelectorAll('.report-totals strong,.report-totals b,.report-summary strong,.direct-funding-summary strong').forEach(el=>{el.textContent='—';});
 else if(Number(report.returnFunding)>0){const funding=host.querySelector('.direct-funding-summary');if(funding)funding.insertAdjacentHTML('beforeend','<div class="client-return-funding"><span>'+(ar?'رصيد مرتجعات لصالح العميل':'Returns held for the client')+'</span><strong>'+esc(money(report.returnFunding))+'</strong></div>');}
 html=host.innerHTML;
 return html;
};


// BEGIN_COMPANY_STATEMENT_DISCLOSURE_20261212
function companyStatementNoticeHtml_(report){return report?.basis==='RECORDED_BOOK_BALANCES_NOT_CERTIFIED_COMPANY_EARNINGS'?'<p class="report-note owner-profit-pending">'+esc(state.lang==='ar'?report.noticeAr:'Recorded journal balances remain available for review. Company income and expenses use the unified company performance report. Profit, tax and close certification require the remaining evidence checks.')+'</p>':'';}
const companyDisclosurePanelBase_=financialStatementsPanel;
financialStatementsPanel=function(){return companyStatementNoticeHtml_(state.data.financialStatements)+companyDisclosurePanelBase_();};
const companyDisclosureAccountantBase_=accountantPackageOutput;
accountantPackageOutput=function(report){const html=companyDisclosureAccountantBase_(report),note=companyStatementNoticeHtml_(report.statements);return note?html.replace(/(<div class="formal-report"[^>]*>)/,'$1'+note):html;};
const companyDisclosureAccountingBase_=accountingReportOutput_;
accountingReportOutput_=function(report){const html=companyDisclosureAccountingBase_(report),note=companyStatementNoticeHtml_(report);return note?html.replace(/(<div class="formal-report"[^>]*>)/,'$1'+note):html;};
const companyDisclosurePdfBase_=namedPdfTarget_;
namedPdfTarget_=async function(id){const target=await companyDisclosurePdfBase_(id),report=id==='printFinancialStatements'?state.data.financialStatements:null,note=companyStatementNoticeHtml_(report);if(target&&note)target.insertAdjacentHTML('afterbegin',note);return target;};
// END_COMPANY_STATEMENT_DISCLOSURE_20261212

// No financial placeholders: the selected workspace loads from its ordinary
// permission-checked view endpoint after the authenticated shell is visible.
function initialViewPendingHere_(){
 const pending=state.initialViewStatus;
 return Boolean(pending&&!state.loadedAt[state.view]&&(!pending.view||pending.view===state.view&&pending.tabId===state.activeWorkspaceTab));
}
function initialWorkspaceReadPayload_(viewName){
 return {view:viewName,includeFreshness:financialReadViews_.has(viewName),deferCompanyPerformance:viewName==='finance'};
}
function prefetchInitialWorkspaceRead_(includeFinance){
 let viewName=financialSavedView_();
 try{
  const workspace=JSON.parse(sessionStorage.getItem('foozix.workspace.tabs.v1')||'null');
  if(workspace?.empty===true&&!workspace.tabs?.length)return null;
  viewName=workspace?.tabs?.find(tab=>tab.id===workspace.active)?.view||workspace?.tabs?.[0]?.view||viewName;
 }catch(error){return null;}
 if(viewName!=='dashboard'&&!(includeFinance&&viewName==='finance'))return null;
 return {viewName,result:api('view.load',initialWorkspaceReadPayload_(viewName)).then(response=>({response}),error=>({error}))};
}
async function loadInitialWorkspaceView_(startup){
 const viewName=state.view,tabId=state.activeWorkspaceTab;
 if(!viewName){state.initialViewStatus=null;render();return;}
 const ticket={view:viewName,tabId:tabId,status:'loading',error:''};state.initialViewStatus=ticket;render();
 if(viewName==='finance'&&new URLSearchParams(location.search).get('bankOverview')==='1'){
  const started=performance.now();
  api('finance.bankOverview',{}).then(response=>{
   if(!response?.ok||state.initialViewStatus!==ticket||ticket.status!=='loading'||
       state.view!==viewName||state.activeWorkspaceTab!==tabId||state.loadedAt[viewName])return;
   ticket.bankOverview=response.data;
   render();
   document.documentElement.setAttribute('data-foozix-bank-overview-ready',JSON.stringify({
    elapsedMs:Math.round(performance.now()-started),stagesMs:response.data.stagesMs
   }));
  }).catch(()=>{/* The ordinary full read is already running. */});
 }
 try{
  const initialRead=startup?.initialRead;
  const prefetched=initialRead?.viewName===viewName?await initialRead.result:null;
  if(prefetched?.error)throw prefetched.error;
  const response=prefetched&&prefetched.response?.code!=='SESSION_EXPIRED'
    ?prefetched.response:await api('view.load',initialWorkspaceReadPayload_(viewName));
  if(!response?.ok)throw Error(response?(state.lang==='ar'?response.messageAr:response.messageEn):(state.lang==='ar'?'لم تصل بيانات الصفحة.':'No page data received.'));
  if(state.initialViewStatus!==ticket||state.view!==viewName||state.activeWorkspaceTab!==tabId)return;
  // A newer ordinary navigation/refresh may already have loaded this view.
  if(!state.loadedAt[viewName]){
   const {viewFreshness,...data}=response.data||{};
   state.data=Object.assign(state.data,data);
   if(viewName==='dashboard'&&Array.isArray(data.projects)){
    state.data.projectFinancialSummary=buildProjectFinancialSummary_(data.projects);
   }
   if(financialReadViews_.has(viewName)){
    acceptViewFreshness_(viewFreshness);
   }
   state.loadedAt[viewName]=Date.now();
  }
  state.initialViewStatus=null;render();
  if(startup)document.documentElement.setAttribute('data-foozix-startup-ready',JSON.stringify({
   mode:prefetched?.response?.ok?'parallel':'serial',
   elapsedMs:Math.round(performance.now()-startup.startedAt),view:viewName
  }));
  startReviewedHistory_();
 }catch(error){
  if(state.initialViewStatus!==ticket||state.view!==viewName||state.activeWorkspaceTab!==tabId)return;
  ticket.status='failed';ticket.error=error.message||String(error);render();
 }
}
function bankOpeningOverview_(data){
 const ar=state.lang==='ar';
 const balances=(data.bankBalances||[]).map(row=>'<tr><td>'+esc(row.name)+'</td><td>'+money(row.balance)+'</td></tr>').join('');
 const statements=(data.bankStatements||[]).map(row=>'<tr><td>'+esc(String(row['إلى تاريخ']||'').slice(0,10))+'</td><td>'+esc(row['الحالة']||'—')+'</td><td>'+money(row['الرصيد الختامي بالدفاتر'])+'</td></tr>').join('');
 return '<section class="panel"><h2>'+esc(ar?'أرصدة الحسابات البنكية والخزائن':'Bank and cash account balances')+'</h2>'+
  '<div class="report-table"><table><thead><tr><th>'+esc(ar?'الحساب':'Account')+'</th><th>'+esc(ar?'الرصيد الدفتري':'Book balance')+'</th></tr></thead><tbody>'+balances+'</tbody></table></div>'+
  '<details><summary>'+esc(ar?'كشوف الحسابات البنكية':'Bank statements')+'</summary><div class="report-table"><table><thead><tr><th>'+esc(ar?'تاريخ نهاية الكشف':'Statement end date')+'</th><th>'+esc(ar?'الحالة':'Status')+'</th><th>'+esc(ar?'رصيد نهاية الكشف بالدفاتر':'Closing book balance')+'</th></tr></thead><tbody>'+statements+'</tbody></table></div></details>'+
  '<p role="status">'+esc(ar?'جارٍ حساب السيولة والحد الآمن للسحب…':'Calculating liquidity and safe withdrawal…')+'</p></section>';
}
const deferredInitialViewBase_=view;
view=function(){
 const pending=state.initialViewStatus;
 if(initialViewPendingHere_()){
  const failed=pending.status==='failed'&&pending.view===state.view;
  if(failed)return '<section class="panel" role="alert" data-initial-view-state="failed"><p>'+esc(pending.error)+'</p><button type="button" data-initial-view-retry>'+(state.lang==='ar'?'إعادة تحميل بيانات الصفحة':'Retry page data')+'</button></section>';
  if(pending.bankOverview&&pending.view===state.view)return bankOpeningOverview_(pending.bankOverview);
  return '<section class="panel" role="status" data-initial-view-state="loading">'+foozixLoader_(true)+'<p>'+esc(state.lang==='ar'?'جارٍ تحميل بيانات الصفحة؛ ستظهر الأرقام بعد اكتمال القراءة.':'Loading page data. Figures appear after the source read completes.')+'</p></section>';
 }
 return deferredInitialViewBase_();
};
document.addEventListener('click',event=>{if(event.target.closest('[data-initial-view-retry]'))loadInitialWorkspaceView_();});

// Uses the ordinary authenticated transaction transport. No browser-side ledger.
const assetClassificationViewBase_=assets;
assets=function(){
 const base=assetClassificationViewBase_(),ar=state.lang==='ar';if(!canAction('finance','create')||!canAction('assets','edit'))return base;
 const rows=(state.data.assets||[]).filter(a=>['ACTIVE','EXPENSED'].includes(a['الحالة'])&&String(a['تاريخ الشراء']||'').slice(0,4)>='2026');
 if(!rows.length)return base;
 return base+'<section class="panel no-print"><h2>'+esc(ar?'مراجعة تصنيف المشتريات':'Review purchase classification')+'</h2><p>'+esc(ar?'إذا سُجلت مشتريات بسيطة كأصل بالخطأ، يمكنك مراجعة نقلها إلى مصروف الشركة. لا يُعاد دفع المبلغ من البنك أو الخزينة.':'Review a simple purchase recorded as an asset in error. Reclassification does not pay from the bank or cash again.')+'</p><div class="report-table"><table><thead><tr><th>'+esc(ar?'المشتريات':'Purchase')+'</th><th>'+esc(ar?'التكلفة':'Cost')+'</th><th>'+esc(ar?'الإجراء':'Action')+'</th></tr></thead><tbody>'+rows.map(a=>'<tr><td>'+esc(a['الوصف']||a['كود الأصل']||'—')+'</td><td>'+money(a['التكلفة'])+'</td><td>'+(a['الحالة']==='EXPENSED'?esc(ar?'نُقلت إلى مصروف الشركة':'Reclassified to company expense'):'<button type="button" class="secondary" data-asset-expense-review="'+esc(a['معرف الأصل'])+'">'+esc(ar?'مراجعة اعتباره مصروفًا':'Review as expense')+'</button>')+'</td></tr>').join('')+'</tbody></table></div></section>';
};
async function openAssetExpenseReview_(assetId){
 if(!canAction('finance','create')||!canAction('assets','edit'))return;
 const ar=state.lang==='ar',asset=(state.data.assets||[]).find(a=>a['معرف الأصل']===assetId);if(!asset)return;
 const dialog=document.createElement('dialog');dialog.className='panel';dialog.style.cssText='width:min(640px,94vw);max-height:90vh;overflow:auto;box-sizing:border-box';
 dialog.setAttribute('aria-label',ar?'مراجعة تصنيف الأصل':'Review asset classification');
 dialog.innerHTML='<h2>'+esc(ar?'اعتبار المشتريات مصروفًا للشركة':'Reclassify purchase as company expense')+'</h2><p>'+esc(asset['الوصف']||'')+'</p><form data-asset-expense-form><label class="field">'+esc(ar?'سبب التصحيح':'Correction reason')+'<textarea name="classificationReason" required maxlength="1000"></textarea></label><button type="submit" class="secondary">'+esc(ar?'عرض أثر التصحيح':'Preview correction')+'</button></form><div data-asset-expense-result aria-live="polite"></div><div class="actions"><button type="button" class="secondary" data-asset-expense-close>'+esc(ar?'إغلاق':'Close')+'</button></div>';
 document.body.append(dialog);dialog.showModal();const close=()=>{dialog.close();dialog.remove();};dialog.querySelector('[data-asset-expense-close]').onclick=close;dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 const form=dialog.querySelector('form'),result=dialog.querySelector('[data-asset-expense-result]'),previewButton=form.querySelector('button');let plan,payload,busy=false,confirmed=false;
 form.onsubmit=async event=>{event.preventDefault();if(busy||plan)return;busy=true;previewButton.disabled=true;previewButton.textContent=ar?'جارٍ فحص الأصل…':'Checking asset…';
  try{payload={assetId,reason:form.elements.classificationReason.value.trim()};const response=await api('asset.classification.preview',payload);if(!response?.ok)throw Error(response?(ar?response.messageAr:response.messageEn):'No response');
   if(response.data.duplicate){result.innerHTML='<p role="status">'+esc(ar?'التصحيح مسجل بالفعل؛ لا توجد دفعة جديدة. حدّث بيانات الأصول لإظهاره.':'This correction is already recorded. Refresh the assets to show it.')+'</p>';confirmed=true;return;}
   plan=response.data.plan;payload.confirmedDay=plan.approval.confirmedDay;payload.approvalReference=plan.approval.reference;form.elements.classificationReason.readOnly=true;
   result.innerHTML='<p>'+esc(ar?'سيزيد مصروف الشركة وتنخفض قيمة الأصول بمقدار ':'Company expense increases and assets decrease by ')+money(plan.amountMinor/100)+'</p><p>'+esc(ar?'يخص تاريخ ':'Effective date: ')+esc(plan.day)+'</p><p>'+esc(ar?'التأثير على البنك والخزينة: صفر. الدفع الأصلي يظل محفوظًا.':'Bank and cash impact: zero. The original payment is preserved.')+'</p><label class="check"><input type="checkbox" data-asset-expense-confirm> '+esc(ar?'أؤكد أنه مصروف للشركة وأوافق على التصحيح الموضح.':'I confirm this is a company expense and approve the correction shown.')+'</label><button type="button" class="primary" data-asset-expense-apply disabled>'+esc(ar?'حفظ التصحيح':'Save correction')+'</button>';
   const check=result.querySelector('[data-asset-expense-confirm]'),save=result.querySelector('[data-asset-expense-apply]');check.onchange=()=>{save.disabled=!check.checked||busy||confirmed;};save.onclick=async()=>{if(busy||confirmed||!check.checked)return;busy=true;save.disabled=true;check.disabled=true;save.textContent=ar?'جارٍ الحفظ والتحقق…':'Saving and verifying…';
    try{const response=await api('asset.classification.apply',{...payload,expectedFingerprint:plan.sourceFingerprint,confirmExpense:true});if(!response?.ok)throw Error(response?(ar?response.messageAr:response.messageEn):'No response');confirmed=true;previewButton.hidden=true;result.innerHTML='<p role="status">'+esc(ar?'تم تسجيل التصحيح. لم تُسجل دفعة بنكية أو نقدية جديدة.':'Correction recorded. No new bank or cash payment was posted.')+'</p><button type="button" class="secondary" data-asset-expense-refresh>'+esc(ar?'تحديث سجل الأصول':'Refresh asset register')+'</button>';result.querySelector('[data-asset-expense-refresh]').onclick=async()=>{close();state.loadedAt.assets=0;try{await openView('assets');}catch(error){fail(error);}};
    }catch(error){let message=result.querySelector('[data-asset-expense-error]');if(!message){message=document.createElement('p');message.dataset.assetExpenseError='';message.setAttribute('role','alert');result.append(message);}message.textContent=error.message;save.textContent=ar?'تحقق من النتيجة أو أعد المحاولة':'Check result or retry';save.disabled=false;check.disabled=false;
    }finally{busy=false;}
   };
  }catch(error){result.textContent=error.message;}finally{busy=false;previewButton.disabled=Boolean(plan)||confirmed;previewButton.textContent=ar?'عرض أثر التصحيح':'Preview correction';}
 };
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-asset-expense-review]');if(button)openAssetExpenseReview_(button.dataset.assetExpenseReview).catch(fail);});

// Restore chunks use the ordinary authenticated transport, without the generic
// financial-save toast or refresh: a partial restore is never a completed save.
const restoreJobTransport_=financialApiBase_;
const restoreJobApiBefore_=api;
let restoreJobUi_={busy:false,automatic:false,timer:0,status:null,payload:null,previousInert:[],completionNotified:false};
function restoreJobText_(ar,en){return state.lang==='ar'?ar:en;}
function restoreJobOverlay_(){
 let root=document.querySelector('#restoreProgressOverlay');if(root)return root;
 const style=document.createElement('style');style.textContent='#restoreProgressOverlay{position:fixed;inset:0;z-index:200010;display:grid;place-items:center;background:#eef8f7;padding:20px;color:#163d37;font:16px Arial;box-sizing:border-box}#restoreProgressOverlay section{background:white;border:1px solid #bddbd5;border-radius:16px;padding:24px;width:min(620px,100%);box-sizing:border-box;box-shadow:0 12px 40px #163d3714}#restoreProgressOverlay h2{font-size:23px;margin:0 0 16px}#restoreProgressOverlay p{line-height:1.8;overflow-wrap:anywhere}#restoreProgressOverlay button{font:inherit;background:#008577;color:white;border:0;border-radius:9px;padding:12px 18px;cursor:pointer}#restoreProgressOverlay button:disabled{opacity:.6;cursor:wait}#restoreProgressOverlay progress{width:100%;height:18px;accent-color:#008577}@media print{body>*:not(#restoreProgressOverlay){display:none!important}#restoreProgressOverlay{position:static;display:block;background:white}}';document.head.append(style);
 root=document.createElement('div');root.id='restoreProgressOverlay';root.dir=state.lang==='ar'?'rtl':'ltr';root.setAttribute('role','alertdialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','restoreProgressTitle');
 root.innerHTML='<section><h2 id="restoreProgressTitle"></h2><p data-restore-description></p><progress hidden></progress><p data-restore-counts role="status" aria-live="polite"></p><p data-restore-error role="alert"></p><button type="button" data-restore-continue></button> <button type="button" data-restore-rollback hidden></button></section>';
 document.body.append(root);restoreJobUi_.previousInert=[];for(const sibling of document.body.children)if(sibling!==root&&sibling.tagName!=='SCRIPT'){restoreJobUi_.previousInert.push([sibling,sibling.inert]);sibling.inert=true;}root.tabIndex=-1;root.focus({preventScroll:true});
 root.querySelector('[data-restore-continue]').onclick=()=>restoreJobCheck_(true);return root;
}
function restoreJobPaint_(status,error=null){
 if(status)restoreJobUi_.status=status;const current=restoreJobUi_.status||{},root=restoreJobOverlay_(),complete=current.status==='COMPLETE'||current.status==='NONE',precheckFailed=current.status==='PRECHECK_FAILED',button=root.querySelector('[data-restore-continue]'),owner=state.profile?.role==='SUPER_ADMIN';
 if(status&&!['FAILED','PRECHECK_FAILED'].includes(status.status)&&error===null)error='';
 root.querySelector('h2').textContent=complete?restoreJobText_('اكتمل استرجاع البيانات والتحقق منها','Data restore and verification completed'):restoreJobText_('استرجاع البيانات قيد الاستكمال','Data restore in progress');
 root.querySelector('[data-restore-description]').textContent=complete?restoreJobText_('أعد فتح النظام لتحميل البيانات والصلاحيات من النسخة المسترجعة.','Reopen the system to load the restored data and permissions.'):restoreJobText_('التسجيل والتقارير متوقفان مؤقتًا حتى تكتمل جميع الجداول. نسخة الأمان وسجل المتابعة محفوظان.','Recording and reports are temporarily paused until every table is complete. The safety backup and progress log are retained.');
 const total=Number(current.total||0),count=Number(current.copied||0)+Number(current.verified||0)+Number(current.formatted||0),progress=root.querySelector('progress');progress.hidden=!total;progress.max=Math.max(1,total*3);progress.value=count;
 root.querySelector('[data-restore-counts]').textContent=total?restoreJobText_('تم استرجاع '+current.copied+'، ومطابقة '+current.verified+'، وتنسيق '+current.formatted+' من '+total+' جدولًا.','Restored '+current.copied+', verified '+current.verified+', formatted '+current.formatted+' of '+total+' tables.'):'';
 if(error!==null)root.querySelector('[data-restore-error]').textContent=error;
 const rollback=root.querySelector('[data-restore-rollback]');rollback.hidden=!(owner&&current.active&&current.safetyAvailable&&!current.busy&&!complete&&!precheckFailed);rollback.disabled=restoreJobUi_.busy;rollback.textContent=restoreJobText_('الرجوع لنسخة الأمان','Return to safety copy');rollback.onclick=restoreJobRollback_;
 button.disabled=restoreJobUi_.busy;button.textContent=complete?restoreJobText_('إعادة فتح النظام','Reopen system'):restoreJobUi_.busy?restoreJobText_('جارٍ التحقق والمتابعة…','Checking and continuing…'):owner?restoreJobText_('التحقق ومتابعة نفس الاسترجاع','Check and resume this restore'):restoreJobText_('التحقق من اكتمال الاسترجاع','Check restore completion');
 if(complete){root.querySelector('[data-restore-error]').textContent='';clearTimeout(restoreJobUi_.timer);restoreJobUi_.automatic=false;restoreJobUi_.payload=null;if(!restoreJobUi_.completionNotified){restoreJobUi_.completionNotified=true;try{localStorage.removeItem('foozix.restoreOperation');localStorage.setItem('foozix.dataChanged',String(Date.now()));}catch(ignore){}}button.onclick=()=>location.reload();}
 else if(precheckFailed){clearTimeout(restoreJobUi_.timer);restoreJobUi_.automatic=false;root.querySelector('h2').textContent=restoreJobText_('لم يبدأ استرجاع الجداول','Table restore did not start');root.querySelector('[data-restore-description]').textContent=restoreJobText_('توقف الفحص قبل تغيير بيانات الجداول. يمكنك العودة للعمل ومراجعة سبب رفض النسخة.','Preflight stopped before changing table data. You can return to work and review why the backup was rejected.');button.textContent=restoreJobText_('العودة للنظام','Return to system');button.onclick=()=>{root.remove();for(const [element,inert]of restoreJobUi_.previousInert)element.inert=inert;restoreJobUi_.status=null;};}
 else button.onclick=()=>restoreJobCheck_(true);
}
async function restoreJobCheck_(resume=false){
 if(restoreJobUi_.busy)return;clearTimeout(restoreJobUi_.timer);restoreJobUi_.busy=true;restoreJobPaint_();let next=false;
 try{
  const owner=state.profile?.role==='SUPER_ADMIN',response=await restoreJobTransport_(owner?'backup.restore.status':'app.freshness',{});
  if(!response?.ok)throw Error(response?(state.lang==='ar'?response.messageAr:response.messageEn):restoreJobText_('تعذر الاتصال. لم تبدأ استعادة جديدة.','Connection unavailable. No new restore was started.'));
  if(!owner){restoreJobPaint_({status:'NONE'});return;}
  const status=response.data;restoreJobUi_.status=status;
   if(['COMPLETE','NONE','PRECHECK_FAILED'].includes(status.status)){restoreJobPaint_(status);return;}
  if(resume&&status.canResume&&!status.busy){
   restoreJobUi_.payload={backupId:status.backupId,operationId:status.operationId,confirmation:'RESTORE'};
   const result=await restoreJobTransport_('backup.restore',restoreJobUi_.payload);
   if(!result?.ok)throw Error(result?(state.lang==='ar'?result.messageAr:result.messageEn):'No response');
   restoreJobUi_.status=result.data;restoreJobPaint_(result.data);restoreJobUi_.automatic=result.data.status==='RUNNING';next=restoreJobUi_.automatic;
  }else{restoreJobPaint_(status);next=Boolean(status.busy&&resume);}
 }catch(error){restoreJobUi_.automatic=false;restoreJobPaint_(null,restoreJobText_('تعذر تأكيد النتيجة. استخدم المتابعة للتحقق من نفس العملية؛ لا تبدأ استرجاعًا جديدًا. ','The result could not be confirmed. Check the same operation instead of starting a new restore. ')+(error.message||''));}
 finally{restoreJobUi_.busy=false;restoreJobPaint_();if(next){clearTimeout(restoreJobUi_.timer);restoreJobUi_.timer=setTimeout(()=>restoreJobCheck_(true),1500);}}
}
api=async function(action,payload={}){
 const result=await (['backup.restore','backup.restore.status','backup.restore.rollback'].includes(action)?restoreJobTransport_:restoreJobApiBefore_)(action,payload);
 if(result?.code==='SYSTEM_RESTORE_IN_PROGRESS')restoreJobPaint_(restoreJobUi_.status?.active?restoreJobUi_.status:{status:'RUNNING',active:true},'');
 if(result?.code==='SYSTEM_DATA_RESTORED_RELOAD_REQUIRED')restoreJobPaint_({status:'COMPLETE',active:false},'');
 return result;
};
const restoreJobBootstrapBefore_=applyBootstrap_;
applyBootstrap_=function(data,initialRead){restoreJobBootstrapBefore_(data,initialRead);if(data?.restoreInProgress===true)restoreJobPaint_({status:'RUNNING',active:true});};
async function restoreJobRollback_(){
 if(restoreJobUi_.busy||!restoreJobUi_.status?.id)return;
 if(!confirm(restoreJobText_('سيتم إرجاع البيانات إلى نسخة الأمان المحفوظة قبل بدء الاسترجاع، مع الاحتفاظ بسجل العملية المتوقفة. هل توافق؟','Return the data to the safety copy saved before restore? The interrupted operation record will be retained.')))return;
 clearTimeout(restoreJobUi_.timer);restoreJobUi_.busy=true;restoreJobPaint_();
 try{const response=await restoreJobTransport_('backup.restore.rollback',{jobId:restoreJobUi_.status.id,confirmation:'ROLLBACK'});if(!response?.ok)throw Error(response?(state.lang==='ar'?response.messageAr:response.messageEn):'No response');restoreJobPaint_(response.data);restoreJobUi_.automatic=response.data.status==='RUNNING';}
 catch(error){restoreJobUi_.automatic=false;restoreJobPaint_(null,restoreJobText_('تحتاج نتيجة الرجوع إلى تحقق. استخدم متابعة نفس العملية. ','Rollback needs checking. Resume the same operation. ')+error.message);}
 finally{restoreJobUi_.busy=false;restoreJobPaint_();if(restoreJobUi_.automatic)restoreJobUi_.timer=setTimeout(()=>restoreJobCheck_(true),1500);}
}
document.addEventListener('click',async event=>{
 const button=event.target.closest('#restoreBackup');if(!button)return;event.preventDefault();event.stopImmediatePropagation();if(restoreJobUi_.busy)return;
 const backupId=document.querySelector('#restoreBackupId')?.value,confirmation=document.querySelector('#restoreConfirm')?.value;
 if(!backupId||confirmation!=='RESTORE'){fail(Error(restoreJobText_('اختر النسخة واكتب RESTORE لتأكيد الاسترجاع.','Select a backup and type RESTORE to confirm.')));return;}
 restoreJobUi_.busy=true;restoreJobUi_.completionNotified=false;restoreJobUi_.payload={backupId,confirmation,operationId:'RESTORE-'+crypto.randomUUID(),reason:'Owner-confirmed restore from Settings'};
 try{localStorage.setItem('foozix.restoreOperation',JSON.stringify(restoreJobUi_.payload));}catch(ignore){}
 restoreJobPaint_({status:'PREPARING'});
 try{const response=await restoreJobTransport_('backup.restore',restoreJobUi_.payload);if(!response?.ok)throw Error(response?(state.lang==='ar'?response.messageAr:response.messageEn):'No response');restoreJobPaint_(response.data);restoreJobUi_.automatic=response.data.status==='RUNNING';}
 catch(error){restoreJobUi_.automatic=false;restoreJobPaint_(null,restoreJobText_('النتيجة تحتاج تحققًا. تابع نفس الاسترجاع بدل إرساله من جديد. ','The result needs checking. Resume the same restore instead of submitting a new one. ')+(error.message||''));}
 finally{restoreJobUi_.busy=false;restoreJobPaint_();if(restoreJobUi_.automatic)restoreJobUi_.timer=setTimeout(()=>restoreJobCheck_(true),1500);}
},true);

// Review existing classifications through the ordinary authenticated correction service.
const designRepairReportBase_=reportOutput;
reportOutput=function(report){
 const html=designRepairReportBase_(report);if(!report||!canAction('finance','create')||!canAction('transactions','edit'))return html;
 const ar=state.lang==='ar',id=report.project?.['معرف المشروع']||state.data.reportProjectId||'';
 return html+'<div class="actions no-print"><button type="button" class="secondary" data-design-repair-review="'+esc(id)+'">'+esc(ar?'مراجعة تصنيف التصميم لهذا المشروع':'Review this project’s design classification')+'</button><button type="button" class="secondary" data-design-repair-review="">'+esc(ar?'مراجعة التصنيف لكل المشروعات':'Review classification across projects')+'</button></div>';
};
async function openProjectDesignRepair_(projectId){
 if(!canAction('finance','create')||!canAction('transactions','edit'))return;
 const ar=state.lang==='ar',dialog=document.createElement('dialog');dialog.className='panel no-print';dialog.style.cssText='width:min(860px,94vw);max-height:90vh;overflow:auto;box-sizing:border-box;flex-direction:column;align-items:stretch;gap:12px';dialog.setAttribute('aria-label',ar?'مراجعة تصنيف التصميم والتحصيل':'Review design and receipt classifications');
 dialog.innerHTML='<h2>'+esc(ar?'مراجعة تصنيف التصميم والتحصيل':'Review design and receipt classifications')+'</h2><p>'+esc(ar?'تصحيح تصنيف الحركات الموجودة، مع الحفاظ على مبالغها وتواريخها. لا تُسجل دفعات جديدة ولا يتغير النقد في البنك أو الخزينة.':'Correct existing classifications while preserving recorded amounts and dates. No new payment or cash movement is posted.')+'</p><div data-design-repair-content aria-live="polite"></div><div class="actions"><button type="button" class="secondary" data-design-repair-close>'+esc(ar?'إغلاق':'Close')+'</button></div>';
 document.body.append(dialog);dialog.showModal();const content=dialog.querySelector('[data-design-repair-content]'),close=dialog.querySelector('[data-design-repair-close]');let busy=true,rows=[],states=new Map();
 close.onclick=()=>{if(busy)return;dialog.close();dialog.remove();};dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault();});dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 const reason=key=>({DESIGN_ADVANCE_TO_REVENUE:ar?'نقل تحصيل التصميم من الدفعات المقدمة إلى إيراد التصميم':'Classify design receipt as design revenue',CASH_RECEIPT_MARKUP_METADATA:ar?'إزالة نسبة غير مطبقة من بيانات التحصيل':'Clear inapplicable receipt markup metadata',DESIGN_ALLOCATION_METADATA:ar?'فصل تكلفة التصميم عن تمويل التنفيذ':'Separate design cost from execution funding',DESIGN_PARTIAL_ADVANCE_REVIEW:ar?'توزيع سابق يحتاج مراجعة؛ لن يُعدل تلقائيًا':'A prior allocation requires review; held'}[key]||(ar?'يحتاج مراجعة':'Review required'));
 function paint(){
  const done=rows.filter(r=>states.get(r.id)?.done).length;
  content.innerHTML='<p role="status">'+esc(ar?'تم تأكيد '+done+' من '+rows.length+' تصحيحًا.':'Confirmed '+done+' of '+rows.length+' corrections.')+'</p><div data-design-repair-rows></div><label class="check"><input type="checkbox" data-design-repair-confirm '+(busy?'disabled':'')+'> '+esc(ar?'راجعت أثر التصحيح وأوافق على حفظه.':'I reviewed and approve the corrections shown.')+'</label><div class="actions"><button type="button" data-design-repair-apply disabled>'+esc(busy?(ar?'جارٍ الحفظ والتحقق…':'Saving and verifying…'):(ar?'حفظ التصحيحات المتبقية':'Save remaining corrections'))+'</button><button type="button" class="secondary" data-design-repair-refresh '+(busy?'disabled':'')+'>'+esc(ar?'تحديث التقرير':'Refresh report')+'</button></div>';
  const host=content.querySelector('[data-design-repair-rows]');for(const r of rows){const s=states.get(r.id)||{},held=r.issues?.length,card=document.createElement('section');card.className='panel';card.style.cssText='margin:8px 0;padding:12px;overflow-wrap:anywhere;border-right:4px solid '+(s.done?'#008c74':held||s.error?'#b47c10':'#bddbd5');
   card.dataset.designRepairState=s.done?'confirmed':held?'held':s.error?'unconfirmed':'pending';card.innerHTML='<strong>'+esc(r.projectName)+'</strong><p>'+esc(r.date)+' · '+money(r.amount)+'</p><p>'+esc(r.description)+'</p><p>'+esc((r.reasons||[]).map(reason).join(' · '))+'</p><p role="status">'+esc(s.done?(ar?'تم تأكيد التصحيح؛ لن يُكرر.':'Correction confirmed; it will not repeat.'):held?(ar?'موقوف للمراجعة؛ لن يمنع بقية الحركات.':'Held for review; other rows can continue.'):s.error?(ar?'لم تتأكد النتيجة. أعد المحاولة من نفس الزر؛ الحركات المؤكدة لن تتكرر.':'Result unconfirmed. Retry here; confirmed rows will not repeat.'):(ar?'في انتظار الحفظ':'Awaiting save'))+'</p>';host.append(card);}
  const check=content.querySelector('[data-design-repair-confirm]'),save=content.querySelector('[data-design-repair-apply]');check.onchange=()=>{save.disabled=busy||!check.checked||!rows.some(r=>!r.issues?.length&&!states.get(r.id)?.done);};save.onclick=apply;
  content.querySelector('[data-design-repair-refresh]').onclick=async()=>{if(busy)return;close.click();financialMarkStale_();await refreshFinancialData_();};
 }
 async function apply(){if(busy||!content.querySelector('[data-design-repair-confirm]').checked)return;busy=true;close.disabled=true;paint();
  try{for(const row of rows){if(row.issues?.length||states.get(row.id)?.done)continue;try{const response=await api('projectAccounting.designRepairs.apply',{id:row.id,sourceFingerprint:row.sourceFingerprint,confirmed:true});if(!response?.ok||response.data?.id!==row.id||!response.data.journalId||response.data.ledgerReceiptVerified!==true)throw Error('UNCONFIRMED_CORRECTION');states.set(row.id,{done:true});}catch(error){states.set(row.id,{error:true});}paint();}}
  finally{busy=false;close.disabled=false;paint();}
 }
 content.textContent=ar?'جارٍ قراءة الحركات والتحقق من قيودها…':'Reading transactions and checking journals…';close.disabled=true;
 try{const response=await api('projectAccounting.designRepairs.preview',projectId?{projectId}:{});if(!response?.ok||!Array.isArray(response.data?.rows))throw Error('PREVIEW_UNAVAILABLE');rows=response.data.rows;busy=false;if(rows.length)paint();else content.textContent=ar?'لا توجد تصنيفات تحتاج هذا التصحيح في النطاق المختار.':'No classifications require this correction in the selected scope.';}
 catch(error){busy=false;content.textContent=ar?'تعذر التحقق من المصدر. لم تُرسل أي تصحيحات. أغلق النافذة وأعد المراجعة.':'Source verification failed. No corrections were sent. Close and review again.';}
 finally{close.disabled=false;}
}
document.addEventListener('click',event=>{const button=event.target.closest?.('[data-design-repair-review]');if(button)openProjectDesignRepair_(button.dataset.designRepairReview).catch(fail);});

function projectOpeningFields_(){
 const ar=state.lang==='ar',parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),part=k=>parts.find(x=>x.type===k).value,today=part('year')+'-'+part('month')+'-'+part('day');
 return `<section class="field field-wide project-opening-basis"><h3>${ar?'بداية حسابات المشروع':'Project accounting start'}</h3><div class="form-grid"><label class="field">${ar?'نوع البداية':'Starting position'}<select name="projectOpeningMode" required><option value="">${ar?'اختار بداية الحسابات':'Choose the starting position'}</option><option value="NEW_EMPTY_BOOK">${ar?'مشروع جديد — بدون رصيد سابق':'New project — no previous balance'}</option><option value="EXISTING_HISTORY">${ar?'مشروع له حسابات سابقة':'Project with previous accounts'}</option></select></label><label class="field">${ar?'أول يوم في الحسابات':'First accounting day'}<input name="projectOpeningDate" type="date" max="${today}" required></label></div><p class="hint">${ar?'لو المشروع له دفعات أو شغل سابق، اختار حسابات سابقة علشان يتثبت رصيد البداية الصحيح.':'If the project already has payments or work, choose previous accounts so its opening position can be verified.'}</p></section>`;
}

function projectCommercialFields_(){
 const ar=state.lang==='ar';return `<input name="projectRateUnit" type="hidden" value="PERCENT"><input name="projectTaxRateUnit" type="hidden" value="PERCENT"><label class="field">${ar?'نطاق العمل':'Work scope'}<select name="نوع المشروع" required><option value="EXECUTION">${ar?'تنفيذ':'Execution'}</option><option value="DESIGN_EXECUTION">${ar?'تصميم وتنفيذ':'Design and execution'}</option><option value="DESIGN_ONLY">${ar?'تصميم فقط':'Design only'}</option></select></label><label class="field">${ar?'طريقة حساب المشروع':'Project contract model'}<select name="طريقة التسعير" required><option value="COST_PLUS">${ar?'تكلفة الأعمال + نسبة الشركة':'Work cost + company fee'}</option><option value="FIXED_PRICE">${ar?'سعر مقطوع بالعقد':'Fixed contract price'}</option><option value="DESIGN_ONLY">${ar?'أتعاب تصميم فقط':'Design fees only'}</option><option value="TIME_AND_MATERIAL">${ar?'وقت وخامات حسب العقد':'Time and materials'}</option><option value="MANAGEMENT_ONLY">${ar?'أتعاب إدارة حسب العقد':'Management fees'}</option><option value="HYBRID">${ar?'عقد يجمع أكثر من طريقة':'Mixed contract model'}</option></select></label>`;
}
function syncProjectCommercialFields_(form,changed){
 const scope=form.elements.namedItem('نوع المشروع'),pricing=form.elements.namedItem('طريقة التسعير'),rate=form.elements.namedItem('النسبة العامة'),contract=form.elements.namedItem('يوجد عقد'),contractValue=form.elements.namedItem('قيمة العقد');
 if(!scope||!pricing||!rate)return;
 if(changed==='نوع المشروع'){if(scope.value==='DESIGN_ONLY')pricing.value='DESIGN_ONLY';else if(pricing.value==='DESIGN_ONLY')pricing.value='COST_PLUS';}
 if(changed==='طريقة التسعير'){if(pricing.value==='DESIGN_ONLY')scope.value='DESIGN_ONLY';else if(scope.value==='DESIGN_ONLY')scope.value='EXECUTION';}
 const withoutRate=['DESIGN_ONLY','FIXED_PRICE'].includes(pricing.value);if(withoutRate)rate.value='0';rate.readOnly=withoutRate;
 const needsValue=['FIXED_PRICE','HYBRID'].includes(pricing.value);if(needsValue&&contract)contract.checked=true;
 if(contractValue)contractValue.required=needsValue;form.querySelector('#contractValue')?.classList.toggle('hidden',!contract?.checked);
}
document.addEventListener('change',event=>{const form=event.target.closest('#smartMaster[data-entity="project"]');if(form&&['نوع المشروع','طريقة التسعير','يوجد عقد'].includes(event.target.name))syncProjectCommercialFields_(form,event.target.name);});

const payrollReviewBaseView_=view;
view=function(){
 const content=payrollReviewBaseView_();
 if(state.view!=='employees'||!canAction('payroll','view'))return content;
 return '<section class="panel"><h2>مدفوعات المرتبات حسب شهر الاستحقاق</h2>'+
  '<form id="payroll-payment-review"><label class="field">شهر الاستحقاق<input name="month" type="month"></label>'+
  '<button type="submit" class="secondary">عرض المدفوعات</button></form>'+
  '<div id="payroll-payment-review-result" aria-live="polite"></div></section>'+content;
};
function payrollPaymentReviewHtml_(data){
 const format=minor=>minor==null?'—':money(minor/100);
 const table=(headers,rows)=>'<div class="report-table"><table><thead><tr>'+headers.map(v=>'<th>'+esc(v)+'</th>').join('')+
  '</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const rows=data.employees.map(row=>[row.employeeName||'موظف',format(row.dueMinor),format(row.paidMinor),format(row.remainingMinor)]);
 const payments=data.employees.flatMap(row=>row.payments.map(p=>[row.employeeName||'موظف',p.date,p.item||'—',format(p.paidMinor)]));
 const unassigned=data.unassigned.map(p=>[p.date,p.employeeName||'—',p.description,format(p.paidMinor)]);
 return '<h3>'+esc(data.month)+'</h3>'+
  (data.cycleStatus?'':'<p>دورة المرتبات لهذا الشهر لسه ما اتفتحتش. المدفوعات المؤكدة ممكن تظهر قبل فتح الدورة.</p>')+
  (rows.length?table(['الموظف','المستحق','المدفوع','المتبقي'],rows):'<p>لا توجد مدفوعات مربوطة بالشهر.</p>')+
  (payments.length?'<h3>تفاصيل التحويلات</h3>'+table(['الموظف','تاريخ التحويل','البند','المبلغ'],payments):'')+
  (unassigned.length?'<h3>حركات تحتاج تأكيد شهر الاستحقاق</h3>'+table(['تاريخ التحويل','الموظف','البيان','المبلغ'],unassigned):'');
}
async function loadPayrollPaymentReview_(form){
 const target=form.parentElement.querySelector('#payroll-payment-review-result');
 const request=String(Number(target.dataset.request||0)+1);
 target.dataset.request=request;
 target.textContent='جارٍ تحميل مدفوعات المرتبات…';
 try{
  const response=await api('payroll.paymentReview',{month:form.elements.month.value});
  if(!target.isConnected||target.dataset.request!==request)return;
  if(!response?.ok)throw Error(response?.messageAr||'تعذر تحميل المدفوعات.');
  form.elements.month.value=response.data.month;
  target.innerHTML=payrollPaymentReviewHtml_(response.data)+payrollDraftEditor_(response.data);
 }catch(error){if(target.isConnected&&target.dataset.request===request)target.textContent=error.message;}
}
document.addEventListener('submit',event=>{
 if(event.target.id!=='payroll-payment-review')return;
 event.preventDefault();
 loadPayrollPaymentReview_(event.target);
});
const payrollReviewObserver_=new MutationObserver(()=>{
 const form=document.querySelector('#payroll-payment-review');
 if(!form||form.dataset.initialized)return;
 form.dataset.initialized='true';
 loadPayrollPaymentReview_(form);
});
payrollReviewObserver_.observe(document.body,{childList:true,subtree:true});

function payrollDraftEditor_(data){
 if(!data.editable||!data.details?.length)return '';
 const names=new Map(data.employees.map(row=>[row.employeeId,row.employeeName]));
 const fields=[
  ['workDays','أيام العمل','أيام العمل'],['absenceDays','أيام الغياب','أيام الغياب'],
  ['overtimeHours','ساعات الإضافي','ساعات الإضافي'],['overtimeValue','قيمة الإضافي','قيمة الإضافي'],
  ['allowances','البدلات','البدلات'],['bonuses','الحوافز','المكافآت'],
  ['deductions','الخصومات','الخصومات']
 ];
 return '<h3>تعديل مسودة المرتبات</h3>'+data.details.map(detail=>
  '<details><summary>'+esc(names.get(String(detail['معرف الموظف']))||'موظف')+'</summary>'+
  '<form class="payroll-month-detail"><input type="hidden" name="id" value="'+esc(detail['معرف تفصيل الراتب'])+'">'+
  '<input type="hidden" name="version" value="'+esc(detail['الإصدار'])+'">'+
  '<div class="form-grid">'+fields.map(([name,label,key])=>'<label class="field">'+label+
   '<input name="'+name+'" type="number" min="0" step="any" value="'+esc(detail[key]??'')+'"></label>').join('')+
  '<label class="field">قسط السلفة<input name="loanInstallment" type="number" min="0" step=".01" value="'+
    esc(detail['قسط السلفة الفعلي']??'')+'"></label>'+
  '<label class="field">طريقة الدفع<input name="paymentMethod" value="'+esc(detail['طريقة الدفع']||'')+'"></label>'+
  '<label class="field">ملاحظات<textarea name="notes">'+esc(detail['ملاحظات']||'')+'</textarea></label>'+
  '<label class="check-line"><input name="complete" type="checkbox"'+(detail['حالة الموظف']==='COMPLETED'?' checked':'')+
  '> تم استكمال بيانات الموظف</label></div><button type="submit">حفظ التعديل</button><p role="status"></p></form></details>'
 ).join('');
}
document.addEventListener('submit',async event=>{
 const form=event.target;
 if(!form.matches('.payroll-month-detail'))return;
 event.preventDefault();
 const button=form.querySelector('button');
 if(button.disabled)return;
 button.disabled=true;
 const status=form.querySelector('[role=status]');
 try{
  const response=await api('payroll.saveDetail',obj(form));
  if(!response?.ok)throw Error(response?.messageAr||'تعذر حفظ التعديل.');
  const review=form.closest('.panel')?.querySelector('#payroll-payment-review');
  if(review)await loadPayrollPaymentReview_(review);
 }catch(error){status.textContent=error.message;}
 finally{button.disabled=false;}
});
