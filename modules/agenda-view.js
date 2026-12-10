export function buildAgendaListHTML(agenda, esc){
  if(!Array.isArray(agenda) || !agenda.length){
    return '<p class="hint">أجندتك لسه فاضية.</p>';
  }
  return agenda.map((a, i) =>
    `<div class="list-item"><span style="font-size:1rem;flex:none">📌</span><div style="flex:1 1 auto;min-width:0"><span class="dname">${esc(a.title)}</span><span class="dmeta">${esc(a.date || "بدون تاريخ")} ${esc(a.time || "")}${a.note ? " — " + esc(a.note) : ""}</span></div>` +
    `<button class="iconbtn" type="button" data-agenda-del="${i}" aria-label="حذف موعد ${esc(a.title)}">🗑</button></div>`
  ).join("");
}
