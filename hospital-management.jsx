import { useState, useEffect, useRef } from "react";

// ── Palette & shared styles ──────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg: #060b14;
  --bg2: #0d1524;
  --bg3: #111d30;
  --card: rgba(15,25,45,0.85);
  --border: rgba(99,179,237,0.13);
  --border2: rgba(99,179,237,0.25);
  --blue: #3b9eff;
  --cyan: #00e5ff;
  --teal: #00c9a7;
  --purple: #a78bfa;
  --pink: #f472b6;
  --red: #ff4f6b;
  --yellow: #fbbf24;
  --green: #34d399;
  --text: #e2eaf5;
  --muted: #7a90b0;
  --font: 'Syne', sans-serif;
  --body: 'DM Sans', sans-serif;
}

body { background: var(--bg); color: var(--text); font-family: var(--body); overflow-x: hidden; }

/* scrollbar */
::-webkit-scrollbar { width: 5px; }
::-webkit-scrollbar-track { background: var(--bg); }
::-webkit-scrollbar-thumb { background: var(--blue); border-radius: 99px; }

/* 3-D tilt card */
.tilt-card {
  transform-style: preserve-3d;
  transition: transform 0.1s ease;
  will-change: transform;
}

/* glow pulse */
@keyframes glow {
  0%,100% { box-shadow: 0 0 18px rgba(59,158,255,0.3); }
  50%      { box-shadow: 0 0 35px rgba(59,158,255,0.65); }
}
@keyframes float {
  0%,100% { transform: translateY(0px); }
  50%      { transform: translateY(-8px); }
}
@keyframes spin-slow { to { transform: rotate(360deg); } }
@keyframes fadeUp {
  from { opacity:0; transform:translateY(28px); }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes slideIn {
  from { opacity:0; transform:translateX(-20px); }
  to   { opacity:1; transform:translateX(0); }
}
@keyframes pulse-ring {
  0%   { transform: scale(0.8); opacity:1; }
  100% { transform: scale(2.2); opacity:0; }
}
@keyframes countUp { from { opacity:0; } to { opacity:1; } }
@keyframes shimmer {
  0%   { background-position: -200% center; }
  100% { background-position:  200% center; }
}
@keyframes orbit {
  from { transform: rotate(0deg) translateX(70px) rotate(0deg); }
  to   { transform: rotate(360deg) translateX(70px) rotate(-360deg); }
}
@keyframes blink { 0%,100%{opacity:1;} 50%{opacity:0;} }
@keyframes gradient-shift {
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.fade-up  { animation: fadeUp  0.6s ease both; }
.slide-in { animation: slideIn 0.4s ease both; }

/* glass card */
.glass {
  background: var(--card);
  backdrop-filter: blur(16px);
  border: 1px solid var(--border);
  border-radius: 18px;
}
.glass:hover { border-color: var(--border2); }

/* gradient text */
.grad-text {
  background: linear-gradient(135deg, var(--cyan), var(--blue), var(--purple));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* shimmer btn */
.shimmer-btn {
  background: linear-gradient(90deg, var(--blue), var(--cyan), var(--blue));
  background-size: 200% auto;
  animation: shimmer 2.5s linear infinite;
  border: none; cursor: pointer; color: #fff;
  font-family: var(--font); font-weight: 600;
  border-radius: 12px; transition: transform 0.2s, box-shadow 0.2s;
}
.shimmer-btn:hover { transform: scale(1.04); box-shadow: 0 8px 30px rgba(59,158,255,0.45); }

/* nav */
.nav {
  position: fixed; top: 0; left: 0; right: 0; z-index: 100;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 2rem; height: 64px;
  background: rgba(6,11,20,0.82);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border);
}
.nav-logo { font-family: var(--font); font-size: 1.3rem; font-weight: 800; display:flex; align-items:center; gap:10px; }
.nav-tabs { display:flex; gap:4px; }
.nav-tab {
  padding: 7px 18px; border-radius: 10px; cursor: pointer;
  font-family: var(--font); font-size: 0.82rem; font-weight: 600;
  background: transparent; border: none; color: var(--muted);
  transition: all 0.2s;
}
.nav-tab:hover { color: var(--text); background: rgba(59,158,255,0.08); }
.nav-tab.active { color: var(--blue); background: rgba(59,158,255,0.15); }

/* sidebar */
.sidebar {
  position: fixed; left: 0; top: 64px; bottom: 0; width: 240px;
  background: var(--bg2); border-right: 1px solid var(--border);
  padding: 1.5rem 0.75rem; display:flex; flex-direction:column; gap:4px;
  overflow-y: auto;
}
.s-item {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 14px; border-radius: 12px; cursor: pointer;
  font-family: var(--font); font-size: 0.85rem; font-weight: 600;
  color: var(--muted); transition: all 0.2s; border: none; background: transparent; width: 100%; text-align:left;
}
.s-item:hover { color: var(--text); background: rgba(59,158,255,0.07); }
.s-item.active { color: var(--blue); background: rgba(59,158,255,0.15); }
.s-item .icon { font-size: 1.1rem; min-width: 22px; text-align:center; }
.s-badge { margin-left:auto; background:var(--blue); color:#fff; font-size:0.7rem; padding:2px 7px; border-radius:99px; }

/* main content */
.main { margin-left: 240px; margin-top: 64px; padding: 2rem; min-height: calc(100vh - 64px); }

/* stat cards */
.stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.2rem; margin-bottom: 2rem; }
.stat-card {
  padding: 1.4rem; border-radius: 18px; position: relative; overflow: hidden;
  cursor: pointer; transition: transform 0.3s;
}
.stat-card:hover { transform: translateY(-4px); }
.stat-card::before {
  content: ''; position: absolute; inset: 0; opacity: 0.08;
  background: radial-gradient(circle at 80% 20%, white 0%, transparent 60%);
}
.stat-num { font-family: var(--font); font-size: 2.2rem; font-weight: 800; line-height:1; }
.stat-label { font-size: 0.8rem; color: rgba(255,255,255,0.7); margin-top: 4px; font-weight: 500; }
.stat-icon { position:absolute; right:1rem; top:1rem; font-size:2rem; opacity:0.25; }
.stat-trend { font-size: 0.75rem; margin-top: 8px; opacity: 0.85; }

/* table */
.data-table { width: 100%; border-collapse: collapse; }
.data-table th {
  font-family: var(--font); font-size: 0.75rem; font-weight: 700;
  color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em;
  padding: 12px 16px; text-align: left; border-bottom: 1px solid var(--border);
}
.data-table td { padding: 13px 16px; font-size: 0.87rem; border-bottom: 1px solid rgba(99,179,237,0.06); }
.data-table tr:hover td { background: rgba(59,158,255,0.04); }
.data-table tr:last-child td { border-bottom: none; }

/* badge */
.badge {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 3px 10px; border-radius: 99px; font-size: 0.73rem; font-weight: 600;
}
.badge-green  { background: rgba(52,211,153,0.15); color: var(--green); }
.badge-blue   { background: rgba(59,158,255,0.15); color: var(--blue); }
.badge-red    { background: rgba(255,79,107,0.15);  color: var(--red); }
.badge-yellow { background: rgba(251,191,36,0.15);  color: var(--yellow); }
.badge-purple { background: rgba(167,139,250,0.15); color: var(--purple); }

/* form */
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-label { font-family: var(--font); font-size: 0.78rem; font-weight: 700; color: var(--muted); text-transform:uppercase; letter-spacing:0.06em; }
.form-input {
  background: rgba(255,255,255,0.04); border: 1px solid var(--border);
  color: var(--text); font-family: var(--body); font-size: 0.9rem;
  padding: 11px 14px; border-radius: 12px; outline: none; transition: border 0.2s, box-shadow 0.2s;
}
.form-input:focus { border-color: var(--blue); box-shadow: 0 0 0 3px rgba(59,158,255,0.15); }
.form-select { appearance: none; }

/* modal overlay */
.overlay {
  position: fixed; inset: 0; z-index: 200;
  background: rgba(6,11,20,0.82); backdrop-filter: blur(8px);
  display: flex; align-items: center; justify-content: center;
  animation: fadeUp 0.2s ease;
}
.modal {
  background: var(--bg2); border: 1px solid var(--border2);
  border-radius: 24px; padding: 2rem; width: 520px; max-width: 95vw;
  max-height: 85vh; overflow-y: auto;
  animation: fadeUp 0.3s ease;
}

/* avatar */
.avatar {
  width: 38px; height: 38px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 0.9rem; font-family: var(--font);
}

/* progress bar */
.progress-bar { height: 6px; border-radius: 99px; background: rgba(255,255,255,0.07); overflow: hidden; }
.progress-fill { height: 100%; border-radius: 99px; transition: width 1s ease; }

/* chart bars */
.bar-chart { display: flex; align-items: flex-end; gap: 8px; height: 120px; }
.bar {
  flex: 1; border-radius: 8px 8px 0 0; min-height: 8px;
  transition: height 1s ease; cursor: pointer; position: relative;
}
.bar:hover::after {
  content: attr(data-val);
  position: absolute; top: -28px; left: 50%; transform: translateX(-50%);
  background: var(--bg3); color: var(--text); font-size: 0.72rem;
  padding: 3px 8px; border-radius: 6px; white-space: nowrap;
  font-family: var(--font); font-weight: 700;
}

/* hero orb */
.orb {
  position: absolute; border-radius: 50%; filter: blur(60px); pointer-events: none; opacity: 0.18;
}

/* login page */
.login-page {
  min-height: 100vh; display: flex; align-items: center; justify-content: center;
  position: relative; overflow: hidden;
}
.login-card {
  position: relative; z-index: 10; width: 440px; max-width: 95vw;
  padding: 2.5rem; border-radius: 28px;
  background: rgba(13,21,36,0.9); border: 1px solid var(--border2);
  backdrop-filter: blur(24px);
  animation: fadeUp 0.5s ease;
}

/* notification toast */
.toast {
  position: fixed; bottom: 2rem; right: 2rem; z-index: 999;
  background: var(--bg3); border: 1px solid var(--border2);
  border-radius: 16px; padding: 1rem 1.4rem;
  display: flex; align-items: center; gap: 12px;
  animation: fadeUp 0.3s ease;
  box-shadow: 0 20px 50px rgba(0,0,0,0.5);
  max-width: 320px;
}

/* ring animation */
.pulse-dot {
  position: relative; display: inline-block;
  width: 10px; height: 10px;
}
.pulse-dot::before {
  content: ''; position: absolute; inset: 0;
  border-radius: 50%; background: var(--green);
  animation: pulse-ring 1.5s ease-out infinite;
}
.pulse-dot::after {
  content: ''; position: absolute; inset: 0;
  border-radius: 50%; background: var(--green);
}

/* 3d rotating cross */
.med-cross {
  display: inline-flex; align-items:center; justify-content:center;
  width: 42px; height: 42px; position: relative;
}
.med-cross-h, .med-cross-v {
  position: absolute; background: var(--blue);
  border-radius: 3px;
}
.med-cross-h { width: 70%; height: 28%; }
.med-cross-v { width: 28%; height: 70%; }

/* appointment timeline */
.timeline { position: relative; padding-left: 1.8rem; }
.timeline::before {
  content: ''; position: absolute; left: 8px; top: 0; bottom: 0;
  width: 2px; background: linear-gradient(to bottom, var(--blue), var(--purple), transparent);
  border-radius: 99px;
}
.tl-item { position: relative; margin-bottom: 1.5rem; }
.tl-item::before {
  content: ''; position: absolute; left: -1.55rem; top: 5px;
  width: 10px; height: 10px; border-radius: 50%;
  background: var(--blue); border: 2px solid var(--bg2);
  box-shadow: 0 0 8px var(--blue);
}

/* bed grid */
.bed-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 8px; }
.bed-cell {
  aspect-ratio: 1; border-radius: 10px; display: flex; align-items:center;
  justify-content:center; font-size: 0.7rem; font-weight: 700;
  font-family: var(--font); cursor: pointer; transition: transform 0.2s;
  border: 1px solid transparent;
}
.bed-cell:hover { transform: scale(1.1); }
.bed-free     { background: rgba(52,211,153,0.15); color: var(--green); border-color: rgba(52,211,153,0.3); }
.bed-occupied { background: rgba(255,79,107,0.15);  color: var(--red);   border-color: rgba(255,79,107,0.3); }
.bed-reserved { background: rgba(251,191,36,0.15);  color: var(--yellow); border-color: rgba(251,191,36,0.3); }

/* responsive tweaks */
@media (max-width: 900px) {
  .sidebar { display: none; }
  .main { margin-left: 0; padding: 1rem; }
  .stat-grid { grid-template-columns: repeat(2,1fr); }
}
@media (max-width: 540px) {
  .stat-grid { grid-template-columns: 1fr 1fr; }
}
`;

// ── Data ──────────────────────────────────────────────────────────────────────
const PATIENTS = [
  { id:"P001", name:"Arjun Sharma",   age:34, blood:"A+", doctor:"Dr. Mehra",   status:"admitted",  date:"2025-05-18", dept:"Cardiology" },
  { id:"P002", name:"Priya Nair",     age:28, blood:"B+", doctor:"Dr. Kapoor",  status:"outpatient", date:"2025-05-19", dept:"Neurology" },
  { id:"P003", name:"Rohan Verma",    age:52, blood:"O-", doctor:"Dr. Singh",   status:"critical",  date:"2025-05-17", dept:"ICU" },
  { id:"P004", name:"Anjali Gupta",   age:41, blood:"AB+",doctor:"Dr. Mehra",   status:"discharged",date:"2025-05-16", dept:"Orthopedics" },
  { id:"P005", name:"Karan Malhotra", age:23, blood:"A-", doctor:"Dr. Kapoor",  status:"admitted",  date:"2025-05-19", dept:"General" },
  { id:"P006", name:"Sneha Reddy",    age:37, blood:"B-", doctor:"Dr. Singh",   status:"outpatient",date:"2025-05-18", dept:"Gynecology" },
];

const DOCTORS = [
  { id:"D001", name:"Dr. Aisha Mehra",   spec:"Cardiology",   exp:12, patients:24, rating:4.9, status:"available", fee:800 },
  { id:"D002", name:"Dr. Raj Kapoor",    spec:"Neurology",    exp:8,  patients:18, rating:4.7, status:"busy",      fee:700 },
  { id:"D003", name:"Dr. Preet Singh",   spec:"Orthopedics",  exp:15, patients:31, rating:4.8, status:"available", fee:600 },
  { id:"D004", name:"Dr. Kavya Pillai",  spec:"Gynecology",   exp:10, patients:22, rating:4.9, status:"on-leave",  fee:650 },
  { id:"D005", name:"Dr. Vikram Bose",   spec:"ICU / Critical",exp:20,patients:8,  rating:5.0, status:"available", fee:1200 },
];

const APPOINTMENTS = [
  { id:"A001", patient:"Arjun Sharma",   doctor:"Dr. Mehra",  date:"2025-05-20", time:"09:00 AM", type:"Consultation", status:"confirmed" },
  { id:"A002", patient:"Priya Nair",     doctor:"Dr. Kapoor", date:"2025-05-20", time:"10:30 AM", type:"Follow-up",    status:"pending" },
  { id:"A003", patient:"Rohan Verma",    doctor:"Dr. Singh",  date:"2025-05-21", time:"02:00 PM", type:"Surgery Prep", status:"confirmed" },
  { id:"A004", patient:"Anjali Gupta",   doctor:"Dr. Mehra",  date:"2025-05-22", time:"11:00 AM", type:"Check-up",     status:"cancelled" },
  { id:"A005", patient:"Karan Malhotra", doctor:"Dr. Kapoor", date:"2025-05-23", time:"03:30 PM", type:"Consultation", status:"pending" },
];

const BILLING = [
  { id:"B001", patient:"Arjun Sharma",   amount:4500, date:"2025-05-18", items:"Consultation + ECG + Meds",      status:"paid" },
  { id:"B002", patient:"Priya Nair",     amount:2800, date:"2025-05-19", items:"MRI Scan + Consultation",         status:"pending" },
  { id:"B003", patient:"Rohan Verma",    amount:18500,date:"2025-05-17", items:"ICU (3 days) + Surgery + Meds",   status:"pending" },
  { id:"B004", patient:"Anjali Gupta",   amount:3200, date:"2025-05-16", items:"X-Ray + Physiotherapy (5 sess)", status:"paid" },
];

const CHART_DATA = {
  labels: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],
  patients: [18,24,31,28,35,22,19],
  revenue:  [42,58,71,65,88,54,41],
};

const COLORS = ["#3b9eff","#00e5ff","#00c9a7","#a78bfa","#f472b6","#fbbf24","#34d399"];

// ── Helpers ───────────────────────────────────────────────────────────────────
function StatusBadge({ s }) {
  const map = {
    admitted:"blue", outpatient:"green", critical:"red", discharged:"purple",
    confirmed:"green", pending:"yellow", cancelled:"red",
    paid:"green", available:"green", busy:"yellow", "on-leave":"red",
  };
  return <span className={`badge badge-${map[s]||"blue"}`}><span>●</span>{s}</span>;
}

function Avatar({ name, color }) {
  const initials = name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
  return <div className="avatar" style={{background:`${color}22`, color}}>{initials}</div>;
}

// ── 3-D Tilt Hook ─────────────────────────────────────────────────────────────
function useTilt(ref) {
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const handle = e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      el.style.transform = `perspective(600px) rotateY(${x*14}deg) rotateX(${-y*14}deg) scale(1.02)`;
    };
    const reset = () => { el.style.transform = "perspective(600px) rotateY(0deg) rotateX(0deg) scale(1)"; };
    el.addEventListener("mousemove", handle);
    el.addEventListener("mouseleave", reset);
    return () => { el.removeEventListener("mousemove", handle); el.removeEventListener("mouseleave", reset); };
  }, []);
}

// ── Animated Counter ──────────────────────────────────────────────────────────
function Counter({ target, duration=1200 }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0; const step = target / (duration / 16);
    const t = setInterval(() => { start += step; if (start >= target) { setVal(target); clearInterval(t); } else setVal(Math.floor(start)); }, 16);
    return () => clearInterval(t);
  }, [target]);
  return <span>{val.toLocaleString()}</span>;
}

// ── Toast ──────────────────────────────────────────────────────────────────────
function Toast({ msg, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  return (
    <div className="toast">
      <span style={{fontSize:"1.4rem"}}>✅</span>
      <div>
        <div style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"0.88rem"}}>{msg}</div>
        <div style={{fontSize:"0.75rem",color:"var(--muted)",marginTop:2}}>Just now</div>
      </div>
      <button onClick={onClose} style={{marginLeft:"auto",background:"none",border:"none",color:"var(--muted)",cursor:"pointer",fontSize:"1.1rem"}}>✕</button>
    </div>
  );
}

// ── Login Page ─────────────────────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ email:"admin@hospital.com", password:"" });
  const [role, setRole] = useState("Admin");
  const cardRef = useRef();
  useTilt(cardRef);

  const submit = () => {
    if (form.email && form.password) onLogin(role);
  };

  return (
    <div className="login-page">
      {/* orbs */}
      <div className="orb" style={{width:500,height:500,background:"var(--blue)",top:-100,left:-150,animation:"float 6s ease-in-out infinite"}} />
      <div className="orb" style={{width:400,height:400,background:"var(--purple)",bottom:-100,right:-100,animation:"float 8s ease-in-out infinite reverse"}} />
      <div className="orb" style={{width:300,height:300,background:"var(--teal)",top:"50%",left:"50%",animation:"float 7s ease-in-out infinite 2s"}} />

      {/* floating particles */}
      {[...Array(20)].map((_,i)=>(
        <div key={i} style={{
          position:"absolute",
          left:`${Math.random()*100}%`, top:`${Math.random()*100}%`,
          width: Math.random()*4+2, height: Math.random()*4+2,
          borderRadius:"50%", background:"rgba(59,158,255,0.4)",
          animation:`float ${3+Math.random()*5}s ease-in-out infinite ${Math.random()*3}s`
        }} />
      ))}

      <div className="login-card tilt-card" ref={cardRef}>
        {/* logo */}
        <div style={{textAlign:"center",marginBottom:"2rem"}}>
          <div style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:64,height:64,borderRadius:18,background:"linear-gradient(135deg,var(--blue),var(--cyan))",marginBottom:"1rem",animation:"glow 2s ease-in-out infinite",boxShadow:"0 0 24px rgba(59,158,255,0.5)"}}>
            <div className="med-cross">
              <div className="med-cross-h" style={{background:"#fff"}} />
              <div className="med-cross-v" style={{background:"#fff"}} />
            </div>
          </div>
          <h1 style={{fontFamily:"var(--font)",fontSize:"1.8rem",fontWeight:800}} className="grad-text">MediCore HMS</h1>
          <p style={{color:"var(--muted)",fontSize:"0.85rem",marginTop:4}}>Hospital Management System</p>
        </div>

        {/* role selector */}
        <div style={{display:"flex",gap:8,marginBottom:"1.5rem"}}>
          {["Admin","Doctor","Patient","Reception"].map(r=>(
            <button key={r} onClick={()=>setRole(r)} style={{flex:1,padding:"8px 4px",borderRadius:10,border:`1px solid ${role===r?"var(--blue)":"var(--border)"}`,background:role===r?"rgba(59,158,255,0.15)":"transparent",color:role===r?"var(--blue)":"var(--muted)",fontFamily:"var(--font)",fontWeight:700,fontSize:"0.72rem",cursor:"pointer",transition:"all 0.2s"}}>
              {r}
            </button>
          ))}
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:"1rem",marginBottom:"1.5rem"}}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="admin@hospital.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="••••••••" onKeyDown={e=>e.key==="Enter"&&submit()} />
          </div>
        </div>

        <button className="shimmer-btn" onClick={submit} style={{width:"100%",padding:"14px",fontSize:"1rem",borderRadius:14}}>
          Sign In as {role} →
        </button>

        <p style={{textAlign:"center",color:"var(--muted)",fontSize:"0.78rem",marginTop:"1rem"}}>
          Demo: any password works • v2.4.1
        </p>
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard() {
  const stats = [
    { label:"Total Patients", val:1284, trend:"+12% this week", icon:"👥", grad:"linear-gradient(135deg,#1a6fff,#00e5ff)" },
    { label:"Today's Appointments", val:47, trend:"+5 from yesterday", icon:"📅", grad:"linear-gradient(135deg,#7c3aed,#a78bfa)" },
    { label:"Beds Available", val:38, trend:"12 occupied today", icon:"🛏️", grad:"linear-gradient(135deg,#059669,#34d399)" },
    { label:"Revenue Today", val:84200, trend:"₹84,200 collected", icon:"💰", grad:"linear-gradient(135deg,#d97706,#fbbf24)" },
  ];

  const maxP = Math.max(...CHART_DATA.patients);

  return (
    <div className="fade-up">
      <div style={{marginBottom:"2rem"}}>
        <h2 style={{fontFamily:"var(--font)",fontSize:"1.6rem",fontWeight:800}}>Good morning, Admin 👋</h2>
        <p style={{color:"var(--muted)",marginTop:4,fontSize:"0.9rem"}}>Here's what's happening at MediCore today</p>
      </div>

      {/* stats */}
      <div className="stat-grid">
        {stats.map((s,i)=>{
          const ref = useRef(); useTilt(ref);
          return (
            <div key={i} className="stat-card tilt-card" ref={ref} style={{background:s.grad,animationDelay:`${i*0.1}s`}}>
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-num"><Counter target={typeof s.val==="number"?s.val:0} /></div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-trend">↑ {s.trend}</div>
            </div>
          );
        })}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.2rem",marginBottom:"1.2rem"}}>
        {/* bar chart */}
        <div className="glass" style={{padding:"1.5rem"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.2rem"}}>
            <h3 style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"1rem"}}>Weekly Patients</h3>
            <span className="badge badge-blue">This week</span>
          </div>
          <div className="bar-chart">
            {CHART_DATA.patients.map((v,i)=>(
              <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
                <div className="bar" data-val={v} style={{width:"100%",height:`${(v/maxP)*100}%`,background:`linear-gradient(to top, ${COLORS[i]}, ${COLORS[i]}88)`}} />
                <span style={{fontSize:"0.7rem",color:"var(--muted)",fontFamily:"var(--font)",fontWeight:600}}>{CHART_DATA.labels[i]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* recent activity */}
        <div className="glass" style={{padding:"1.5rem"}}>
          <h3 style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"1rem",marginBottom:"1.2rem"}}>Live Activity</h3>
          <div className="timeline">
            {[
              { text:"Rohan Verma admitted to ICU", time:"9 min ago",  color:"var(--red)" },
              { text:"Appointment A002 confirmed",  time:"23 min ago", color:"var(--green)" },
              { text:"Bill B003 generated — ₹18,500",time:"41 min ago",color:"var(--yellow)" },
              { text:"Dr. Mehra marked available",   time:"1 hr ago",  color:"var(--blue)" },
              { text:"Bed 14-B released",            time:"2 hr ago",  color:"var(--teal)" },
            ].map((a,i)=>(
              <div className="tl-item" key={i} style={{"--dot-color":a.color}}>
                <div style={{fontSize:"0.85rem"}}>{a.text}</div>
                <div style={{fontSize:"0.73rem",color:"var(--muted)",marginTop:2}}>{a.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* dept utilization */}
      <div className="glass" style={{padding:"1.5rem"}}>
        <h3 style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"1rem",marginBottom:"1.2rem"}}>Department Utilization</h3>
        <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
          {[
            { dept:"Cardiology", pct:78, color:"var(--blue)" },
            { dept:"Neurology",  pct:62, color:"var(--purple)" },
            { dept:"ICU",        pct:91, color:"var(--red)" },
            { dept:"Orthopedics",pct:45, color:"var(--teal)" },
            { dept:"General",    pct:55, color:"var(--green)" },
          ].map((d,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:"1rem"}}>
              <span style={{fontFamily:"var(--font)",fontWeight:600,fontSize:"0.82rem",minWidth:110,color:"var(--muted)"}}>{d.dept}</span>
              <div className="progress-bar" style={{flex:1}}>
                <div className="progress-fill" style={{width:`${d.pct}%`,background:d.color}} />
              </div>
              <span style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"0.82rem",minWidth:36,textAlign:"right",color:d.color}}>{d.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Patients ───────────────────────────────────────────────────────────────────
function Patients({ onToast }) {
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [patients, setPatients] = useState(PATIENTS);
  const [form, setForm] = useState({ name:"",age:"",blood:"A+",doctor:"Dr. Mehra",dept:"General",status:"outpatient" });

  const filtered = patients.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.id.includes(search));

  const add = () => {
    if (!form.name || !form.age) return;
    setPatients([...patients, { ...form, id:`P00${patients.length+1}`, date: new Date().toISOString().slice(0,10) }]);
    setShowAdd(false);
    onToast("Patient registered successfully!");
    setForm({ name:"",age:"",blood:"A+",doctor:"Dr. Mehra",dept:"General",status:"outpatient" });
  };

  return (
    <div className="fade-up">
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.5rem"}}>
        <div>
          <h2 style={{fontFamily:"var(--font)",fontSize:"1.5rem",fontWeight:800}}>Patients</h2>
          <p style={{color:"var(--muted)",fontSize:"0.85rem"}}>{filtered.length} records found</p>
        </div>
        <button className="shimmer-btn" onClick={()=>setShowAdd(true)} style={{padding:"10px 20px",fontSize:"0.88rem"}}>+ Register Patient</button>
      </div>

      <div className="glass" style={{padding:"1rem",marginBottom:"1rem"}}>
        <input className="form-input" placeholder="🔍  Search by name or ID…" value={search} onChange={e=>setSearch(e.target.value)} style={{width:"100%",background:"transparent",border:"none",fontSize:"0.95rem"}} />
      </div>

      <div className="glass" style={{padding:0,overflow:"hidden"}}>
        <table className="data-table">
          <thead>
            <tr>
              {["ID","Patient","Age","Blood","Doctor","Department","Status","Admitted"].map(h=>(
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p,i)=>(
              <tr key={p.id} style={{animationDelay:`${i*0.05}s`}}>
                <td style={{fontFamily:"var(--font)",fontWeight:700,color:"var(--blue)",fontSize:"0.8rem"}}>{p.id}</td>
                <td><div style={{display:"flex",alignItems:"center",gap:10}}><Avatar name={p.name} color={COLORS[i%COLORS.length]} /><span style={{fontWeight:500}}>{p.name}</span></div></td>
                <td>{p.age}</td>
                <td><span style={{fontFamily:"var(--font)",fontWeight:700,color:"var(--cyan)"}}>{p.blood}</span></td>
                <td style={{color:"var(--muted)",fontSize:"0.85rem"}}>{p.doctor}</td>
                <td><span className="badge badge-purple">{p.dept}</span></td>
                <td><StatusBadge s={p.status} /></td>
                <td style={{color:"var(--muted)",fontSize:"0.82rem"}}>{p.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="overlay" onClick={e=>e.target===e.currentTarget&&setShowAdd(false)}>
          <div className="modal">
            <h3 style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"1.2rem",marginBottom:"1.5rem"}}>Register New Patient</h3>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem",marginBottom:"1rem"}}>
              {[["name","Full Name","text"],["age","Age","number"]].map(([k,l,t])=>(
                <div className="form-group" key={k}>
                  <label className="form-label">{l}</label>
                  <input className="form-input" type={t} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} />
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Blood Group</label>
                <select className="form-input form-select" value={form.blood} onChange={e=>setForm({...form,blood:e.target.value})}>
                  {["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(b=><option key={b}>{b}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-input form-select" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
                  {["admitted","outpatient","critical"].map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div style={{display:"flex",gap:"0.75rem",marginTop:"1.5rem"}}>
              <button className="shimmer-btn" onClick={add} style={{flex:1,padding:"12px",fontSize:"0.9rem"}}>Register</button>
              <button onClick={()=>setShowAdd(false)} style={{flex:1,padding:"12px",fontSize:"0.9rem",background:"rgba(255,255,255,0.05)",border:"1px solid var(--border)",borderRadius:12,color:"var(--muted)",cursor:"pointer",fontFamily:"var(--font)",fontWeight:600}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Doctors ────────────────────────────────────────────────────────────────────
function Doctors() {
  return (
    <div className="fade-up">
      <h2 style={{fontFamily:"var(--font)",fontSize:"1.5rem",fontWeight:800,marginBottom:"1.5rem"}}>Medical Staff</h2>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:"1.2rem"}}>
        {DOCTORS.map((d,i)=>{
          const ref = useRef(); useTilt(ref);
          return (
            <div key={d.id} className="glass tilt-card fade-up" ref={ref} style={{padding:"1.5rem",animationDelay:`${i*0.1}s`}}>
              <div style={{display:"flex",alignItems:"center",gap:"1rem",marginBottom:"1rem"}}>
                <div style={{width:52,height:52,borderRadius:16,background:`linear-gradient(135deg,${COLORS[i]},${COLORS[(i+2)%COLORS.length]})`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"var(--font)",fontWeight:800,fontSize:"1.1rem",color:"#fff",animation:"glow 3s ease-in-out infinite",flexShrink:0}}>
                  {d.name.split(" ")[1][0]}{d.name.split(" ")[2]?.[0]||""}
                </div>
                <div>
                  <div style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"0.95rem"}}>{d.name}</div>
                  <div style={{color:"var(--muted)",fontSize:"0.8rem"}}>{d.spec}</div>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"0.5rem",marginBottom:"1rem"}}>
                {[[d.exp+"yr","Experience"],[d.patients,"Patients"],["⭐"+d.rating,"Rating"]].map(([v,l])=>(
                  <div key={l} style={{background:"rgba(255,255,255,0.04)",borderRadius:10,padding:"8px",textAlign:"center"}}>
                    <div style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"0.9rem"}}>{v}</div>
                    <div style={{color:"var(--muted)",fontSize:"0.68rem"}}>{l}</div>
                  </div>
                ))}
              </div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <StatusBadge s={d.status} />
                <span style={{fontFamily:"var(--font)",fontWeight:700,color:"var(--cyan)",fontSize:"0.9rem"}}>₹{d.fee}/visit</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Appointments ───────────────────────────────────────────────────────────────
function Appointments({ onToast }) {
  const [apts, setApts] = useState(APPOINTMENTS);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ patient:"",doctor:"Dr. Mehra",date:"",time:"",type:"Consultation" });

  const add = () => {
    if (!form.patient || !form.date) return;
    setApts([...apts, { ...form, id:`A00${apts.length+1}`, status:"pending" }]);
    setShowAdd(false);
    onToast("Appointment booked! Email sent ✉️");
    setForm({ patient:"",doctor:"Dr. Mehra",date:"",time:"",type:"Consultation" });
  };

  const confirm = id => { setApts(apts.map(a=>a.id===id?{...a,status:"confirmed"}:a)); onToast("Appointment confirmed!"); };

  return (
    <div className="fade-up">
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.5rem"}}>
        <div>
          <h2 style={{fontFamily:"var(--font)",fontSize:"1.5rem",fontWeight:800}}>Appointments</h2>
          <p style={{color:"var(--muted)",fontSize:"0.85rem"}}>{apts.length} total scheduled</p>
        </div>
        <button className="shimmer-btn" onClick={()=>setShowAdd(true)} style={{padding:"10px 20px",fontSize:"0.88rem"}}>+ Book Appointment</button>
      </div>

      <div className="glass" style={{padding:0,overflow:"hidden"}}>
        <table className="data-table">
          <thead>
            <tr>{["ID","Patient","Doctor","Date","Time","Type","Status","Action"].map(h=><th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {apts.map((a,i)=>(
              <tr key={a.id}>
                <td style={{fontFamily:"var(--font)",fontWeight:700,color:"var(--blue)",fontSize:"0.8rem"}}>{a.id}</td>
                <td style={{fontWeight:500}}>{a.patient}</td>
                <td style={{color:"var(--muted)",fontSize:"0.85rem"}}>{a.doctor}</td>
                <td style={{fontFamily:"var(--font)",fontWeight:600,color:"var(--cyan)"}}>{a.date}</td>
                <td>{a.time}</td>
                <td><span className="badge badge-purple">{a.type}</span></td>
                <td><StatusBadge s={a.status} /></td>
                <td>
                  {a.status==="pending" && (
                    <button onClick={()=>confirm(a.id)} style={{background:"rgba(52,211,153,0.15)",border:"1px solid rgba(52,211,153,0.3)",color:"var(--green)",fontFamily:"var(--font)",fontWeight:700,fontSize:"0.75rem",padding:"5px 12px",borderRadius:8,cursor:"pointer",transition:"all 0.2s"}}>
                      Confirm
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="overlay" onClick={e=>e.target===e.currentTarget&&setShowAdd(false)}>
          <div className="modal">
            <h3 style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"1.2rem",marginBottom:"1.5rem"}}>Book Appointment</h3>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem",marginBottom:"1rem"}}>
              <div className="form-group" style={{gridColumn:"1/-1"}}>
                <label className="form-label">Patient Name</label>
                <input className="form-input" value={form.patient} onChange={e=>setForm({...form,patient:e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Doctor</label>
                <select className="form-input form-select" value={form.doctor} onChange={e=>setForm({...form,doctor:e.target.value})}>
                  {DOCTORS.map(d=><option key={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-input form-select" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                  {["Consultation","Follow-up","Check-up","Surgery Prep","Emergency"].map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="form-input" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Time</label>
                <input className="form-input" type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} />
              </div>
            </div>
            <div style={{display:"flex",gap:"0.75rem",marginTop:"1.5rem"}}>
              <button className="shimmer-btn" onClick={add} style={{flex:1,padding:"12px",fontSize:"0.9rem"}}>Book & Notify</button>
              <button onClick={()=>setShowAdd(false)} style={{flex:1,padding:"12px",background:"rgba(255,255,255,0.05)",border:"1px solid var(--border)",borderRadius:12,color:"var(--muted)",cursor:"pointer",fontFamily:"var(--font)",fontWeight:600,fontSize:"0.9rem"}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Billing ────────────────────────────────────────────────────────────────────
function Billing({ onToast }) {
  const [bills, setBills] = useState(BILLING);
  const pay = id => { setBills(bills.map(b=>b.id===id?{...b,status:"paid"}:b)); onToast("Payment recorded successfully!"); };
  const total = bills.reduce((s,b)=>s+b.amount,0);
  const paid  = bills.filter(b=>b.status==="paid").reduce((s,b)=>s+b.amount,0);

  return (
    <div className="fade-up">
      <h2 style={{fontFamily:"var(--font)",fontSize:"1.5rem",fontWeight:800,marginBottom:"1.5rem"}}>Billing & Finance</h2>

      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1rem",marginBottom:"1.5rem"}}>
        {[
          { label:"Total Billed", val:`₹${total.toLocaleString()}`, color:"var(--blue)" },
          { label:"Collected",    val:`₹${paid.toLocaleString()}`,  color:"var(--green)" },
          { label:"Outstanding",  val:`₹${(total-paid).toLocaleString()}`, color:"var(--red)" },
        ].map((s,i)=>{
          const ref=useRef(); useTilt(ref);
          return (
            <div key={i} className="glass tilt-card" ref={ref} style={{padding:"1.4rem",textAlign:"center"}}>
              <div style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"1.8rem",color:s.color}}>{s.val}</div>
              <div style={{color:"var(--muted)",fontSize:"0.82rem",marginTop:4}}>{s.label}</div>
            </div>
          );
        })}
      </div>

      <div className="glass" style={{padding:0,overflow:"hidden"}}>
        <table className="data-table">
          <thead>
            <tr>{["Bill ID","Patient","Items","Amount","Date","Status","Action"].map(h=><th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {bills.map(b=>(
              <tr key={b.id}>
                <td style={{fontFamily:"var(--font)",fontWeight:700,color:"var(--blue)",fontSize:"0.8rem"}}>{b.id}</td>
                <td style={{fontWeight:500}}>{b.patient}</td>
                <td style={{color:"var(--muted)",fontSize:"0.82rem",maxWidth:200}}>{b.items}</td>
                <td style={{fontFamily:"var(--font)",fontWeight:800,color:"var(--cyan)"}}> ₹{b.amount.toLocaleString()}</td>
                <td style={{color:"var(--muted)",fontSize:"0.82rem"}}>{b.date}</td>
                <td><StatusBadge s={b.status} /></td>
                <td>
                  {b.status==="pending" && (
                    <button onClick={()=>pay(b.id)} style={{background:"rgba(59,158,255,0.15)",border:"1px solid rgba(59,158,255,0.3)",color:"var(--blue)",fontFamily:"var(--font)",fontWeight:700,fontSize:"0.75rem",padding:"5px 12px",borderRadius:8,cursor:"pointer"}}>
                      Mark Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Beds ───────────────────────────────────────────────────────────────────────
function Beds({ onToast }) {
  const TOTAL = 64;
  const [beds, setBeds] = useState(() =>
    Array.from({ length: TOTAL }, (_, i) => ({
      id: i + 1,
      status: i < 26 ? "occupied" : i < 32 ? "reserved" : "free",
    }))
  );
  const free = beds.filter(b=>b.status==="free").length;
  const occ  = beds.filter(b=>b.status==="occupied").length;
  const res  = beds.filter(b=>b.status==="reserved").length;

  const toggle = id => {
    setBeds(beds.map(b=>{
      if (b.id!==id) return b;
      const next = b.status==="free"?"occupied":b.status==="occupied"?"reserved":"free";
      return {...b,status:next};
    }));
    onToast("Bed status updated!");
  };

  return (
    <div className="fade-up">
      <h2 style={{fontFamily:"var(--font)",fontSize:"1.5rem",fontWeight:800,marginBottom:"1.5rem"}}>Bed Management</h2>

      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1rem",marginBottom:"1.5rem"}}>
        {[
          { label:"Available", val:free, color:"var(--green)", icon:"🟢" },
          { label:"Occupied",  val:occ,  color:"var(--red)",   icon:"🔴" },
          { label:"Reserved",  val:res,  color:"var(--yellow)",icon:"🟡" },
        ].map((s,i)=>(
          <div key={i} className="glass" style={{padding:"1.2rem",display:"flex",alignItems:"center",gap:"1rem"}}>
            <span style={{fontSize:"1.8rem"}}>{s.icon}</span>
            <div>
              <div style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"1.6rem",color:s.color}}>{s.val}</div>
              <div style={{color:"var(--muted)",fontSize:"0.8rem"}}>{s.label} beds</div>
            </div>
          </div>
        ))}
      </div>

      <div className="glass" style={{padding:"1.5rem"}}>
        <p style={{color:"var(--muted)",fontSize:"0.8rem",marginBottom:"1rem"}}>Click a bed to cycle status: Free → Occupied → Reserved</p>
        <div className="bed-grid">
          {beds.map(b=>(
            <div key={b.id} className={`bed-cell bed-${b.status}`} onClick={()=>toggle(b.id)} title={`Bed ${b.id} — ${b.status}`}>
              {b.id}
            </div>
          ))}
        </div>
        <div style={{display:"flex",gap:"1.5rem",marginTop:"1.2rem",fontSize:"0.78rem",color:"var(--muted)"}}>
          {[["bed-free","Free"],["bed-occupied","Occupied"],["bed-reserved","Reserved"]].map(([cls,l])=>(
            <div key={l} style={{display:"flex",alignItems:"center",gap:6}}>
              <div className={`bed-cell ${cls}`} style={{width:18,height:18,fontSize:"0.5rem",borderRadius:4}} />
              {l}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Medical Records ────────────────────────────────────────────────────────────
function MedicalRecords({ onToast }) {
  const [records, setRecords] = useState([
    { id:"R001", patient:"Arjun Sharma",   doctor:"Dr. Mehra",  date:"2025-05-18", diagnosis:"Hypertension Stage 2",       prescription:"Amlodipine 5mg, Metoprolol 25mg", notes:"BP 160/100. Follow-up in 2 weeks.", dept:"Cardiology" },
    { id:"R002", patient:"Priya Nair",     doctor:"Dr. Kapoor", date:"2025-05-19", diagnosis:"Migraine with Aura",          prescription:"Sumatriptan 50mg, Ibuprofen 400mg",notes:"Avoid triggers. MRI scheduled.",    dept:"Neurology" },
    { id:"R003", patient:"Rohan Verma",    doctor:"Dr. Singh",  date:"2025-05-17", diagnosis:"Femur Fracture (Right)",      prescription:"Morphine 10mg IV, Calcium+D3",    notes:"Surgery scheduled 21 May.",         dept:"Orthopedics" },
    { id:"R004", patient:"Karan Malhotra", doctor:"Dr. Kapoor", date:"2025-05-19", diagnosis:"Viral Fever + Dehydration",   prescription:"Paracetamol 500mg, ORS, Rest",    notes:"Admit if fever persists >3 days.",  dept:"General" },
    { id:"R005", patient:"Sneha Reddy",    doctor:"Dr. Pillai", date:"2025-05-18", diagnosis:"PCOS",                        prescription:"Metformin 500mg, Folic Acid",      notes:"Lifestyle modification advised.",   dept:"Gynecology" },
  ]);
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ patient:"", doctor:"Dr. Mehra", diagnosis:"", prescription:"", notes:"", dept:"General" });

  const add = () => {
    if (!form.patient || !form.diagnosis) return;
    setRecords([...records, { ...form, id:`R00${records.length+1}`, date: new Date().toISOString().slice(0,10) }]);
    setShowAdd(false);
    onToast("Medical record added!");
    setForm({ patient:"", doctor:"Dr. Mehra", diagnosis:"", prescription:"", notes:"", dept:"General" });
  };

  return (
    <div className="fade-up">
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.5rem"}}>
        <div>
          <h2 style={{fontFamily:"var(--font)",fontSize:"1.5rem",fontWeight:800}}>Medical Records</h2>
          <p style={{color:"var(--muted)",fontSize:"0.85rem"}}>{records.length} records stored securely</p>
        </div>
        <button className="shimmer-btn" onClick={()=>setShowAdd(true)} style={{padding:"10px 20px",fontSize:"0.88rem"}}>+ Add Record</button>
      </div>

      <div style={{display:"grid",gridTemplateColumns: selected ? "1fr 1fr" : "1fr",gap:"1.2rem"}}>
        {/* list */}
        <div style={{display:"flex",flexDirection:"column",gap:"0.75rem"}}>
          {records.map((r,i)=>(
            <div key={r.id} className={`glass slide-in`} onClick={()=>setSelected(r===selected?null:r)}
              style={{padding:"1.2rem",cursor:"pointer",animationDelay:`${i*0.07}s`,borderColor:selected?.id===r.id?"var(--blue)":"",transition:"border-color 0.2s,transform 0.2s",transform:selected?.id===r.id?"translateX(4px)":""}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"0.5rem"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <Avatar name={r.patient} color={COLORS[i%COLORS.length]} />
                  <div>
                    <div style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"0.9rem"}}>{r.patient}</div>
                    <div style={{color:"var(--muted)",fontSize:"0.75rem"}}>{r.doctor} · {r.dept}</div>
                  </div>
                </div>
                <div style={{textAlign:"right"}}>
                  <span className="badge badge-purple">{r.id}</span>
                  <div style={{color:"var(--muted)",fontSize:"0.72rem",marginTop:4}}>{r.date}</div>
                </div>
              </div>
              <div style={{background:"rgba(255,255,255,0.03)",borderRadius:10,padding:"10px 12px"}}>
                <div style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"0.82rem",color:"var(--cyan)",marginBottom:3}}>Diagnosis</div>
                <div style={{fontSize:"0.85rem"}}>{r.diagnosis}</div>
              </div>
            </div>
          ))}
        </div>

        {/* detail panel */}
        {selected && (
          <div className="glass fade-up" style={{padding:"1.5rem",alignSelf:"start",position:"sticky",top:"80px"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.2rem"}}>
              <h3 style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"1.1rem"}}>Record Detail</h3>
              <button onClick={()=>setSelected(null)} style={{background:"none",border:"none",color:"var(--muted)",cursor:"pointer",fontSize:"1.1rem"}}>✕</button>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:"1.2rem",padding:"1rem",background:"rgba(255,255,255,0.03)",borderRadius:12}}>
              <Avatar name={selected.patient} color="var(--blue)" />
              <div>
                <div style={{fontFamily:"var(--font)",fontWeight:800}}>{selected.patient}</div>
                <div style={{color:"var(--muted)",fontSize:"0.8rem"}}>{selected.doctor} · {selected.date}</div>
              </div>
            </div>
            {[
              ["🩺 Diagnosis", selected.diagnosis, "var(--cyan)"],
              ["💊 Prescription", selected.prescription, "var(--green)"],
              ["📝 Doctor Notes", selected.notes, "var(--yellow)"],
            ].map(([label,val,color])=>(
              <div key={label} style={{marginBottom:"1rem"}}>
                <div style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"0.75rem",color,textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:6}}>{label}</div>
                <div style={{background:"rgba(255,255,255,0.03)",borderRadius:10,padding:"10px 12px",fontSize:"0.87rem",lineHeight:1.6}}>{val}</div>
              </div>
            ))}
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>{onToast("Record downloaded as PDF!");}} style={{flex:1,padding:"10px",background:"rgba(59,158,255,0.12)",border:"1px solid rgba(59,158,255,0.3)",borderRadius:10,color:"var(--blue)",fontFamily:"var(--font)",fontWeight:700,fontSize:"0.8rem",cursor:"pointer"}}>⬇ Download PDF</button>
              <button onClick={()=>{onToast("Report emailed to patient!");}} style={{flex:1,padding:"10px",background:"rgba(52,211,153,0.12)",border:"1px solid rgba(52,211,153,0.3)",borderRadius:10,color:"var(--green)",fontFamily:"var(--font)",fontWeight:700,fontSize:"0.8rem",cursor:"pointer"}}>✉ Email Report</button>
            </div>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="overlay" onClick={e=>e.target===e.currentTarget&&setShowAdd(false)}>
          <div className="modal">
            <h3 style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"1.2rem",marginBottom:"1.5rem"}}>Add Medical Record</h3>
            <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
                <div className="form-group">
                  <label className="form-label">Patient Name</label>
                  <input className="form-input" value={form.patient} onChange={e=>setForm({...form,patient:e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Doctor</label>
                  <select className="form-input form-select" value={form.doctor} onChange={e=>setForm({...form,doctor:e.target.value})}>
                    {DOCTORS.map(d=><option key={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Diagnosis</label>
                <input className="form-input" value={form.diagnosis} onChange={e=>setForm({...form,diagnosis:e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Prescription</label>
                <textarea className="form-input" rows={2} value={form.prescription} onChange={e=>setForm({...form,prescription:e.target.value})} style={{resize:"vertical"}} />
              </div>
              <div className="form-group">
                <label className="form-label">Doctor Notes</label>
                <textarea className="form-input" rows={2} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} style={{resize:"vertical"}} />
              </div>
            </div>
            <div style={{display:"flex",gap:"0.75rem",marginTop:"1.5rem"}}>
              <button className="shimmer-btn" onClick={add} style={{flex:1,padding:"12px",fontSize:"0.9rem"}}>Save Record</button>
              <button onClick={()=>setShowAdd(false)} style={{flex:1,padding:"12px",background:"rgba(255,255,255,0.05)",border:"1px solid var(--border)",borderRadius:12,color:"var(--muted)",cursor:"pointer",fontFamily:"var(--font)",fontWeight:600,fontSize:"0.9rem"}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Analytics ──────────────────────────────────────────────────────────────────
function Analytics() {
  const depts = [
    { name:"Cardiology",  patients:124, revenue:98000, satisfaction:94, color:"var(--blue)" },
    { name:"Neurology",   patients:87,  revenue:72000, satisfaction:91, color:"var(--purple)" },
    { name:"ICU",         patients:32,  revenue:185000,satisfaction:89, color:"var(--red)" },
    { name:"Orthopedics", patients:98,  revenue:64000, satisfaction:96, color:"var(--teal)" },
    { name:"Gynecology",  patients:76,  revenue:52000, satisfaction:97, color:"var(--pink)" },
    { name:"General",     patients:210, revenue:41000, satisfaction:88, color:"var(--green)" },
  ];
  const maxRev = Math.max(...depts.map(d=>d.revenue));
  const maxPat = Math.max(...depts.map(d=>d.patients));

  const monthly = {
    labels:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
    patients:[820,910,875,1040,1120,980,1050,1180,1090,1240,1300,1284],
    revenue: [310,380,360,430,480,420,455,510,490,540,580,560],
  };
  const maxMR = Math.max(...monthly.revenue);

  return (
    <div className="fade-up">
      <h2 style={{fontFamily:"var(--font)",fontSize:"1.5rem",fontWeight:800,marginBottom:"1.5rem"}}>Analytics & Reports</h2>

      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"1rem",marginBottom:"1.5rem"}}>
        {[
          { label:"Total Revenue (YTD)", val:"₹51.2L",  sub:"↑ 18% vs last year", color:"var(--cyan)" },
          { label:"Avg Daily Patients",  val:"142",      sub:"↑ 12% this month",   color:"var(--green)" },
          { label:"Avg Satisfaction",    val:"92.5%",    sub:"Based on 1,284 reviews",color:"var(--yellow)" },
          { label:"Readmission Rate",    val:"3.2%",     sub:"↓ 0.8% improvement", color:"var(--purple)" },
        ].map((k,i)=>{
          const ref=useRef(); useTilt(ref);
          return (
            <div key={i} className="glass tilt-card" ref={ref} style={{padding:"1.3rem"}}>
              <div style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"1.7rem",color:k.color}}>{k.val}</div>
              <div style={{fontFamily:"var(--font)",fontWeight:600,fontSize:"0.8rem",marginTop:2}}>{k.label}</div>
              <div style={{color:"var(--muted)",fontSize:"0.74rem",marginTop:4}}>{k.sub}</div>
            </div>
          );
        })}
      </div>

      {/* monthly revenue trend */}
      <div className="glass" style={{padding:"1.5rem",marginBottom:"1.2rem"}}>
        <h3 style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"1rem",marginBottom:"1.2rem"}}>Monthly Revenue Trend (₹ in thousands)</h3>
        <div className="bar-chart" style={{height:140}}>
          {monthly.revenue.map((v,i)=>(
            <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
              <div className="bar" data-val={`₹${v}K`} style={{width:"100%",height:`${(v/maxMR)*100}%`,background:`linear-gradient(to top,var(--blue),var(--cyan))`}} />
              <span style={{fontSize:"0.65rem",color:"var(--muted)",fontFamily:"var(--font)",fontWeight:600}}>{monthly.labels[i]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* dept table */}
      <div className="glass" style={{padding:0,overflow:"hidden",marginBottom:"1.2rem"}}>
        <div style={{padding:"1.2rem 1.5rem",borderBottom:"1px solid var(--border)"}}>
          <h3 style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"1rem"}}>Department Performance</h3>
        </div>
        <table className="data-table">
          <thead>
            <tr>{["Department","Patients","Revenue","Utilization","Satisfaction"].map(h=><th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {depts.map((d,i)=>(
              <tr key={i}>
                <td><div style={{display:"flex",alignItems:"center",gap:10}}><div style={{width:10,height:10,borderRadius:3,background:d.color}} /><span style={{fontFamily:"var(--font)",fontWeight:600}}>{d.name}</span></div></td>
                <td>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div className="progress-bar" style={{width:80}}>
                      <div className="progress-fill" style={{width:`${(d.patients/maxPat)*100}%`,background:d.color}} />
                    </div>
                    <span style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"0.85rem"}}>{d.patients}</span>
                  </div>
                </td>
                <td style={{fontFamily:"var(--font)",fontWeight:700,color:"var(--cyan)"}}>₹{(d.revenue/1000).toFixed(0)}K</td>
                <td>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div className="progress-bar" style={{width:80}}>
                      <div className="progress-fill" style={{width:`${(d.revenue/maxRev)*100}%`,background:d.color}} />
                    </div>
                    <span style={{fontSize:"0.82rem",color:"var(--muted)"}}>{Math.round((d.revenue/maxRev)*100)}%</span>
                  </div>
                </td>
                <td>
                  <span style={{fontFamily:"var(--font)",fontWeight:700,color:d.satisfaction>=95?"var(--green)":d.satisfaction>=90?"var(--yellow)":"var(--red)"}}>
                    ⭐ {d.satisfaction}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* pie-style legend */}
      <div className="glass" style={{padding:"1.5rem"}}>
        <h3 style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"1rem",marginBottom:"1.2rem"}}>Patient Distribution by Department</h3>
        <div style={{display:"flex",flexWrap:"wrap",gap:"1rem"}}>
          {depts.map((d,i)=>{
            const total = depts.reduce((s,x)=>s+x.patients,0);
            const pct = ((d.patients/total)*100).toFixed(1);
            return (
              <div key={i} style={{flex:"1 1 140px",background:"rgba(255,255,255,0.03)",borderRadius:14,padding:"1rem",borderTop:`3px solid ${d.color}`}}>
                <div style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"1.4rem",color:d.color}}>{pct}%</div>
                <div style={{fontFamily:"var(--font)",fontWeight:600,fontSize:"0.82rem",marginTop:2}}>{d.name}</div>
                <div style={{color:"var(--muted)",fontSize:"0.75rem"}}>{d.patients} patients</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Settings ───────────────────────────────────────────────────────────────────
function Settings({ onToast }) {
  const [settings, setSettings] = useState({
    hospitalName: "MediCore General Hospital",
    email: "admin@medicore.in",
    phone: "+91 98765 43210",
    address: "14, Health Avenue, Mumbai — 400001",
    emailNotifs: true,
    whatsappNotifs: true,
    smsNotifs: false,
    autoConfirm: false,
    darkMode: true,
    twoFactor: true,
    backupFreq: "daily",
    timezone: "Asia/Kolkata",
  });

  const toggle = key => setSettings(s=>({...s,[key]:!s[key]}));

  const Toggle = ({ k }) => (
    <div onClick={()=>toggle(k)} style={{
      width:44,height:24,borderRadius:99,background:settings[k]?"var(--blue)":"rgba(255,255,255,0.1)",
      cursor:"pointer",position:"relative",transition:"background 0.3s",flexShrink:0
    }}>
      <div style={{
        position:"absolute",top:3,left:settings[k]?22:3,width:18,height:18,
        borderRadius:"50%",background:"#fff",transition:"left 0.3s",
        boxShadow:"0 2px 6px rgba(0,0,0,0.3)"
      }} />
    </div>
  );

  const Section = ({title,children})=>(
    <div className="glass" style={{padding:"1.5rem",marginBottom:"1rem"}}>
      <h3 style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"0.95rem",color:"var(--muted)",textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:"1.2rem"}}>{title}</h3>
      {children}
    </div>
  );

  return (
    <div className="fade-up" style={{maxWidth:680}}>
      <h2 style={{fontFamily:"var(--font)",fontSize:"1.5rem",fontWeight:800,marginBottom:"1.5rem"}}>Settings</h2>

      <Section title="Hospital Info">
        <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
          {[["hospitalName","Hospital Name"],["email","Admin Email"],["phone","Contact Number"],["address","Address"]].map(([k,l])=>(
            <div className="form-group" key={k}>
              <label className="form-label">{l}</label>
              <input className="form-input" value={settings[k]} onChange={e=>setSettings({...settings,[k]:e.target.value})} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Notifications">
        {[
          ["emailNotifs",    "📧 Email Notifications",    "Send appointment confirmations & alerts via email"],
          ["whatsappNotifs", "💬 WhatsApp Notifications", "Send reminders & updates via WhatsApp (CallMeBot)"],
          ["smsNotifs",      "📱 SMS Notifications",      "Send SMS alerts (requires SMS gateway)"],
          ["autoConfirm",    "⚡ Auto-confirm Appointments","Automatically confirm pending appointments"],
        ].map(([k,label,desc])=>(
          <div key={k} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0",borderBottom:"1px solid var(--border)"}}>
            <div>
              <div style={{fontFamily:"var(--font)",fontWeight:600,fontSize:"0.88rem"}}>{label}</div>
              <div style={{color:"var(--muted)",fontSize:"0.78rem",marginTop:2}}>{desc}</div>
            </div>
            <Toggle k={k} />
          </div>
        ))}
      </Section>

      <Section title="Security & System">
        {[
          ["twoFactor","🔐 Two-Factor Authentication","Require OTP on login"],
          ["darkMode",  "🌙 Dark Mode",               "Use dark theme (default)"],
        ].map(([k,label,desc])=>(
          <div key={k} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0",borderBottom:"1px solid var(--border)"}}>
            <div>
              <div style={{fontFamily:"var(--font)",fontWeight:600,fontSize:"0.88rem"}}>{label}</div>
              <div style={{color:"var(--muted)",fontSize:"0.78rem",marginTop:2}}>{desc}</div>
            </div>
            <Toggle k={k} />
          </div>
        ))}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem",marginTop:"1rem"}}>
          <div className="form-group">
            <label className="form-label">Backup Frequency</label>
            <select className="form-input form-select" value={settings.backupFreq} onChange={e=>setSettings({...settings,backupFreq:e.target.value})}>
              {["hourly","daily","weekly"].map(v=><option key={v}>{v}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Timezone</label>
            <select className="form-input form-select" value={settings.timezone} onChange={e=>setSettings({...settings,timezone:e.target.value})}>
              {["Asia/Kolkata","Asia/Dubai","UTC","America/New_York","Europe/London"].map(v=><option key={v}>{v}</option>)}
            </select>
          </div>
        </div>
      </Section>

      <div style={{display:"flex",gap:"0.75rem"}}>
        <button className="shimmer-btn" onClick={()=>onToast("Settings saved successfully!")} style={{padding:"13px 28px",fontSize:"0.9rem"}}>Save Changes</button>
        <button onClick={()=>onToast("Backup triggered manually!")} style={{padding:"13px 28px",fontSize:"0.9rem",background:"rgba(167,139,250,0.12)",border:"1px solid rgba(167,139,250,0.3)",borderRadius:12,color:"var(--purple)",fontFamily:"var(--font)",fontWeight:600,cursor:"pointer"}}>Backup Now</button>
      </div>
    </div>
  );
}

// ── AI Chat Assistant ──────────────────────────────────────────────────────────
function AIChat() {
  const [messages, setMessages] = useState([
    { role:"assistant", text:"👋 Hi! I'm MediBot, your AI medical assistant. Ask me anything about patients, symptoms, medications, or hospital operations!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => { bottomRef.current?.scrollIntoView({behavior:"smooth"}); }, [messages]);

  const send = async () => {
    const q = input.trim(); if (!q || loading) return;
    setInput("");
    setMessages(m=>[...m,{role:"user",text:q}]);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:`You are MediBot, an AI assistant embedded in MediCore Hospital Management System. 
You help hospital staff (admins, doctors, receptionists) with:
- Quick medical knowledge & drug info
- Patient management tips
- Appointment scheduling advice
- Billing & hospital operations
- Symptom analysis (for triage guidance only, not diagnosis)
Keep answers concise, practical, and structured. Use bullet points where helpful. Always remind users to consult a licensed physician for medical decisions.`,
          messages:[
            ...messages.filter(m=>m.role!=="assistant"||messages.indexOf(m)>0).map(m=>({role:m.role,content:m.text})),
            {role:"user",content:q}
          ]
        })
      });
      const data = await res.json();
      const reply = data.content?.map(c=>c.text||"").join("") || "Sorry, I couldn't process that.";
      setMessages(m=>[...m,{role:"assistant",text:reply}]);
    } catch(e) {
      setMessages(m=>[...m,{role:"assistant",text:"⚠️ Connection error. Please check your API configuration."}]);
    }
    setLoading(false);
  };

  const suggestions = ["Drug interactions for Amlodipine?","Symptoms of appendicitis?","How to handle ICU overflow?","Standard discharge checklist?"];

  return (
    <div className="fade-up" style={{height:"calc(100vh - 140px)",display:"flex",flexDirection:"column"}}>
      <div style={{marginBottom:"1rem"}}>
        <h2 style={{fontFamily:"var(--font)",fontSize:"1.5rem",fontWeight:800}}>
          <span className="grad-text">MediBot</span> AI Assistant
        </h2>
        <p style={{color:"var(--muted)",fontSize:"0.85rem"}}>Powered by Claude · Medical knowledge assistant</p>
      </div>

      {/* chat window */}
      <div className="glass" style={{flex:1,overflowY:"auto",padding:"1.5rem",display:"flex",flexDirection:"column",gap:"1rem",marginBottom:"1rem"}}>
        {messages.map((m,i)=>(
          <div key={i} style={{display:"flex",gap:12,flexDirection:m.role==="user"?"row-reverse":"row",animationDelay:`${i*0.05}s`}} className="fade-up">
            <div style={{width:34,height:34,borderRadius:10,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"var(--font)",fontWeight:800,fontSize:"0.8rem",
              background:m.role==="user"?"linear-gradient(135deg,var(--blue),var(--cyan))":"linear-gradient(135deg,var(--purple),var(--pink))",
              boxShadow:m.role==="assistant"?"0 0 14px rgba(167,139,250,0.4)":"0 0 14px rgba(59,158,255,0.4)"}}>
              {m.role==="user"?"U":"🤖"}
            </div>
            <div style={{maxWidth:"75%",background:m.role==="user"?"rgba(59,158,255,0.12)":"rgba(255,255,255,0.04)",border:`1px solid ${m.role==="user"?"rgba(59,158,255,0.25)":"var(--border)"}`,borderRadius:m.role==="user"?"18px 4px 18px 18px":"4px 18px 18px 18px",padding:"12px 16px",fontSize:"0.88rem",lineHeight:1.65,whiteSpace:"pre-wrap"}}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{display:"flex",gap:12}} className="fade-up">
            <div style={{width:34,height:34,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(135deg,var(--purple),var(--pink))"}}>🤖</div>
            <div style={{background:"rgba(255,255,255,0.04)",border:"1px solid var(--border)",borderRadius:"4px 18px 18px 18px",padding:"14px 18px",display:"flex",gap:6,alignItems:"center"}}>
              {[0,1,2].map(j=><div key={j} style={{width:7,height:7,borderRadius:"50%",background:"var(--purple)",animation:`blink 1.2s ease-in-out infinite ${j*0.2}s`}} />)}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* suggestions */}
      {messages.length <= 2 && (
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:"0.75rem"}}>
          {suggestions.map((s,i)=>(
            <button key={i} onClick={()=>{setInput(s);}} style={{background:"rgba(167,139,250,0.1)",border:"1px solid rgba(167,139,250,0.25)",borderRadius:99,padding:"6px 14px",color:"var(--purple)",fontFamily:"var(--font)",fontWeight:600,fontSize:"0.78rem",cursor:"pointer",transition:"all 0.2s"}}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* input bar */}
      <div className="glass" style={{display:"flex",gap:10,padding:"10px 12px",alignItems:"center"}}>
        <input className="form-input" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Ask MediBot anything…" style={{flex:1,background:"transparent",border:"none",fontSize:"0.92rem"}} />
        <button className="shimmer-btn" onClick={send} disabled={loading} style={{padding:"10px 20px",fontSize:"0.88rem",opacity:loading?0.6:1}}>
          {loading?"…":"Send ↗"}
        </button>
      </div>
    </div>
  );
}

// ── Emergency ─────────────────────────────────────────────────────────────────
const EMRG_DATA=[
  {id:"E001",patient:"Vikram Joshi",age:60,issue:"Cardiac Arrest",severity:"critical",time:"08:14 AM",doctor:"Dr. Bose",room:"ER-01",status:"in-treatment"},
  {id:"E002",patient:"Riya Patel",age:8,issue:"High Fever + Seizure",severity:"urgent",time:"09:42 AM",doctor:"Dr. Iyer",room:"ER-03",status:"stabilized"},
  {id:"E003",patient:"Unknown Male",age:35,issue:"Road Accident - Head Injury",severity:"critical",time:"10:05 AM",doctor:"Dr. Bose",room:"ER-02",status:"in-treatment"},
];
function Emergency({onToast}){
  const[list,setList]=useState(EMRG_DATA);
  const[showAdd,setShowAdd]=useState(false);
  const[form,setForm]=useState({patient:"",age:"",issue:"",severity:"urgent",doctor:"Dr. Bose",room:"ER-06"});
  const[clock,setClock]=useState(new Date().toLocaleTimeString());
  useEffect(()=>{const t=setInterval(()=>setClock(new Date().toLocaleTimeString()),1000);return()=>clearInterval(t)},[]);
  const sc={critical:"var(--red)",urgent:"var(--orange)",moderate:"var(--yellow)"};
  const add=()=>{
    if(!form.patient||!form.issue){onToast("Fill required fields","error");return;}
    const n=new Date();
    setList([{...form,id:`E${String(list.length+1).padStart(3,"0")}`,
      time:`${String(n.getHours()).padStart(2,"0")}:${String(n.getMinutes()).padStart(2,"0")} ${n.getHours()<12?"AM":"PM"}`,
      status:"in-treatment"},...list]);
    setShowAdd(false);onToast("Emergency registered! Doctors alerted","warning");
  };
  return(
    <div className="fade-up">
      <div style={{background:"rgba(255,79,107,.1)",border:"1px solid rgba(255,79,107,.3)",borderRadius:14,padding:"1rem 1.4rem",display:"flex",alignItems:"center",gap:"1rem",marginBottom:"1.5rem",animation:"glowR 2.5s ease-in-out infinite"}}>
        <span style={{fontSize:"1.5rem"}}>🚨</span>
        <div style={{flex:1}}><div style={{fontFamily:"var(--font)",fontWeight:800,color:"var(--red)"}}>Emergency Department — LIVE</div><div style={{fontSize:".79rem",color:"var(--muted)"}}>{list.filter(e=>e.status==="in-treatment").length} active · {list.filter(e=>e.severity==="critical").length} critical</div></div>
        <div style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"1.1rem",color:"var(--red)"}}>{clock}</div>
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.5rem",flexWrap:"wrap",gap:"1rem"}}>
        <div><h2 style={{fontFamily:"var(--font)",fontSize:"1.45rem",fontWeight:800}}>Emergency Cases</h2><p style={{color:"var(--muted)",fontSize:".83rem",marginTop:3}}>Real-time emergency tracking</p></div>
        <button onClick={()=>setShowAdd(true)} style={{padding:"9px 18px",fontSize:".85rem",background:"rgba(255,79,107,.14)",border:"1px solid rgba(255,79,107,.32)",borderRadius:12,color:"var(--red)",fontFamily:"var(--font)",fontWeight:700,cursor:"pointer"}}>🚨 Register Emergency</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))",gap:"1rem"}}>
        {list.map((e,i)=>(
          <div key={e.id} style={{border:`1px solid ${sc[e.severity]}44`,borderRadius:16,padding:"1.2rem",background:`${sc[e.severity]}09`,animationDelay:`${i*.08}s`}} className="fade-up">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:".75rem"}}>
              <div><div style={{fontFamily:"var(--font)",fontWeight:800,fontSize:".93rem"}}>{e.patient}</div><div style={{color:"var(--muted)",fontSize:".75rem",marginTop:2}}>Age {e.age} · {e.room} · {e.time}</div></div>
              <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:5}}>
                <span className={`badge badge-${e.severity==="critical"?"red":e.severity==="urgent"?"orange":"yellow"}`}>{e.severity.toUpperCase()}</span>
                <StatusBadge s={e.status}/>
              </div>
            </div>
            <div style={{background:"rgba(255,255,255,.04)",borderRadius:10,padding:"8px 12px",marginBottom:".75rem",fontSize:".84rem",borderLeft:`3px solid ${sc[e.severity]}`}}>{e.issue}</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:".77rem",color:"var(--muted)"}}>Dr: {e.doctor}</span>
              <div style={{display:"flex",gap:6}}>
                <button onClick={()=>onToast(`${e.patient} updated`)} style={{padding:"5px 11px",fontSize:".72rem",borderRadius:8,background:"rgba(52,211,153,.12)",border:"1px solid rgba(52,211,153,.3)",color:"var(--green)",cursor:"pointer",fontFamily:"var(--font)",fontWeight:700}}>Update</button>
                <button onClick={()=>setList(list.map(x=>x.id===e.id?{...x,status:"discharged"}:x))} style={{padding:"5px 11px",fontSize:".72rem",borderRadius:8,background:"rgba(255,255,255,.05)",border:"1px solid var(--border)",color:"var(--muted)",cursor:"pointer",fontFamily:"var(--font)",fontWeight:600}}>Discharge</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {showAdd&&(
        <div className="overlay" onClick={e=>e.target===e.currentTarget&&setShowAdd(false)}>
          <div className="modal">
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.4rem"}}><h3 style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"1.12rem"}}>Register Emergency</h3><button onClick={()=>setShowAdd(false)} style={{background:"rgba(255,255,255,.06)",border:"1px solid var(--border)",borderRadius:8,width:30,height:30,cursor:"pointer",color:"var(--muted)"}}>✕</button></div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
              <div className="form-group"><label className="form-label">Patient Name</label><input className="form-input" value={form.patient} onChange={e=>setForm({...form,patient:e.target.value})}/></div>
              <div className="form-group"><label className="form-label">Age</label><input className="form-input" type="number" value={form.age} onChange={e=>setForm({...form,age:e.target.value})}/></div>
              <div className="form-group" style={{gridColumn:"1/-1"}}><label className="form-label">Chief Complaint</label><textarea className="form-input" rows={2} value={form.issue} onChange={e=>setForm({...form,issue:e.target.value})}/></div>
              <div className="form-group"><label className="form-label">Severity</label><select className="form-input" value={form.severity} onChange={e=>setForm({...form,severity:e.target.value})}>{["critical","urgent","moderate"].map(s=><option key={s}>{s}</option>)}</select></div>
              <div className="form-group"><label className="form-label">Doctor</label><select className="form-input" value={form.doctor} onChange={e=>setForm({...form,doctor:e.target.value})}>{DOCTORS_DATA.map(d=><option key={d.id}>{d.name}</option>)}</select></div>
              <div className="form-group"><label className="form-label">ER Room</label><input className="form-input" value={form.room} onChange={e=>setForm({...form,room:e.target.value})}/></div>
            </div>
            <div style={{display:"flex",gap:".7rem",marginTop:"1.4rem"}}>
              <button onClick={add} style={{flex:1,padding:"12px",fontSize:".9rem",background:"linear-gradient(135deg,var(--red),#ff8c6b)",border:"none",borderRadius:12,color:"#fff",fontFamily:"var(--font)",fontWeight:700,cursor:"pointer"}}>Register & Alert</button>
              <button onClick={()=>setShowAdd(false)} style={{flex:1,padding:"12px",background:"rgba(255,255,255,.05)",border:"1px solid var(--border)",borderRadius:12,color:"var(--muted)",cursor:"pointer",fontFamily:"var(--font)",fontWeight:600,fontSize:".9rem"}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Staff ─────────────────────────────────────────────────────────────────────
const STAFF_DATA=[
  {id:"S001",name:"Ritu Sharma",role:"Head Nurse",dept:"ICU",shift:"Morning",status:"on-duty",joined:"2021-03-15"},
  {id:"S002",name:"Mohan Das",role:"Receptionist",dept:"OPD",shift:"Morning",status:"on-duty",joined:"2022-07-01"},
  {id:"S003",name:"Lakshmi K.",role:"Lab Technician",dept:"Pathology",shift:"Evening",status:"off-duty",joined:"2020-11-20"},
  {id:"S004",name:"Arjun Nair",role:"Pharmacist",dept:"Pharmacy",shift:"Night",status:"on-duty",joined:"2023-01-10"},
  {id:"S005",name:"Sunita Rao",role:"Radiologist",dept:"Radiology",shift:"Morning",status:"on-duty",joined:"2019-08-05"},
];
const STAFF_COLORS=["#3b9eff","#00e5ff","#00c9a7","#a78bfa","#f472b6","#34d399"];
function Staff({onToast}){
  const[list,setList]=useState(STAFF_DATA);
  const[q,setQ]=useState("");
  const[showAdd,setShowAdd]=useState(false);
  const[form,setForm]=useState({name:"",role:"",dept:"",shift:"Morning",status:"on-duty"});
  const filtered=list.filter(s=>s.name.toLowerCase().includes(q.toLowerCase())||s.role.toLowerCase().includes(q.toLowerCase()));
  const add=()=>{
    if(!form.name||!form.role){onToast("Name and role required","error");return;}
    setList([{...form,id:`S${String(list.length+1).padStart(3,"0")}`,joined:new Date().toISOString().slice(0,10)},...list]);
    setShowAdd(false);onToast("Staff member added!");
    setForm({name:"",role:"",dept:"",shift:"Morning",status:"on-duty"});
  };
  return(
    <div className="fade-up">
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.5rem",flexWrap:"wrap",gap:"1rem"}}>
        <div><h2 style={{fontFamily:"var(--font)",fontSize:"1.45rem",fontWeight:800}}>Staff Management</h2><p style={{color:"var(--muted)",fontSize:".83rem",marginTop:3}}>{list.length} members · {list.filter(s=>s.status==="on-duty").length} on duty now</p></div>
        <button className="shimmer-btn" onClick={()=>setShowAdd(true)} style={{padding:"9px 18px",fontSize:".85rem"}}>+ Add Staff</button>
      </div>
      <div style={{marginBottom:"1rem",position:"relative"}}>
        <span style={{position:"absolute",left:13,top:"50%",transform:"translateY(-50%)",color:"var(--muted)"}}>🔍</span>
        <input className="form-input" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search staff by name, role…" style={{paddingLeft:38}}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(255px,1fr))",gap:"1rem"}}>
        {filtered.map((s,i)=>(
          <div key={s.id} className="glass fade-up" style={{padding:"1.3rem",animationDelay:`${i*.06}s`}}>
            <div style={{display:"flex",alignItems:"center",gap:"1rem",marginBottom:".9rem"}}>
              <Avatar name={s.name} size={42} color={STAFF_COLORS[i%STAFF_COLORS.length]}/>
              <div><div style={{fontFamily:"var(--font)",fontWeight:700,fontSize:".88rem"}}>{s.name}</div><div style={{color:"var(--muted)",fontSize:".75rem"}}>{s.role}</div><div style={{marginTop:4}}><StatusBadge s={s.status}/></div></div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:".45rem",marginBottom:".8rem"}}>
              {[["Dept",s.dept],["Shift",s.shift],["ID",s.id],["Joined",s.joined]].map(([k,v])=>(
                <div key={k} style={{background:"rgba(255,255,255,.03)",borderRadius:9,padding:"7px 9px"}}>
                  <div style={{color:"var(--muted)",fontSize:".66rem",fontFamily:"var(--font)",fontWeight:700,marginBottom:2}}>{k}</div>
                  <div style={{fontFamily:"var(--font)",fontWeight:600,fontSize:".77rem"}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:6}}>
              <button onClick={()=>onToast(`Shift updated for ${s.name}`)} style={{flex:1,padding:"7px",fontSize:".75rem",borderRadius:9,background:"rgba(255,255,255,.05)",border:"1px solid var(--border)",color:"var(--muted)",cursor:"pointer",fontFamily:"var(--font)",fontWeight:600}}>Edit Shift</button>
              <button onClick={()=>onToast("Payslip emailed")} style={{flex:1,padding:"7px",fontSize:".75rem",borderRadius:9,background:"rgba(255,255,255,.05)",border:"1px solid var(--border)",color:"var(--muted)",cursor:"pointer",fontFamily:"var(--font)",fontWeight:600}}>Payslip</button>
            </div>
          </div>
        ))}
      </div>
      {showAdd&&(
        <div className="overlay" onClick={e=>e.target===e.currentTarget&&setShowAdd(false)}>
          <div className="modal">
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.4rem"}}><h3 style={{fontFamily:"var(--font)",fontWeight:800,fontSize:"1.12rem"}}>Add Staff Member</h3><button onClick={()=>setShowAdd(false)} style={{background:"rgba(255,255,255,.06)",border:"1px solid var(--border)",borderRadius:8,width:30,height:30,cursor:"pointer",color:"var(--muted)"}}>✕</button></div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
              <div className="form-group" style={{gridColumn:"1/-1"}}><label className="form-label">Full Name</label><input className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
              <div className="form-group"><label className="form-label">Role</label><input className="form-input" value={form.role} onChange={e=>setForm({...form,role:e.target.value})} placeholder="e.g. Head Nurse"/></div>
              <div className="form-group"><label className="form-label">Department</label><input className="form-input" value={form.dept} onChange={e=>setForm({...form,dept:e.target.value})} placeholder="e.g. ICU"/></div>
              <div className="form-group"><label className="form-label">Shift</label><select className="form-input" value={form.shift} onChange={e=>setForm({...form,shift:e.target.value})}>{["Morning","Evening","Night","Rotational"].map(s=><option key={s}>{s}</option>)}</select></div>
              <div className="form-group"><label className="form-label">Status</label><select className="form-input" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>{["on-duty","off-duty"].map(s=><option key={s}>{s}</option>)}</select></div>
            </div>
            <div style={{display:"flex",gap:".7rem",marginTop:"1.4rem"}}>
              <button className="shimmer-btn" onClick={add} style={{flex:1,padding:"12px",fontSize:".9rem"}}>Add Staff</button>
              <button onClick={()=>setShowAdd(false)} style={{flex:1,padding:"12px",background:"rgba(255,255,255,.05)",border:"1px solid var(--border)",borderRadius:12,color:"var(--muted)",cursor:"pointer",fontFamily:"var(--font)",fontWeight:600,fontSize:".9rem"}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Command Palette ───────────────────────────────────────────────────────────
function CommandPalette({onNavigate,onClose}){
  const[q,setQ]=useState("");
  const[sel,setSel]=useState(0);
  const inputRef=useRef();
  useEffect(()=>inputRef.current?.focus(),[]);
  const pages=[
    {icon:"📊",label:"Dashboard",id:"dashboard"},{icon:"👥",label:"Patients",id:"patients"},
    {icon:"🩺",label:"Doctors",id:"doctors"},{icon:"📅",label:"Appointments",id:"appointments"},
    {icon:"📋",label:"Medical Records",id:"records"},{icon:"🚨",label:"Emergency",id:"emergency"},
    {icon:"💰",label:"Billing",id:"billing"},{icon:"🛏️",label:"Beds",id:"beds"},
    {icon:"👔",label:"Staff Management",id:"staff"},{icon:"📈",label:"Analytics",id:"analytics"},
    {icon:"🤖",label:"AI Assistant",id:"ai"},{icon:"🔔",label:"Notifications",id:"notifications"},
    {icon:"⚙️",label:"Settings",id:"settings"},
  ];
  const filtered=pages.filter(p=>p.label.toLowerCase().includes(q.toLowerCase()));
  useEffect(()=>setSel(0),[q]);
  const go=id=>{onNavigate(id);onClose();};
  const onKey=e=>{
    if(e.key==="ArrowDown"){setSel(s=>Math.min(s+1,filtered.length-1));e.preventDefault();}
    else if(e.key==="ArrowUp"){setSel(s=>Math.max(s-1,0));e.preventDefault();}
    else if(e.key==="Enter"&&filtered[sel])go(filtered[sel].id);
    else if(e.key==="Escape")onClose();
  };
  return(
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{position:"fixed",top:80,left:"50%",transform:"translateX(-50%)",zIndex:600,width:580,maxWidth:"95vw",background:"var(--bg2)",border:"1px solid var(--border2)",borderRadius:20,overflow:"hidden",boxShadow:"0 30px 80px rgba(0,0,0,.6)",animation:"fadeUp .2s ease"}}>
        <div style={{padding:"12px 16px",borderBottom:"1px solid var(--border)",display:"flex",alignItems:"center",gap:10}}>
          <span style={{color:"var(--muted)"}}>🔍</span>
          <input ref={inputRef} value={q} onChange={e=>setQ(e.target.value)} onKeyDown={onKey} placeholder="Navigate to any section…" style={{flex:1,background:"none",border:"none",outline:"none",color:"var(--text)",fontFamily:"var(--body)",fontSize:"1rem"}}/>
          <span style={{fontSize:".7rem",color:"var(--muted)",background:"rgba(255,255,255,.07)",padding:"3px 8px",borderRadius:6,fontFamily:"var(--font)",fontWeight:600}}>ESC</span>
        </div>
        <div style={{maxHeight:340,overflowY:"auto",padding:"5px"}}>
          {filtered.map((p,i)=>(
            <div key={p.id} onClick={()=>go(p.id)} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 17px",cursor:"pointer",background:i===sel?"rgba(59,158,255,.1)":"transparent",color:i===sel?"var(--blue)":"var(--text)",fontFamily:"var(--font)",fontWeight:600,fontSize:".84rem",transition:"background .15s",borderRadius:8}}>
              <span style={{fontSize:"1.05rem"}}>{p.icon}</span>{p.label}
              <span style={{marginLeft:"auto",fontSize:".68rem",color:"var(--muted)"}}>↵</span>
            </div>
          ))}
          {!filtered.length&&<div style={{padding:"1.8rem",textAlign:"center",color:"var(--muted)",fontSize:".87rem"}}>No results</div>}
        </div>
        <div style={{padding:"7px 16px",borderTop:"1px solid var(--border)",display:"flex",gap:"1rem",fontSize:".69rem",color:"var(--muted)"}}>
          <span>↑↓ navigate</span><span>↵ select</span><span>ESC close</span>
        </div>
      </div>
    </div>
  );
}

// ── Notifications ──────────────────────────────────────────────────────────────
function Notifications() {
  const items = [
    { icon:"📧", title:"Appointment reminder sent",     desc:"Email sent to Priya Nair for tomorrow's appointment", time:"2 min ago",  color:"var(--blue)" },
    { icon:"🔴", title:"Critical patient alert",        desc:"Rohan Verma — ICU vitals need attention",              time:"18 min ago", color:"var(--red)" },
    { icon:"✅", title:"Discharge complete",             desc:"Anjali Gupta discharged successfully",                 time:"1 hr ago",   color:"var(--green)" },
    { icon:"💬", title:"WhatsApp notification sent",    desc:"Appointment confirmed for Karan Malhotra",             time:"2 hr ago",   color:"var(--teal)" },
    { icon:"💰", title:"Payment received",              desc:"₹4,500 received from Arjun Sharma",                   time:"3 hr ago",   color:"var(--yellow)" },
    { icon:"🏥", title:"New patient registered",        desc:"Sneha Reddy registered by reception",                  time:"4 hr ago",   color:"var(--purple)" },
  ];
  return (
    <div className="fade-up">
      <h2 style={{fontFamily:"var(--font)",fontSize:"1.5rem",fontWeight:800,marginBottom:"1.5rem"}}>Notifications</h2>
      <div style={{display:"flex",flexDirection:"column",gap:"0.75rem"}}>
        {items.map((n,i)=>(
          <div key={i} className="glass slide-in" style={{padding:"1.2rem",display:"flex",alignItems:"flex-start",gap:"1rem",animationDelay:`${i*0.08}s`,borderLeft:`3px solid ${n.color}`}}>
            <span style={{fontSize:"1.5rem"}}>{n.icon}</span>
            <div style={{flex:1}}>
              <div style={{fontFamily:"var(--font)",fontWeight:700,fontSize:"0.9rem"}}>{n.title}</div>
              <div style={{color:"var(--muted)",fontSize:"0.82rem",marginTop:2}}>{n.desc}</div>
            </div>
            <span style={{color:"var(--muted)",fontSize:"0.75rem",whiteSpace:"nowrap"}}>{n.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage]         = useState("login");
  const [role, setRole]         = useState(null);
  const [section, setSection]   = useState("dashboard");
  const [toastData, setToastData] = useState(null);
  const [palette, setPalette]   = useState(false);
  const [sideOpen, setSideOpen] = useState(false);

  const showToast = (msg, type="success") => setToastData({msg, type});
  const nav = s => { setSection(s); setSideOpen(false); };

  useEffect(() => {
    const h = e => { if ((e.metaKey||e.ctrlKey) && e.key==="k") { e.preventDefault(); setPalette(p=>!p); } };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const NAV_ITEMS = [
    { id:"dashboard",    icon:"📊", label:"Dashboard" },
    null,
    { id:"patients",     icon:"👥", label:"Patients",       badge:7 },
    { id:"doctors",      icon:"🩺", label:"Doctors" },
    { id:"appointments", icon:"📅", label:"Appointments",   badge:5 },
    { id:"records",      icon:"📋", label:"Medical Records" },
    { id:"emergency",    icon:"🚨", label:"Emergency",      badge:2, danger:true },
    null,
    { id:"billing",      icon:"💰", label:"Billing" },
    { id:"beds",         icon:"🛏️",  label:"Beds" },
    { id:"staff",        icon:"👔", label:"Staff" },
    { id:"analytics",    icon:"📈", label:"Analytics" },
    null,
    { id:"ai",           icon:"🤖", label:"AI Assistant",   badge:"AI" },
    { id:"notifications",icon:"🔔", label:"Notifications",  badge:2 },
    { id:"settings",     icon:"⚙️",  label:"Settings" },
  ];

  const renderSection = () => {
    const p = { onToast: showToast };
    switch(section) {
      case "dashboard":    return <Dashboard />;
      case "patients":     return <Patients {...p}/>;
      case "doctors":      return <Doctors {...p}/>;
      case "appointments": return <Appointments {...p}/>;
      case "records":      return <MedicalRecords {...p}/>;
      case "emergency":    return <Emergency {...p}/>;
      case "billing":      return <Billing {...p}/>;
      case "beds":         return <Beds {...p}/>;
      case "staff":        return <Staff {...p}/>;
      case "analytics":    return <Analytics />;
      case "ai":           return <AIChat />;
      case "notifications":return <Notifications {...p}/>;
      case "settings":     return <Settings {...p}/>;
      default:             return <Dashboard />;
    }
  };

  if (page === "login") return (
    <>
      <style>{CSS}</style>
      <LoginPage onLogin={r => { setRole(r); setPage("app"); }} />
    </>
  );

  return (
    <>
      <style>{CSS}</style>

      <nav className="nav">
        <div style={{display:"flex",alignItems:"center",gap:"1rem"}}>
          <button onClick={()=>setSideOpen(s=>!s)} style={{display:"block",background:"none",border:"none",color:"var(--text)",cursor:"pointer",fontSize:"1.4rem"}}>☰</button>
          <div className="nav-logo" onClick={()=>nav("dashboard")}>
            <div style={{width:34,height:34,borderRadius:10,background:"linear-gradient(135deg,var(--blue),var(--cyan))",display:"flex",alignItems:"center",justifyContent:"center",animation:"glow 2.5s ease-in-out infinite",flexShrink:0}}>
              <div style={{position:"relative",width:22,height:22,display:"flex",alignItems:"center",justifyContent:"center"}}>
                <div style={{position:"absolute",width:"65%",height:"26%",background:"#fff",borderRadius:3}}/>
                <div style={{position:"absolute",width:"26%",height:"65%",background:"#fff",borderRadius:3}}/>
              </div>
            </div>
            <span className="grad-text">MediCore HMS</span>
          </div>
        </div>

        <button onClick={()=>setPalette(true)} style={{display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,.05)",border:"1px solid var(--border)",borderRadius:10,padding:"7px 14px",color:"var(--muted)",cursor:"pointer",fontFamily:"var(--body)",fontSize:".82rem"}}
          onMouseEnter={e=>e.currentTarget.style.borderColor="var(--border2)"} onMouseLeave={e=>e.currentTarget.style.borderColor="var(--border)"}>
          🔍 Search…<span style={{marginLeft:4,fontSize:".69rem",background:"rgba(255,255,255,.08)",padding:"2px 7px",borderRadius:5,fontFamily:"var(--font)",fontWeight:700}}>⌘K</span>
        </button>

        <div style={{display:"flex",alignItems:"center",gap:".85rem"}}>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{width:9,height:9,borderRadius:"50%",background:"var(--green)",position:"relative"}}>
              <div style={{position:"absolute",inset:0,borderRadius:"50%",background:"var(--green)",animation:"pulse-ring 1.6s ease-out infinite"}}/>
            </div>
            <span style={{fontFamily:"var(--font)",fontWeight:700,fontSize:".79rem",color:"var(--green)"}}>{role}</span>
          </div>
          <div style={{width:34,height:34,borderRadius:10,background:"linear-gradient(135deg,var(--blue),var(--purple))",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"var(--font)",fontWeight:800,color:"#fff",fontSize:".84rem",cursor:"pointer"}}>{role?.[0]}</div>
          <button onClick={()=>{setPage("login");setRole(null);}} style={{background:"rgba(255,79,107,.1)",border:"1px solid rgba(255,79,107,.25)",borderRadius:9,padding:"6px 12px",color:"var(--red)",fontFamily:"var(--font)",fontWeight:700,fontSize:".77rem",cursor:"pointer"}}>Sign Out</button>
        </div>
      </nav>

      {sideOpen && <div style={{position:"fixed",inset:0,zIndex:99,background:"rgba(0,0,0,.5)"}} onClick={()=>setSideOpen(false)}/>}

      <aside style={{position:"fixed",left:0,top:"var(--nav)",bottom:0,width:"var(--side)",background:"var(--bg2)",borderRight:"1px solid var(--border)",padding:"1.1rem .65rem",display:"flex",flexDirection:"column",gap:2,overflowY:"auto",zIndex:100,transition:"transform .3s",transform:window.innerWidth<900&&!sideOpen?"translateX(-100%)":"translateX(0)"}}>
        {NAV_ITEMS.map((n, i) => {
          if (!n) return <div key={i} style={{height:1,background:"var(--border)",margin:"5px 8px"}}/>;
          return (
            <button key={n.id} className={`s-item ${section===n.id?"active":""}`} onClick={()=>nav(n.id)} style={n.danger&&section!==n.id?{color:"rgba(255,79,107,.7)"}:{}}>
              <span className="icon">{n.icon}</span>
              {n.label}
              {n.badge && <span className="s-badge" style={{background:n.badge==="AI"?"linear-gradient(135deg,var(--purple),var(--pink))":n.danger?"var(--red)":"var(--blue)"}}>{n.badge}</span>}
            </button>
          );
        })}
        <div style={{marginTop:"auto",paddingTop:"1rem",borderTop:"1px solid var(--border)"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,padding:"8px 11px",borderRadius:11,background:"rgba(59,158,255,.07)"}}>
            <div style={{width:30,height:30,borderRadius:9,background:"linear-gradient(135deg,var(--blue),var(--purple))",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"var(--font)",fontWeight:800,color:"#fff",fontSize:".8rem",flexShrink:0}}>{role?.[0]}</div>
            <div style={{overflow:"hidden"}}><div style={{fontFamily:"var(--font)",fontWeight:700,fontSize:".79rem",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{role} User</div><div style={{color:"var(--muted)",fontSize:".68rem"}}>admin@medicore.in</div></div>
          </div>
        </div>
      </aside>

      <main style={{marginLeft:"var(--side)",marginTop:"var(--nav)",padding:"2rem",minHeight:"calc(100vh - var(--nav))"}}>{renderSection()}</main>

      {palette && <CommandPalette onNavigate={nav} onClose={()=>setPalette(false)}/>}
      {toastData && <Toast msg={toastData.msg} type={toastData.type} onClose={()=>setToastData(null)}/>}
    </>
  );
}
