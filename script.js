/* =============================================
   StudyTrack · script.js
   Original: Nav, Lessons, Practice, Quiz
   Added:    Subject scores, localStorage, modal
   ============================================= */

// ── ORIGINAL DATA ─────────────────────────────

const LESSONS = [
  { icon:"📋", title:"SELECT & FROM",        desc:"Retrieve data from a table using the SELECT statement.",         time:"5 min",  status:"done",    pct:100 },
  { icon:"🔍", title:"WHERE Clause",          desc:"Filter rows using conditions in your SQL query.",               time:"6 min",  status:"done",    pct:100 },
  { icon:"🔗", title:"JOIN Tables",           desc:"Combine rows from multiple tables using JOIN.",                 time:"8 min",  status:"active",  pct:45  },
  { icon:"📊", title:"Aggregate Functions",   desc:"Use COUNT, SUM, AVG, MAX, MIN on groups of rows.",             time:"7 min",  status:"locked",  pct:0   },
  { icon:"🗂️", title:"ORDER BY & LIMIT",      desc:"Sort your results and limit how many rows are returned.",      time:"5 min",  status:"locked",  pct:0   },
  { icon:"➕", title:"INSERT Data",           desc:"Add new rows to a table with INSERT INTO.",                     time:"5 min",  status:"locked",  pct:0   },
  { icon:"✏️", title:"UPDATE Records",        desc:"Modify existing rows in a table safely.",                      time:"5 min",  status:"locked",  pct:0   },
  { icon:"🗑️", title:"DELETE Rows",           desc:"Remove rows from a table — always use WHERE!",                 time:"4 min",  status:"locked",  pct:0   },
  { icon:"🏗️", title:"CREATE TABLE",          desc:"Define a table structure with columns and data types.",        time:"7 min",  status:"locked",  pct:0   },
  { icon:"🔑", title:"Primary & Foreign Keys",desc:"Link tables together and enforce data integrity.",             time:"8 min",  status:"locked",  pct:0   },
];

const QUIZ = [
  { q:"Which SQL keyword retrieves data from a table?",
    opts:["INSERT","UPDATE","SELECT","DELETE"], ans:2,
    explain:"SELECT is used to read data from one or more tables." },
  { q:"Which clause filters rows in a SELECT statement?",
    opts:["HAVING","FILTER","WHERE","LIMIT"], ans:2,
    explain:"WHERE filters rows based on a condition before aggregation." },
  { q:"What does ORDER BY name DESC do?",
    opts:["Sort A-Z","Sort Z-A","Sort by number","Group rows"], ans:1,
    explain:"DESC sorts in descending order (Z to A, or highest to lowest)." },
  { q:"Which function counts the total number of rows?",
    opts:["SUM()","TOTAL()","COUNT()","NUM()"], ans:2,
    explain:"COUNT(*) returns the number of rows that match the query." },
  { q:"What does a JOIN do?",
    opts:["Deletes duplicates","Merges tables permanently","Combines rows from two tables based on a key","Creates a backup"], ans:2,
    explain:"JOIN links rows from multiple tables using a shared column like user_id." },
];

const DB = {
  users:[
    {id:1,name:"Alice",  email:"alice@mail.com",  age:28},
    {id:2,name:"Bob",    email:"bob@mail.com",    age:35},
    {id:3,name:"Charlie",email:"charlie@mail.com",age:22},
    {id:4,name:"Diana",  email:"diana@mail.com",  age:31},
  ],
  orders:[
    {id:1,user_id:1,product:"Laptop",    amount:999},
    {id:2,user_id:2,product:"Phone",     amount:549},
    {id:3,user_id:1,product:"Headphones",amount:199},
    {id:4,user_id:3,product:"Monitor",   amount:329},
    {id:5,user_id:4,product:"Keyboard",  amount:89 },
    {id:6,user_id:2,product:"Webcam",    amount:79 },
  ]
};

const HINTS = [
  {label:"SELECT *",    q:"SELECT * FROM users;"},
  {label:"WHERE",       q:"SELECT * FROM users WHERE age > 25;"},
  {label:"JOIN",        q:"SELECT u.name, o.product, o.amount\nFROM users u\nJOIN orders o ON u.id = o.user_id;"},
  {label:"ORDER BY",    q:"SELECT * FROM orders ORDER BY amount DESC;"},
  {label:"COUNT",       q:"SELECT COUNT(*) AS total FROM orders;"},
  {label:"SUM",         q:"SELECT SUM(amount) AS total_revenue FROM orders;"},
  {label:"LIMIT",       q:"SELECT * FROM users ORDER BY age DESC LIMIT 2;"},
];

// ── ORIGINAL: NAVIGATION ──────────────────────

function initNav() {
  document.querySelectorAll(".nav-item[data-page], .card-link[data-page]").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      navigateTo(el.dataset.page);
    });
  });
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");
  const menuBtn = document.getElementById("menu-btn");
  menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
    overlay.classList.toggle("show");
  });
  overlay.addEventListener("click", () => {
    sidebar.classList.remove("open");
    overlay.classList.remove("show");
  });
}

function navigateTo(page) {
  document.querySelectorAll(".nav-item").forEach(n => {
    n.classList.toggle("active", n.dataset.page === page);
  });
  document.querySelectorAll(".page").forEach(p => {
    p.classList.toggle("active", p.id === "page-" + page);
  });
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("overlay").classList.remove("show");
}

// ── ORIGINAL: LESSONS ─────────────────────────

function buildLessons() {
  const grid  = document.getElementById("lesson-grid");
  const input = document.getElementById("lesson-search");
  if (!grid) return;
  render(LESSONS);
  input.addEventListener("input", () => {
    const q = input.value.toLowerCase();
    render(LESSONS.filter(l => l.title.toLowerCase().includes(q) || l.desc.toLowerCase().includes(q)));
  });

  function render(list) {
    grid.innerHTML = list.map(l => {
      const cls      = l.status === "done" ? "done-card" : l.status === "active" ? "active-card" : "locked-card";
      const badgeCls = l.status === "done" ? "green" : l.status === "active" ? "blue" : "gray";
      const badgeTxt = l.status === "done" ? "Done" : l.status === "active" ? "In Progress" : "Locked";
      return `
        <div class="lesson-card ${cls}">
          <div class="lc-top">
            <span class="lc-icon">${l.icon}</span>
            <span class="badge ${badgeCls}">${badgeTxt}</span>
          </div>
          <div class="lc-title">${l.title}</div>
          <div class="lc-desc">${l.desc}</div>
          <div class="lc-progress"><div style="width:${l.pct}%"></div></div>
          <div class="lc-footer">
            <span class="lc-meta">⏱ ${l.time}</span>
            ${l.status !== "locked" ? `<button class="btn-primary sm">${l.status === "done" ? "Review" : "Continue"}</button>` : ""}
          </div>
        </div>`;
    }).join("");
  }
}

