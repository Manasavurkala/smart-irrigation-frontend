import { useState, useEffect, useRef } from "react";
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

// ─── EMBEDDED Q-TABLE (from models/q_table.npy) ───────────────────────────
const Q_TABLE = [
  [10.20,55.40,180.39],[69.84,111.85,176.77],[41.76,104.60,197.42],
  [133.45,150.45,192.66],[6.09,129.29,24.42],[28.56,55.50,135.99],
  [181.52,66.96,25.13],[182.13,76.56,51.23],[197.63,108.77,59.16],
  [197.67,139.78,85.46],[29.03,139.42,9.58],[75.13,136.10,28.57],
  [155.25,17.43,7.35],[157.10,37.63,23.25],[183.06,92.04,9.01],
  [183.77,90.77,78.38],[138.05,11.96,-0.53],[140.22,49.24,16.61]
];

// ─── REAL DATASET ROWS (irrigation_prediction_1.csv.xlsx) ─────────────────
// Only 4 columns exist: Soil_Moisture, Temperature_C, Humidity, Rainfall_mm
const DATASET = [
  {m:59.5,t:31.34,h:31.08,r:1209.76},{m:8.29,t:20.38,h:66.72,r:2171.27},
  {m:12.79,t:18.39,h:42.08,r:1190.29},{m:14.15,t:41.88,h:45.25,r:932.87},
  {m:8.56,t:40.11,h:28.22,r:474.19},{m:8.03,t:40.82,h:53.68,r:596.25},
  {m:63.1,t:15.16,h:85.09,r:177.45},{m:47.54,t:30.69,h:81.54,r:1132.31},
  {m:10.67,t:13.38,h:69.1,r:2166.92},{m:30.87,t:12.84,h:50.77,r:2357.64},
  {m:34.58,t:14.28,h:57.54,r:585.57},{m:16.27,t:34.84,h:41.28,r:107.98},
  {m:42.95,t:35.61,h:60.26,r:225.42},{m:46.02,t:17.93,h:39.82,r:837.42},
  {m:35.72,t:21.84,h:29.73,r:1112.97},{m:19.16,t:20.38,h:58.08,r:960.54},
  {m:48.62,t:41.54,h:36.99,r:185.74},{m:30.03,t:21.33,h:27.79,r:1978.88},
  {m:15.9,t:32.33,h:34.09,r:2071.47},{m:44.71,t:38.52,h:93.62,r:425.11},
  {m:24.58,t:20.11,h:43.22,r:2316.41},{m:29.61,t:19.01,h:38.31,r:1890.95},
  {m:16.68,t:31.67,h:50.05,r:1231.17},{m:27.47,t:34.48,h:39.59,r:565.38},
  {m:12.79,t:34.19,h:55.45,r:272.76},{m:18.19,t:29.14,h:44.65,r:2428.93},
  {m:47.93,t:18.3,h:94.04,r:146.35},{m:11.44,t:13.56,h:55.81,r:75.43},
  {m:18.55,t:12.11,h:42.35,r:1724.76},{m:39.05,t:23.11,h:56.59,r:1282.88},
  {m:9.2,t:19.95,h:47.22,r:132.1},{m:56.14,t:36.64,h:41.63,r:286.77},
  {m:15.41,t:36.88,h:27.65,r:2164.05},{m:54.68,t:33.85,h:88.55,r:364.12},
  {m:36.18,t:17.3,h:94.59,r:831.53},{m:34.88,t:12.82,h:89.25,r:1940.09},
  {m:40.24,t:31.64,h:52.02,r:536.07},{m:64.69,t:36.63,h:30.94,r:2102.34},
  {m:62.58,t:27.98,h:57.05,r:392.43},{m:19.55,t:39.38,h:29.09,r:476.74},
  {m:32.47,t:30.0,h:66.93,r:1534.1},
];

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────
const T = {
  en:{app:"Smart Irrigation",sub:"IoT + Reinforcement Learning",
    login:"Login",signup:"Sign Up",email:"Email",password:"Password",
    name:"Full Name",phone:"Phone Number",farm:"Farm Name",
    loginBtn:"Open Dashboard",signupBtn:"Create Account",
    noAcc:"Don't have an account?",hasAcc:"Already have an account?",
    overview:"Overview",sensors:"Sensors",ai:"RL Decision",history:"History",logout:"Logout",
    moisture:"Soil Moisture",temp:"Temperature",hum:"Humidity",rain:"Rainfall",
    getRL:"🤖 Get RL Decision",decision:"Irrigation Decision",
    irrigOn:"🟢 IRRIGATION ON",irrigOff:"🔴 IRRIGATION OFF",
    cropRec:"Crop Recommendation",crop:"Recommended Crop",
    noWater:"No Water",five:"5 Min Water",ten:"10 Min Water",
    explanation:"AI Explanation",qv:"Q-Values (confidence)",
    trends:"Sensor Trends (24h)",dist:"Decision History",
    welcome:"Welcome",status:"Farm Status",ok:"All systems normal",
    saved:"Water Saved Today",totalDec:"AI Decisions Today",sustain:"Sustainability Score",
    live:"Live Sensors",updated:"Updated",
    sim:"▶ Simulate Dataset",stopSim:"⏹ Stop Simulation",
    manual:"Adjust Sensors",rainNote:"Rain flag: Rainfall >500mm → rain=1",
    pumpAuto:"Irrigation is fully automated — the RL model decides based on sensor readings"},
  hi:{app:"स्मार्ट सिंचाई",sub:"IoT + RL",
    login:"लॉगिन",signup:"साइन अप",email:"ईमेल",password:"पासवर्ड",
    name:"पूरा नाम",phone:"फोन",farm:"खेत का नाम",
    loginBtn:"डैशबोर्ड खोलें",signupBtn:"खाता बनाएं",
    noAcc:"खाता नहीं है?",hasAcc:"पहले से खाता है?",
    overview:"ओवरव्यू",sensors:"सेंसर",ai:"RL निर्णय",history:"इतिहास",logout:"लॉगआउट",
    moisture:"मिट्टी नमी",temp:"तापमान",hum:"आर्द्रता",rain:"वर्षा",
    getRL:"🤖 RL निर्णय लें",decision:"सिंचाई निर्णय",
    irrigOn:"🟢 सिंचाई चालू",irrigOff:"🔴 सिंचाई बंद",
    cropRec:"फसल सुझाव",crop:"सुझाई फसल",
    noWater:"पानी नहीं",five:"5 मिनट",ten:"10 मिनट",
    explanation:"AI व्याख्या",qv:"Q-मान",
    trends:"सेंसर ट्रेंड (24 घंटे)",dist:"निर्णय इतिहास",
    welcome:"स्वागत",status:"खेत स्थिति",ok:"सब सामान्य",
    saved:"आज पानी बचाया",totalDec:"आज AI निर्णय",sustain:"स्थिरता स्कोर",
    live:"लाइव सेंसर",updated:"अपडेट",
    sim:"▶ डेटासेट सिमुलेट",stopSim:"⏹ रोकें",
    manual:"सेंसर समायोजन",rainNote:"वर्षा >500mm → rain=1",
    pumpAuto:"सिंचाई स्वचालित है — RL मॉडल सेंसर के आधार पर निर्णय लेता है"},
  te:{app:"స్మార్ట్ నీటిపారుదల",sub:"IoT + RL",
    login:"లాగిన్",signup:"సైన్ అప్",email:"ఇమెయిల్",password:"పాస్‌వర్డ్",
    name:"పేరు",phone:"ఫోన్",farm:"పొలం పేరు",
    loginBtn:"డాష్‌బోర్డ్",signupBtn:"ఖాతా సృష్టించు",
    noAcc:"ఖాతా లేదా?",hasAcc:"ఖాతా ఉందా?",
    overview:"అవలోకనం",sensors:"సెన్సర్‌లు",ai:"RL నిర్ణయం",history:"చరిత్ర",logout:"లాగవుట్",
    moisture:"మట్టి తేమ",temp:"ఉష్ణోగ్రత",hum:"తేమ",rain:"వర్షపాతం",
    getRL:"🤖 RL నిర్ణయం",decision:"నీటిపారుదల నిర్ణయం",
    irrigOn:"🟢 నీటిపారుదల ఆన్",irrigOff:"🔴 నీటిపారుదల ఆఫ్",
    cropRec:"పంట సిఫార్సు",crop:"సిఫార్సు చేయబడిన పంట",
    noWater:"నీరు వద్దు",five:"5 నిమి",ten:"10 నిమి",
    explanation:"AI వివరణ",qv:"Q-విలువలు",
    trends:"సెన్సర్ ట్రెండ్‌లు",dist:"నిర్ణయ చరిత్ర",
    welcome:"స్వాగతం",status:"పొలం స్థితి",ok:"అన్నీ సాధారణం",
    saved:"నేడు నీరు ఆదా",totalDec:"నేడు AI నిర్ణయాలు",sustain:"స్థిరత స్కోర్",
    live:"లైవ్ సెన్సర్‌లు",updated:"నవీకరణ",
    sim:"▶ డేటాసెట్ సిమ్యులేట్",stopSim:"⏹ ఆపు",
    manual:"సెన్సర్ సర్దుబాటు",rainNote:"వర్షపాతం >500mm → rain=1",
    pumpAuto:"నీటిపారుదల స్వయంచాలక — RL మోడల్ సెన్సర్ ఆధారంగా నిర్ణయిస్తుంది"},
  ta:{app:"ஸ்மார்ட் நீர்ப்பாசனம்",sub:"IoT + RL",
    login:"உள்நுழை",signup:"பதிவு செய்",email:"மின்னஞ்சல்",password:"கடவுச்சொல்",
    name:"பெயர்",phone:"தொலைபேசி",farm:"பண்ணை பெயர்",
    loginBtn:"டாஷ்போர்டு திற",signupBtn:"கணக்கு உருவாக்கு",
    noAcc:"கணக்கு இல்லையா?",hasAcc:"கணக்கு உள்ளதா?",
    overview:"கண்ணோட்டம்",sensors:"சென்சார்கள்",ai:"RL முடிவு",history:"வரலாறு",logout:"வெளியேறு",
    moisture:"மண் ஈரம்",temp:"வெப்பநிலை",hum:"ஈரப்பதம்",rain:"மழைப்பொழிவு",
    getRL:"🤖 RL முடிவு",decision:"நீர்ப்பாசன முடிவு",
    irrigOn:"🟢 நீர்ப்பாசனம் ஆன்",irrigOff:"🔴 நீர்ப்பாசனம் ஆஃப்",
    cropRec:"பயிர் பரிந்துரை",crop:"பரிந்துரைக்கப்பட்ட பயிர்",
    noWater:"தண்ணீர் வேண்டாம்",five:"5 நிமிடம்",ten:"10 நிமிடம்",
    explanation:"AI விளக்கம்",qv:"Q-மதிப்புகள்",
    trends:"சென்சார் போக்குகள்",dist:"முடிவு வரலாறு",
    welcome:"வரவேற்கிறோம்",status:"பண்ணை நிலை",ok:"அனைத்தும் சரி",
    saved:"நீர் சேமிப்பு",totalDec:"AI முடிவுகள்",sustain:"நிலைத்தன்மை",
    live:"நேரடி சென்சார்கள்",updated:"புதுப்பிப்பு",
    sim:"▶ டேட்டாசெட் சிமுலேட்",stopSim:"⏹ நிறுத்து",
    manual:"சென்சார் சரிசெய்",rainNote:"மழை >500mm → rain=1",
    pumpAuto:"நீர்ப்பாசனம் தானியங்கி — RL மாதிரி சென்சார்களின் அடிப்படையில் முடிவு செய்கிறது"},
};

