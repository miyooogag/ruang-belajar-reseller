// Flatten 4 bab -> 19 materi (subbab), isi tetap persis dari data.js
const lessons = [];
chapters.forEach(ch => ch.sections.forEach((s, i) => {
  lessons.push({
    id: ch.id + "-" + (i + 1),
    bab: ch.id,
    babTitle: ch.title,
    emoji: ch.emoji,
    title: s.title,
    items: s.items,
    note: ch.note,
    preview: s.items.map(x => x[0]).join(" • ")
  });
}));
const totalPoin = lessons.reduce((n, l) => n + l.items.length, 0);
let done = new Set(JSON.parse(localStorage.getItem("rbrDone") || "[]"));
let filterBab = "semua";
let current = null;

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function saveDone(){ localStorage.setItem("rbrDone", JSON.stringify([...done])); }
function syncStats(){
  $("statBab").textContent = chapters.length;
  $("statMateri").textContent = lessons.length;
  $("statPoin").textContent = totalPoin;
  $("statDone").textContent = done.size;
  $("topProgress").textContent = done.size + "/" + lessons.length + " selesai";
  $("progressBar").style.width = (done.size / lessons.length * 100) + "%";
  const next = lessons.find(l => !done.has(l.id));
  $("continueBtn").textContent = next ? "Lanjut belajar: " + next.title + " →" : "Semua materi selesai 🎉";
}
function renderChips(){
  const chips = [{id:"semua",label:"Semua materi"}, ...chapters.map(c => ({id:c.id,label:"Bab "+c.id}))];
  $("chips").innerHTML = chips.map(c =>
    `<button type="button" class="chip ${filterBab===c.id?"active":""}" data-bab="${c.id}">${esc(c.label)}</button>`).join("");
  $("chips").querySelectorAll("button").forEach(b => b.onclick = () => { filterBab = b.dataset.bab; renderChips(); renderList(); });
}
function renderList(){
  const q = $("searchInput").value.trim().toLowerCase();
  const found = lessons.filter(l =>
    (filterBab === "semua" || l.bab === filterBab) &&
    (!q || (l.babTitle+" "+l.title+" "+l.items.flat().join(" ")).toLowerCase().includes(q)));
  $("resultCount").textContent = found.length + " materi ditemukan";
  if (!found.length){ $("list").innerHTML = `<div class="empty">🔎<br><b>Materi belum ditemukan</b><br>Coba kata kunci lain, ya.</div>`; return; }
  let html = "", lastBab = "";
  found.forEach(l => {
    if (l.bab !== lastBab){
      const ch = chapters.find(c => c.id === l.bab);
      html += `<h2 class="bab-title">${ch.emoji} Bab ${ch.id} — ${esc(ch.title)}</h2><p class="bab-sub">${esc(ch.subtitle)}</p>`;
      lastBab = l.bab;
    }
    const n = lessons.indexOf(l) + 1;
    html += `<button type="button" class="card" data-open="${l.id}">
      <span class="num">${n}</span>
      <span><h3>${esc(l.title)}</h3><p>${esc(l.preview)}</p></span>
      <span class="badge ${done.has(l.id)?"done":""}">${done.has(l.id)?"✓ Selesai":l.items.length+" poin"}</span>
    </button>`;
  });
  $("list").innerHTML = html;
  $("list").querySelectorAll("[data-open]").forEach(b => b.onclick = () => openLesson(b.dataset.open));
}
function lessonText(l){
  return `BAB ${l.bab} — ${l.babTitle}\n${l.title}\n\n` +
    l.items.map(([a,b]) => "• " + a + ": " + b).join("\n") +
    `\n\nCATATAN: ${l.note}`;
}
function openLesson(id){
  current = lessons.find(l => l.id === id);
  const idx = lessons.indexOf(current);
  $("dashboard").hidden = true;
  $("detail").hidden = false;
  $("detail").innerHTML = `
    <button type="button" class="back" id="backBtn">← Semua materi</button>
    <article class="detail-card">
      <span class="eyebrow">BAB ${current.bab} • MATERI ${idx+1} DARI ${lessons.length}</span>
      <h1>${current.emoji} ${esc(current.title)}</h1>
      <p class="sub">${esc(current.babTitle)}</p>
      ${current.items.map(([a,b]) => `<section class="item"><b>${esc(a)}</b><p>${esc(b)}</p></section>`).join("")}
      <div class="note"><b>✦ Catatan:</b> ${esc(current.note)}</div>
      <div class="actions">
        <button type="button" id="copyBtn">📋 Salin materi</button>
        <button type="button" id="doneBtn" class="done-btn ${done.has(current.id)?"is-done":""}">${done.has(current.id)?"✓ Sudah selesai":"Tandai selesai"}</button>
      </div>
      <div class="navrow">
        <button type="button" id="prevBtn" ${idx===0?"disabled":""}>← Sebelumnya</button>
        <button type="button" id="nextBtn" ${idx===lessons.length-1?"disabled":""}>Berikutnya →</button>
      </div>
    </article>`;
  window.scrollTo({top:0});
  $("backBtn").onclick = goHome;
  $("prevBtn").onclick = () => openLesson(lessons[idx-1].id);
  $("nextBtn").onclick = () => openLesson(lessons[idx+1].id);
  $("doneBtn").onclick = () => {
    done.has(current.id) ? done.delete(current.id) : done.add(current.id);
    saveDone(); syncStats(); openLesson(current.id);
  };
  $("copyBtn").onclick = async () => {
    try { await navigator.clipboard.writeText(lessonText(current)); }
    catch(e){ window.prompt("Salin materi berikut:", lessonText(current)); return; }
    $("toast").hidden = false;
    setTimeout(() => $("toast").hidden = true, 1800);
  };
}
function goHome(){
  $("detail").hidden = true;
  $("dashboard").hidden = false;
  syncStats(); renderList();
  window.scrollTo({top:0});
}
$("homeBtn").onclick = goHome;
$("searchInput").addEventListener("input", renderList);
$("continueBtn").onclick = () => {
  const next = lessons.find(l => !done.has(l.id)) || lessons[0];
  openLesson(next.id);
};
syncStats(); renderChips(); renderList();
