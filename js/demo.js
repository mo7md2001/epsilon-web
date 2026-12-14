/* Epsilon — demo bootstrap. Loaded only by app.html.
   Opening app.html?demo=1 always drops the visitor straight into a working
   system: it makes sure a demo admin exists, signs it in, and loads the
   records labelled DEMO the first time. A returning visitor keeps whatever
   they did, and is signed in again instead of hitting the sign-in wall. */
(function(){
  if(location.search.indexOf("demo")<0) return;
  try{
    var a = DB.users.filter(function(u){ return u.role==="admin"; })[0];
    if(!a){ a={id:"u1",name:"Demo Admin",username:"demo",role:"admin",active:true,phone:"",email:""}; DB.users.unshift(a); }
    a.name="Demo Admin"; a.username="demo"; a.passwordHash=hashPw("demo1234");
    a.active=true; a.mustChange=false;
    DB.settings.lang="ar"; DB.settings.userId=a.id;
    save(); setSession(a.id);
    if(!DB.products.length && typeof loadDemo==="function") loadDemo();
    render();
  }catch(e){ /* leave the normal sign-in screen in place */ }
})();
/* =====================================================================
   Epsilon — returns (credit notes) and sales sorting.
   Loaded after js/app.js and js/demo.js. Everything here is additive: the
   big app file is untouched, and the few functions that must change are
   re-declared at the end of the script, so they win over app.js.
   ---------------------------------------------------------------------
   A return puts the goods back in stock and takes the returned value off
   what the customer owes. If the shop hands cash back, that refund is
   recorded as money out, so the balance is not reduced twice.
   ===================================================================== */
'use strict';

/* ---------- strings ---------- */
T.en.returns="Returns"; T.en.returnBtn="Return"; T.en.returnTitle="Return items";
T.en.returnQty="Return qty"; T.en.refundMethod="Refund as"; T.en.refundCash="Cash refund";
T.en.refundCredit="Credit on his account"; T.en.returnedOk="Return saved";
T.en.returnNote="Reason (optional)"; T.en.nothingToReturn="Nothing left to return on this invoice.";
T.en.returnedAlready="Returned"; T.en.txReturn="Return"; T.en.txRefund="Refund paid to customer";
T.en.sortBy="Sort"; T.en.sortNewest="Newest first"; T.en.sortOldest="Oldest first";
T.en.sortTotalHigh="Total — high"; T.en.sortTotalLow="Total — low";
T.ar.returns="المرتجعات"; T.ar.returnBtn="مرتجع"; T.ar.returnTitle="إرجاع أصناف";
T.ar.returnQty="الكمية المرتجعة"; T.ar.refundMethod="طريقة الاسترداد"; T.ar.refundCash="استرداد كاش";
T.ar.refundCredit="رصيد على حسابه"; T.ar.returnedOk="تم تسجيل المرتجع";
T.ar.returnNote="السبب (اختياري)"; T.ar.nothingToReturn="مفيش أصناف متبقية للإرجاع في الفاتورة دي.";
T.ar.returnedAlready="مرتجع"; T.ar.txReturn="مرتجع"; T.ar.txRefund="استرداد للعميل";
T.ar.sortBy="ترتيب"; T.ar.sortNewest="الأحدث أولاً"; T.ar.sortOldest="الأقدم أولاً";
T.ar.sortTotalHigh="الإجمالي — الأعلى"; T.ar.sortTotalLow="الإجمالي — الأقل";

/* ---------- state ---------- */
if(!DB.returns) DB.returns=[];
if(!DB.counters) DB.counters={};
if(!DB.counters.return) DB.counters.return=3001;
if(!ui.salesSort) ui.salesSort="newest";

