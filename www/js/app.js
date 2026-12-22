/* ---- Chạy trong app Android (Capacitor): mở liên kết, chia sẻ file sao lưu ---- */
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()),PL=(window.Capacitor&&window.Capacitor.Plugins)||{};
document.addEventListener('click',e=>{const a=e.target.closest('a.btn');if(!a||!NATIVE||!PL.AppLauncher)return;e.preventDefault();
 PL.AppLauncher.openUrl({url:a.href}).catch(()=>{try{window.open(a.href,'_system')}catch(x){}})});
async function saveBackup(text,name){
 if(NATIVE&&PL.Filesystem&&PL.Share){const r=await PL.Filesystem.writeFile({path:name,data:text,directory:'CACHE',encoding:'utf8'});
  await PL.Share.share({title:'Sao lưu Trại Ốc Mỹ Yên',url:r.uri,dialogTitle:'Lưu hoặc gửi file sao lưu'});return 'Đã mở bảng chia sẻ. Chọn Drive, Zalo hoặc Lưu vào thiết bị để cất file.'}
 const u=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);
 return 'Đã lưu file sao lưu vào thư mục Tải xuống. Nhớ chép file này sang Drive hoặc Zalo.'}
const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),day=s=>new Date(s+'T12:00'),add=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)},vn=s=>s?s.split('-').reverse().join('/'):'',fmt=n=>Math.round(n).toLocaleString('vi-VN')+' đ',money=n=>fmt(n),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),today=()=>iso(new Date);
let show=false,met='l',mmode='tin',col,ready=false,docs={},per='ngày',draft,dirty=false;
const DEF={groups:[
{id:'nhau',n:'Khách nhậu',m:'3',r:7,h:'Báo hàng mới, hỏi cuối tuần có đặt không'},
{id:'treem',n:'Mua cho trẻ em',m:'2,7,14',r:30,h:'Hỏi con vật còn khỏe không, chỉ cách nuôi'},
{id:'quan',n:'Chủ quán ăn',m:'2',r:3,h:'Hỏi tồn hàng, chốt đơn đợt tới'}],
sp:[{n:'Ốc (kg)',gb:0,gv:0},{n:'Dế (kg)',gb:0,gv:0},{n:'Gà (con)',gb:0,gv:0},{n:'Cá (kg)',gb:0,gv:0}]};
const TN={id:'tn',n:'Khách tiềm năng',m:'1,3,7',r:14,h:'Hỏi còn quan tâm không, gửi hình hàng mới'};
const cfg=()=>{const c=docs.cfg||DEF;return c.groups.some(g=>g.id=='tn')?c:{...c,groups:[...c.groups,TN]}};
const ST={moi:'Mới',dong:'Đã đóng gói',giao:'Đang giao',xong:'Hoàn tất',hoan:'Hoàn/trả',huy:'Hủy'},isOk=x=>!['huy','hoan'].includes(x.tt),sales=()=>all('b').filter(isOk);
const rev=x=>x.tong!==undefined&&x.tong!==''?+x.tong:x.sl*x.gb,cost=x=>x.sl*x.gv+(+x.ship||0),norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
const cust=()=>Object.entries(docs).filter(([i])=>i[0]=='k').map(([id,v])=>({...v,id}));
const all=key=>Object.entries(docs).filter(([i])=>i[0]=='m').flatMap(([m,v])=>(v[key]||[]).map(x=>({...x,m,key})));
const grp=k=>{const id=k.tt=='tn'&&!lastBuy(k)?'tn':k.g;return cfg().groups.find(g=>g.id==id)||(id=='tn'?TN:cfg().groups[0])};
const fbs=()=>docs.fbg?.list||[],due=g=>g.last?add(g.last,+g.r||3):today(),web=u=>/^https:\/\//.test(u||'')?u:'';
function links(k){
 const tel=String(k.p||'').replace(/[^\d+]/g,''),z=web(k.zl)||(String(k.zl||tel).replace(/\D/g,'')&&'https://zalo.me/'+String(k.zl||tel).replace(/\D/g,''));
 const m=String(k.face||'').match(/(?:facebook\.com|fb\.com|m\.me)\/(?:profile\.php\?id=(\d+)|([\w.]+)\/?(?:\?|$))/),f=m?'https://m.me/'+(m[1]||m[2]):web(k.face);
 const a=(u,t)=>u?`<a class="btn" href="${E(u)}" target="_blank" rel="noopener">${t}</a>`:'';
 return a(tel&&'tel:'+tel,'📞 Gọi')+a(z,'💬 Zalo')+a(web(k.face),'📘 Facebook')+a(f,'💬 Messenger')||'<small>Chưa có số, Zalo hay Facebook. Bấm Sửa để thêm.</small>';
}
const fbu=u=>{u=String(u||'').trim();return /^https:\/\//.test(u)?u:/^http:\/\//.test(u)?u.replace('http:','https:'):/^[\w.-]+\.\w{2,}/.test(u)?'https://'+u:''},gl=u=>{const x=fbu(u);return `<a class="btn" href="${E(x||'https://www.facebook.com/groups/')}" target="_blank" rel="noopener">${x?'📘 Mở nhóm để đăng':'📘 Mở Facebook'}</a>`};
function posts(){const l=fbs().filter(g=>due(g)<=today());return `<h2>Đăng bài hôm nay (${l.length})</h2>`+(l.map(g=>`<div class="it"><div class="info"><b>${E(g.n)}</b><small class="${g.last&&due(g)<today()?'late':''}">${g.last?'Đăng gần nhất '+vn(g.last):'Chưa đăng lần nào'}</small></div><div class="act">${gl(g.url)}<button data-cp>📋 Copy nội dung đăng</button><button class="p" data-post="${g.id}">Đã đăng bài</button></div></div>`).join('')||`<div class="empty">${fbs().length?'Hôm nay không có nhóm nào đến lịch đăng.':'Thêm nhóm ở mục Nhóm FB để được nhắc đăng bài.'}</div>`)}
function groupsView(){
 const cs=cust(),B=sales();
 $('#gl').innerHTML=fbs().map(g=>{const c=cs.filter(k=>k.src==g.id),ids=c.map(k=>k.id),b=B.filter(x=>ids.includes(x.k)),m=new Set(b.map(x=>x.k)).size;
  return `<div class="it"><div class="info"><b>${E(g.n)}</b><small>Đăng mỗi ${+g.r} ngày, lần tới ${vn(due(g))}, đã ghi ${(g.posts||[]).length} bài</small></div><div class="kpi" style="flex:1 1 100%"><div>Khách hỏi<b>${c.length}</b></div><div>Đã mua<b>${m}${c.length?` (${Math.round(m/c.length*100)}%)`:''}</b></div><div>Lãi gộp<b>${money(b.reduce((a,x)=>a+rev(x)-cost(x),0))}</b></div></div><div class="act"><button data-eg="${g.id}">Sửa</button><button data-rg="${g.id}">Xóa</button></div></div>`}).join('')||'<div class="empty">Chưa có nhóm nào.</div>';
 opts($('#fk').src,[['','Không rõ / nguồn khác'],...fbs().map(g=>[g.id,g.n])]);
}
const lastBuy=k=>sales().filter(b=>b.k==k.id).map(b=>b.d).sort().pop();
function next(k){
 if(k.hen)return k.hen;
 const g=grp(k),base=lastBuy(k)||k.tao,done=k.cs&&k.cs>=base?k.cs:null,r=+k.r||+g.r||30;
 const ms=k.r?[]:String(g.m).split(',').map(Number).filter(x=>x>0).sort((a,b)=>a-b);
 const m=ms.map(x=>add(base,x)).find(d=>!done||d>done);
 return m||add(done||base,r);
}
async function save(id,v){
 if(!ready){alert_('Chưa kết nối được kho dữ liệu, chưa lưu.');return false}
 try{await col.doc(id).set(v);docs[id]=v;draw();alert_('Đã lưu.');return true}catch(e){alert_('Lưu không được, thử lại. ('+(e.code||e.message)+')');return false}
}
const alert_=t=>{$('#st').textContent=t};
function opts(el,list){const v=el.value;el.innerHTML=list.map(([a,b])=>`<option value="${E(a)}">${E(b)}</option>`).join('');if(list.some(x=>x[0]==v))el.value=v}
function row(k){const n=next(k),late=n<=today(),g=grp(k),lb=lastBuy(k),s=k.stop;
 return `<div class="it${s?' off':''}"><div class="av">${E(String(k.n).trim().split(' ').pop().charAt(0).toUpperCase())}</div><div class="info"><b>${E(k.n)}</b><small>${E(k.p)}</small><span class="tag">${E(g.n)}</span><span class="tag">${k.kn=='on'?'🛵 Online':'🏪 Offline'}</span>${s?'<span class="tag">⛔ Ngừng chăm sóc</span>':`<span class="${late?'late':''}">${n<today()?'Trễ hẹn':'Hẹn'} ${vn(n)}</span>`}<small>${E(k.dc)}</small><small>Mua gần nhất: ${vn(lb)||'chưa có'}. ${E(k.note||g.h)}</small></div>
 <div class="act">${links(k)}</div><div class="act"><button data-msg="${k.id}">✉️ Soạn tin</button><button data-order="${k.id}">🛒 Lên đơn</button><button data-hist="${k.id}">🕒 Lịch sử</button></div>
 <div class="act">${s?`<button data-resume="${k.id}" class="p">Chăm sóc lại</button>`:`<button data-done="${k.id}" class="p">Đã chăm sóc</button><button data-snooze="${k.id}">Hẹn mai</button><button data-stop="${k.id}">Bỏ chăm sóc</button>`}<button data-edit="${k.id}">Sửa</button></div></div>`}
function bkNote(){let l='';try{l=localStorage.getItem('bk')||''}catch(e){}const n=l?Math.round((day(today())-day(l))/864e5):999;
 return n>=14&&cust().length?`<div class="it"><div class="info"><b>Nhớ sao lưu dữ liệu</b><small>${l?'Lần sao lưu gần nhất cách đây '+n+' ngày.':'Chưa sao lưu lần nào.'} Dữ liệu chỉ nằm trên điện thoại này.</small></div><div class="act"><button data-tab="ch">Mở Cấu hình để sao lưu</button></div></div>`:''}
function draw(){
 const cs=cust().sort((a,b)=>next(a)<next(b)?-1:1),t=today(),now=cs.filter(k=>!k.stop&&next(k)<=t),soon=cs.filter(k=>!k.stop&&next(k)>t&&next(k)<=add(t,7));
 $('#due').innerHTML=bkNote()+posts()+`<h2>Cần gọi hôm nay (${now.length})</h2>${now.map(row).join('')||'<div class="empty">Không có ai đến hẹn hôm nay.<br>Thêm khách ở mục Khách.</div>'}<h2>7 ngày tới (${soon.length})</h2>${soon.map(row).join('')}`;
 $('#hs').innerHTML=`<div><b>${now.length}</b>cần gọi</div><div><b>${soon.length}</b>sắp đến hẹn</div><div><b>${cs.length}</b>khách</div>`;
 const q=norm($('#q').value);$('#ks').innerHTML=cs.filter(k=>norm(k.n+' '+k.p).includes(q)).map(row).join('');
 groupsView();if(!tdirty)tplView();effect();
 opts($('#fk').g,cfg().groups.filter(g=>g.id!='tn').map(g=>[g.id,g.n]));
 const qs=norm($('#sk').value),fl=cs.filter(k=>!qs||norm(k.n+' '+k.p).includes(qs));opts($('#fb').k,[['','Khách lẻ'],...fl.map(k=>[k.id,k.n+' '+(k.p||'')])]);if(qs&&fl.length)$('#fb').k.value=fl[0].id;
 opts($('#fb').sp,cfg().sp.map(s=>[s.n,s.n]));
 const names=Object.fromEntries(cs.map(k=>[k.id,k.n]));
 $('#log').innerHTML=[...all('b'),...all('c')].sort((a,b)=>b.d.localeCompare(a.d)).slice(0,30).map(x=>`<div class="it"><div>${x.key=='b'?`<b>Bán ${E(x.sp)}</b> × ${+x.sl}, ${money(rev(x))}${x.kenh=='on'?' <span class="tag">'+(ST[x.tt]||'')+'</span>':''}<small>${vn(x.d)}, ${E(names[x.k]||'Khách lẻ')}</small>`:`<b>Chi ${E(x.l)}</b>, ${money(x.t)}<small>${vn(x.d)} ${E(x.note)}</small>`}</div><button data-ed="${x.m}|${x.key}|${x.id}">Sửa</button><button data-del="${x.m}|${x.key}|${x.id}">Xóa</button></div>`).join('');
 orders();report();if(!dirty)config();
}
function start(d,p){const x=day(d);if(p=='tuần')x.setDate(x.getDate()-(x.getDay()+6)%7);if(p=='tháng')x.setDate(1);if(p=='năm')x.setMonth(0,1);return iso(x)}
function shift(s,p,n){const x=day(s);if(p=='ngày')x.setDate(x.getDate()+n);if(p=='tuần')x.setDate(x.getDate()+7*n);if(p=='tháng')x.setMonth(x.getMonth()+n);if(p=='năm')x.setFullYear(x.getFullYear()+n);return iso(x)}
function report(){
 $('#per').innerHTML=['ngày','tuần','tháng','năm'].map(p=>`<button data-per="${p}" aria-current="${p==per}">Theo ${p}</button>`).join('');
 const B=sales(),C=all('c'),s0=start($('#at').value||today(),per);
 const sum=s=>{const e=shift(s,per,1),f=x=>x.d>=s&&x.d<e,b=B.filter(f),dt=b.reduce((a,x)=>a+rev(x),0),gv=b.reduce((a,x)=>a+cost(x),0),cp=C.filter(f).reduce((a,x)=>a+ +x.t,0);return{s,b,dt,gv,cp,l:dt-gv-cp}};
 const label=s=>per=='năm'?s.slice(0,4):per=='tháng'?s.slice(5,7)+'/'+s.slice(0,4):(per=='tuần'?'Tuần ':'')+vn(s);
 const c=sum(s0),by={};c.b.forEach(x=>{const o=by[x.sp]||(by[x.sp]=[0,0,0]);o[0]+=+x.sl;o[1]+=rev(x);o[2]+=rev(x)-cost(x)});
 const hist=[6,5,4,3,2,1,0].map(i=>sum(shift(s0,per,-i)));
 const V=r=>met=='dt'?r.dt:met=='ch'?r.gv+r.cp:r.l,top=Math.max(1,...hist.map(r=>Math.abs(V(r)))),LB=r=>per=='năm'?r.s.slice(0,4):per=='tháng'?'T'+ +r.s.slice(5,7):r.s.slice(8)+'/'+r.s.slice(5,7);
 const M=(t,n)=>{const v=show?fmt(n):'•••••• đ';return t==met?`<span class="hl">${v}</span>`:v},TH=(t,x)=>`<th class="${t==met?'hl':''}">${x}`,kn=o=>{const l=c.b.filter(x=>(x.kenh=='on')==o);return[l.length,l.reduce((a,x)=>a+rev(x),0),l.reduce((a,x)=>a+rev(x)-cost(x),0)]};
 const op=all('b').filter(x=>x.kenh=='on'&&['moi','dong','giao'].includes(x.tt)).length,MN={dt:'Doanh thu',ch:'Chi phí',l:'Lợi nhuận'},cv={dt:c.dt,ch:c.gv+c.cp,l:c.l};
 $('#rp').innerHTML=`<small>Chọn số liệu muốn xem, số liệu đó sẽ in đậm và chữ to hơn bên dưới:</small><div class="seg">${Object.entries(MN).map(([a,b])=>`<button data-met="${a}" aria-current="${a==met}">${b}</button>`).join('')}</div>
 <button id="eye" style="width:100%">${show?'🙈 Ẩn số tiền':'👁 Hiện số tiền'}</button>
 <div class="hero">${MN[met]} ${label(s0)}<div class="big ${show&&cv[met]<0?'late':''}">${show?fmt(cv[met]):'•••••• đ'}</div>${met=='l'?'Tỷ suất lợi nhuận: '+(show&&c.dt?Math.round(c.l/c.dt*100)+'%':'••'):''}</div>
 <div class="kpi"><div class="${met=='dt'?'sel':''}">Doanh thu<b>${show?fmt(c.dt):'••••••'}</b></div><div class="${met=='ch'?'sel':''}">Chi phí<b>${show?fmt(c.gv+c.cp):'••••••'}</b>${show?'Vốn + ship '+fmt(c.gv)+', khác '+fmt(c.cp):''}</div><div class="${met=='l'?'sel':''}">Lợi nhuận<b>${show?fmt(c.l):'••••••'}</b></div></div>
 <h2>Biểu đồ 7 kỳ gần đây: ${MN[met]}</h2>
 ${show?`<div class="bars">${hist.map(r=>`<div title="${label(r.s)}: ${fmt(V(r))}"><i class="${V(r)<0?'neg':''}" style="height:${Math.abs(V(r))/top*90}px"></i>${LB(r)}</div>`).join('')}</div>`:'<div class="empty">Đang ẩn. Bấm Hiện số tiền để xem.</div>'}
 <h2>Online và offline</h2><div class="w"><table><tr><th>Hình thức<th>Số đơn${TH('dt','Doanh thu')}${TH('l','Lợi nhuận')}</tr>${[['🛵 Online',kn(true)],['🏪 Offline',kn(false)]].map(([n,r])=>`<tr><td>${n}<td>${r[0]}<td>${M('dt',r[1])}<td>${M('l',r[2])}`).join('')}</table></div><p>Đơn online chưa giao xong: <b>${op}</b></p>
 <h2>Theo mặt hàng</h2><div class="w"><table><tr><th>Hàng<th>Số lượng${TH('dt','Doanh thu')}${TH('l','Lợi nhuận gộp')}</tr>${Object.entries(by).map(([n,o])=>`<tr><td>${E(n)}<td>${+o[0].toFixed(3)}<td>${M('dt',o[1])}<td>${M('l',o[2])}`).join('')}</table></div>
 <h2>So với các kỳ trước</h2><div class="w"><table><tr><th>Kỳ${TH('dt','Doanh thu')}${TH('ch','Chi phí')}${TH('l','Lợi nhuận')}</tr>${[0,1,2,3,4,5,6].map(i=>sum(shift(s0,per,-i))).map(r=>`<tr><td>${label(r.s)}<td>${M('dt',r.dt)}<td>${M('ch',r.gv+r.cp)}<td>${M('l',r.l)}`).join('')}</table></div>`;
}
function config(){
 draft=JSON.parse(JSON.stringify(cfg()));paint();
}
function paint(){
 const f=(list,i,k,t,type='text')=>`<label>${t}<input type="${type}" data-c="${list}|${i}|${k}" value="${E(draft[list][i][k])}"></label>`;
 $('#gs').innerHTML=draft.groups.map((g,i)=>`<div class="it g">${f('groups',i,'n','Tên nhóm')}${f('groups',i,'m','Mốc (ngày)')}${f('groups',i,'r','Lặp mỗi (ngày)','number')}${f('groups',i,'h','Gợi ý khi gọi')}<button data-rm="groups|${i}">Bỏ nhóm</button></div>`).join('');
 $('#ps').innerHTML=draft.sp.map((s,i)=>`<div class="it g">${f('sp',i,'n','Tên (đơn vị)')}${f('sp',i,'gb','Giá bán','number')}${f('sp',i,'gv','Giá vốn','number')}<button data-rm="sp|${i}">Bỏ hàng</button></div>`).join('');
}
function price(){const f=$('#fb'),s=cfg().sp.find(x=>x.n==f.sp.value);if(s){f.gb.value=s.gb;f.gv.value=s.gv}calcT()}
function tab(id){document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id==id));document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab==id))}
$('#nav').innerHTML=[['nhac','Nhắc việc','🔔'],['khach','Khách','👥'],['ban','Bán và chi','🧾'],['nf','Nhóm FB','📣'],['bc','Báo cáo','📈'],['ch','Cấu hình','⚙️']].map(([a,b,i])=>`<button data-tab="${a}"><span aria-hidden="true">${i}</span>${b}</button>`).join('');
const month=d=>'m_'+d.slice(0,7),led=id=>JSON.parse(JSON.stringify(docs[id]||{b:[],c:[]}));
let editing=null;
async function entry(e,key){e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),btn=f.querySelector('.p'),ed=editing&&editing.key==key?editing:null,o={...(ed?ed.old:{}),...v,id:ed?ed.id:uid()},id=month(o.d);
 btn.disabled=true;const m=led(id);m[key]=m[key]||[];const i=m[key].findIndex(x=>x.id==o.id);if(i<0)m[key].push(o);else m[key][i]=o;
 if(await save(id,m)){
  if(ed&&ed.m!=id){const om=led(ed.m);om[key]=(om[key]||[]).filter(x=>x.id!=ed.id);await save(ed.m,om)}
  if(ed)endEdit(f,key);else{const d=o.d;f.reset();f.d.value=d;if(key=='b'){delete f.tong.dataset.man;kenhUI();price()}}}
 btn.disabled=false}