// ── ORIGINAL: PRACTICE ────────────────────────

function buildPractice() {
  const tblUsers  = document.getElementById("tbl-users");
  const tblOrders = document.getElementById("tbl-orders");
  if (!tblUsers) return;
  renderTable("tbl-users",  DB.users);
  renderTable("tbl-orders", DB.orders);

  const chips = document.getElementById("hint-chips");
  chips.innerHTML = HINTS.map(h =>
    `<button class="hint-chip" data-q="${h.q.replace(/"/g,"&quot;")}">${h.label}</button>`
  ).join("");
  chips.querySelectorAll(".hint-chip").forEach(c => {
    c.addEventListener("click", () => {
      document.getElementById("sql-input").value = c.dataset.q;
    });
  });

  document.getElementById("run-btn").addEventListener("click", runQuery);
  document.getElementById("clear-btn").addEventListener("click", () => {
    document.getElementById("sql-input").value = "";
    document.getElementById("result-body").innerHTML = "";
    document.getElementById("result-meta").textContent = "";
  });
  document.getElementById("sql-input").addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") runQuery();
  });
}

function renderTable(id, data) {
  const el = document.getElementById(id);
  if (!el) return;
  const cols = Object.keys(data[0]);
  el.innerHTML = `
    <thead><tr>${cols.map(c=>`<th>${c.toUpperCase()}</th>`).join("")}</tr></thead>
    <tbody>${data.map(r=>`<tr>${cols.map(c=>`<td>${r[c]}</td>`).join("")}</tr>`).join("")}</tbody>`;
}