/* ---------- returns ---------- */
function invoiceReturnedQty(invId, productId){
  return (DB.returns||[]).filter(function(r){ return r.invoiceId===invId; }).reduce(function(s,r){
    return s + r.items.filter(function(it){ return it.productId===productId; }).reduce(function(x,it){ return x+num(it.qty); },0);
  },0);
}
function invoiceReturnedTotal(invId){
  return (DB.returns||[]).filter(function(r){ return r.invoiceId===invId; }).reduce(function(s,r){ return s+num(r.total); },0);
}
function returnForm(invId){
  var inv=DB.salesInvoices.find(function(x){return x.id===invId;}); if(!inv || inv.status==="cancelled") return;
  var rows=inv.items.filter(function(it){ return num(it.qty)-invoiceReturnedQty(inv.id,it.productId) > 0.0001; });
  if(!rows.length){ toast(t("nothingToReturn")); return; }
  var body='<div class="sub">'+esc(t("invoice"))+' <strong>'+esc(inv.number)+'</strong> — '+esc(inv.partyName||"")+'</div>'
    +'<div class="tablewrap"><table><tr><th>'+esc(t("product"))+'</th><th class="num">'+esc(t("quantity"))+'</th><th class="num">'+esc(t("returnedAlready"))+'</th><th class="num">'+esc(t("returnQty"))+'</th></tr>';
  rows.forEach(function(it,i){
    var already=invoiceReturnedQty(inv.id,it.productId), maxq=num(it.qty)-already;
    body+='<tr><td class="wrapcell">'+esc(it.name)+'<div style="color:var(--muted);font-size:12px">'+money(it.price)+'</div></td>'
      +'<td class="num">'+fmtN(it.qty)+'</td><td class="num">'+fmtN(already)+'</td>'
      +'<td class="num"><input class="ret-qty" data-i="'+i+'" type="number" step="0.01" min="0" max="'+maxq+'" value="0" style="max-width:110px"></td></tr>';
  });
  body+='</table></div><div class="grid2"><div>'+fld(t("refundMethod"),'<select id="ret_method"><option value="cash">'+esc(t("refundCash"))+'</option><option value="credit">'+esc(t("refundCredit"))+'</option></select>')+'</div>'
    +'<div>'+fld(t("date"),inp("ret_date",todayStr(),"date"))+'</div></div>'
    +fld(t("returnNote"),inp("ret_note",""))
    +'<h3>'+esc(t("total"))+': <span id="retTotal">0</span></h3>';
  openModal(t("returnTitle")+" — "+inv.number, body, '<button type="button" class="btn" id="retSave">'+esc(t("save"))+'</button>', true);
  function recalc(){
    var tot=0;
    document.querySelectorAll(".ret-qty").forEach(function(el){
      var i=Number(el.getAttribute("data-i")); var it=rows[i]; if(!it) return;
      var maxq=num(it.qty)-invoiceReturnedQty(inv.id,it.productId);
      tot+=Math.min(Math.max(num(el.value),0),maxq)*num(it.price);
    });
    var el2=document.getElementById("retTotal"); if(el2) el2.textContent=money(tot);
  }
  document.querySelectorAll(".ret-qty").forEach(function(el){ el.addEventListener("input",recalc); });
  recalc();
  document.getElementById("retSave").addEventListener("click",function(){
    var picked=[];
    document.querySelectorAll(".ret-qty").forEach(function(el){
      var i=Number(el.getAttribute("data-i")); var it=rows[i]; if(!it) return;
      var maxq=num(it.qty)-invoiceReturnedQty(inv.id,it.productId);
      var q=Math.min(Math.max(num(el.value),0),maxq);
      if(q>0) picked.push({productId:it.productId,name:it.name,qty:q,price:num(it.price),cost:num(it.cost)});
    });
    if(!picked.length) return formError(t("nothingToReturn"));
    var total=picked.reduce(function(s,x){return s+x.qty*x.price;},0);
    var method=document.getElementById("ret_method").value;
    var date=document.getElementById("ret_date").value||todayStr();
    var rec={id:uid("ret"), number:"RET-"+DB.counters.return, date:date, invoiceId:inv.id, invoiceNumber:inv.number,
      customerId:inv.customerId, partyName:inv.partyName||"", items:picked, total:total, method:method,
      note:(document.getElementById("ret_note")||{value:""}).value.trim(), createdById:me().id, createdByName:me().name};
    DB.counters.return++;
    DB.returns.unshift(rec);
    picked.forEach(function(it){ moveStock(it.productId, it.qty, "return", rec.number); });
    if(method==="cash"){
      DB.payments.unshift({id:uid("pay"),date:date,dir:"out",partyId:inv.customerId,partyName:inv.partyName||"",amount:total,method:"cash",invoiceId:inv.id,invoiceNumber:rec.number,note:t("txRefund"),createdById:me().id,createdByName:me().name});
    }
    logAct("create","Return "+rec.number+" on "+inv.number+" — "+money(total));
    save(); closeModal(); toast(t("returnedOk")+" "+rec.number); render();
  });
}
function returnsTable(){
  var list=(DB.returns||[]).slice().sort(function(a,b){ return a.date<b.date?1:-1; });
  if(!list.length) return '<div class="empty">'+esc(t("noData"))+'</div>';
  var h='<div class="tablewrap"><table><tr><th>'+esc(t("number"))+'</th><th>'+esc(t("date"))+'</th><th>'+esc(t("invoice"))+'</th><th>'+esc(t("customer"))+'</th><th class="num">'+esc(t("total"))+'</th><th>'+esc(t("refundMethod"))+'</th></tr>';
  list.forEach(function(r){
    h+='<tr><td><strong>'+esc(r.number)+'</strong></td><td>'+esc(r.date)+'</td><td>'+esc(r.invoiceNumber||"")+'</td>'
      +'<td class="wrapcell">'+esc(r.partyName||"—")+'</td><td class="num">'+money(r.total)+'</td>'
      +'<td>'+esc(r.method==="cash"?t("refundCash"):t("refundCredit"))+'</td></tr>'
      +'<tr><td colspan="6" style="background:var(--soft);white-space:normal"><small>'+r.items.map(function(it){return esc(it.name)+" × "+fmtN(it.qty);}).join(" · ")+(r.note?" · "+esc(r.note):"")+'</small></td></tr>';
  });
  return h+'</table></div>';
}