function endEdit(f,key){editing=null;f.querySelector('[data-cancel]')?.remove();f.querySelector('.p').textContent=key=='b'?'Lưu đơn bán':'Lưu chi phí';f.reset();f.d.value=today();if(key=='b'){delete f.tong.dataset.man;kenhUI();price()}}
function startEdit(ref){const[m,key,id]=ref.split('|'),old=(docs[m]?.[key]||[]).find(x=>x.id==id);if(!old)return;
 const f=key=='b'?$('#fb'):$('#fc');editing={m,key,id,old:{...old}};tab('ban');
 if(key=='b'){$('#sk').value='';draw();f.kenh.value=old.kenh=='on'?'on':'off';kenhUI()}
 for(const[n,v]of Object.entries(old)){const el=f.elements[n];if(!el||n=='kenh')continue;if(el.tagName=='SELECT'&&![...el.options].some(o=>o.value==v))el.add(new Option(v,v));el.value=v}
 if(key=='b'){if(old.tong!==undefined&&old.tong!=='')f.tong.dataset.man=1;else{delete f.tong.dataset.man;calcT()}}
 const p=f.querySelector('.p');p.textContent='Cập nhật';if(!f.querySelector('[data-cancel]'))p.insertAdjacentHTML('afterend','<button type="button" data-cancel>Hủy sửa</button>');f.scrollIntoView()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.ed)startEdit(b.dataset.ed);if('cancel' in b.dataset){const f=b.closest('form');endEdit(f,f.id=='fb'?'b':'c')}});