function runQuery() {
  const sql  = document.getElementById("sql-input").value.trim();
  const body = document.getElementById("result-body");
  const meta = document.getElementById("result-meta");
  if (!sql) return;
  const res = parseSQL(sql);
  if (res.error) {
    body.innerHTML = `<div class="result-err">⚠ ${res.error}</div>`;
    meta.textContent = "";
  } else if (!res.rows.length) {
    body.innerHTML = `<div class="result-ok">✓ Query executed. 0 rows returned.</div>`;
    meta.textContent = "0 rows";
  } else {
    const cols = res.columns;
    body.innerHTML = `
      <table class="data-table">
        <thead><tr>${cols.map(c=>`<th>${c.toUpperCase()}</th>`).join("")}</tr></thead>
        <tbody>${res.rows.map(r=>`<tr>${cols.map(c=>`<td>${r[c]??""}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
      <div class="result-rows">✓ ${res.rows.length} row${res.rows.length!==1?"s":""} returned</div>`;
    meta.textContent = res.rows.length + " rows";
  }
}

// ── ORIGINAL: SQL PARSER ──────────────────────

function parseSQL(q) {
  const s = q.trim().replace(/\s+/g," ");
  const m = s.match(/^SELECT (.+?) FROM (\w+)(.*)?$/i);
  if (!m) return { error:"Only SELECT queries are supported here." };
  const selPart = m[1].trim(), fromTbl = m[2].toLowerCase(), rest = (m[3]||"").trim();
  if (!DB[fromTbl]) return { error:`Table "${fromTbl}" not found. Available: users, orders.` };
  let rows = [...DB[fromTbl]];
  const jm = rest.match(/JOIN (\w+) (\w+) ON (\w+)\.(\w+) = (\w+)\.(\w+)/i);
  if (jm) {
    const jt=jm[1].toLowerCase();
    if (!DB[jt]) return { error:`Table "${jt}" not found.` };
    const lk=jm[4].toLowerCase(), rk=jm[6].toLowerCase(), joined=[];
    rows.forEach(lr=>{DB[jt].forEach(rr=>{
      if(lr[lk]===rr[rk]||lr[rk]===rr[lk]){
        const merged={};
        Object.entries(lr).forEach(([k,v])=>merged[`${fromTbl}.${k}`]=v);
        Object.entries(rr).forEach(([k,v])=>merged[`${jt}.${k}`]=v);
        joined.push(merged);
      }
    });});
    rows=joined;
  }
  const wm=rest.match(/WHERE (.+?)(?:ORDER BY|LIMIT|$)/i);
  if (wm) rows=rows.filter(r=>evalCond(r,wm[1].trim()));
  const om=rest.match(/ORDER BY (?:\w+\.)?(\w+)(?: (ASC|DESC))?/i);
  if (om){const col=om[1],dir=(om[2]||"ASC").toUpperCase();rows.sort((a,b)=>{const av=findV(a,col),bv=findV(b,col);return av<bv?(dir==="ASC"?-1:1):av>bv?(dir==="ASC"?1:-1):0;});}
  const lm=rest.match(/LIMIT (\d+)/i);
  if (lm) rows=rows.slice(0,parseInt(lm[1]));
  if (selPart==="*") return {columns:rows.length?Object.keys(rows[0]):[],rows};
  const am=selPart.match(/^(COUNT|SUM|AVG|MAX|MIN)\((\*|\w+)\)(?: AS (\w+))?$/i);
  if (am){
    const fn=am[1].toUpperCase(),col=am[2],alias=am[3]||fn;
    let val;
    if(fn==="COUNT")val=rows.length;
    else{const nums=rows.map(r=>parseFloat(findV(r,col))).filter(n=>!isNaN(n));
      if(fn==="SUM")val=nums.reduce((a,b)=>a+b,0);
      if(fn==="AVG")val=nums.length?+(nums.reduce((a,b)=>a+b,0)/nums.length).toFixed(2):0;
      if(fn==="MAX")val=Math.max(...nums);
      if(fn==="MIN")val=Math.min(...nums);}
    return {columns:[alias],rows:[{[alias]:val}]};
  }
  const cols=selPart.split(",").map(c=>c.trim());
  const projected=rows.map(row=>{const out={};cols.forEach(c=>{const alias=c.match(/ AS (\w+)$/i),raw=c.replace(/ AS \w+$/i,"").trim(),key=raw.includes(".")?raw.split(".")[1]:raw;out[alias?alias[1]:key]=findV(row,key);});return out;});
  return {columns:cols.map(c=>{const a=c.match(/ AS (\w+)$/i);return a?a[1]:c.split(".").pop().trim();}),rows:projected};
}

function findV(row,key){
  if(key in row)return row[key];
  const match=Object.keys(row).find(k=>k.toLowerCase().endsWith("."+key.toLowerCase()));
  return match?row[match]:undefined;
}

function evalCond(row,cond){
  try{return cond.split(/ AND /i).every(part=>{
    const m=part.trim().match(/^(?:\w+\.)?(\w+)\s*(=|!=|>|<|>=|<=)\s*'?([^']+?)'?$/i);
    if(!m)return true;
    const rv=findV(row,m[1]),lhs=isNaN(rv)?String(rv).toLowerCase():Number(rv),rhs=isNaN(m[3])?String(m[3]).toLowerCase():Number(m[3]),op=m[2];
    if(op==="=")return lhs==rhs;if(op==="!=")return lhs!=rhs;if(op===">")return lhs>rhs;if(op==="<")return lhs<rhs;if(op===">=")return lhs>=rhs;if(op==="<=")return lhs<=rhs;
  });}catch{return true;}
}

// ── ORIGINAL: QUIZ ────────────────────────────

let qAnswered=0, qCorrect=0;

function buildQuiz() {
  qAnswered=0; qCorrect=0;
  const wrap = document.getElementById("quiz-wrap");
  if (!wrap) return;
  wrap.innerHTML = "";
  QUIZ.forEach((item,qi)=>{
    const card=document.createElement("div");
    card.className="quiz-card";
    card.innerHTML=`
      <div class="q-num">QUESTION ${qi+1} / ${QUIZ.length}</div>
      <div class="q-text">${item.q}</div>
      <div class="q-opts">
        ${item.opts.map((o,oi)=>`<button class="q-opt" data-qi="${qi}" data-oi="${oi}">${o}</button>`).join("")}
      </div>
      <div class="q-fb" id="qfb${qi}"></div>`;
    wrap.appendChild(card);
  });
  const scoreBox=document.createElement("div");
  scoreBox.id="quiz-score-box";
  wrap.appendChild(scoreBox);
  wrap.querySelectorAll(".q-opt").forEach(btn=>{
    btn.addEventListener("click",function(){
      const qi=parseInt(this.dataset.qi),oi=parseInt(this.dataset.oi),item=QUIZ[qi];
      const card=wrap.querySelectorAll(".quiz-card")[qi];
      const fb=document.getElementById("qfb"+qi);
      card.querySelectorAll(".q-opt").forEach(b=>b.disabled=true);
      if(oi===item.ans){this.classList.add("correct");card.classList.add("correct");fb.className="q-fb correct";fb.style.display="block";fb.textContent="✓ Correct! "+item.explain;qCorrect++;}
      else{this.classList.add("wrong");card.classList.add("wrong");card.querySelectorAll(".q-opt")[item.ans].classList.add("correct");fb.className="q-fb wrong";fb.style.display="block";fb.textContent="✗ Incorrect. "+item.explain;}
      qAnswered++;
      if(qAnswered===QUIZ.length)showScore(scoreBox);
    });
  });
}

function showScore(box){
  const pct=Math.round(qCorrect/QUIZ.length*100);
  const msg=pct===100?"🏆 Perfect score!":pct>=60?"👍 Well done!":"📚 Keep studying!";
  box.style.display="block";
  box.innerHTML=`<div class="score-big">${pct}%</div><div class="score-msg">${msg} You got ${qCorrect} out of ${QUIZ.length} correct.</div><button class="btn-primary" id="retry-btn">↺ Try Again</button>`;
  document.getElementById("retry-btn").addEventListener("click",buildQuiz);
}

// ══════════════════════════════════════════════
// ── NEW: SUBJECT SCORE SYSTEM ─────────────────
// ══════════════════════════════════════════════

const SUBJECTS = [
  { id:'math',  name:'Mathematics',       color:'#2563eb', icon:'📐' },
  { id:'eng',   name:'English',           color:'#16a34a', icon:'📝' },
  { id:'chem',  name:'Chemistry',         color:'#9333ea', icon:'🧪' },
  { id:'bio',   name:'Biology',           color:'#22c55e', icon:'🔬' },
  { id:'phys',  name:'Physics',           color:'#ea580c', icon:'⚛️'  },
  { id:'hist',  name:'History',           color:'#d97706', icon:'📜' },
  { id:'geo',   name:'Geography',         color:'#0ea5e9', icon:'🌍' },
  { id:'entre', name:'Entrepreneurship',  color:'#84cc16', icon:'💼' },
  { id:'td',    name:'Technical Drawing', color:'#6366f1', icon:'📏' },
  { id:'ict',   name:'ICT',               color:'#38bdf8', icon:'💻' },
  { id:'ire',   name:'IRE',               color:'#fbbf24', icon:'☪️'  },
  { id:'pe',    name:'Physical Education',color:'#4ade80', icon:'🏃' },
  { id:'fr',    name:'French',            color:'#c084fc', icon:'🇫🇷' },
  { id:'kisw',  name:'Kiswahili',         color:'#34d399', icon:'🇹🇿' },
  { id:'quran', name:'Quran',             color:'#f59e0b', icon:'📖' },
];

// Storage
function loadScores()  { try { return JSON.parse(localStorage.getItem('studytrack_scores')  || '{}'); } catch { return {}; } }
function saveScores(s) { localStorage.setItem('studytrack_scores',  JSON.stringify(s)); }
function loadResults() { try { return JSON.parse(localStorage.getItem('studytrack_results') || '[]'); } catch { return []; } }
function saveResults(r){ localStorage.setItem('studytrack_results', JSON.stringify(r)); }

// ── MODAL ─────────────────────────────────────

function buildModal() {
  const el = document.createElement('div');
  el.id = 'score-modal';
  el.className = 'modal-backdrop';
  el.innerHTML = `
    <div class="modal-box">
      <div class="modal-header">
        <div class="modal-title-row">
          <span id="modal-icon" style="font-size:1.6rem"></span>
          <h2 id="modal-subject-name" class="modal-title"></h2>
        </div>
        <button class="modal-close" id="modal-close">✕</button>
      </div>
      <div class="modal-body">

        <!-- Type toggle -->
        <div class="modal-type-toggle">
          <button class="type-btn active" data-type="exam">📝 End of Term Exam</button>
          <button class="type-btn" data-type="aoi">📋 Activity of Integration</button>
        </div>

        <!-- Exam fields -->
        <div id="modal-exam-fields">
          <div class="form-group">
            <label>Assessment Name</label>
            <input type="text" id="modal-test-name" placeholder="e.g. Term 1 End of Term Exam" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Score (out of 100)</label>
              <input type="number" id="modal-score" min="0" max="100" placeholder="e.g. 78" />
            </div>
            <div class="form-group">
              <label>Date</label>
              <input type="date" id="modal-date" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Term</label>
              <select id="modal-term">
                <option value="Term 1">Term 1</option>
                <option value="Term 2">Term 2</option>
                <option value="Term 3">Term 3</option>
              </select>
            </div>
          </div>
        </div>

        <!-- AoI fields -->
        <div id="modal-aoi-fields" style="display:none">
          <div class="form-row">
            <div class="form-group">
              <label>Activity</label>
              <select id="modal-aoi-num">
                <option value="AoI 1">Activity of Integration 1</option>
                <option value="AoI 2">Activity of Integration 2</option>
              </select>
            </div>
            <div class="form-group">
              <label>Term</label>
              <select id="modal-aoi-term">
                <option value="Term 1">Term 1</option>
                <option value="Term 2">Term 2</option>
                <option value="Term 3">Term 3</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Score (out of 3)</label>
              <input type="number" id="modal-aoi-score" min="0" max="3" step="0.1" placeholder="e.g. 2.4" />
            </div>
            <div class="form-group">
              <label>Date</label>
              <input type="date" id="modal-aoi-date" />
            </div>
          </div>
        </div>

        <div class="modal-history" id="modal-history"></div>
      </div>
      <div class="modal-footer">
        <button class="btn-ghost" id="modal-cancel">Cancel</button>
        <button class="btn-primary" id="modal-save">Save</button>
      </div>
    </div>`;
  document.body.appendChild(el);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-cancel').addEventListener('click', closeModal);
  document.getElementById('modal-save').addEventListener('click', saveScore);
  el.addEventListener('click', e => { if (e.target === el) closeModal(); });

  // Type toggle logic
  el.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      el.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const isExam = btn.dataset.type === 'exam';
      document.getElementById('modal-exam-fields').style.display = isExam ? '' : 'none';
      document.getElementById('modal-aoi-fields').style.display  = isExam ? 'none' : '';
      renderModalHistory(activeSubjectId);
    });
  });
}
let activeSubjectId = null;

