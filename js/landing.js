/* Epsilon landing — language switch (Arabic default), screenshots, lightbox. */
(function(){
  var D={
    ar:{
      navModules:"الوحدات", navScreens:"الشاشات", navTry:"طريقة التجربة",
      openDemo:"افتح الديمو", seeScreens:"شوف الشاشات",
      heroKicker:"نظام إدارة أعمال · يعمل بدون إنترنت",
      heroH1:"فاتورتك ومخزونك وعملاءك،<br>في نظام واحد على جهازك.",
      heroLead:"Epsilon بيدير المبيعات والمخزون والحسابات لشركة صغيرة: فواتير بيع وشراء، مخزون بيتحرك لوحده، كشوف حساب للعملاء والموردين، عمولات الموظفين، وCRM للعملاء المحتملين — بواجهة عربية وإنجليزية، وبيشتغل بدون إنترنت.",
      chip1:"بياناتك على جهازك", chip2:"بدون اشتراك", chip3:"عربي / إنجليزي", chip4:"يشتغل أوفلاين",
      heroCap:"لوحة التحكم — بيانات تجريبية",
      modH2:"كل اللي محتاجه محل أو شركة صغيرة، من غير برامج مركّبة",
      m1t:"لوحة التحكم", m1d:"مبيعات اليوم والشهر، المستحقات على العملاء، قيمة المخزون، وصافي الربح — أرقام محسوبة من الفواتير نفسها.",
      m2t:"فواتير البيع والشراء", m2d:"بنود بكميات وأسعار، خصم، دفعة أولى وقت الفاتورة، وحالة لكل فاتورة (مسددة / جزئية / غير مسددة).",
      m3t:"المخزون", m3d:"الكمية بتتخصم وتتضاف مع كل فاتورة، تنبيه للحد الأدنى، وتسوية جرد بتسجّل الفرق في سجل الحركة.",
      m4t:"العملاء والموردون", m4d:"رصيد جاري وكشف حساب لكل طرف: كل فاتورة وكل دفعة وكل رصيد افتتاحي في مكان واحد.",
      m5t:"المدفوعات", m5d:"كاش أو بنك، مرتبطة بفاتورة أو دفعة عامة على الحساب، مع إمكانية إلغاء الدفعة وتسجيلها في سجل النشاط.",
      m6t:"العمولات", m6d:"نسبة لكل موظف، بتتحسب من كل فاتورة بيع، وبتتقفل مدفوعة أو غير مدفوعة مع إجماليات.",
      m7t:"CRM وعروض الأسعار", m7d:"خط صفقات بمراحل، متابعات بتاريخ وملاحظات، وتحويل عرض السعر لفاتورة بيع بضغطة.",
      m8t:"المستخدمون والصلاحيات", m8d:"حساب لكل شخص باسم مستخدم وكلمة مرور، دور أدمن أو مبيعات، وسجل نشاط بيسجّل كل تعديل.",
      m9t:"التقارير", m9d:"مبيعات ومصروفات وربح حسب الفترة، مكسب كل صنف، وأداء الموظفين — مع تصدير CSV.",
      m10t:"نسخة احتياطية", m10d:"تصدير ملف واحد فيه كل البيانات والحسابات، واستيراده على جهاز تاني — البيانات والحسابات بتتنقل مع بعض.",
      screensH2:"شوف جوه قبل ما تدوس",
      s1cap:"لوحة التحكم — مبيعات، مستحقات، قيمة المخزون وصافي الربح",
      s2cap:"فواتير البيع — المدفوع والمتبقي والحالة على كل سطر",
      s3cap:"المخزون — الكمية وسعر الشراء وقيمة كل صنف",
      s4cap:"العملاء المحتملون — خط صفقات بمتابعات وتحويل لعرض سعر",
      shotsNote:"كل الشاشات دي من التطبيق نفسه وهو شغال على بيانات DEMO.",
      tryH2:"تلات خطوات، ومن غير تسجيل",
      t1t:"افتح الديمو", t1d:"الصفحة بتعمل حساب أدمن تجريبي وبتدخّلك على طول.",
      t2t:"اتحرك في النظام", t2d:"فاتورة بيع، مخزون، دفعة، عمولة — كله على بيانات DEMO آمنة.",
      t3t:"امسح التجريبي", t3d:"من الإعدادات: «مسح البيانات التجريبية» بيمسح سجلات DEMO بس.",
      w1t:"بياناتك على جهازك", w1d:"مفيش سيرفر ومفيش حساب عند حد — كل حاجة محفوظة في المتصفح على الجهاز.",
      w2t:"بيشتغل بدون نت", w2d:"بعد أول تحميل، تقدر تسجّل فواتير وتدفع من غير اتصال.",
      w3t:"عربي وإنجليزي", w3d:"الواجهة كاملة بالعربي RTL وبالإنجليزي LTR، والتبديل من جوه التطبيق.",
      ctaH2:"جرّبه دلوقتي — من غير تسجيل", ctaP:"بيفتح على بيانات جاهزة. مفيش تركيب ومفيش دفع.",
      footNote:"نسخة عرض — الحسابات والبيانات بتتحفظ في المتصفح على الجهاز ده.",
      closeLb:"إغلاق ✕"
    },
    en:{
      navModules:"Modules", navScreens:"Screens", navTry:"How to try",
      openDemo:"Open the demo", seeScreens:"See the screens",
      heroKicker:"Business management system · works offline",
      heroH1:"Your invoices, stock and customers,<br>in one system on your own machine.",
      heroLead:"Epsilon runs sales, stock and money for a small trading business: sales and purchase invoices, stock that moves with every invoice, customer and supplier statements, staff commissions and a lead pipeline. Arabic and English, and it keeps working with no internet.",
      chip1:"Data stays on your device", chip2:"No subscription", chip3:"Arabic / English", chip4:"Works offline",
      heroCap:"Dashboard — demo data",
      modH2:"What a small shop or trading company actually uses",
      m1t:"Dashboard", m1d:"Today's and this month's sales, what customers owe, stock value and net profit — figures calculated from the invoices themselves.",
      m2t:"Sales and purchase invoices", m2d:"Line items with quantity and price, discount, a first payment at the invoice, and a status for every invoice (paid / partial / unpaid).",
      m3t:"Stock", m3d:"Quantity comes off and goes on with every invoice, a minimum-level alert, and stock adjustments that record the difference in the movement log.",
      m4t:"Customers and suppliers", m4d:"A running balance and a full statement for each side: every invoice, every payment and any opening balance in one place.",
      m5t:"Payments", m5d:"Cash or bank, applied to an invoice or recorded on account, with void and an activity log behind it.",
      m6t:"Commissions", m6d:"A rate per employee, calculated on every sales invoice, marked paid or unpaid with totals.",
      m7t:"CRM and quotations", m7d:"A deal pipeline with stages, follow-ups with dates and notes, and one click from quotation to sales invoice.",
      m8t:"Users and roles", m8d:"An account per person with a username and password, an admin or sales role, and an activity log of every change.",
      m9t:"Reports", m9d:"Sales, expenses and profit for any period, profit per product, and staff performance — exported to CSV.",
      m10t:"Backup", m10d:"Export one file with every record and every account, and import it on another machine — data and accounts travel together.",
      screensH2:"Look inside before you click",
      s1cap:"Dashboard — sales, receivables, stock value and net profit",
      s2cap:"Sales invoices — paid, remaining and status on every row",
      s3cap:"Stock — quantity, purchase cost and value per item",
      s4cap:"Leads — a pipeline with follow-ups and quotation conversion",
      shotsNote:"Every screen is the running app with the demo records loaded.",
      tryH2:"Three steps, no signup",
      t1t:"Open the demo", t1d:"The page creates a demo admin account and signs you in.",
      t2t:"Click around", t2d:"A sales invoice, stock, a payment, a commission — all on safe demo data.",
      t3t:"Clear it", t3d:"In Settings, \"Clear demo data\" removes the demo records only.",
      w1t:"Data stays on your device", w1d:"No server and no account anywhere else — everything is stored in the browser on the machine.",
      w2t:"Works with no internet", w2d:"After the first load you can write invoices and record payments offline.",
      w3t:"Arabic and English", w3d:"The whole interface in Arabic (RTL) and English (LTR), switched from inside the app.",
      ctaH2:"Try it now — no signup", ctaP:"It opens on ready data. Nothing to install, nothing to pay.",
      footNote:"Demo build — accounts and data are stored in this browser on this device.",
      closeLb:"Close ✕"
    }
  };
  var KEY="eps_landing_lang";
  function lang(){ try{ return localStorage.getItem(KEY)==="en"?"en":"ar"; }catch(e){ return "ar"; } }
  function apply(l){
    var r=document.documentElement;
    r.lang=l; r.dir=(l==="ar")?"rtl":"ltr";
    var nodes=document.querySelectorAll("[data-t]");
    for(var i=0;i<nodes.length;i++){
      var k=nodes[i].getAttribute("data-t"), v=D[l][k];
      if(v!=null) nodes[i].innerHTML=v;
    }
    var b=document.getElementById("langBtn");
    if(b) b.textContent=(l==="ar")?"EN":"عربي";
    document.title=(l==="ar")?"Epsilon — نظام إدارة أعمال يعمل على جهازك":"Epsilon — a business system that runs on your machine";
    try{ localStorage.setItem(KEY,l); }catch(e){}
  }
  var lbBtn=document.getElementById("langBtn");
  if(lbBtn) lbBtn.addEventListener("click",function(){ apply(lang()==="ar"?"en":"ar"); });

  var S=window.EPS_SHOTS||{};
  var imgs=document.querySelectorAll("img[data-shot]");
  for(var i=0;i<imgs.length;i++){
    (function(im){
      var k=im.getAttribute("data-shot");
      if(S[k]) im.src=S[k];
      im.addEventListener("click",function(){
        if(!im.src) return;
        var lb=document.getElementById("lb");
        document.getElementById("lbImg").src=im.src;
        lb.hidden=false;
      });
    })(imgs[i]);
  }
  var lb=document.getElementById("lb");
  if(lb) lb.addEventListener("click",function(e){
    if(e.target===lb || e.target.id==="lbClose") lb.hidden=true;
  });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape" && lb) lb.hidden=true; });
  apply(lang());
})();
