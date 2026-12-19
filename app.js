const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('rbr_'+k))??d}catch{return d}},set(k,v){localStorage.setItem('rbr_'+k,JSON.stringify(v))}};
let S={done:store.get('done',{}),book:store.get('book',{}),notes:store.get('notes',{}),xp:store.get('xp',0),scores:store.get('scores',[]),history:store.get('history',[]),tasks:store.get('tasks',null),forum:store.get('forum',[]),custom:store.get('custom',[]),ann:store.get('ann','Selamat belajar. Selesaikan 1 materi hari ini.'),dark:store.get('dark',false),minutes:store.get('minutes',0),name:store.get('name','Murid'),quizCustom:store.get('quizCustom',[])};
if(!S.tasks)S.tasks=[{t:'Selesaikan Bab 01',done:false},{t:'Kerjakan kuis istilah',done:false},{t:'Buat catatan 3 istilah penting',done:false}];
const allChapters=()=>[...chapters,...S.custom];
const lessons=()=>allChapters().flatMap(c=>c.sections.map((s,i)=>({id:c.id+'-'+i,chap:c,sec:s,title:s.title})));
const save=()=>{for(const k of['done','book','notes','xp','scores','history','tasks','forum','custom','ann','dark','minutes','name','quizCustom'])store.set(k,S[k]);badge()};
const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;setTimeout(()=>t.hidden=true,2200)};
const level=()=>Math.floor(S.xp/100)+1;
function badge(){$('#xpBadge').textContent=`Level ${level()} · ${S.xp} XP`;document.body.classList.toggle('dark',S.dark)}
const NAV=[['dashboard','Dashboard'],['modul','Modul'],['video','Video'],['kuis','Kuis'],['tugas','Tugas'],['flash','Flashcards'],['tutor','AI Tutor'],['focus','Focus Mode'],['statistik','Statistik'],['leaderboard','Leaderboard'],['kalender','Kalender'],['forum','Forum'],['catatan','Catatan'],['glosarium','Glosarium'],['ujian','Simulasi Ujian'],['sertifikat','Sertifikat'],['admin','Panel Admin']];
let page='dashboard',cur=null,flashI=0,flashFlip=false,quiz=null,exam=null,timer=null;
function nav(){$('#side').innerHTML=NAV.map(n=>`<button class="${page===n[0]?'on':''}" data-go="${n[0]}">${n[1]}</button>`).join('');
$('#bottom').innerHTML=[NAV[0],NAV[1],NAV[3],NAV[5],NAV[8]].map(n=>`<button class="${page===n[0]?'on':''}" data-go="${n[0]}">${n[1]}</button>`).join('')}
function go(p){page=p;nav();render();scrollTo(0,0)}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)go(g.dataset.go)});
$('#darkBtn').onclick=()=>{S.dark=!S.dark;save()};
$('#globalSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){page='search';nav();render(e.target.value)}});
const pct=()=>{const l=lessons();return l.length?Math.round(l.filter(x=>S.done[x.id]).length/l.length*100):0};
function addXP(n,why){S.xp+=n;S.history.unshift({t:new Date().toLocaleString('id-ID'),why,xp:n});save()}
function render(q=''){const m=$('#main');badge();
if(page==='dashboard'){const l=lessons(),last=S.history[0],open=S.tasks.filter(t=>!t.done);
m.innerHTML=`<h1>Dashboard Murid</h1><p class="muted">${esc(S.ann)}</p>
<div class="grid"><div class="card"><span class="muted">Progress</span><br><b class="big">${pct()}%</b><div class="bar"><i style="width:${pct()}%"></i></div></div>
<div class="card"><span class="muted">XP & Level</span><br><b class="big">Lv ${level()}</b><p>${S.xp} XP</p></div>
<div class="card"><span class="muted">Target harian</span><br><b class="big">1 materi</b><p>${l.some(x=>S.done[x.id])?'Sudah mulai, lanjutkan.':'Mulai materi pertama.'}</p></div>
<div class="card"><span class="muted">Tugas belum selesai</span><br><b class="big">${open.length}</b></div></div>
<div class="card"><h2>Materi terakhir</h2><p>${last?esc(last.why)+' · '+esc(last.t):'Belum ada aktivitas.'}</p><button class="btn" data-go="modul">Lanjut belajar</button></div>
<div class="card" style="margin-top:14px"><h2>Progress per bab</h2>${allChapters().map(c=>{const ls=l.filter(x=>x.chap.id===c.id),d=ls.filter(x=>S.done[x.id]).length;return `<div class="row between"><span>Bab ${c.id} — ${esc(c.title)}</span><b>${d}/${ls.length}</b></div><div class="bar"><i style="width:${ls.length?d/ls.length*100:0}%"></i></div>`}).join('')}</div>
<div class="card" style="margin-top:14px"><h2>Riwayat</h2>${S.history.slice(0,8).map(h=>`<div class="item"><span>${esc(h.why)}</span><span class="pill">+${h.xp} XP</span></div>`).join('')||'<p class="muted">Belum ada.</p>'}</div>`}
else if(page==='modul'||page==='search'){let l=lessons();if(q){const s=q.toLowerCase();l=l.filter(x=>(x.chap.title+x.title+JSON.stringify(x.sec.items)).toLowerCase().includes(s))}
m.innerHTML=`<h1>${page==='search'?'Hasil pencarian: '+esc(q):'Modul Pembelajaran'}</h1><p class="muted">${l.length} materi · ${allChapters().length} bab</p>`+
allChapters().map(c=>{const ls=l.filter(x=>x.chap.id===c.id);if(!ls.length)return'';return `<div class="card" style="margin:12px 0"><span class="pill">Bab ${c.id}</span><h2>${esc(c.title)}</h2><p class="muted">${esc(c.subtitle||'')}</p>${ls.map(x=>`<div class="item" onclick="openLesson('${x.id}')"><span>${S.done[x.id]?'✓':'○'} ${esc(x.title)}</span><span>${S.book[x.id]?'★':''}</span></div>`).join('')}</div>`}).join('')}
else if(page==='lesson'&&cur){const x=cur,ls=lessons(),i=ls.findIndex(y=>y.id===x.id);
m.innerHTML=`<button class="btn ghost small" data-go="modul">← Modul</button><div class="card" style="margin-top:12px"><span class="pill">Bab ${x.chap.id}</span><h1>${esc(x.title)}</h1><p class="muted">${esc(x.chap.title)}</p>
${x.sec.items.map(it=>`<h3>${esc(it[0])}</h3><p>${esc(it[1])}</p>`).join('')}<p class="muted">${esc(x.chap.note||'')}</p>
<div class="row"><button class="btn" onclick="toggleDone('${x.id}')">${S.done[x.id]?'Sudah selesai ✓':'Tandai selesai (+20 XP)'}</button>
<button class="btn ghost" onclick="toggleBook('${x.id}')">${S.book[x.id]?'★ Bookmark':'☆ Bookmark'}</button>
<button class="btn ghost" onclick="copyLesson('${x.id}')">Salin materi</button></div>
<h3>Catatan pribadi</h3><textarea id="note" placeholder="Tulis catatan…">${esc(S.notes[x.id]||'')}</textarea><button class="btn small" onclick="saveNote('${x.id}')">Simpan catatan</button>
<div class="row between" style="margin-top:16px">${i>0?`<button class="btn ghost" onclick="openLesson('${ls[i-1].id}')">← Sebelumnya</button>`:'<span></span>'}${i<ls.length-1?`<button class="btn" onclick="openLesson('${ls[i+1].id}')">Berikutnya →</button>`:''}</div></div>`}
else if(page==='video'){m.innerHTML=`<h1>Video Pembelajaran</h1><div class="card"><h2>App Premium — Modul Profesional</h2><video controls preload="metadata" src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"></video><p class="muted">Video contoh pemutar. Materi teks lengkap ada di Modul.</p><button class="btn" data-go="modul">Buka materi teks</button></div>`}
else if(page==='kuis'||page==='ujian'){renderQuiz(m,page==='ujian')}
else if(page==='tugas'){m.innerHTML=`<h1>Tugas</h1><div class="card">${S.tasks.map((t,i)=>`<div class="item"><label><input type="checkbox" ${t.done?'checked':''} onchange="toggleTask(${i})"> ${esc(t.t)}</label></div>`).join('')}
<div class="row"><input id="newTask" placeholder="Tugas baru" style="flex:1"><button class="btn" onclick="addTask()">Tambah</button></div></div>`}
else if(page==='flash'){const cards=allChapters().flatMap(c=>c.sections.flatMap(s=>s.items));const c=cards[flashI%cards.length];
m.innerHTML=`<h1>Flashcards Istilah</h1><div class="card flash" onclick="flashFlip=!flashFlip;render()">${flashFlip?esc(c[1]):esc(c[0])}</div><p class="muted">Tap kartu untuk membalik · ${flashI%cards.length+1}/${cards.length}</p><div class="row"><button class="btn ghost" onclick="flashI--;flashFlip=false;render()">←</button><button class="btn" onclick="flashI++;flashFlip=false;render()">Berikutnya →</button></div>`}
else if(page==='tutor'){m.innerHTML=`<h1>AI Tutor</h1><div class="card"><p class="muted">Tanya istilah reseller, jawaban diambil dari materi.</p><div class="row"><input id="tq" placeholder="Contoh: apa itu sharing?" style="flex:1"><button class="btn" onclick="askTutor()">Tanya</button></div><div id="ta" style="margin-top:14px"></div></div>`}
else if(page==='focus'){m.innerHTML=`<h1>Focus Mode</h1><div class="card" style="text-align:center"><b class="big" id="clock" style="font-size:56px">25:00</b><div class="row" style="justify-content:center"><button class="btn" onclick="startFocus(25)">25 menit</button><button class="btn ghost" onclick="startFocus(10)">10 menit</button><button class="btn ghost" onclick="clearInterval(timer)">Berhenti</button></div></div>`}
else if(page==='statistik'){const avg=S.scores.length?Math.round(S.scores.reduce((a,b)=>a+b,0)/S.scores.length):0;
m.innerHTML=`<h1>Statistik Belajar</h1><div class="grid"><div class="card">Selesai<br><b class="big">${pct()}%</b></div><div class="card">Waktu belajar<br><b class="big">${S.minutes} mnt</b></div><div class="card">Rata-rata nilai<br><b class="big">${avg}</b></div><div class="card">XP<br><b class="big">${S.xp}</b></div></div>
<div class="card"><h2>Grafik progress bab</h2>${allChapters().map(c=>{const ls=lessons().filter(x=>x.chap.id===c.id),d=ls.filter(x=>S.done[x.id]).length,p=ls.length?d/ls.length*100:0;return `<p>Bab ${c.id}</p><div class="bar"><i style="width:${p}%"></i></div>`}).join('')}</div>`}
else if(page==='leaderboard'){const rows=[['Kamu',S.xp],['Reseller A',240],['Reseller B',180],['Reseller C',120]].sort((a,b)=>b[1]-a[1]);
m.innerHTML=`<h1>Leaderboard</h1><div class="card"><table><tr><th>#</th><th>Nama</th><th>XP</th></tr>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table></div>`}
else if(page==='kalender'){const d=new Date(),y=d.getFullYear(),mo=d.getMonth(),days=new Date(y,mo+1,0).getDate();
m.innerHTML=`<h1>Kalender</h1><div class="card"><h2>${d.toLocaleDateString('id-ID',{month:'long',year:'numeric'})}</h2><div class="cal">${Array.from({length:days},(_,i)=>`<div class="${i+1===d.getDate()?'today':''}">${i+1}</div>`).join('')}</div></div>`}
else if(page==='forum'){m.innerHTML=`<h1>Forum Diskusi</h1><div class="card"><textarea id="fp" placeholder="Tulis diskusi…"></textarea><button class="btn" onclick="postForum()">Posting</button>${S.forum.map(f=>`<div class="item"><span>${esc(f.t)}</span><span class="muted">${esc(f.at)}</span></div>`).join('')}</div>`}
else if(page==='catatan'){m.innerHTML=`<h1>Catatan Pribadi</h1><div class="card">${Object.entries(S.notes).filter(([,v])=>v).map(([k,v])=>`<div class="item"><span>${esc(k)}: ${esc(v)}</span></div>`).join('')||'<p class="muted">Belum ada catatan. Buka materi lalu tulis catatan.</p>'}</div>`}
else if(page==='glosarium'){const items=allChapters().flatMap(c=>c.sections.flatMap(s=>s.items));
m.innerHTML=`<h1>Glosarium</h1><div class="card">${items.map(i=>`<div class="item"><b>${esc(i[0])}</b><span>${esc(i[1])}</span></div>`).join('')}</div>`}
else if(page==='sertifikat'){m.innerHTML=`<h1>Sertifikat Digital</h1><div class="card cert"><p>SERTIFIKAT PENYELESAIAN</p><h2>${esc(S.name)}</h2><p>Progress modul ${pct()}% · Level ${level()} · ${S.xp} XP</p><div class="row" style="justify-content:center"><input id="certName" value="${esc(S.name)}"><button class="btn" onclick="S.name=document.getElementById('certName').value;save();render()">Simpan nama</button><button class="btn ghost" onclick="print()">Cetak</button></div></div>`}
else if(page==='admin'){m.innerHTML=`<h1>Panel Admin / Guru</h1><div class="card"><h2>Pengumuman</h2><textarea id="ann">${esc(S.ann)}</textarea><button class="btn" onclick="S.ann=document.getElementById('ann').value;save();toast('Pengumuman disimpan')">Simpan</button></div>
<div class="card" style="margin-top:14px"><h2>Tambah / edit modul</h2><input id="mt" placeholder="Judul bab" style="width:100%"><br><br><input id="ms" placeholder="Judul subbab" style="width:100%"><br><br><textarea id="mc" placeholder="Isi materi (format: Istilah | Penjelasan, satu per baris)"></textarea><button class="btn" onclick="addModule()">Tambah modul</button>
${S.custom.map((c,i)=>`<div class="item"><span>${esc(c.title)}</span><button class="btn ghost small" onclick="S.custom.splice(${i},1);save();render()">Hapus</button></div>`).join('')}</div>
<div class="card" style="margin-top:14px"><h2>Buat kuis</h2><input id="qq" placeholder="Pertanyaan" style="width:100%"><br><br><input id="qo" placeholder="Pilihan, pisahkan koma" style="width:100%"><br><br><input id="qa" placeholder="Jawaban benar (persis)" style="width:100%"><br><br><button class="btn" onclick="addQuiz()">Tambah kuis</button></div>`}
}
window.openLesson=id=>{cur=lessons().find(x=>x.id===id);page='lesson';nav();render()};
window.toggleDone=id=>{if(!S.done[id]){S.done[id]=true;addXP(20,'Selesai materi '+cur.title)}else delete S.done[id];save();render()};
window.toggleBook=id=>{S.book[id]=!S.book[id];save();render()};
window.copyLesson=async id=>{const x=lessons().find(y=>y.id===id);await navigator.clipboard.writeText(x.title+'\n'+x.sec.items.map(i=>i[0]+': '+i[1]).join('\n'));toast('Materi berhasil disalin!')};
window.saveNote=id=>{S.notes[id]=$('#note').value;save();toast('Catatan disimpan')};
window.toggleTask=i=>{S.tasks[i].done=!S.tasks[i].done;if(S.tasks[i].done)addXP(10,'Tugas: '+S.tasks[i].t);save();render()};
window.addTask=()=>{const v=$('#newTask').value.trim();if(v){S.tasks.push({t:v,done:false});save();render()}};
window.postForum=()=>{const v=$('#fp').value.trim();if(v){S.forum.unshift({t:v,at:new Date().toLocaleDateString('id-ID')});save();render()}};
window.askTutor=()=>{const q=$('#tq').value.toLowerCase();const items=allChapters().flatMap(c=>c.sections.flatMap(s=>s.items));
const hit=items.find(i=>q.includes(i[0].toLowerCase().split('/')[0].trim()))||items.find(i=>(i[0]+i[1]).toLowerCase().split(/\W+/).some(w=>w.length>3&&q.includes(w)));
$('#ta').innerHTML=hit?`<b>${esc(hit[0])}</b><p>${esc(hit[1])}</p>`:'<p>Belum ketemu di materi. Coba tanya istilah seperti sharing, private, refill, atau garansi.</p>'};
window.startFocus=min=>{clearInterval(timer);let s=min*60;timer=setInterval(()=>{s--;const el=$('#clock');if(!el)return clearInterval(timer);el.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(s<=0){clearInterval(timer);S.minutes+=min;addXP(15,'Focus '+min+' menit');toast('Focus selesai +15 XP')}},1000)};
window.addModule=()=>{const t=$('#mt').value.trim(),s=$('#ms').value.trim()||'Materi',items=$('#mc').value.split('\n').filter(Boolean).map(l=>{const[a,...b]=l.split('|');return[a.trim(),b.join('|').trim()]});
if(t&&items.length){S.custom.push({id:'C'+Date.now(),title:t,subtitle:'Modul tambahan admin',sections:[{title:s,items}],note:''});save();render();toast('Modul ditambah')}};
window.addQuiz=()=>{const q=$('#qq').value.trim(),o=$('#qo').value.split(',').map(x=>x.trim()).filter(Boolean),a=$('#qa').value.trim();
if(q&&o.length>1&&a){S.quizCustom.push({q,o,a,why:'Jawaban benar: '+a});save();toast('Kuis ditambah')}};
const QUIZ=[
{q:'1P1U artinya?',o:['1 profil 1 orang','1 profil 2 orang','Akun banyak orang'],a:'1 profil 1 orang',why:'1P1U = satu profil satu pengguna.'},
{q:'Sharing bisa dipakai berapa perangkat?',o:['1','5–10','100'],a:'5–10',why:'Sesuai materi, sharing bisa 5–10 perangkat.'},
{q:'FW / Fullgar artinya?',o:['No garansi','Full garansi','Back free'],a:'Full garansi',why:'FW = Full Warranty.'},
{q:'Acc seller berasal dari?',o:['Pembeli','Owner/penjual','Google'],a:'Owner/penjual',why:'Acc seller disediakan seller.'},
{q:'Refill 30 Days diajukan dalam?',o:['30 hari','365 hari','Selamanya'],a:'30 hari',why:'Maksimal 30 hari setelah order, 1 kali.'},
{q:'Viu Basic maksimal login?',o:['2 perangkat','5 perangkat','10 perangkat'],a:'2 perangkat',why:'Basic maksimal 2 perangkat.'}];
function renderQuiz(m,isExam){const qs=[...QUIZ,...S.quizCustom];
if(!quiz||quiz.exam!==isExam)quiz={i:0,score:0,exam:isExam,left:qs.length*60,answered:false};
if(quiz.i>=qs.length){const score=Math.round(quiz.score/qs.length*100);if(!quiz.saved){S.scores.push(score);addXP(30,'Kuis selesai nilai '+score);quiz.saved=true;save()}
m.innerHTML=`<h1>${isExam?'Simulasi Ujian':'Kuis'} Selesai</h1><div class="card"><b class="big">${score}</b><p>Benar ${quiz.score} dari ${qs.length}</p><button class="btn" onclick="quiz=null;render()">Ulangi</button></div>`;return}
const q=qs[quiz.i];
m.innerHTML=`<h1>${isExam?'Simulasi Ujian':'Kuis Interaktif'}</h1><p class="muted">Soal ${quiz.i+1}/${qs.length}${isExam?' · sisa waktu <b id="examClock">'+Math.floor(quiz.left/60)+':'+String(quiz.left%60).padStart(2,'0')+'</b>':''}</p>
<div class="card"><h2>${esc(q.q)}</h2>${q.o.map(o=>`<button class="opt" onclick="answerQuiz(this,'${esc(o).replace(/'/g,"\\'")}')">${esc(o)}</button>`).join('')}<div id="why"></div></div>`;
if(isExam&&!quiz.ticking){quiz.ticking=true;timer=setInterval(()=>{quiz.left--;const el=$('#examClock');if(el)el.textContent=Math.floor(quiz.left/60)+':'+String(quiz.left%60).padStart(2,'0');if(quiz.left<=0){clearInterval(timer);quiz.i=qs.length;render()}},1000)}}
window.answerQuiz=(btn,val)=>{const qs=[...QUIZ,...S.quizCustom],q=qs[quiz.i];if(quiz.answered)return;quiz.answered=true;
const ok=val===q.a;if(ok)quiz.score++;btn.classList.add(ok?'right':'wrong');
$('#why').innerHTML=`<p>${ok?'Benar.':'Belum tepat.'} ${esc(q.why)}</p><button class="btn" onclick="quiz.i++;quiz.answered=false;render()">Lanjut</button>`};
nav();render();