function openModal(subjectId) {
  activeSubjectId = subjectId;
  const sub = SUBJECTS.find(s => s.id === subjectId);
  document.getElementById('modal-icon').textContent = sub.icon;
  document.getElementById('modal-subject-name').textContent = sub.name;
  document.getElementById('modal-test-name').value = '';
  document.getElementById('modal-score').value = '';
  document.getElementById('modal-date').value = new Date().toISOString().split('T')[0];
  renderModalHistory(subjectId);
  document.getElementById('score-modal').classList.add('open');
}

function closeModal() {
  document.getElementById('score-modal').classList.remove('open');
  activeSubjectId = null;
}

function activeType() {
  const active = document.querySelector('.type-btn.active');
  return active ? active.dataset.type : 'exam';
}

function saveScore() {
  const type = activeType();

  if (type === 'exam') {
    const name  = document.getElementById('modal-test-name').value.trim() || 'End of Term Exam';
    const score = parseInt(document.getElementById('modal-score').value);
    const date  = document.getElementById('modal-date').value;
    const term  = document.getElementById('modal-term').value;
    const input = document.getElementById('modal-score');
    if (isNaN(score) || score < 0 || score > 100) { input.style.borderColor='#dc2626'; input.focus(); return; }
    input.style.borderColor = '';

    const results = loadResults();
    results.unshift({ subjectId: activeSubjectId, type: 'exam', name, score, date, term });
    saveResults(results);

    const scores = loadScores();
    scores[activeSubjectId] = score;
    saveScores(scores);

    document.getElementById('modal-test-name').value = '';
    document.getElementById('modal-score').value = '';

  } else {
    const aoiNum  = document.getElementById('modal-aoi-num').value;
    const aoiTerm = document.getElementById('modal-aoi-term').value;
    const score   = parseFloat(document.getElementById('modal-aoi-score').value);
    const date    = document.getElementById('modal-aoi-date').value;
    const input   = document.getElementById('modal-aoi-score');
    if (isNaN(score) || score < 0 || score > 3) { input.style.borderColor='#dc2626'; input.focus(); return; }
    input.style.borderColor = '';

    const results = loadResults();
    results.unshift({ subjectId: activeSubjectId, type: 'aoi', name: aoiNum, score, date, term: aoiTerm });
    saveResults(results);

    document.getElementById('modal-aoi-score').value = '';
  }

  renderAll();
  buildAllCharts();
  renderModalHistory(activeSubjectId);
}
function renderModalHistory(subjectId) {
  const type    = activeType();
  const results = loadResults().filter(r => r.subjectId === subjectId && r.type === type);
  const el      = document.getElementById('modal-history');
  if (!results.length) { el.innerHTML = '<p class="modal-no-history">No entries yet.</p>'; return; }

  el.innerHTML = `<div class="modal-history-title">Previous entries</div>` +
    results.slice(0,5).map(r => {
      if (r.type === 'aoi') {
        const color = r.score >= 2.5 ? '#16a34a' : r.score >= 1.5 ? '#2563eb' : '#ea580c';
        const label = r.score >= 2.5 ? 'Good' : r.score >= 1.5 ? 'Fair' : 'Needs Work';
        return `<div class="modal-history-row">
          <span class="mhr-name">${r.name} · ${r.term}</span>
          <span class="mhr-date">${formatDate(r.date)}</span>
          <span class="mhr-score" style="color:${color}">${r.score}/3</span>
          <span class="badge ${r.score >= 2.5 ? 'green' : r.score >= 1.5 ? 'blue' : 'orange'}">${label}</span>
        </div>`;
      }
      return `<div class="modal-history-row">
        <span class="mhr-name">${r.name} · ${r.term}</span>
        <span class="mhr-date">${formatDate(r.date)}</span>
        <span class="mhr-score" style="color:${scoreColor(r.score)}">${r.score}%</span>
        <span class="badge ${scoreBadgeClass(r.score)}">${scoreBadgeLabel(r.score)}</span>
      </div>`;
    }).join('');
}