/* ---------- overrides: money maths ---------- */
function customerBalance(cid){
  var c=customerById(cid); var bal=c?num(c.openingBalance):0;
  DB.salesInvoices.forEach(function(inv){ if(inv.customerId===cid && inv.status!=="cancelled") bal+=num(inv.total); });
  DB.payments.forEach(function(p){ if(!p.voided && p.dir==="in" && p.partyId===cid) bal-=num(p.amount); });
  (DB.returns||[]).forEach(function(r){ if(r.customerId===cid) bal-=num(r.total); });
  DB.payments.forEach(function(p){ if(!p.voided && p.dir==="out" && p.partyId===cid) bal+=num(p.amount); });
  return bal;
}
function salesTotals(){
  var rev=0,cogs=0;
  DB.salesInvoices.forEach(function(inv){ if(inv.status==="cancelled") return; rev+=num(inv.total);
    inv.items.forEach(function(it){ cogs+=num(it.qty)*num(it.cost); }); });
  (DB.returns||[]).forEach(function(r){ rev-=num(r.total); r.items.forEach(function(it){ cogs-=num(it.qty)*num(it.cost); }); });
  return {revenue:rev, cogs:cogs, gross:rev-cogs};
}
function collectedTotal(){
  return DB.payments.filter(function(p){return !p.voided && p.dir==="in";}).reduce(function(s,p){return s+num(p.amount);},0)
    - (DB.returns||[]).filter(function(r){return r.method==="cash";}).reduce(function(s,r){return s+num(r.total);},0);
}

/* ---------- overrides: the screens that show them ---------- */
function invoiceTable(list, kind){
  if(!list.length) return '<div class="empty">'+esc(t("noData"))+'</div>';
  var h='<div class="tablewrap"><table><tr><th>'+esc(t("number"))+'</th><th>'+esc(t("date"))+'</th><th>'+esc(kind==="sales"?t("customer"):t("supplier"))+'</th><th>'+esc(t("employee"))+'</th><th class="num">'+esc(t("total"))+'</th><th class="num">'+esc(t("paid"))+'</th><th class="num">'+esc(t("remaining"))+'</th><th>'+esc(t("status"))+'</th><th>'+esc(t("actions"))+'</th></tr>';
  list.forEach(function(inv){
    var paid=invoicePaid(inv), party=kind==="sales"?customerById(inv.customerId):supplierById(inv.supplierId);
    h+='<tr><td><strong>'+esc(inv.number)+'</strong>'+(inv.demo?' <span class="pill warn">'+esc(t("demoTag"))+'</span>':'')+'</td><td>'+esc(inv.date)+'</td>'
      +'<td class="wrapcell">'+esc(party?party.name:(inv.partyName||"—"))+'</td><td>'+esc(userName(inv.employeeId))+'</td>'
      +'<td class="num">'+money(inv.total)+'</td><td class="num">'+money(paid)+'</td><td class="num">'+money(num(inv.total)-paid)+'</td>'
      +'<td>'+statusPill(inv)+'</td><td><div class="rowflex" style="gap:6px;flex-wrap:nowrap">'
      +'<button class="btn secondary small" data-act="inv-print" data-kind="'+kind+'" data-id="'+inv.id+'">'+esc(t("print"))+'</button>'
      +(inv.status!=="cancelled"?'<button class="btn secondary small" data-act="inv-pay" data-kind="'+kind+'" data-id="'+inv.id+'">'+esc(t("addPayment"))+'</button>'
      +(kind==="sales"?'<button class="btn secondary small" data-act="inv-return" data-id="'+inv.id+'">'+esc(t("returnBtn"))+'</button>':"")
      +'<button class="btn danger small" data-act="inv-cancel" data-kind="'+kind+'" data-id="'+inv.id+'">'+esc(t("cancelInvoice"))+'</button>':"")
      +'</div></td></tr>';
    h+='<tr><td colspan="9" style="background:var(--soft);white-space:normal"><small>'+inv.items.map(function(it){return esc(it.name)+" × "+fmtN(it.qty)+" @ "+money(it.price);}).join(" · ")+(num(inv.discount)?' · '+esc(t("discount"))+': '+money(inv.discount):"")+(kind==="sales"&&invoiceReturnedTotal(inv.id)?' · <strong>'+esc(t("returnedAlready"))+': '+money(invoiceReturnedTotal(inv.id))+'</strong>':"")+'</small></td></tr>';
  });
  return h+'</table></div>';
}