// ─── CLIENT-SIDE RL (mirrors app.py exactly) ──────────────────────────────
function rlDecide(moisture, temperature, rainfall) {
  const ml = moisture < 25 ? 0 : moisture <= 50 ? 1 : 2;
  const tl = temperature < 20 ? 0 : temperature <= 35 ? 1 : 2;
  const rain = rainfall > 500 ? 1 : 0;
  const state = ml * 6 + tl * 2 + rain;
  const q = Q_TABLE[state];
  const action = q.indexOf(Math.max(...q));
  const mlN = ["Low (<25%)", "Medium (25-50%)", "High (>50%)"][ml];
  const tlN = ["Cool (<20°C)", "Normal (20-35°C)", "Hot (>35°C)"][tl];
  const decisions = ["No Water", "5 Min Water", "10 Min Water"];
  const explanation = `${decisions[action]} — soil moisture is ${mlN}, temperature is ${tlN}, rainfall is ${rainfall}mm (${rain ? "🌧 rain detected" : "☀ no rain"}).`;
  return { action, decision: decisions[action], explanation, state, irrigationOn: action > 0, qValues: q.map(v => v.toFixed(1)) };
}

// ─── CLIENT-SIDE CROP RECOMMENDATION (mirrors app.py exactly) ─────────────
function recommendCrop(moisture, temperature, humidity, rainfall) {
  if (rainfall > 1500 && humidity > 70 && temperature >= 20 && temperature <= 35)
    return { crop: "Rice 🌾", reason: "High annual rainfall (>1500mm), high humidity, and moderate temperature perfectly match rice cultivation. Rice is the top Kharif crop in India." };
  if (temperature > 32 && moisture < 25 && rainfall < 600)
    return { crop: "Cotton 🌿", reason: "Hot temperature, dry soil, and low rainfall are ideal for cotton — a drought-tolerant cash crop that thrives in Telangana and Gujarat." };
  if (temperature >= 22 && temperature <= 32 && moisture >= 25 && moisture <= 50 && rainfall >= 600 && rainfall <= 1500)
    return { crop: "Maize 🌽", reason: "Moderate temperature, optimal soil moisture, and medium rainfall create excellent conditions for maize — a versatile Kharif and Rabi crop." };
  if (humidity > 75 && rainfall > 1400 && temperature >= 26)
    return { crop: "Sugarcane 🎋", reason: "Very high humidity, abundant rainfall, and warm temperature support high-yield sugarcane — a major cash crop in Andhra Pradesh and UP." };
  if (temperature < 22 && moisture >= 25 && rainfall >= 300 && rainfall <= 1200)
    return { crop: "Wheat 🌾", reason: "Cool temperature with adequate soil moisture and moderate rainfall are the classic Rabi conditions for high-yield wheat cultivation." };
  if (temperature > 28 && humidity < 50 && rainfall < 700)
    return { crop: "Groundnut 🥜", reason: "Warm temperatures, low humidity, and limited rainfall suit groundnut — drought-resilient and widely grown in Telangana and Andhra Pradesh." };
  if (humidity >= 50 && humidity <= 75 && temperature >= 22 && temperature <= 32 && moisture >= 25)
    return { crop: "Soybean 🫘", reason: "Moderately humid, warm conditions with good soil moisture are optimal for soybean — a high-protein Kharif crop grown across central India." };
  if (moisture > 50 && humidity > 70 && temperature >= 25 && rainfall > 1200)
    return { crop: "Jute 🌿", reason: "Waterlogged soil, very high humidity, and warm temperature are ideal for jute fiber cultivation — mainly grown in West Bengal and Assam." };
  if (temperature < 22 && humidity > 55 && rainfall >= 300)
    return { crop: "Mustard 🌻", reason: "Cool temperatures with moderate humidity and rainfall suit mustard — a key Rabi oilseed crop grown across Rajasthan, MP, and UP." };
  if (moisture < 25 && temperature > 28 && rainfall >= 300 && rainfall <= 1000)
    return { crop: "Millet (Bajra) 🌾", reason: "Low soil moisture, high temperature, and limited rainfall match millet's drought-tolerant nature — ideal for semi-arid regions of India." };
  return { crop: "Wheat 🌾", reason: "Current conditions are broadly suitable for wheat — India's most widely cultivated Rabi crop, adaptable to a range of soil and weather conditions." };
}