// ── RENDER ALL ────────────────────────────────

function renderAll() {
  const scores  = loadScores();
  const results = loadResults();
  renderSubjectCards(scores);
  renderMasteryBars(scores);
  renderResultsTable(results);
  renderAoiTable(results);
  renderTestsTable(results);
  renderDashboard(scores, results);
}
function renderSubjectCards(scores) {
  SUBJECTS.forEach(sub => {
    const score = scores[sub.id];
    const fill  = document.querySelector(`#subject-grid .sk-fill[data-id="${sub.id}"]`);
    const pct   = document.querySelector(`#subject-grid .sk-pct[data-id="${sub.id}"]`);
    const badge = document.querySelector(`#subject-grid .subj-badge[data-id="${sub.id}"]`);
    if (fill)  fill.style.width = score != null ? score + '%' : '0%';
    if (pct)   pct.textContent  = score != null ? score + '%' : '—';
    if (badge) { badge.textContent = score != null ? scoreBadgeLabel(score) : '—'; badge.className = 'badge ' + (score != null ? scoreBadgeClass(score) : 'gray') + ' subj-badge'; badge.dataset.id = sub.id; }
  });
}

function renderMasteryBars(scores) {
  SUBJECTS.forEach(sub => {
    const score = scores[sub.id];
    const fill  = document.querySelector(`#mastery-list .sk-fill[data-id="${sub.id}"]`);
    const pct   = document.querySelector(`#mastery-list .sk-pct[data-id="${sub.id}"]`);
    if (fill) fill.style.width = score != null ? score + '%' : '0%';
    if (pct)  pct.textContent  = score != null ? score + '%' : '—';
  });
}

function renderResultsTable(results) {
  const exams = results.filter(r => r.type === 'exam' || !r.type);
  const tbody = document.querySelector('#exam-results-table tbody');
  if (!tbody) return;
  if (!exams.length) { tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text2);padding:20px;">No exam results yet</td></tr>'; return; }
  tbody.innerHTML = exams.slice(0,20).map(r => {
    const sub = SUBJECTS.find(s => s.id === r.subjectId);
    return `<tr>
      <td>${sub ? sub.icon+' '+sub.name : r.subjectId}</td>
      <td><strong>${r.score}%</strong></td>
      <td>${r.term || '—'}</td>
      <td>${formatDate(r.date)}</td>
      <td><span class="badge ${scoreBadgeClass(r.score)}">${scoreBadgeLabel(r.score)}</span></td>
    </tr>`;
  }).join('');
}

function renderAoiTable(results) {
  const aois  = results.filter(r => r.type === 'aoi');
  const tbody = document.querySelector('#aoi-results-table tbody');
  if (!tbody) return;
  if (!aois.length) { tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text2);padding:20px;">No AoI scores yet</td></tr>'; return; }
  tbody.innerHTML = aois.slice(0,20).map(r => {
    const sub   = SUBJECTS.find(s => s.id === r.subjectId);
    const color = r.score >= 2.5 ? '#16a34a' : r.score >= 1.5 ? '#2563eb' : '#ea580c';
    const badge = r.score >= 2.5 ? 'green'   : r.score >= 1.5 ? 'blue'    : 'orange';
    const label = r.score >= 2.5 ? 'Good'    : r.score >= 1.5 ? 'Fair'    : 'Needs Work';
    return `<tr>
      <td>${sub ? sub.icon+' '+sub.name : r.subjectId}</td>
      <td>${r.name}</td>
      <td><strong style="color:${color}">${r.score}/3</strong></td>
      <td>${r.term || '—'}</td>
      <td>${formatDate(r.date)}</td>
      <td><span class="badge ${badge}">${label}</span></td>
    </tr>`;
  }).join('');
}
function renderTestsTable(results) {
  const tbody = document.querySelector('#page-tests .data-table tbody');
  if (!tbody) return;
  if (!results.length) { tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text2);padding:20px;">No results yet</td></tr>'; return; }
  tbody.innerHTML = results.slice(0,20).map(r => {
    const sub = SUBJECTS.find(s => s.id === r.subjectId);
    return `<tr><td>${sub ? sub.icon+' '+sub.name : r.subjectId}</td><td><strong>${r.score}%</strong></td><td>${formatDate(r.date)}</td><td><span class="badge ${scoreBadgeClass(r.score)}">${scoreBadgeLabel(r.score)}</span></td></tr>`;
  }).join('');
}

function renderDashboard(scores, results) {
  const vals = Object.values(scores);
  if (results.length) {
    const last = results[0];
    const sub  = SUBJECTS.find(s => s.id === last.subjectId);
    const scoreNumEl = document.querySelector('.score-num');
    if (scoreNumEl) scoreNumEl.textContent = last.score + '%';
    const rows = document.querySelectorAll('.qd-row strong');
    if (rows[0]) rows[0].textContent = last.score + '%';
    if (rows[1]) rows[1].textContent = formatDate(last.date);
    if (rows[2]) rows[2].textContent = sub ? sub.name : '—';
    const ring = document.querySelector('.score-ring circle:last-child');
    if (ring) { ring.setAttribute('stroke-dashoffset', 113 - (113 * last.score / 100)); ring.setAttribute('stroke', scoreColor(last.score)); }
  }
}