function vSales(){
  var q=normS(ui.salesSearch);
  var list=DB.salesInvoices.filter(function(inv){
    if(!q) return true;
    var c=customerById(inv.customerId);
    var hay=normS(inv.number+" "+(inv.partyName||"")+" "+(c?c.name:"")+" "+(c?c.phone||"":"")+" "+(c?c.whatsapp||"":""));
    return hay.indexOf(q)>=0;
  });
  list=list.slice().sort(function(a,b){
    if(ui.salesSort==="oldest") return a.date<b.date?-1:(a.date>b.date?1:0);
    if(ui.salesSort==="totalHigh") return num(b.total)-num(a.total);
    if(ui.salesSort==="totalLow") return num(a.total)-num(b.total);
    return a.date>b.date?-1:(a.date<b.date?1:0);
  });
  var resTotal=list.filter(function(inv){return inv.status!=="cancelled";}).reduce(function(s,inv){return s+num(inv.total);},0);
  var h='<h1>'+esc(t("sales"))+'</h1>'
    +'<div class="toolbar"><div class="fld grow"><label>'+esc(t("searchInvoiceTitle"))+'</label><input id="salesSearch" value="'+esc(ui.salesSearch)+'" placeholder="'+esc(t("searchInvoicePh"))+'"></div>'
    +'<div class="fld"><label>'+esc(t("sortBy"))+'</label><select id="salesSortSel">'
    +'<option value="newest"'+(ui.salesSort!=="oldest"&&ui.salesSort!=="totalHigh"&&ui.salesSort!=="totalLow"?" selected":"")+'>'+esc(t("sortNewest"))+'</option>'
    +'<option value="oldest"'+(ui.salesSort==="oldest"?" selected":"")+'>'+esc(t("sortOldest"))+'</option>'
    +'<option value="totalHigh"'+(ui.salesSort==="totalHigh"?" selected":"")+'>'+esc(t("sortTotalHigh"))+'</option>'
    +'<option value="totalLow"'+(ui.salesSort==="totalLow"?" selected":"")+'>'+esc(t("sortTotalLow"))+'</option>'
    +'</select></div>'
    +'<button class="btn" data-act="sales-new">'+esc(t("newInvoice"))+'</button>'
    +'<button class="btn secondary" data-act="csv" data-mod="sales">'+esc(t("exportCsv"))+'</button></div>';
  if(q) h+='<div class="sub">'+fmtN(list.length)+' '+esc(t("results"))+' · '+esc(t("totalOfResults"))+': <strong>'+money(resTotal)+'</strong></div>';
  h+=invoiceTable(list,"sales");
  h+='<h2 style="margin-top:26px">'+esc(t("returns"))+'</h2>'+returnsTable();
  return h;
}