// ─── BACKEND CALLS ────────────────────────────────────────────────────────
const API = "https://smart-irrigation-api-q75a.onrender.com/";
const postAPI = async (path, body) => { try { const r = await fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return await r.json(); } catch { return null; } };
const getAPI = async (path) => { try { const r = await fetch(API + path); return await r.json(); } catch { return null; } };

// ─── THEME ────────────────────────────────────────────────────────────────
const G = { green: "#22c55e", teal: "#14b8a6", blue: "#3b82f6", orange: "#f97316", red: "#ef4444", purple: "#a855f7", lime: "#84cc16", yellow: "#eab308", bg: "#0a1628", card: "#0f2040", card2: "#142850", border: "#1e3a5f", text: "#e2f0ff", muted: "#7ba0c4" };
const AC = ["#22c55e", "#3b82f6", "#f97316"];
const AE = ["💧", "🚿", "🌊"];
const CROP_COLORS = { "Rice 🌾": "#22c55e", "Cotton 🌿": "#14b8a6", "Maize 🌽": "#eab308", "Sugarcane 🎋": "#84cc16", "Wheat 🌾": "#f59e0b", "Groundnut 🥜": "#f97316", "Soybean 🫘": "#a3e635", "Jute 🌿": "#34d399", "Mustard 🌻": "#fbbf24", "Millet (Bajra) 🌾": "#fb923c" };