$('#fb').onsubmit=e=>entry(e,'b');$('#fc').onsubmit=e=>entry(e,'c');$('#fb').sp.onchange=price;
$('#fk').onsubmit=async e=>{e.preventDefault();const go=e.submitter?.dataset.go,f=e.target,{id,...v}=Object.fromEntries(new FormData(f)),old=docs[id]||{tao:today()},nid=id||'k_'+uid();
 if(await save(nid,{...old,...v})){f.reset();f.elements.id.value='';window.scrollTo(0,0);if(go)order(nid)}};
$('#q').oninput=draw;$('#at').onchange=report;
document.addEventListener('input',e=>{const c=e.target.dataset.c;if(c){const[l,i,k]=c.split('|');draft[l][i][k]=e.target.value;dirty=true}});
$('#addg').onclick=()=>{draft.groups.push({id:uid(),n:'Nhóm mới',m:'',r:14,h:''});dirty=true;paint()};
$('#addp').onclick=()=>{draft.sp.push({n:'Hàng mới',gb:0,gv:0});dirty=true;paint()};
$('#savec').onclick=async()=>{if(await save('cfg',draft)){dirty=false;draw();price()}};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab)tab(d.tab);
 if(d.per){per=d.per;report()}
 if(d.done){who=d.done;$('#fcs').reset();$('#dc').showModal()}
 if(d.snooze)save(d.snooze,{...docs[d.snooze],hen:add(today(),1)});
 if(d.edit){const k=docs[d.edit],f=$('#fk');tab('khach');for(const n of['n','p','g','r','note','src','face','zl','dc'])f.elements[n].value=k[n]||'';f.elements.tt.value=k.tt||'mua';f.elements.kn.value=k.kn||'off';f.elements.id.value=d.edit;f.scrollIntoView()}
 if(d.rm){const[l,i]=d.rm.split('|');if(draft[l].length>1){draft[l].splice(i,1);dirty=true;paint()}}
 if(d.del){if(!d.sure){d.sure=1;b.textContent='Bấm lần nữa để xóa';return}const[m,key,id]=d.del.split('|'),v=led(m);v[key]=v[key].filter(x=>x.id!=id);save(m,v)}
});
$('#fg').onsubmit=async e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),l=[...fbs()],i=l.findIndex(g=>g.id==v.id);
 if(i<0)l.push({...v,id:uid()});else l[i]={...l[i],...v};
 if(await save('fbg',{list:l})){f.reset();f.elements.id.value=''}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.post)save('fbg',{list:fbs().map(g=>g.id==d.post?{...g,last:today(),posts:[...(g.posts||[]),today()].slice(-200)}:g)});
 if(d.eg){const g=fbs().find(x=>x.id==d.eg),f=$('#fg');for(const n of['id','n','url','r'])f.elements[n].value=g[n]||'';f.scrollIntoView()}
 if(d.rg){if(!d.sure){d.sure=1;b.textContent='Bấm lần nữa để xóa'}else save('fbg',{list:fbs().filter(g=>g.id!=d.rg)})}
});
const TPL=[
['Hỏi đánh giá','Chào {ten}, em bên Trại Ốc Mỹ Yên. Đợt ốc vừa rồi ăn thấy sao ạ? Có gì chưa ưng cứ nói em để em làm tốt hơn nha.'],
['Có đợt ốc mới','{ten} ơi, Trại Ốc Mỹ Yên mới có đợt ốc ngon lắm. Đặt sớm kẻo hết nha, cần bao nhiêu nhắn em giữ cho.'],
['Khách mới hỏi','Chào {ten}, bữa trước mình có hỏi bên Trại Ốc Mỹ Yên. Không biết mình còn quan tâm không, em gửi hình và giá cho mình tham khảo nha.'],
['Chủ quán đặt hàng','Chào {ten}, quán mình còn đủ hàng không ạ? Đợt này cần bao nhiêu để em chuẩn bị và giao đúng hẹn.'],
['Hỏi thăm con nuôi','Chào {ten}, mấy con bé nhà mình nuôi còn khỏe không ạ? Cần chỉ cách chăm thì cứ nhắn em nha.']].map(([t,c],i)=>({id:'t'+i,t,c}));
const tpls=()=>docs.tpl?.list||TPL;TPL.push({id:'p1',k:'dang',t:'Đăng bài có hàng mới',c:'🐌 TRẠI ỐC MỸ YÊN có hàng mới về!\nỐc tươi, béo, chắc thịt, bà con ăn là mê.\n📞 Nhắn tin hoặc gọi mình để đặt hàng, số lượng có hạn nha!'},{id:'p2',k:'dang',t:'Đăng bài dế, gà, cá',c:'Trại Ốc Mỹ Yên có ốc, dế, gà, cá nuôi sạch, giá tốt cho quán nhậu, quán ăn và nhà có trẻ nhỏ.\nCần gì nhắn mình tư vấn và báo giá nha bà con.'});const cur=m=>{const l=tpls().filter(x=>(x.k||'tin')==m);return l.length?l:TPL.filter(x=>(x.k||'tin')==m)};let td=[],tdirty=false,who;
function tplPaint(){$('#ts').innerHTML=td.map((x,i)=>`<div class="it g"><label>Tên mẫu<input data-t="${i}|t" value="${E(x.t)}"></label><label>Loại<select data-t="${i}|k"><option value="tin" ${(x.k||'tin')=='tin'?'selected':''}>Nhắn khách</option><option value="dang" ${x.k=='dang'?'selected':''}>Đăng nhóm</option></select></label><label>Nội dung<textarea rows="4" data-t="${i}|c">${E(x.c)}</textarea></label><button data-rt="${i}">Bỏ mẫu</button></div>`).join('')}
function tplView(){td=tpls().map(x=>({...x}));if(!td.some(x=>x.k=='dang'))td.push(...TPL.filter(x=>x.k=='dang').map(x=>({...x})));tplPaint()}
function fill(){const x=cur(mmode).find(t=>t.id==$('#ms').value);$('#mt').value=x?x.c.split('{ten}').join(who.n):'';$('#mn').textContent=''}
$('#ms').onchange=fill;$('#mx').onclick=()=>$('#dm').close();
$('#mc').onclick=async()=>{const t=$('#mt');let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){t.focus();t.select();ok=document.execCommand('copy')}$('#mn').textContent=ok?'Đã copy. Mở Zalo hoặc Facebook rồi dán.':'Chưa copy được, nhấn giữ vào chữ để copy.'};
document.addEventListener('input',e=>{const a=e.target.dataset.t;if(a){const[i,k]=a.split('|');td[i][k]=e.target.value;tdirty=true}});
$('#addt').onclick=()=>{td.push({id:uid(),k:'tin',t:'Mẫu mới',c:'Chào {ten}, '});tdirty=true;tplPaint()};
$('#savet').onclick=async()=>{if(await save('tpl',{list:td})){tdirty=false;draw()}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.rt&&td.length>1){td.splice(d.rt,1);tdirty=true;tplPaint()}
 if(d.msg){who=docs[d.msg];mmode='tin';opts($('#ms'),cur('tin').map(t=>[t.id,t.t]));if(who.tt=='tn'&&!all('b').some(x=>x.k==d.msg)&&tpls().some(t=>t.id=='t2'))$('#ms').value='t2';fill();$('#dm').showModal()}
});
function effect(){const money=n=>show?fmt(n):'•••••• đ';
 const w=+$('#win').value,B=sales(),rows=[];
 for(const k of cust()){const ls=(k.ls||[]).map(x=>({...x,g:grp(k).n,dt:0,don:0})).sort((a,b)=>a.d.localeCompare(b.d));
  for(const b of B.filter(x=>x.k==k.id)){const c=ls.filter(x=>x.d<=b.d&&add(x.d,w)>=b.d).pop();if(c){c.don++;c.dt+=rev(b)}}
  rows.push(...ls)}
 if(!rows.length){$('#hq').innerHTML='<div class="empty">Chưa có lần chăm sóc nào. Bấm "Đã chăm sóc" trên thẻ khách để ghi.</div>';return}
 const ok=rows.filter(x=>x.don).length,tb=(title,key)=>{const o={};rows.forEach(x=>{const r=o[x[key]]||(o[x[key]]=[0,0,0]);r[0]++;if(x.don)r[1]++;r[2]+=x.dt});return `<h2>${title}</h2><div class="w"><table><tr><th>${title.replace('Theo ','')}<th>Lần<th>Ra đơn<th>Tỷ lệ<th>Doanh thu</tr>${Object.entries(o).map(([n,r])=>`<tr><td>${E(n)}<td>${r[0]}<td>${r[1]}<td>${Math.round(r[1]/r[0]*100)}%<td>${money(r[2])}`).join('')}</table></div>`};
 $('#hq').innerHTML=`<div class="kpi"><div>Lần chăm sóc<b>${rows.length}</b></div><div>Ra đơn<b>${ok} (${Math.round(ok/rows.length*100)}%)</b></div><div>Doanh thu sau chăm sóc<b>${money(rows.reduce((a,x)=>a+x.dt,0))}</b></div></div>`+tb('Theo kênh','kenh')+tb('Theo nhóm khách','g');
}
function history(id){
 const k=docs[id],B=all('b').filter(x=>x.k==id),ev=[...B.map(b=>({d:b.d,h:`🧾 <b>${E(b.sp)}</b> × ${+b.sl}, ${money(rev(b))} ${b.kenh=='on'?'<span class="tag">'+(ST[b.tt]||'')+'</span>':''}`})),...(k.ls||[]).map(c=>({d:c.d,h:`💬 <b>${E(c.kenh)}</b>: ${E(c.kq)}<small>${E(c.note)}</small>`}))].sort((a,b)=>b.d.localeCompare(a.d));
 $('#hb').innerHTML=`<h2>${E(k.n)}</h2><p>${B.length} đơn, tổng ${money(B.filter(isOk).reduce((a,x)=>a+rev(x),0))}. ${(k.ls||[]).length} lần chăm sóc.</p>`+(ev.map(e=>`<div class="it"><div class="info"><small>${vn(e.d)}</small>${e.h}</div></div>`).join('')||'<div class="empty">Chưa có đơn hay lần chăm sóc nào.</div>');
 $('#dh').showModal();
}
$('#win').onchange=effect;
$('#fcs').onsubmit=async e=>{e.preventDefault();const go=e.submitter?.dataset.go,{hen,...k}=docs[who],v=Object.fromEntries(new FormData(e.target)),btn=e.target.querySelector('.p');btn.disabled=true;
 if(await save(who,{...k,cs:today(),ls:[...(k.ls||[]),{d:today(),...v}].slice(-300)})){$('#dc').close();if(go)order(who)}btn.disabled=false};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.hist)history(b.dataset.hist);
 if('close' in b.dataset)b.closest('dialog').close()});