function statementHtml(kind, id){
  var rec=kind==="customer"?customerById(id):supplierById(id); if(!rec) return "";
  var isCust=kind==="customer";
  var tot=partyTotals(kind,id);
  var bal=isCust?customerBalance(id):supplierBalance(id);
  var h='<h3>'+esc(isCust?t("customerStatement"):t("supplierStatement"))+' — '+esc(rec.name)+'</h3>';
  h+='<div class="sub">'+esc(isCust?t("stmtExplainCust"):t("stmtExplainSupp"))+'</div>';
  /* --- Summary: عليه كام / دفع كام / لسه كام --- */
  h+='<div class="cards">'
    +kpi(isCust?t("totalBilled"):t("totalBought"), money(tot.invoiced))
    +kpi(isCust?t("totalHePaid"):t("totalWePaid"), money(tot.paid))
    +kpi(isCust?t("stillOwesLbl"):t("stillWeOweLbl"), money(Math.abs(bal)))
    +kpi(t("paymentsCount"), fmtN(tot.payCount)+(tot.lastPay?' · '+esc(t("lastPayment"))+': '+esc(tot.lastPay):""))
    +'</div>';
  h+='<div style="margin:2px 0 6px">'+esc(t("balance"))+': '+balanceHtml(kind,bal)+'</div>';
  /* --- Invoices & payment status (linked: pay part or all per invoice) --- */
  h+='<h3>'+esc(t("invoicesPayStatus"))+'</h3>';
  if(!tot.invList.length) h+='<div class="empty">'+esc(t("noData"))+'</div>';
  else{
    h+='<div class="tablewrap"><table><tr><th>'+esc(t("number"))+'</th><th>'+esc(t("date"))+'</th><th class="num">'+esc(t("total"))+'</th><th class="num">'+esc(t("paid"))+'</th><th class="num">'+esc(t("remaining"))+'</th><th>'+esc(t("status"))+'</th><th>'+esc(t("actions"))+'</th></tr>';
    tot.invList.slice().sort(function(a,b){return a.date<b.date?-1:1;}).forEach(function(inv){
      var pd=invoicePaid(inv), rem=num(inv.total)-pd;
      var st=rem<=-0.001?'<span class="pill ok">'+esc(t("overpaidStatus"))+'</span>':statusPill(inv);
      h+='<tr><td><strong>'+esc(inv.number)+'</strong></td><td>'+esc(inv.date)+'</td><td class="num">'+money(inv.total)+'</td><td class="num">'+money(pd)+'</td><td class="num">'+money(Math.max(0,rem))+'</td><td>'+st+'</td>'
        +'<td><button class="btn secondary small" data-act="inv-pay" data-kind="'+(isCust?"sales":"purchase")+'" data-id="'+inv.id+'">'+esc(t("payThisInvoice"))+'</button></td></tr>';
    });
    h+='</table></div>';
  }
  /* --- Payments: when & who recorded them --- */
  h+='<h3>'+esc(t("paymentHistory"))+'</h3>';
  var paysSorted=tot.pays.slice().sort(function(a,b){return a.date<b.date?1:(a.date>b.date?-1:0);});
  if(!paysSorted.length) h+='<div class="empty">'+esc(t("noData"))+'</div>';
  else{
    h+='<div class="tablewrap"><table><tr><th>'+esc(t("date"))+'</th><th class="num">'+esc(t("amount"))+'</th><th>'+esc(t("method"))+'</th><th>'+esc(t("invoiceFor"))+'</th><th>'+esc(t("recordedBy"))+'</th><th>'+esc(t("notes"))+'</th></tr>';
    paysSorted.forEach(function(p){
      h+='<tr><td>'+esc(p.date)+'</td><td class="num"><strong>'+money(p.amount)+'</strong></td><td>'+esc(p.method==="bank"?t("bank"):t("cash"))+'</td><td>'+esc(p.invoiceNumber||"—")+'</td><td>'+esc(payRecorder(p))+'</td><td>'+esc(p.note||"")+'</td></tr>';
    });
    h+='</table></div>';
  }
  /* --- Running ledger --- */
  var rows=[]; var rbal=num(rec.openingBalance);
  rows.push({date:"—",label:t("txOpening"),debit:rbal>0?rbal:0,credit:rbal<0?-rbal:0,bal:rbal,by:""});
  var txs=[];
  if(isCust){
    DB.salesInvoices.forEach(function(inv){ if(inv.customerId===id) txs.push({date:inv.date,label:t("txSale")+" "+inv.number+(inv.status==="cancelled"?" "+t("txCancelled"):""),debit:inv.status==="cancelled"?0:num(inv.total),sort:inv.date,by:userName(inv.employeeId)}); });
    DB.payments.forEach(function(p){ if(!p.voided&&p.dir==="in"&&p.partyId===id) txs.push({date:p.date,label:t("txPaymentIn")+((p.invoiceNumber||p.note)?" — "+(p.invoiceNumber||p.note):""),credit:num(p.amount),sort:p.date,by:payRecorder(p)}); });
    (DB.returns||[]).forEach(function(r){ if(r.customerId===id) txs.push({date:r.date,label:t("txReturn")+" "+r.number+" — "+r.invoiceNumber,credit:num(r.total),sort:r.date,by:r.createdByName||""}); });
    DB.payments.forEach(function(p){ if(!p.voided&&p.dir==="out"&&p.partyId===id&&String(p.invoiceNumber||"").indexOf("RET-")===0) txs.push({date:p.date,label:t("txRefund")+" "+p.invoiceNumber,debit:num(p.amount),sort:p.date,by:payRecorder(p)}); });
  } else {
    DB.purchaseInvoices.forEach(function(inv){ if(inv.supplierId===id) txs.push({date:inv.date,label:t("txPurchase")+" "+inv.number+(inv.status==="cancelled"?" "+t("txCancelled"):""),debit:inv.status==="cancelled"?0:num(inv.total),sort:inv.date,by:userName(inv.employeeId)}); });
    DB.payments.forEach(function(p){ if(!p.voided&&p.dir==="out"&&p.partyId===id) txs.push({date:p.date,label:t("txPaymentOut")+((p.invoiceNumber||p.note)?" — "+(p.invoiceNumber||p.note):""),credit:num(p.amount),sort:p.date,by:payRecorder(p)}); });
  }
  txs.sort(function(a,b){return a.sort<b.sort?-1:1;});
  txs.forEach(function(x){ rbal+=num(x.debit)-num(x.credit); rows.push({date:x.date,label:x.label,debit:num(x.debit),credit:num(x.credit),bal:rbal,by:x.by||""}); });
  h+='<div class="tablewrap" style="margin-top:14px"><table><tr><th>'+esc(t("date"))+'</th><th>'+esc(t("description"))+'</th><th class="num">'+esc(isCust?t("debitCust"):t("debitSupp"))+'</th><th class="num">'+esc(isCust?t("creditCust"):t("creditSupp"))+'</th><th class="num">'+esc(t("running"))+'</th><th>'+esc(t("recordedBy"))+'</th></tr>';
  rows.forEach(function(r){ h+='<tr><td>'+esc(r.date)+'</td><td class="wrapcell">'+esc(r.label)+'</td><td class="num">'+(r.debit?money(r.debit):"—")+'</td><td class="num">'+(r.credit?money(r.credit):"—")+'</td><td class="num"><strong>'+money(r.bal)+'</strong></td><td>'+esc(r.by||"")+'</td></tr>'; });
  return h+'</table></div>';
}