// ── INJECT BUTTONS & DATA-IDs ─────────────────

function attachSubjectCardControls() {
  const grid = document.getElementById('subject-grid');
  if (!grid) return;

  SUBJECTS.forEach(sub => {
    grid.querySelectorAll('.subject-card').forEach(card => {
      const titleEl = card.querySelector('.subject-title');
      if (!titleEl || titleEl.textContent.trim() !== sub.name) return;

      const fill  = card.querySelector('.sk-fill');
      const pct   = card.querySelector('.sk-pct');
      if (fill) fill.dataset.id = sub.id;
      if (pct)  pct.dataset.id  = sub.id;

      // replace placeholder badge with a score badge
      const meta = card.querySelector('.subject-meta');
      if (meta) {
        const old = meta.querySelector('.badge.gray');
        if (old) old.remove();
        const sb = document.createElement('span');
        sb.className = 'badge gray subj-badge';
        sb.dataset.id = sub.id;
        sb.textContent = '—';
        meta.appendChild(sb);
      }

      // Add Score button
      if (!card.querySelector('.btn-add-score')) {
        const btn = document.createElement('button');
        btn.className = 'btn-add-score';
        btn.textContent = '+ Add Score';
        btn.style.cssText = 'margin-top:4px;width:100%;padding:7px;border-radius:6px;border:1px solid var(--border2);background:transparent;color:var(--text2);cursor:pointer;font-size:0.8rem;transition:all 0.2s;';
        btn.addEventListener('mouseenter', () => { btn.style.borderColor = sub.color; btn.style.color = sub.color; });
        btn.addEventListener('mouseleave', () => { btn.style.borderColor = 'var(--border2)'; btn.style.color = 'var(--text2)'; });
        btn.addEventListener('click', () => openModal(sub.id));
        card.querySelector('.subject-body').appendChild(btn);
      }
    });
  });

  // tag mastery bars
  document.querySelectorAll('#mastery-list .skill-row').forEach((row, i) => {
    if (!SUBJECTS[i]) return;
    const fill = row.querySelector('.sk-fill');
    const pct  = row.querySelector('.sk-pct');
    if (fill) fill.dataset.id = SUBJECTS[i].id;
    if (pct)  pct.dataset.id  = SUBJECTS[i].id;
  });
}

// ── HELPERS ───────────────────────────────────

function scoreColor(s)      { return s >= 75 ? '#16a34a' : s >= 50 ? '#2563eb' : s >= 40 ? '#ea580c' : '#dc2626'; }
function scoreBadgeClass(s) { return s >= 75 ? 'green'   : s >= 50 ? 'blue'    : s >= 40 ? 'orange'  : 'red'; }
function scoreBadgeLabel(s) { return s >= 75 ? 'Pass'    : s >= 50 ? 'Average' : s >= 40 ? 'Review'  : 'Fail'; }
function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
}
// ══════════════════════════════════════════════
// ── TIMETABLE ─────────────────────────────────
// ══════════════════════════════════════════════

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

const PERIODS = [
  { label:'Period 1',  time:'7:20 – 8:40am',   parts:['7:20 – 8:00am','8:00 – 8:40am'],   type:'lesson' },
  { label:'Period 2',  time:'8:40 – 10:00am',  parts:['8:40 – 9:20am','9:20 – 10:00am'],  type:'lesson' },
  { label:'Break',     time:'10:00 – 10:20am', parts:[],                                    type:'break'  },
  { label:'Period 3',  time:'10:20 – 11:40am', parts:['10:20 – 11:00am','11:00 – 11:40am'],type:'lesson' },
  { label:'Period 4',  time:'11:40am – 1:00pm',parts:['11:40am – 12:20pm','12:20 – 1:00pm'],type:'lesson'},
  { label:'Lunch',     time:'1:00 – 2:00pm',   parts:[],                                    type:'break'  },
  { label:'Period 5',  time:'2:00 – 3:20pm',   parts:['2:00 – 2:40pm','2:40 – 3:20pm'],   type:'lesson' },
];

function loadTimetable() { try { return JSON.parse(localStorage.getItem('studytrack_timetable') || '{}'); } catch { return {}; } }
function saveTimetable(t) { localStorage.setItem('studytrack_timetable', JSON.stringify(t)); }

function buildTimetable() {
  const tbody = document.getElementById('tt-body');
  if (!tbody) return;
  const tt = loadTimetable();
  tbody.innerHTML = '';

  PERIODS.forEach((period, pi) => {
    if (period.type === 'break') {
      const tr = document.createElement('tr');
      tr.className = 'tt-break-row';
      tr.innerHTML = `<td class="tt-time-col"><div class="tt-period-label">${period.label}</div><div class="tt-period-time">${period.time}</div></td>` +
        DAYS.map(() => `<td class="tt-break-cell">${period.label === 'Break' ? '☕ Break' : '🍽️ Lunch'}</td>`).join('');
      tbody.appendChild(tr);
      return;
    }

    // Part A row
    const trA = document.createElement('tr');
    trA.className = 'tt-lesson-row tt-part-a';
    trA.innerHTML = `<td class="tt-time-col" rowspan="2">
        <div class="tt-period-label">${period.label}</div>
        <div class="tt-period-time">${period.time}</div>
        <div class="tt-part-badges">
          <span class="tt-part-tag">Part A</span>
          <span class="tt-part-tag">Part B</span>
        </div>
      </td>` +
      DAYS.map((day, di) => {
        const key = `${pi}-${di}-a`;
        const val = tt[key] || '';
        const sub = SUBJECTS.find(s => s.name === val);
        const color = sub ? sub.color : '';
        return `<td class="tt-cell tt-cell-a" data-key="${key}">
          <div class="tt-cell-inner" style="${color ? `border-left:3px solid ${color}` : ''}">
            <span class="tt-cell-text">${val || '<span class="tt-empty">— tap to add —</span>'}</span>
          </div>
        </td>`;
      }).join('');
    tbody.appendChild(trA);

    // Part B row
    const trB = document.createElement('tr');
    trB.className = 'tt-lesson-row tt-part-b';
    trB.innerHTML = DAYS.map((day, di) => {
      const key = `${pi}-${di}-b`;
      const val = tt[key] || '';
      const sub = SUBJECTS.find(s => s.name === val);
      const color = sub ? sub.color : '';
      return `<td class="tt-cell tt-cell-b" data-key="${key}">
        <div class="tt-cell-inner" style="${color ? `border-left:3px solid ${color}` : ''}">
          <span class="tt-cell-text">${val || '<span class="tt-empty">— tap to add —</span>'}</span>
        </div>
      </td>`;
    }).join('');
    tbody.appendChild(trB);
  });

  // Click to edit
  tbody.querySelectorAll('.tt-cell').forEach(cell => {
    cell.addEventListener('click', () => openTTEditor(cell));
  });

  // Save button
  document.getElementById('tt-save-btn').onclick = () => {
    saveTimetable(loadTimetable());
    const btn = document.getElementById('tt-save-btn');
    btn.textContent = '✓ Saved!';
    setTimeout(() => btn.textContent = '💾 Save Timetable', 1500);
  };
}