const OKID=/^(k_|m_)[\w-]+$|^(cfg|fbg|tpl)$/;
function calcT(){const f=$('#fb');if(f.tong.dataset.man)return;f.tong.value=Math.round((+f.sl.value||0)*(+f.gb.value||0)+(+f.pt.value||0))||''}
function kenhUI(){const f=$('#fb'),on=f.kenh.value=='on';document.querySelectorAll('#fb [data-on]').forEach(l=>l.hidden=!on);f.tt.value=on?'moi':'xong'}
function order(id){tab('ban');$('#sk').value='';draw();const f=$('#fb'),k=docs[id];f.k.value=id;f.kenh.value=k?.kn=='on'?'on':'off';kenhUI();f.scrollIntoView()}
function orders(){const l=all('b').filter(x=>x.kenh=='on'&&['moi','dong','giao'].includes(x.tt)).sort((a,b)=>a.d.localeCompare(b.d));
 $('#od').innerHTML=l.map(x=>{const k=docs[x.k]||{};return `<div class="it"><div class="info"><b>${E(k.n||'Khách lẻ')}</b> ${E(k.p)}<small>${E(k.dc)}</small><small>${E(x.sp)} × ${+x.sl}, ${fmt(rev(x))}, ${vn(x.d)}</small></div><label>Trạng thái<select data-st="${x.m}|${x.id}">${Object.entries(ST).map(([a,b])=>`<option value="${a}" ${a==x.tt?'selected':''}>${b}</option>`).join('')}</select></label><label>Mã vận đơn<input data-mv="${x.m}|${x.id}" value="${E(x.mvd)}"></label></div>`}).join('')||'<div class="empty">Không có đơn online nào đang chờ giao.</div>'}