const S = {
  app: { minHeight: "100vh", background: `linear-gradient(135deg,${G.bg},#081020,${G.bg})`, fontFamily: "'Segoe UI',sans-serif", color: G.text },
  card: { background: `linear-gradient(135deg,${G.card},${G.card2})`, border: `1px solid ${G.border}`, borderRadius: 14, padding: 20 },
  input: { width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.05)", border: `1px solid ${G.border}`, borderRadius: 9, color: G.text, fontSize: 14, outline: "none", boxSizing: "border-box" },
  btn: { padding: "10px 20px", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.2s" },
  lbl: { fontSize: 10, color: G.muted, marginBottom: 4, display: "block", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }
};

// ─── COMPONENTS ───────────────────────────────────────────────────────────
function Gauge({ value, max, label, unit, color, icon }) {
  const p = Math.min(100, (value / max) * 100), r = 36, da = 2 * Math.PI * r, off = da * (1 - p / 100);
  return (
    <div style={{ textAlign: "center", padding: "10px 6px" }}>
      <div style={{ position: "relative", width: 84, height: 84, margin: "0 auto" }}>
        <svg width="84" height="84" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="42" cy="42" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" />
          <circle cx="42" cy="42" r={r} fill="none" stroke={color} strokeWidth="7" strokeDasharray={da} strokeDashoffset={off} strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.6s" }} />
        </svg>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", textAlign: "center" }}>
          <div style={{ fontSize: 16 }}>{icon}</div>
          <div style={{ fontSize: 11, fontWeight: 700, color }}>{value}{unit}</div>
        </div>
      </div>
      <div style={{ fontSize: 9, color: G.muted, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function LangSelector({ lang, setLang }) {
  const [open, setOpen] = useState(false);
  const opts = { en: "🇬🇧 EN", hi: "🇮🇳 हि", te: "🇮🇳 తె", ta: "🇮🇳 த" };
  return (
    <div style={{ position: "relative" }}>
      <button onClick={() => setOpen(o => !o)} style={{ padding: "5px 10px", borderRadius: 7, border: `1px solid ${G.border}`, background: "rgba(255,255,255,0.05)", color: G.text, cursor: "pointer", fontSize: 11 }}>{opts[lang]} ▾</button>
      {open && <div style={{ position: "absolute", right: 0, top: "calc(100%+4px)", background: G.card, border: `1px solid ${G.border}`, borderRadius: 9, overflow: "hidden", zIndex: 300, minWidth: 130 }}>
        {Object.entries(opts).map(([k, v]) => <button key={k} onClick={() => { setLang(k); setOpen(false); }} style={{ display: "block", width: "100%", padding: "8px 14px", background: lang === k ? `${G.green}20` : "transparent", border: "none", color: lang === k ? G.green : G.text, cursor: "pointer", fontSize: 11, textAlign: "left" }}>{v} {k === "en" ? "English" : k === "hi" ? "हिंदी" : k === "te" ? "తెలుగు" : "தமிழ்"}</button>)}
      </div>}
    </div>
  );
}

function AuthPage({ t, lang, setLang, onLogin }) {
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ name: "", email: "", password: "", phone: "", farm: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const submit = () => {
    setErr("");
    if (!f.email || !f.password) { setErr("Please fill all required fields."); return; }
    if (mode === "signup" && !f.name) { setErr("Please enter your name."); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin({ name: f.name || "Farmer", email: f.email, farm: f.farm || "My Farm" }); }, 900);
  };
  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(135deg,${G.bg},#061018,#0a1a28)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI',sans-serif", padding: 20 }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {[[G.green, "15%", "10%"], [G.teal, "78%", "68%"], [G.blue, "42%", "87%"]].map(([c, top, left], i) => <div key={i} style={{ position: "absolute", width: 380, height: 380, borderRadius: "50%", background: `radial-gradient(circle,${c}09 0%,transparent 70%)`, top, left, transform: "translate(-50%,-50%)" }} />)}
      </div>
      <div style={{ width: "100%", maxWidth: 390, position: "relative", zIndex: 10 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ width: 58, height: 58, borderRadius: 15, background: `linear-gradient(135deg,${G.green},${G.teal})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 12px" }}>🌱</div>
          <h1 style={{ fontSize: 24, fontWeight: 900, margin: "0 0 3px", background: `linear-gradient(90deg,${G.green},${G.teal})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{t.app}</h1>
          <p style={{ color: G.muted, margin: "0 0 10px", fontSize: 12 }}>{t.sub}</p>
          <LangSelector lang={lang} setLang={setLang} />
        </div>
        <div style={{ ...S.card, padding: 26 }}>
          <div style={{ display: "flex", marginBottom: 18, background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: 3 }}>
            {["login", "signup"].map(m => <button key={m} onClick={() => { setMode(m); setErr(""); }} style={{ flex: 1, padding: "7px 0", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, background: mode === m ? `linear-gradient(135deg,${G.green},${G.teal})` : "transparent", color: mode === m ? "#fff" : G.muted }}>{m === "login" ? t.login : t.signup}</button>)}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
            {mode === "signup" && <>
              <div><label style={S.lbl}>{t.name}</label><input style={S.input} placeholder="e.g. Ramesh Kumar" value={f.name} onChange={e => setF(x => ({ ...x, name: e.target.value }))} /></div>
              <div><label style={S.lbl}>{t.farm}</label><input style={S.input} placeholder="e.g. Green Valley Farm" value={f.farm} onChange={e => setF(x => ({ ...x, farm: e.target.value }))} /></div>
              <div><label style={S.lbl}>{t.phone}</label><input style={S.input} placeholder="+91 9XXXXXXXX" value={f.phone} onChange={e => setF(x => ({ ...x, phone: e.target.value }))} /></div>
            </>}
            <div><label style={S.lbl}>{t.email} *</label><input style={S.input} type="email" placeholder="farmer@email.com" value={f.email} onChange={e => setF(x => ({ ...x, email: e.target.value }))} /></div>
            <div><label style={S.lbl}>{t.password} *</label><input style={S.input} type="password" placeholder="••••••••" value={f.password} onChange={e => setF(x => ({ ...x, password: e.target.value }))} /></div>
          </div>
          {err && <div style={{ marginTop: 10, padding: "7px 11px", background: `${G.red}20`, border: `1px solid ${G.red}44`, borderRadius: 7, fontSize: 11, color: G.red }}>{err}</div>}
          <button onClick={submit} disabled={loading} style={{ ...S.btn, width: "100%", marginTop: 16, background: `linear-gradient(135deg,${G.green},${G.teal})`, color: "#fff", opacity: loading ? 0.7 : 1 }}>{loading ? "⏳ Loading..." : (mode === "login" ? t.loginBtn : t.signupBtn)}</button>
          <div style={{ textAlign: "center", marginTop: 12, fontSize: 11, color: G.muted }}>{mode === "login" ? t.noAcc : t.hasAcc}{" "}<span onClick={() => { setMode(mode === "login" ? "signup" : "login"); setErr(""); }} style={{ color: G.green, cursor: "pointer", fontWeight: 600 }}>{mode === "login" ? t.signup : t.login}</span></div>
          <div style={{ marginTop: 14, padding: "7px 11px", background: "rgba(255,255,255,0.03)", borderRadius: 7, fontSize: 10, color: G.muted, textAlign: "center" }}>🔒 Demo — any email & password works to login</div>
        </div>
        <div style={{ textAlign: "center", marginTop: 14, fontSize: 9, color: `${G.muted}55` }}>VIMTW CSE · IoT + RL Smart Irrigation · 2022–2026</div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang] = useState("en");
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("overview");
  const t = T[lang] || T.en;

  const [sensors, setSensors] = useState({ moisture: 36.97, temperature: 26.99, humidity: 60.08, rainfall: 1252.5 });
  const [result, setResult] = useState(null);   // combined RL + crop result
  const [simulating, setSimulating] = useState(false);
  const [_simIdx, setSimIdx] = useState(0);
  const [history, setHistory] = useState(() => DATASET.slice(0, 24).map((row, i) => ({ time: `${String(i).padStart(2, "0")}:00`, moisture: row.m, temperature: row.t, humidity: row.h })));
  const [decCounts, setDecCounts] = useState([{ name: "No Water", value: 8 }, { name: "5 Min", value: 5 }, { name: "10 Min", value: 2 }]);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [backendUp, setBackendUp] = useState(false);
  const [totalDec, setTotalDec] = useState(15);
  const simRef = useRef(null);

  // Check Flask
  useEffect(() => { getAPI("/health").then(r => r && setBackendUp(true)).catch(() => {}); }, []);

  // Poll ESP32 data from Flask
  useEffect(() => {
    if (!backendUp) return;
    const id = setInterval(async () => {
      const d = await getAPI("/latest-reading");
      if (d?.source === "esp32") { setSensors({ moisture: d.moisture, temperature: d.temperature, humidity: d.humidity, rainfall: d.rainfall }); setLastUpdate(new Date()); }
    }, 3000);
    return () => clearInterval(id);
  }, [backendUp]);

  // Dataset simulation
  useEffect(() => {
    if (!simulating) { clearInterval(simRef.current); return; }
    simRef.current = setInterval(() => {
      setSimIdx(i => {
        const idx = (i + 1) % DATASET.length;
        const row = DATASET[idx];
        setSensors({ moisture: row.m, temperature: row.t, humidity: row.h, rainfall: row.r });
        setLastUpdate(new Date());
        setHistory(prev => { const tm = new Date().toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" }); return [...prev.slice(-23), { time: tm, moisture: row.m, temperature: row.t, humidity: row.h }]; });
        return idx;
      });
    }, 3000);
    return () => clearInterval(simRef.current);
  }, [simulating]);

  const getDecision = async () => {
    let rl = null, cropData = null;

    // Try Flask backend first
    if (backendUp) {
      const res = await postAPI("/predict", { moisture: sensors.moisture, temperature: sensors.temperature, humidity: sensors.humidity, rainfall: sensors.rainfall });
      if (res && !res.error) {
        rl = { action: res.action, decision: res.decision, explanation: res.explanation, state: res.state, irrigationOn: res.irrigation_on, qValues: [res.q_values["No Water"].toString(), res.q_values["5 Min Water"].toString(), res.q_values["10 Min Water"].toString()] };
        cropData = { crop: res.crop, reason: res.crop_reason };
      }
    }

    // Fallback: client-side
    if (!rl) rl = rlDecide(sensors.moisture, sensors.temperature, sensors.rainfall);
    if (!cropData) cropData = recommendCrop(sensors.moisture, sensors.temperature, sensors.humidity, sensors.rainfall);

    setResult({ ...rl, ...cropData });
    setTotalDec(d => d + 1);
    setDecCounts(prev => { const u = [...prev]; u[rl.action] = { ...u[rl.action], value: u[rl.action].value + 1 }; return u; });
  };

  if (!user) return <AuthPage t={t} lang={lang} setLang={setLang} onLogin={u => setUser(u)} />;

  const rain = sensors.rainfall > 500;
  const mColor = sensors.moisture < 25 ? G.red : sensors.moisture <= 50 ? G.green : G.blue;
  const tColor = sensors.temperature > 35 ? G.red : sensors.temperature > 25 ? G.orange : G.blue;
  const sus = Math.round(60 + (sensors.moisture > 15 && sensors.moisture < 55 ? 20 : 0) + (rain ? 10 : 0));
  const cropColor = result ? (CROP_COLORS[result.crop] || G.green) : G.green;

  const TABS = [{ id: "overview", icon: "📊", label: t.overview }, { id: "sensors", icon: "📡", label: t.sensors }, { id: "ai", icon: "🤖", label: t.ai }, { id: "history", icon: "📈", label: t.history }];

  return (
    <div style={S.app}>
      {/* NAV */}
      <nav style={{ background: `${G.card}ee`, borderBottom: `1px solid ${G.border}`, backdropFilter: "blur(20px)", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 16px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 58 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: `linear-gradient(135deg,${G.green},${G.teal})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>🌱</div>
            <div><div style={{ fontWeight: 800, fontSize: 14, background: `linear-gradient(90deg,${G.green},${G.teal})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{t.app}</div><div style={{ fontSize: 9, color: G.muted }}>{t.sub}</div></div>
          </div>
          <div style={{ display: "flex", gap: 3 }}>{TABS.map(tb => <button key={tb.id} onClick={() => setTab(tb.id)} style={{ padding: "5px 14px", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, background: tab === tb.id ? `linear-gradient(135deg,${G.green},${G.teal})` : "transparent", color: tab === tb.id ? "#fff" : G.muted }}>{tb.icon} {tb.label}</button>)}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10 }}><span style={{ width: 5, height: 5, borderRadius: "50%", background: backendUp ? G.green : G.orange, display: "inline-block" }} /><span style={{ color: backendUp ? G.green : G.orange }}>{backendUp ? "Flask ✓" : "Flask offline"}</span></div>
            <LangSelector lang={lang} setLang={setLang} />
            <button onClick={() => { setUser(null); setSimulating(false); }} style={{ padding: "4px 11px", borderRadius: 7, border: `1px solid ${G.border}`, background: "transparent", color: G.muted, cursor: "pointer", fontSize: 11 }}>{t.logout}</button>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "18px 16px" }}>
        {/* HEADER */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <div>
            <h1 style={{ fontSize: 19, fontWeight: 800, margin: 0 }}>{t.welcome}, {user.name.split(" ")[0]} 👋</h1>
            <div style={{ fontSize: 11, color: G.muted, marginTop: 2 }}>{t.status} · <span style={{ color: G.green }}>{t.ok}</span> · {t.updated}: {lastUpdate.toLocaleTimeString()}{simulating && <span style={{ color: G.teal, marginLeft: 8 }}>● Simulating real dataset rows</span>}</div>
          </div>
          <button onClick={() => setSimulating(s => !s)} style={{ ...S.btn, background: simulating ? `linear-gradient(135deg,${G.orange},${G.red})` : `linear-gradient(135deg,${G.green},${G.teal})`, color: "#fff", fontSize: 12 }}>{simulating ? t.stopSim : t.sim}</button>
        </div>

        {/* ── OVERVIEW ── */}
        {tab === "overview" && <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* STAT CARDS */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
            {[{ l: t.moisture, v: `${sensors.moisture}%`, icon: "💧", c: mColor, sub: sensors.moisture < 25 ? "⚠ Dry" : sensors.moisture <= 50 ? "✓ Optimal" : "↑ Wet" },
            { l: t.temp, v: `${sensors.temperature}°C`, icon: "🌡", c: tColor, sub: sensors.temperature > 35 ? "🔥 Hot" : "☀ Normal" },
            { l: t.saved, v: "34 L", icon: "🏺", c: G.teal, sub: "↑12% today" },
            { l: t.sustain, v: `${sus}/100`, icon: "🌿", c: G.lime, sub: sus > 75 ? "Excellent" : "Good" }].map(card => (
              <div key={card.l} style={{ ...S.card, display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 11, background: `${card.c}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{card.icon}</div>
                <div><div style={{ fontSize: 18, fontWeight: 700, color: card.c }}>{card.v}</div><div style={{ fontSize: 10, color: G.muted }}>{card.l}</div>{card.sub && <div style={{ fontSize: 9, color: `${card.c}99` }}>{card.sub}</div>}</div>
              </div>))}
          </div>

          {/* LIVE GAUGES */}
          <div style={{ ...S.card }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>📡 {t.live}</span>
              <span style={{ fontSize: 10, color: G.muted }}>4 sensors · matching your dataset columns</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
              <Gauge value={sensors.moisture} max={65} label={t.moisture} unit="%" color={mColor} icon="💧" />
              <Gauge value={sensors.temperature} max={42} label={t.temp} unit="°C" color={tColor} icon="🌡" />
              <Gauge value={sensors.humidity} max={95} label={t.hum} unit="%" color={G.blue} icon="💦" />
              <Gauge value={Math.min(sensors.rainfall, 2500)} max={2500} label={`${t.rain} (mm)`} unit="" color={G.purple} icon="🌧" />
            </div>
            <div style={{ marginTop: 10, padding: "6px 10px", background: "rgba(255,255,255,0.03)", borderRadius: 7, fontSize: 10, color: G.muted }}>
              {t.rainNote} · Now: {sensors.rainfall}mm → rain={rain ? 1 : 0} ({rain ? "🌧 Rainy" : "☀ Dry"})
            </div>
          </div>

          {/* RL + CROP RESULT PANEL */}
          <div style={{ ...S.card }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>🤖 {t.decision} + 🌾 {t.cropRec}</span>
              <button onClick={getDecision} style={{ ...S.btn, background: `linear-gradient(135deg,${G.green},${G.teal})`, color: "#fff", fontSize: 13, padding: "10px 20px" }}>{t.getRL}</button>
            </div>

            {result ? (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {/* IRRIGATION DECISION */}
                <div style={{ padding: 16, background: `${AC[result.action]}12`, borderRadius: 12, border: `1px solid ${AC[result.action]}44` }}>
                  <div style={{ fontSize: 11, color: G.muted, fontWeight: 600, marginBottom: 8, textTransform: "uppercase" }}>{t.decision}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                    <span style={{ fontSize: 36 }}>{AE[result.action]}</span>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: AC[result.action] }}>{result.decision}</div>
                      <div style={{ marginTop: 6, display: "inline-block", padding: "4px 12px", borderRadius: 20, fontWeight: 700, fontSize: 12, background: result.irrigationOn ? `${G.green}22` : `${G.red}22`, color: result.irrigationOn ? G.green : G.red, border: `1px solid ${result.irrigationOn ? G.green : G.red}44` }}>
                        {result.irrigationOn ? t.irrigOn : t.irrigOff}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: G.text, lineHeight: 1.7, marginBottom: 10 }}>{result.explanation}</div>
                  <div style={{ fontSize: 10, color: G.muted, fontWeight: 600, marginBottom: 6 }}>⚡ {t.qv}</div>
                  {result.qValues.map((v, i) => {
                    const mx = Math.max(...result.qValues.map(Number));
                    const pct = Math.max(0, (+v / mx * 100)).toFixed(0);
                    return (<div key={i} style={{ marginBottom: 5 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginBottom: 2 }}>
                        <span style={{ color: AC[i], fontWeight: 600 }}>{AE[i]} {["No Water", "5 Min Water", "10 Min Water"][i]}</span>
                        <span style={{ color: G.muted }}>{v}</span>
                      </div>
                      <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: AC[i], borderRadius: 2, transition: "width 0.5s" }} />
                      </div>
                    </div>);
                  })}
                  <div style={{ marginTop: 10, fontSize: 10, color: G.muted, padding: "6px 8px", background: "rgba(255,255,255,0.03)", borderRadius: 6 }}>
                    ⚙ {t.pumpAuto}
                  </div>
                </div>

                {/* CROP RECOMMENDATION */}
                <div style={{ padding: 16, background: `${cropColor}12`, borderRadius: 12, border: `1px solid ${cropColor}44` }}>
                  <div style={{ fontSize: 11, color: G.muted, fontWeight: 600, marginBottom: 8, textTransform: "uppercase" }}>{t.cropRec}</div>
                  <div style={{ fontSize: 44, marginBottom: 8, textAlign: "center" }}>
                    {result.crop.includes("Rice") || result.crop.includes("Wheat") || result.crop.includes("Millet") ? "🌾" : result.crop.includes("Cotton") ? "🌿" : result.crop.includes("Maize") ? "🌽" : result.crop.includes("Sugarcane") ? "🎋" : result.crop.includes("Groundnut") ? "🥜" : result.crop.includes("Soybean") ? "🫘" : result.crop.includes("Jute") ? "🌿" : result.crop.includes("Mustard") ? "🌻" : "🌾"}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: cropColor, textAlign: "center", marginBottom: 10 }}>{result.crop}</div>
                  <div style={{ fontSize: 12, color: G.text, lineHeight: 1.7, marginBottom: 10 }}>{result.reason}</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, background: `${cropColor}22`, color: cropColor, border: `1px solid ${cropColor}44`, fontWeight: 600 }}>✅ High Confidence</span>
                    <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, background: `${G.blue}22`, color: G.blue, border: `1px solid ${G.blue}44`, fontWeight: 600 }}>🧠 Rule-Based ML</span>
                    <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, background: `${G.teal}22`, color: G.teal, border: `1px solid ${G.teal}44`, fontWeight: 600 }}>🌱 Indian Crops</span>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "28px", color: G.muted }}>
                <div style={{ fontSize: 36, marginBottom: 10, opacity: 0.3 }}>🤖</div>
                <div style={{ fontSize: 13 }}>Press "<b style={{ color: G.green }}>{t.getRL}</b>" to get irrigation decision and crop recommendation based on current sensor readings</div>
              </div>
            )}
          </div>

          {/* CHARTS */}
          <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 14 }}>
            <div style={{ ...S.card }}>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 12 }}>📈 {t.trends}</div>
              <ResponsiveContainer width="100%" height={190}>
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={G.green} stopOpacity={0.3} /><stop offset="95%" stopColor={G.green} stopOpacity={0} /></linearGradient>
                    <linearGradient id="gt" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={G.orange} stopOpacity={0.3} /><stop offset="95%" stopColor={G.orange} stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="time" stroke={G.muted} tick={{ fontSize: 9 }} interval={4} />
                  <YAxis stroke={G.muted} tick={{ fontSize: 9 }} />
                  <Tooltip contentStyle={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 8, fontSize: 10 }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Area type="monotone" dataKey="moisture" name="Moisture %" stroke={G.green} fill="url(#gm)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="temperature" name="Temp °C" stroke={G.orange} fill="url(#gt)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div style={{ ...S.card }}>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 12 }}>🎯 {t.dist}</div>
              <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                  <Pie data={decCounts} cx="50%" cy="50%" outerRadius={65} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {decCounts.map((_, i) => <Cell key={i} fill={AC[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 8, fontSize: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>}

        {/* ── SENSORS TAB ── */}
        {tab === "sensors" && <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ ...S.card }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>🎛 {t.manual}</div>
            <div style={{ fontSize: 11, color: G.muted, marginBottom: 16 }}>Ranges match your actual dataset: Soil_Moisture · Temperature_C · Humidity · Rainfall_mm</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16 }}>
              {[{ k: "moisture", l: t.moisture, u: "%", min: 8, max: 65, step: 0.1, c: mColor, icon: "💧", note: "Dataset: 8–65%" },
              { k: "temperature", l: t.temp, u: "°C", min: 12, max: 42, step: 0.1, c: tColor, icon: "🌡", note: "Dataset: 12–42°C" },
              { k: "humidity", l: t.hum, u: "%", min: 25, max: 95, step: 0.1, c: G.blue, icon: "💦", note: "Dataset: 25–95%" },
              { k: "rainfall", l: t.rain, u: " mm", min: 0, max: 2500, step: 1, c: G.purple, icon: "🌧", note: "Dataset: 0–2500mm · >500 = rain flag" }
              ].map(f => (
                <div key={f.k} style={{ padding: "14px", background: "rgba(255,255,255,0.03)", borderRadius: 10, border: `1px solid ${G.border}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}><span style={{ fontSize: 13, fontWeight: 600 }}>{f.icon} {f.l}</span><span style={{ fontSize: 17, fontWeight: 800, color: f.c }}>{sensors[f.k]}{f.u}</span></div>
                  <input type="range" min={f.min} max={f.max} step={f.step} value={sensors[f.k]} onChange={e => setSensors(s => ({ ...s, [f.k]: +parseFloat(e.target.value).toFixed(1) }))} style={{ width: "100%", accentColor: f.c }} />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: G.muted, marginTop: 3 }}><span>{f.min}{f.u}</span><span style={{ color: `${f.c}99` }}>{f.note}</span><span>{f.max}{f.u}</span></div>
                </div>))}
            </div>
          </div>
          <div style={{ ...S.card }}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 12 }}>📊 Current Readings vs Dataset Range</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={[{ s: "Moisture %", v: sensors.moisture }, { s: "Temp °C", v: sensors.temperature }, { s: "Humidity %", v: sensors.humidity }, { s: "Rainfall /100", v: +(sensors.rainfall / 100).toFixed(1) }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="s" stroke={G.muted} tick={{ fontSize: 10 }} /><YAxis stroke={G.muted} tick={{ fontSize: 9 }} />
                <Tooltip contentStyle={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 8, fontSize: 10 }} />
                <Bar dataKey="v" name="Value" radius={[5, 5, 0, 0]}>{[mColor, tColor, G.blue, G.purple].map((c, i) => <Cell key={i} fill={c} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ ...S.card, textAlign: "center", padding: "20px" }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Ready to get AI decision?</div>
            <div style={{ fontSize: 11, color: G.muted, marginBottom: 14 }}>Adjust sensors above, then click below to get RL irrigation decision + crop recommendation</div>
            <button onClick={() => { setTab("overview"); setTimeout(getDecision, 100); }} style={{ ...S.btn, background: `linear-gradient(135deg,${G.green},${G.teal})`, color: "#fff" }}>{t.getRL}</button>
          </div>
        </div>}

        {/* ── RL DECISION TAB ── */}
        {tab === "ai" && <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {/* LEFT: FULL DECISION */}
            <div style={{ ...S.card }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>🤖 RL Irrigation Decision</div>
              <div style={{ fontSize: 10, color: G.muted, marginBottom: 14 }}>Q-Learning · 18 states · 3 actions · 15,000 training episodes · Your dataset</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8, marginBottom: 12 }}>
                {[{ l: "Soil Moisture", v: `${sensors.moisture}%`, i: "💧" }, { l: "Temperature", v: `${sensors.temperature}°C`, i: "🌡" }, { l: "Humidity", v: `${sensors.humidity}%`, i: "💦" }, { l: "Rainfall", v: `${sensors.rainfall}mm`, i: "🌧" }].map(item => (
                  <div key={item.l} style={{ padding: "9px", background: "rgba(255,255,255,0.04)", borderRadius: 8, textAlign: "center" }}><div style={{ fontSize: 16, marginBottom: 2 }}>{item.i}</div><div style={{ fontSize: 12, fontWeight: 700, color: G.green }}>{item.v}</div><div style={{ fontSize: 9, color: G.muted }}>{item.l}</div></div>
                ))}
              </div>
              <div style={{ fontSize: 10, color: G.muted, padding: "5px 9px", background: "rgba(255,255,255,0.03)", borderRadius: 6, marginBottom: 12 }}>
                {t.rainNote} → rain = <b style={{ color: rain ? G.green : G.orange }}>{rain ? 1 : 0}</b> ({rain ? "🌧 Rainy" : "☀ Dry"})
              </div>

              {result ? (<div>
                <div style={{ padding: 14, background: `${AC[result.action]}15`, borderRadius: 10, border: `1px solid ${AC[result.action]}44`, marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <span style={{ fontSize: 34 }}>{AE[result.action]}</span>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: AC[result.action] }}>{result.decision}</div>
                      <div style={{ marginTop: 4, display: "inline-block", padding: "3px 12px", borderRadius: 20, fontWeight: 700, fontSize: 11, background: result.irrigationOn ? `${G.green}22` : `${G.red}22`, color: result.irrigationOn ? G.green : G.red, border: `1px solid ${result.irrigationOn ? G.green : G.red}44` }}>
                        {result.irrigationOn ? t.irrigOn : t.irrigOff}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: G.text, lineHeight: 1.7 }}>{result.explanation}</div>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 10, color: G.muted, marginBottom: 6, fontWeight: 600 }}>⚡ {t.qv} (State #{result.state})</div>
                  {result.qValues.map((v, i) => { const mx = Math.max(...result.qValues.map(Number)); const pct = Math.max(0, (+v / mx * 100)).toFixed(0); return (<div key={i} style={{ marginBottom: 6 }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginBottom: 2 }}><span style={{ color: AC[i], fontWeight: 600 }}>{AE[i]} {["No Water", "5 Min Water", "10 Min Water"][i]}</span><span style={{ color: G.muted }}>{v}</span></div><div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)" }}><div style={{ height: "100%", width: `${pct}%`, background: AC[i], borderRadius: 2, transition: "width 0.5s" }} /></div></div>); })}
                </div>
                <div style={{ padding: "8px 10px", background: `${G.blue}15`, borderRadius: 8, border: `1px solid ${G.blue}33`, fontSize: 10, color: G.blue }}>⚙ {t.pumpAuto}</div>
              </div>) : <div style={{ textAlign: "center", padding: 20, color: G.muted, fontSize: 12 }}>Press "{t.getRL}" to run the model</div>}
              <button onClick={getDecision} style={{ ...S.btn, width: "100%", marginTop: 12, background: `linear-gradient(135deg,${G.green},${G.teal})`, color: "#fff" }}>{t.getRL}</button>
            </div>

            {/* RIGHT: Q-TABLE */}
            <div style={{ ...S.card }}>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 12 }}>📋 Trained Q-Table — All 18 States</div>
              <div style={{ overflowY: "auto", maxHeight: 420 }}>
                {Q_TABLE.map((row, i) => {
                  const ml = Math.floor(i / 6), tl = Math.floor((i % 6) / 2), r = i % 2;
                  const best = row.indexOf(Math.max(...row));
                  const active = result?.state === i;
                  return (<div key={i} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 7px", borderRadius: 6, marginBottom: 2, background: active ? `${G.green}14` : "rgba(255,255,255,0.015)", border: active ? `1px solid ${G.green}44` : "1px solid transparent" }}>
                    <div style={{ width: 16, fontSize: 8, color: G.muted, fontWeight: 600 }}>#{i}</div>
                    <div style={{ flex: 1, fontSize: 8, color: G.text }}>{["Low", "Med", "Hi"][ml]}·{["Cool", "Norm", "Hot"][tl]}·{r ? "🌧" : "☀"}</div>
                    {row.map((v, j) => <div key={j} style={{ padding: "2px 5px", borderRadius: 3, fontSize: 8, background: `${AC[j]}${best === j ? "33" : "0d"}`, color: AC[j], fontWeight: best === j ? 700 : 400, border: `1px solid ${AC[j]}${best === j ? "55" : "22"}` }}>{v.toFixed(1)}</div>)}
                    <div style={{ fontSize: 10 }}>{AE[best]}</div>
                    {active && <span style={{ fontSize: 8, color: G.green, fontWeight: 700 }}>← NOW</span>}
                  </div>);
                })}
              </div>

              {/* CROP RESULT in AI tab too */}
              {result && <div style={{ marginTop: 14, padding: 14, background: `${cropColor}12`, borderRadius: 10, border: `1px solid ${cropColor}44` }}>
                <div style={{ fontSize: 10, color: G.muted, fontWeight: 600, marginBottom: 6, textTransform: "uppercase" }}>🌾 {t.cropRec}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ fontSize: 32 }}>{result.crop.includes("Maize") ? "🌽" : result.crop.includes("Sugarcane") ? "🎋" : result.crop.includes("Groundnut") ? "🥜" : result.crop.includes("Soybean") ? "🫘" : result.crop.includes("Mustard") ? "🌻" : result.crop.includes("Cotton") ? "🌿" : result.crop.includes("Jute") ? "🌿" : "🌾"}</div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: cropColor }}>{result.crop}</div>
                    <div style={{ fontSize: 10, color: G.muted, marginTop: 3, lineHeight: 1.5 }}>{result.reason.slice(0, 100)}...</div>
                  </div>
                </div>
              </div>}
            </div>
          </div>
        </div>}

        {/* ── HISTORY TAB ── */}
        {tab === "history" && <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ ...S.card }}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 12 }}>📈 All Sensors — 24h</div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="time" stroke={G.muted} tick={{ fontSize: 9 }} interval={3} />
                <YAxis stroke={G.muted} tick={{ fontSize: 9 }} />
                <Tooltip contentStyle={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 8, fontSize: 10 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Line type="monotone" dataKey="moisture" name="Moisture %" stroke={G.green} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="temperature" name="Temp °C" stroke={G.orange} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="humidity" name="Humidity %" stroke={G.blue} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ ...S.card }}>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 12 }}>📊 AI Decision History</div>
              <ResponsiveContainer width="100%" height={190}>
                <BarChart data={decCounts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="name" stroke={G.muted} tick={{ fontSize: 10 }} /><YAxis stroke={G.muted} tick={{ fontSize: 9 }} />
                  <Tooltip contentStyle={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 8 }} />
                  <Bar dataKey="value" radius={[5, 5, 0, 0]}>{decCounts.map((_, i) => <Cell key={i} fill={AC[i]} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ ...S.card }}>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 12 }}>📋 Summary</div>
              {decCounts.map((d, i) => <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 9 }}>
                <span style={{ fontSize: 16 }}>{AE[i]}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 2 }}><span style={{ color: AC[i], fontWeight: 600 }}>{d.name}</span><span style={{ color: G.muted }}>{d.value}×</span></div>
                  <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)" }}><div style={{ height: "100%", width: `${(d.value / totalDec * 100).toFixed(0)}%`, background: AC[i], borderRadius: 2 }} /></div>
                </div>
              </div>)}
              <div style={{ marginTop: 10, padding: "8px", background: "rgba(255,255,255,0.03)", borderRadius: 7, textAlign: "center" }}><div style={{ fontSize: 9, color: G.muted }}>Total decisions</div><div style={{ fontSize: 20, fontWeight: 800, color: G.green }}>{totalDec}</div></div>
            </div>
          </div>
        </div>}

        {/* FOOTER */}
        <div style={{ marginTop: 20, padding: "12px 16px", background: "rgba(255,255,255,0.02)", borderRadius: 9, border: `1px solid ${G.border}`, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          {[{ icon: "🖥", l: "Flask Backend", v: `localhost:5000 · ${backendUp ? "🟢 Online" : "🟡 Offline (client-side Q-table used)"}` },
          { icon: "📡", l: "Sensor Flow", v: "ESP32 → Node-RED → POST /sensor-data → Dashboard polls /latest-reading every 3s" },
          { icon: "⚙", l: "Pump Control", v: "RL decision sets pump_state → ESP32 polls GET /pump-state every 3s → opens relay automatically" }
          ].map(item => <div key={item.l} style={{ fontSize: 10 }}><div style={{ color: G.green, fontWeight: 600, marginBottom: 2 }}>{item.icon} {item.l}</div><div style={{ color: G.muted }}>{item.v}</div></div>)}
        </div>
      </div>
      <style>{`input[type=range]{cursor:pointer;height:4px;}::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-thumb{background:${G.border};border-radius:2px;}`}</style>
    </div>
  );
}