function openTTEditor(cell) {
  // Remove any existing picker
  document.querySelectorAll('.tt-picker').forEach(p => p.remove());

  const picker = document.createElement('div');
  picker.className = 'tt-picker';
  picker.innerHTML = `
    <div class="tt-picker-title">Select Subject</div>
    <div class="tt-picker-list">
      <div class="tt-picker-item tt-picker-clear" data-name="">— Clear —</div>
      ${SUBJECTS.map(s => `<div class="tt-picker-item" data-name="${s.name}" style="border-left:3px solid ${s.color}">${s.icon} ${s.name}</div>`).join('')}
    </div>`;

  cell.style.position = 'relative';
  cell.appendChild(picker);

  picker.querySelectorAll('.tt-picker-item').forEach(item => {
    item.addEventListener('click', e => {
      e.stopPropagation();
      const name = item.dataset.name;
      const key  = cell.dataset.key;
      const tt   = loadTimetable();
      if (name) tt[key] = name; else delete tt[key];
      saveTimetable(tt);
      buildTimetable();
    });
  });

  // Close on outside click
  setTimeout(() => {
    document.addEventListener('click', function handler() {
      picker.remove();
      document.removeEventListener('click', handler);
    });
  }, 0);
}

// ══════════════════════════════════════════════
// ── GOALS ─────────────────────────────────────
// ══════════════════════════════════════════════

function loadTargets()  { try { return JSON.parse(localStorage.getItem('studytrack_targets')  || '{}'); } catch { return {}; } }
function saveTargets(t) { localStorage.setItem('studytrack_targets',  JSON.stringify(t)); }
function loadStreak()   { try { return JSON.parse(localStorage.getItem('studytrack_streak')   || '{"count":0,"days":[]}'); } catch { return {count:0,days:[]}; } }
function saveStreak(s)  { localStorage.setItem('studytrack_streak',   JSON.stringify(s)); }

const MILESTONES = [
  { id:'first_score',   icon:'🎯', name:'First Score',       desc:'Log your first test result',              check: (scores,results,streak,targets) => results.length >= 1 },
  { id:'top_performer', icon:'⭐', name:'Top Performer',     desc:'Score 80%+ in any subject',               check: (scores) => Object.values(scores).some(s => s >= 80) },
  { id:'science_pass',  icon:'🔬', name:'Science Streak',    desc:'Pass all 3 sciences (Bio, Chem, Physics)', check: (scores) => ['bio','chem','phys'].every(id => (scores[id]||0) >= 50) },
  { id:'lang_master',   icon:'🗣️', name:'Languages Master',  desc:'Pass English, French & Kiswahili',        check: (scores) => ['eng','fr','kisw'].every(id => (scores[id]||0) >= 50) },
  { id:'streak_7',      icon:'🔥', name:'7-Day Streak',      desc:'Study 7 days in a row',                   check: (scores,results,streak) => streak.count >= 7 },
  { id:'streak_30',     icon:'💪', name:'30-Day Streak',     desc:'Study 30 days in a row',                  check: (scores,results,streak) => streak.count >= 30 },
  { id:'all_pass',      icon:'🏆', name:'Full Pass',         desc:'Score 50%+ in all 15 subjects',           check: (scores) => SUBJECTS.every(s => (scores[s.id]||0) >= 50) },
  { id:'avg_75',        icon:'🌟', name:'Distinction',       desc:'Average score of 75%+ across all subjects', check: (scores) => { const v=Object.values(scores); return v.length===15 && v.reduce((a,b)=>a+b,0)/v.length >= 75; } },
];

function buildGoals() {
  buildTargetGrid();
  buildStreakGrid();
  buildMilestones();

  const saveBtn = document.getElementById('goals-save-targets');
  if (saveBtn) saveBtn.addEventListener('click', () => {
    const targets = {};
    document.querySelectorAll('.goals-target-input').forEach(input => {
      const val = parseInt(input.value);
      if (!isNaN(val) && val >= 0 && val <= 100) targets[input.dataset.id] = val;
    });
    saveTargets(targets);
    saveBtn.textContent = '✓ Saved!';
    setTimeout(() => saveBtn.textContent = 'Save Targets', 1500);
    buildMilestones();
  });

  const logBtn = document.getElementById('streak-log-btn');
  if (logBtn) logBtn.addEventListener('click', () => {
    const streak = loadStreak();
    const today  = new Date().toISOString().split('T')[0];
    if (streak.days.includes(today)) { logBtn.textContent = '✓ Already logged'; setTimeout(() => logBtn.textContent = '✓ Log Today', 1500); return; }
    streak.days.push(today);
    // calculate consecutive days
    const sorted = streak.days.slice().sort();
    let count = 1, max = 1;
    for (let i = sorted.length - 1; i > 0; i--) {
      const diff = (new Date(sorted[i]) - new Date(sorted[i-1])) / 86400000;
      if (diff === 1) { count++; max = Math.max(max, count); } else break;
    }
    streak.count = count;
    saveStreak(streak);
    buildStreakGrid();
    buildMilestones();
    document.getElementById('streak-count').textContent = count + ' day' + (count !== 1 ? 's' : '');
  });
}