$('#sk').oninput=draw;$('#fb').kenh.onchange=kenhUI;
document.addEventListener('input',e=>{const t=e.target;if(t.form?.id!='fb')return;if(t.name=='tong'&&e.isTrusted){if(t.value)t.dataset.man=1;else delete t.dataset.man}if(['sl','gb','pt'].includes(t.name))calcT()});
document.addEventListener('change',e=>{const t=e.target,a=t.dataset.st||t.dataset.mv;if(!a)return;const[m,id]=a.split('|'),v=led(m);v.b=v.b.map(x=>x.id==id?{...x,...(t.dataset.st?{tt:t.value}:{mvd:t.value})}:x);save(m,v)});
let bkData=null;
$('#bkf').onchange=e=>{const f=e.target.files[0],n=$('#bn'),r=document.querySelector('[data-bkrestore]');bkData=null;r.hidden=true;if(!f)return;
 f.text().then(t=>{let j;try{j=JSON.parse(t)}catch(x){n.textContent='File này không đọc được.';return}
  const ids=Object.keys(j.docs||{}).filter(i=>OKID.test(i)&&j.docs[i]&&typeof j.docs[i]=='object');
  if(j.app!='trai-oc-my-yen'||!ids.length){n.textContent='Đây không phải file sao lưu của Trại Ốc Mỹ Yên.';return}
  bkData={ids,docs:j.docs};n.textContent='File sao lưu ngày '+vn(j.at)+': '+ids.filter(i=>i[0]=='k').length+' khách, '+ids.filter(i=>i[0]=='m').length+' tháng sổ bán hàng. Khôi phục sẽ ghi đè dữ liệu trùng.';r.hidden=false})};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,n=$('#bn');
 if(b.id=='eye'){show=!show;report();effect()}
 if(d.met){met=d.met;report()}
 if(d.order)order(d.order);
 if(d.resume)save(d.resume,{...docs[d.resume],stop:false});
 if(d.stop){if(!d.sure){d.sure=1;b.textContent='Chắc chưa? Bấm lần nữa';return}save(d.stop,{...docs[d.stop],stop:true})}
 if('cp' in d){who={n:''};mmode='dang';opts($('#ms'),cur('dang').map(x=>[x.id,x.t]));fill();$('#dm').showModal()}
 if('bkopen' in d){bkData=null;$('#bkf').value='';n.textContent='';document.querySelector('[data-bkrestore]').hidden=true;$('#dbk').showModal()}
 if('bksave' in d){try{n.textContent=await saveBackup(JSON.stringify({app:'trai-oc-my-yen',v:1,at:today(),docs}),'trai-oc-my-yen-'+today()+'.json');try{localStorage.setItem('bk',today())}catch(e){}}catch(x){n.textContent='Không lưu được: '+(x.message||x)}}
 if('bkrestore' in d&&bkData){if(!d.sure){d.sure=1;b.textContent='Sẽ ghi đè dữ liệu. Bấm lần nữa';return}
  delete d.sure;b.textContent='Khôi phục dữ liệu từ file';const{ids,docs:src}=bkData;if(!ready){n.textContent='Chưa kết nối kho dữ liệu.';return}
  let i=0;try{for(const id of ids){await col.doc(id).set(src[id]);docs[id]=src[id];n.textContent='Đang khôi phục '+(++i)+'/'+ids.length}}catch(x){n.textContent='Lỗi: '+(x.message||x.code)+'. Đã xong '+i+' mục.';return}
  draw();n.textContent='Xong, đã khôi phục '+ids.length+' mục.';b.hidden=true;bkData=null}
});
const hd=document.querySelector('header'),hz=$('#hz');function setHz(c){hd.classList.toggle('c',c);hz.textContent=c?'▾':'▴';hz.setAttribute('aria-expanded',String(!c));try{localStorage.setItem('hz',c?'1':'')}catch(e){}}
let c0=false;try{c0=!!localStorage.getItem('hz')}catch(e){}setHz(c0);hz.onclick=()=>setHz(!hd.classList.contains('c'));
$('#at').value=$('#fb').d.value=$('#fc').d.value=today();tab('nhac');draw();kenhUI();price();
let idb;
const idbOpen=()=>new Promise((ok,no)=>{const r=indexedDB.open('trai-oc-my-yen',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const idbAll=()=>new Promise((ok,no)=>{const o={},c=idb.transaction('docs').objectStore('docs').openCursor();c.onsuccess=()=>{const x=c.result;if(x){o[x.key]=x.value;x.continue()}else ok(o)};c.onerror=()=>no(c.error)});
(async()=>{try{idb=await idbOpen();col={doc:id=>({set:v=>new Promise((ok,no)=>{const t=idb.transaction('docs','readwrite');t.objectStore('docs').put(v,id);t.oncomplete=()=>ok();t.onerror=()=>no(t.error)})})};
 docs=await idbAll();ready=true;alert_('');try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}draw();price()}
 catch(e){alert_('Điện thoại không cho lưu dữ liệu. Hãy tắt chế độ ẩn danh rồi mở lại.')}
 if(!NATIVE&&'serviceWorker' in navigator&&location.protocol.indexOf('http')==0)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