/* ---------- wiring ---------- */
document.addEventListener("click", function(e){
  var b=e.target.closest?e.target.closest('[data-act="inv-return"]'):null;
  if(!b) return;
  e.preventDefault();
  returnForm(b.getAttribute("data-id"));
}, true);
document.addEventListener("change", function(e){
  if(e.target.id==="salesSortSel"){ ui.salesSort=e.target.value; render(); }
});
function vProducts(){
  var q=ui.search.toLowerCase();
  var list=DB.products.filter(function(p){
    if(ui.lowOnly && !(num(p.qty)<=num(p.minStock))) return false;
    if(q && (p.name+" "+(p.category||"")+" "+(p.brand||"")+" "+(p.model||"")).toLowerCase().indexOf(q)<0) return false;
    return true;
  });
  list=list.slice().sort(function(a,b){
    if(ui.prodSort==="name") return String(a.name).localeCompare(String(b.name));
    if(ui.prodSort==="priceHigh") return num(b.price)-num(a.price);
    if(ui.prodSort==="priceLow") return num(a.price)-num(b.price);
    if(ui.prodSort==="stockLow") return num(a.qty)-num(b.qty);
    return 0;
  });
  var h='<h1>'+esc(t("products"))+'</h1><div class="sub">'+esc(t("addStockNote"))+'</div>';
  h+='<div class="toolbar"><div class="fld grow"><label>'+esc(t("search"))+'</label><input id="prodSearch" value="'+esc(ui.search)+'" placeholder="'+esc(t("searchPh"))+'"></div>'
    +'<div class="fld"><label>'+esc(t("filter"))+'</label><select id="lowSel"><option value="">'+esc(t("all"))+'</option><option value="1"'+(ui.lowOnly?" selected":"")+'>'+esc(t("lowOnly"))+'</option></select></div>'
    +'<div class="fld"><label>'+esc(t("sortBy"))+'</label><select id="prodSortSel">'
    +'<option value=""'+(!ui.prodSort?" selected":"")+'>'+esc(t("all"))+'</option>'
    +'<option value="name"'+(ui.prodSort==="name"?" selected":"")+'>'+esc(t("sortName"))+'</option>'
    +'<option value="priceHigh"'+(ui.prodSort==="priceHigh"?" selected":"")+'>'+esc(t("sortPriceHigh"))+'</option>'
    +'<option value="priceLow"'+(ui.prodSort==="priceLow"?" selected":"")+'>'+esc(t("sortPriceLow"))+'</option>'
    +'<option value="stockLow"'+(ui.prodSort==="stockLow"?" selected":"")+'>'+esc(t("sortStockLow"))+'</option>'
    +'</select></div>'
    +'<button class="btn" data-act="product-new">'+esc(t("addProduct"))+'</button>'
    +'<button class="btn secondary small" data-act="csv" data-mod="products">'+esc(t("exportCsv"))+'</button></div>';
  if(ui.histProduct){ var hp=productById(ui.histProduct); if(hp) h+=priceHistoryHtml(hp); }
  if(!list.length) return h+'<div class="empty">'+esc(t("noData"))+'</div>';
  h+='<div class="tablewrap"><table><tr><th>'+esc(t("name"))+'</th><th>'+esc(t("category"))+'</th><th>'+esc(t("brand"))+' / '+esc(t("model"))+'</th>'
    +'<th class="num">'+esc(t("purchaseCost"))+'</th><th class="num">'+esc(t("sellingPrice"))+'</th><th class="num">'+esc(t("margin"))+'</th>'
    +'<th class="num">'+esc(t("stock"))+'</th><th>'+esc(t("supplier"))+'</th><th>'+esc(t("actions"))+'</th></tr>';
  list.forEach(function(p){
    var sup=supplierById(p.supplierId); var low=num(p.qty)<=num(p.minStock);
    var margin=num(p.cost)>0?(((num(p.price)-num(p.cost))/num(p.cost))*100).toFixed(1)+"%":"—";
    h+='<tr><td class="wrapcell"><strong>'+esc(p.name)+'</strong>'+(p.demo?' <span class="pill warn">'+esc(t("demoTag"))+'</span>':'')+(p.notes?'<br><small style="color:var(--muted)">'+esc(p.notes)+'</small>':'')+'</td>'
      +'<td>'+esc(p.category||"—")+'</td><td>'+esc([p.brand,p.model].filter(Boolean).join(" / ")||"—")+'</td>'
      +'<td class="num">'+money(p.cost)+'</td><td class="num">'+money(p.price)+'</td><td class="num">'+margin+'</td>'
      +'<td class="num">'+fmtN(p.qty)+(low?' <span class="pill bad">'+esc(t("lowStock"))+'</span>':'')+'<br><small style="color:var(--muted)">'+esc(t("minStock"))+': '+fmtN(p.minStock)+'</small></td>'
      +'<td>'+esc(sup?sup.name:"—")+'</td>'
      +'<td><div class="rowflex" style="gap:6px;flex-wrap:nowrap">'
      +'<button class="btn secondary small" data-act="product-edit" data-id="'+p.id+'">'+esc(t("edit"))+'</button>'
      +'<button class="btn secondary small" data-act="product-adjust" data-id="'+p.id+'">'+esc(t("adjustStock"))+'</button>'
      +'<button class="btn secondary small" data-act="product-hist" data-id="'+p.id+'">'+esc(t("priceHistory"))+'</button>'
      +'<button class="btn danger small" data-act="product-del" data-id="'+p.id+'">'+esc(t("delete"))+'</button>'
      +'</div></td></tr>';
  });
  return h+'</table></div>';
}

