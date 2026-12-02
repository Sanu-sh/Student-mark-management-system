const API='/api/v1/marks';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function refreshStats(){
  try{
    const r=await fetch(API,{headers:{'Content-Type':'application/json'}});
    if(!r.ok)throw new Error('Request failed');
    const rows=await r.json(),n=rows.length,avg=n?rows.reduce((s,x)=>s+x.marks,0)/n:0;
    $('totalCount').textContent=n;
    $('averageMarks').textContent=avg.toFixed(1)+'%';
    $('distinctionCount').textContent=rows.filter(x=>x.marks>=75).length;
    $('passRate').textContent=(n?rows.filter(x=>x.marks>=35).length/n*100:0).toFixed(0)+'%';
  }catch(e){$('homeAlert').innerHTML=`<div class="alert alert-warning">Unable to load dashboard data: ${esc(e.message)}</div>`;}
}
$('todayLabel').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
refreshStats();