function buildTargetGrid() {
  const grid = document.getElementById('goals-target-grid');
  if (!grid) return;
  const targets = loadTargets();
  const scores  = loadScores();
  grid.innerHTML = SUBJECTS.map(sub => {
    const target  = targets[sub.id] || '';
    const current = scores[sub.id];
    const hit     = current != null && target !== '' && current >= parseInt(target);
    return `<div class="goals-target-row">
      <span class="goals-target-icon">${sub.icon}</span>
      <span class="goals-target-name">${sub.name}</span>
      <input class="goals-target-input" type="number" min="0" max="100" placeholder="Target %" data-id="${sub.id}" value="${target}" />
      <span class="goals-target-current" style="color:${current != null ? scoreColor(current) : 'var(--text3)'}">${current != null ? current+'%' : '—'}</span>
      <span class="badge ${hit ? 'green' : 'gray'}">${hit ? '✓ Hit' : '—'}</span>
    </div>`;
  }).join('');
}

function buildStreakGrid() {
  const grid = document.getElementById('streak-grid');
  if (!grid) return;
  const streak = loadStreak();
  const today  = new Date();
  // show last 30 days
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  grid.innerHTML = days.map(d => {
    const active = streak.days.includes(d);
    const isToday = d === today.toISOString().split('T')[0];
    return `<div class="streak-dot ${active ? 'active' : ''} ${isToday ? 'today' : ''}" title="${d}"></div>`;
  }).join('');
  const countEl = document.getElementById('streak-count');
  if (countEl) countEl.textContent = streak.count + ' day' + (streak.count !== 1 ? 's' : '');
}

function buildMilestones() {
  const grid    = document.getElementById('milestones-grid');
  if (!grid) return;
  const scores  = loadScores();
  const results = loadResults();
  const streak  = loadStreak();
  const targets = loadTargets();

  grid.innerHTML = MILESTONES.map(m => {
    const earned = m.check(scores, results, streak, targets);
    return `<div class="cert-card ${earned ? 'earned' : 'locked'}">
      <div class="cert-icon">${earned ? m.icon : '🔒'}</div>
      <div class="cert-name">${m.name}</div>
      <div class="cert-sub">${m.desc}</div>
      ${earned ? '<span class="badge green" style="margin-top:8px">Earned</span>' : '<div class="cert-bar"><div style="width:0%"></div></div>'}
    </div>`;
  }).join('');
}

// ══════════════════════════════════════════════
// ── CHARTS ────────────────────────────────────
// ══════════════════════════════════════════════

const chartInstances = {};

function destroyChart(id) {
  if (chartInstances[id]) { chartInstances[id].destroy(); delete chartInstances[id]; }
}

function chartDefaults() {
  return {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { labels: { color: '#94a3b8', font: { family: 'Plus Jakarta Sans', size: 11 } } },
      tooltip: { backgroundColor: '#1a1d27', titleColor: '#f1f5f9', bodyColor: '#94a3b8', borderColor: '#2a2d3a', borderWidth: 1 }
    },
    scales: {
      x: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: '#2a2d3a' } },
      y: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: '#2a2d3a' }, min: 0, max: 100 }
    }
  };
}

// Overall average over time — one data point per logged result, averaged cumulatively
function buildAvgChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  destroyChart(canvasId);

  const results = loadResults().slice().reverse(); // oldest first
  if (!results.length) {
    showChartEmpty(canvas); return;
  }

  // group by date, compute running average
  const byDate = {};
  results.forEach(r => {
    if (!byDate[r.date]) byDate[r.date] = [];
    byDate[r.date].push(r.score);
  });

  const labels = [], data = [];
  let allScores = [];
  Object.keys(byDate).sort().forEach(date => {
    allScores = allScores.concat(byDate[date]);
    const avg = Math.round(allScores.reduce((a,b) => a+b, 0) / allScores.length);
    labels.push(formatDate(date));
    data.push(avg);
  });

  chartInstances[canvasId] = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Overall Average',
        data,
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37,99,235,0.1)',
        borderWidth: 2,
        pointBackgroundColor: '#2563eb',
        pointRadius: 4,
        tension: 0.4,
        fill: true,
      }]
    },
    options: chartDefaults()
  });
}

// Score over time for one subject
function buildSubjectChart(canvasId, subjectId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  destroyChart(canvasId);

  const sub = SUBJECTS.find(s => s.id === subjectId);
  if (!sub) return;

  const results = loadResults()
    .filter(r => r.subjectId === subjectId)
    .slice().reverse(); // oldest first

  if (!results.length) {
    showChartEmpty(canvas); return;
  }

  const labels = results.map(r => formatDate(r.date));
  const data   = results.map(r => r.score);

  chartInstances[canvasId] = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: sub.name,
        data,
        borderColor: sub.color,
        backgroundColor: sub.color + '22',
        borderWidth: 2,
        pointBackgroundColor: sub.color,
        pointRadius: 4,
        tension: 0.4,
        fill: true,
      }]
    },
    options: chartDefaults()
  });
}

function showChartEmpty(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.height = 120;
  ctx.fillStyle = '#64748b';
  ctx.font = '13px Plus Jakarta Sans';
  ctx.textAlign = 'center';
  ctx.fillText('No data yet — log some scores first', canvas.width / 2, 60);
}

function populateSubjectSelect(selectId, chartCanvasId) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  sel.innerHTML = SUBJECTS.map(s => `<option value="${s.id}">${s.icon} ${s.name}</option>`).join('');
  sel.addEventListener('change', () => buildSubjectChart(chartCanvasId, sel.value));
}

function buildAllCharts() {
  buildAvgChart('chart-avg-dash');
  buildAvgChart('chart-avg-results');
  populateSubjectSelect('chart-subject-select-dash',    'chart-subject-dash');
  populateSubjectSelect('chart-subject-select-results', 'chart-subject-results');
  buildSubjectChart('chart-subject-dash',    SUBJECTS[0].id);
  buildSubjectChart('chart-subject-results', SUBJECTS[0].id);
}

// ── INIT ─────────────────────────────────────
initNav();
buildLessons();
buildPractice();
buildQuiz();
buildModal();
attachSubjectCardControls();
buildTimetable();
buildGoals();
renderAll();
buildAllCharts();