/* ---------- products list: sort ---------- */
T.en.sortName="Name A-Z"; T.en.sortPriceHigh="Price — high"; T.en.sortPriceLow="Price — low"; T.en.sortStockLow="Stock — low";
T.ar.sortName="الاسم أ-ي"; T.ar.sortPriceHigh="السعر — الأعلى"; T.ar.sortPriceLow="السعر — الأقل"; T.ar.sortStockLow="المخزون — الأقل";
if(!ui.prodSort) ui.prodSort="";
document.addEventListener("change", function(e){
  if(e.target.id==="prodSortSel"){ ui.prodSort=e.target.value; render(); }
});


/* =====================================================================
   Epsilon — phone-friendly tables and list sorting.
   Loaded after js/app.js. The wide data tables become cards on a phone:
   every cell keeps its column name, the row stays one block, and the
   invoice item line reads in full. Desktop is untouched.
   ===================================================================== */
(function () {
  var CSS = ''
    + '@media (max-width:760px){'
    + '#app .tablewrap{overflow:visible;border:0;background:none}'
    + '#app .tablewrap table{display:block;width:100%;border:0}'
    + '#app .tablewrap tr{display:block;border:1px solid var(--line);border-radius:12px;background:#fff;padding:10px 12px;margin:0 0 10px}'
    + '#app .tablewrap tr:first-child{display:none}'
    + '#app .tablewrap td{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;border:0;padding:3px 0;text-align:start!important;white-space:normal;overflow-wrap:anywhere}'
    + '#app .tablewrap td[data-l]::before{content:attr(data-l);flex:0 0 42%;font-size:12px;line-height:1.5;opacity:.62}'
    + '#app .tablewrap td:not([data-l]){display:block}'
    + '#app .tablewrap td[colspan]{display:block;border-top:1px dashed var(--line);margin-top:6px;padding-top:8px}'
    + '#app .tablewrap td[colspan]::before{display:none}'
    + '#app .tablewrap td .rowflex{flex-wrap:wrap!important;justify-content:flex-start!important;gap:6px!important}'    + '#app .tablewrap td[colspan] small{white-space:normal!important;display:block;line-height:1.6}'    + '#app .tablewrap td{flex-wrap:wrap}'
    + '#app .tablewrap td.num{flex-wrap:nowrap!important;white-space:nowrap!important}'
    + '#app .tablewrap td.num *{white-space:nowrap!important}'    + '#app .tablewrap td[data-l]::before{flex:0 0 38%}'
    + '#app .tablewrap tr:has(td[colspan]){border-top:0;border-radius:0 0 12px 12px;margin-top:-11px;padding-top:0}'
    + '}';
  var st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  function numFrom(s) {
    var t = String(s == null ? '' : s)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); })
      .replace(/[^\d.\-]/g, '');
    var n = parseFloat(t);
    return isNaN(n) ? 0 : n;
  }

  function labelTables() {
    var tables = document.querySelectorAll('#app table');
    [].forEach.call(tables, function (t) {
      var head = t.querySelector('tr');
      if (!head || !head.children.length) return;
      if (head.children[0].tagName !== 'TH') return;
      var names = [].map.call(head.children, function (c) { return c.innerText.trim(); });
      [].forEach.call(t.querySelectorAll('tr'), function (tr) {
        var cells = [].slice.call(tr.children);
        if (!cells.length || cells[0].tagName === 'TH') return;
        cells.forEach(function (c, i) {
          if (names[i] && !c.hasAttribute('colspan')) c.setAttribute('data-l', names[i]);
        });
      });
    });
  }

  /* ---- sorting for the lists that do not have it yet ---- */
  var SORTS = {
    customers: [
      { v: 'name', key: 'name', col: 0 },
      { v: 'bal-desc', key: 'balance', col: 4, dir: -1 },
      { v: 'bal-asc', key: 'balance', col: 4, dir: 1 }
    ],
    suppliers: [
      { v: 'name', key: 'name', col: 0 },
      { v: 'bal-desc', key: 'balance', col: 4, dir: -1 },
      { v: 'bal-asc', key: 'balance', col: 4, dir: 1 }
    ],
    inventory: [
      { v: 'name', key: 'product', col: 0 },
      { v: 'qty-asc', key: 'quantity', col: 2, dir: 1 },
      { v: 'qty-desc', key: 'quantity', col: 2, dir: -1 },
      { v: 'val-desc', key: 'stockValue', col: 5, dir: -1 }
    ]
  };
  var choice = {};

  function sortRows(table, spec) {
    var rows = [].slice.call(table.querySelectorAll('tr')).filter(function (tr) {
      return tr.children.length && tr.children[0].tagName !== 'TH';
    });
    rows.sort(function (a, b) {
      if (spec.key === 'name' || spec.key === 'product') {
        var x = (a.children[spec.col] || {}).innerText || '';
        var y = (b.children[spec.col] || {}).innerText || '';
        return x.trim().localeCompare(y.trim(), 'ar');
      }
      var ax = numFrom((a.children[spec.col] || {}).innerText);
      var bx = numFrom((b.children[spec.col] || {}).innerText);
      return (ax - bx) * (spec.dir || 1);
    });
    var head = table.querySelector('tr');
    rows.forEach(function (r) { table.appendChild(r); });
    if (head && head.parentNode === table) table.insertBefore(head, table.firstChild);
  }

  function addSortControl() {
    var view = ui.view;
    var list = SORTS[view];
    if (!list) return;
    var bar = document.querySelector('#app .toolbar');
    var table = document.querySelector('#app .tablewrap table');
    if (!bar || !table) return;
    var sel = document.getElementById('epsSortSel');
    if (!sel) {
      sel = document.createElement('select');
      sel.id = 'epsSortSel';
      sel.setAttribute('aria-label', t('sortBy'));
      sel.style.cssText = 'padding:10px 12px;border:1px solid var(--line);border-radius:10px;font:inherit;font-size:16px;background:#fff;color:inherit';
      var wrap = document.createElement('div');
      wrap.className = 'fld';
      var lab = document.createElement('label');
      lab.textContent = t('sortBy');
      wrap.appendChild(lab);
      wrap.appendChild(sel);
      bar.appendChild(wrap);
      sel.addEventListener('change', function () {
        choice[view] = sel.value;
        applySort();
      });
    }
    sel.innerHTML = list.map(function (o) {
      var label = o.key === 'name' ? t('name') : o.key === 'product' ? t('product') : t(o.key);
      if (o.v === 'bal-desc' || o.v === 'qty-desc' || o.v === 'val-desc') label += ' ↓';
      if (o.v === 'bal-asc' || o.v === 'qty-asc') label += ' ↑';
      return '<option value="' + o.v + '">' + label + '</option>';
    }).join('');
    if (!choice[view]) choice[view] = list[0].v;
    sel.value = choice[view];
  }

  function applySort() {
    var view = ui.view, list = SORTS[view];
    if (!list) return;
    var spec = list.filter(function (o) { return o.v === (choice[view] || list[0].v); })[0] || list[0];
    var table = document.querySelector('#app .tablewrap table');
    if (table) sortRows(table, spec);
  }

  function post() {
    try { labelTables(); } catch (e) {}
    try { addSortControl(); applySort(); } catch (e) {}
  }

  var orig = window.render;
  if (typeof orig === 'function') {
    window.render = function () {
      var out = orig.apply(this, arguments);
      post();
      return out;
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', post);
  else post();
})();
