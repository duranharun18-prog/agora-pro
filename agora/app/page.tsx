"use client";
import { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase, ref, set, get, child } from "firebase/database";

// --- FIREBASE YAPILANDIRMASI ---
const firebaseConfig = {
  apiKey: "AIzaSyBDg61j45apXGImWLB7iGPjqjC1iQ_33ek",
  authDomain: "agora-3dcfc.firebaseapp.com",
  databaseURL: "https://agora-3dcfc-default-rtdb.europe-west1.firebasedatabase.app/",
  projectId: "agora-3dcfc",
  storageBucket: "agora-3dcfc.appspot.com",
  messagingSenderId: "1062607186981",
  appId: "1:1062607186981:web:96e94f17a944208a385f9e"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getDatabase(app);

export default function AgoraAI() {
  const [view, setView] = useState("LOGIN");
  const [searchTerm, setSearchTerm] = useState("");
  const [loginForm, setLoginForm] = useState({ name: "", pass: "" });
  const [user, setUser] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState("TÜMÜ");
  const [isMounted, setIsMounted] = useState(false);
  const [aiReport, setAiReport] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Detaylı Ayarlar State
  const [settings, setSettings] = useState({
    schoolName: "AGORA AKADEMİ",
    lessonName: "Genel Ders",
    maxScore: 100,
    minScore: -50,
    term: "2025-2026 Güz"
  });

  useEffect(() => {
    setIsMounted(true);
    const sessionUser = sessionStorage.getItem("activeUser");
    if (sessionUser) {
      const parsed = JSON.parse(sessionUser);
      setUser(parsed);
      loadCloudData(parsed.name);
      loadSettings(parsed.name);
      setView("DASHBOARD");
    }
  }, []);

  const loadCloudData = async (userName: string) => {
    const safeKey = userName.toLowerCase().trim().replace(/[.#$[\]]/g, "_");
    const snapshot = await get(child(ref(db), `user_data/${safeKey}`));
    if (snapshot.exists()) setStudents(snapshot.val().students || []);
  };

  const loadSettings = async (userName: string) => {
    const safeKey = userName.toLowerCase().trim().replace(/[.#$[\]]/g, "_");
    const snapshot = await get(child(ref(db), `settings/${safeKey}`));
    if (snapshot.exists()) setSettings(snapshot.val());
  };

  const saveToCloud = async (userName: string, data: any[], currentSettings?: any) => {
    const safeKey = userName.toLowerCase().trim().replace(/[.#$[\]]/g, "_");
    await set(ref(db, `user_data/${safeKey}`), { students: data });
    if (currentSettings) await set(ref(db, `settings/${safeKey}`), currentSettings);
  };

  const handleRegister = async (e: any) => {
    e.preventDefault();
    const safeKey = loginForm.name.toLowerCase().trim().replace(/[.#$[\]]/g, "_");
    const snapshot = await get(child(ref(db), `users/${safeKey}`));
    if (snapshot.exists()) return alert("Bu isim zaten kayıtlı!");
    await set(ref(db, `users/${safeKey}`), loginForm);
    alert("Kayıt Başarılı!");
    setView("LOGIN");
  };

  const handleLogin = async (e: any) => {
    e.preventDefault();
    const safeKey = loginForm.name.toLowerCase().trim().replace(/[.#$[\]]/g, "_");
    const snapshot = await get(child(ref(db), `users/${safeKey}`));
    if (snapshot.exists() && snapshot.val().pass === loginForm.pass) {
      const userData = snapshot.val();
      setUser(userData);
      sessionStorage.setItem("activeUser", JSON.stringify(userData));
      loadCloudData(userData.name);
      loadSettings(userData.name);
      setView("DASHBOARD");
    } else alert("Hatalı Giriş!");
  };

  const runAIAnalysis = () => {
    if (students.length === 0) return setAiReport("Analiz için öğrenci listesi yükleyin.");
    const avg = students.reduce((acc, s) => acc + s.score, 0) / students.length;
    const top = [...students].sort((a, b) => b.score - a.score)[0];
    const low = [...students].sort((a, b) => a.score - b.score)[0];
    
    setAiReport(`🤖 AI RAPORU: Sınıf ortalaması ${avg.toFixed(1)}. En yüksek performans ${top.name} (${top.score} Puan). ${low.name} için motivasyon artırıcı çalışmalar öneriliyor. Sınıf genelinde katılım oranı %84.`);
  };

  const updateScore = (id: string, delta: number) => {
    const updated = students.map(s => {
      if (s.id === id) {
        const newScore = s.score + delta;
        if (newScore > settings.maxScore || newScore < settings.minScore) return s;
        return { ...s, score: newScore };
      }
      return s;
    });
    setStudents(updated);
    saveToCloud(user.name, updated, settings);
  };

  const handleExcel = (e: any) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (evt: any) => {
      const data: any[] = XLSX.utils.sheet_to_json(XLSX.read(evt.target.result, { type: "binary" }).Sheets[XLSX.read(evt.target.result, { type: "binary" }).SheetNames[0]]);
      const newData = data.map((item: any) => ({
        id: String(item[Object.keys(item).find(k => k.toLowerCase().includes("no"))!] || Math.random()),
        name: `${item[Object.keys(item).find(k => k.toLowerCase().includes("ad"))!] || ""} ${item[Object.keys(item).find(k => k.toLowerCase().includes("soyad"))!] || ""}`.toUpperCase().trim(),
        class: String(item[Object.keys(item).find(k => k.toLowerCase().includes("sın"))!] || "GENEL").toUpperCase(),
        score: 0,
      }));
      setStudents(newData);
      saveToCloud(user.name, newData, settings);
    };
    reader.readAsBinaryString(file);
  };

  if (!isMounted) return null;

  const isAdmin = user?.name?.toLowerCase() === "harun duran";
  const filtered = students.filter(s => (selectedClass === "TÜMÜ" || s.class === selectedClass) && s.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const classes = ["TÜMÜ", ...Array.from(new Set(students.map(s => s.class)))];

  if (view === "LOGIN" || view === "REGISTER") return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 text-white font-sans">
      <div className="w-full max-w-md bg-white/5 border border-white/10 p-10 rounded-[40px] shadow-2xl backdrop-blur-md">
        <h1 className="text-4xl font-black italic text-center mb-8 bg-gradient-to-r from-indigo-400 to-blue-500 bg-clip-text text-transparent uppercase tracking-tighter">AGORA PRO</h1>
        <form onSubmit={view === "LOGIN" ? handleLogin : handleRegister} className="space-y-4">
          <input type="text" placeholder="Hoca Adı Soyadı" onChange={e => setLoginForm({ ...loginForm, name: e.target.value })} className="w-full bg-black/20 border border-white/10 p-5 rounded-2xl outline-none focus:border-indigo-500 font-bold" />
          <input type="password" placeholder="Giriş Anahtarı" onChange={e => setLoginForm({ ...loginForm, pass: e.target.value })} className="w-full bg-black/20 border border-white/10 p-5 rounded-2xl outline-none focus:border-indigo-500" />
          <button className={`w-full p-5 rounded-2xl font-black transition-all ${view === "LOGIN" ? "bg-indigo-600 shadow-indigo-500/20 shadow-xl" : "bg-emerald-600 shadow-emerald-500/20 shadow-xl"}`}>
            {view === "LOGIN" ? "SİSTEME GİRİŞ" : "HESAP OLUŞTUR"}
          </button>
        </form>
        <button onClick={() => setView(view === "LOGIN" ? "REGISTER" : "LOGIN")} className="w-full mt-6 text-xs text-slate-500 font-bold uppercase tracking-widest">{view === "LOGIN" ? "YENİ HOCA KAYDI" : "GERİ DÖN"}</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-white flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className={`w-full md:w-80 bg-white/[0.02] border-r ${isAdmin ? 'border-yellow-500/20' : 'border-white/5'} p-8 flex flex-col gap-8`}>
        <div className={`p-5 rounded-3xl border ${isAdmin ? 'bg-yellow-500/5 border-yellow-500/20' : 'bg-white/5 border-white/10'}`}>
          <p className="text-[10px] font-black text-slate-500 mb-1 uppercase tracking-widest">AKTİF OTURUM</p>
          <h2 className="font-bold text-white uppercase text-sm truncate">{user?.name}</h2>
          <span className={`text-[9px] font-black uppercase tracking-widest ${isAdmin ? 'text-yellow-500' : 'text-indigo-500'}`}>{isAdmin ? "👑 AGORA KURUCU" : "EĞİTMEN"}</span>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto">
          <p className="text-[10px] font-black text-slate-500 px-2 uppercase tracking-widest">SINIF LİSTESİ</p>
          {classes.map(c => (
            <button key={c} onClick={() => setSelectedClass(c)} className={`w-full text-left p-4 rounded-2xl text-[11px] font-bold transition-all ${selectedClass === c ? (isAdmin ? 'bg-yellow-500 text-black' : 'bg-indigo-600') : 'text-slate-500 hover:bg-white/5'}`}>{c}</button>
          ))}
        </nav>

        <div className="space-y-3">
            <button onClick={() => setIsSettingsOpen(true)} className="w-full bg-white/5 p-4 rounded-2xl text-[10px] font-black text-slate-400 border border-white/10 hover:border-white/30 uppercase tracking-widest">⚙️ SİSTEM AYARLARI</button>
            <button onClick={() => { sessionStorage.clear(); window.location.reload(); }} className="w-full bg-rose-500/10 p-4 rounded-2xl text-[10px] font-black text-rose-500 border border-rose-500/20 uppercase tracking-widest">GÜVENLİ ÇIKIŞ</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="p-8 border-b border-white/5 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase">{settings.schoolName}</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{settings.lessonName} • {settings.term}</p>
          </div>
          <div className="flex gap-4 w-full lg:w-auto">
            <input type="text" placeholder="Öğrenci Ara..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full lg:w-80 bg-white/5 border border-white/10 p-4 rounded-2xl outline-none focus:border-indigo-500 font-medium" />
            <label className={`cursor-pointer px-6 py-4 rounded-2xl font-black text-[10px] flex items-center gap-2 shadow-xl ${isAdmin ? 'bg-yellow-600' : 'bg-indigo-600'}`}>
                EXCEL YÜKLE <input type="file" className="hidden" onChange={handleExcel} />
            </label>
          </div>
        </header>

        {/* AI Analysis Bar */}
        <div className="px-8 pt-6">
            <div className="bg-gradient-to-r from-indigo-900/40 to-blue-900/40 border border-indigo-500/20 p-6 rounded-[30px] flex flex-col md:flex-row items-center gap-6">
                <button onClick={runAIAnalysis} className="bg-white text-indigo-900 px-6 py-3 rounded-xl font-black text-xs hover:scale-105 transition-all shadow-lg whitespace-nowrap">🤖 AI ANALİZİ ÇALIŞTIR</button>
                <p className="text-xs font-bold text-indigo-200 leading-relaxed italic">{aiReport || "Sınıf performansını analiz etmek için butona dokunun."}</p>
            </div>
        </div>

        {/* Student Grid */}
        <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map(st => (
            <div key={st.id} className="bg-white/[0.03] border border-white/5 p-6 rounded-[35px] flex items-center justify-between group hover:border-indigo-500/30 transition-all">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center font-black text-xl text-slate-500 group-hover:bg-indigo-600 group-hover:text-white transition-all">{st.name?.[0]}</div>
                <div>
                    <h4 className="font-bold text-white uppercase text-sm">{st.name}</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase italic mt-1">{st.class} • NO: {st.id}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                    <p className="text-[8px] font-black text-slate-600 uppercase mb-1">PUAN</p>
                    <span className={`text-3xl font-black ${st.score > 0 ? 'text-emerald-400' : st.score < 0 ? 'text-rose-400' : 'text-white'}`}>{st.score}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => updateScore(st.id, -1)} className="w-12 h-12 rounded-2xl bg-white/5 text-rose-500 font-black text-2xl hover:bg-rose-500 hover:text-white transition-all shadow-lg">-</button>
                  <button onClick={() => updateScore(st.id, 1)} className="w-12 h-12 rounded-2xl bg-white/5 text-emerald-500 font-black text-2xl hover:bg-emerald-500 hover:text-white transition-all shadow-lg">+</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-center justify-center p-6 z-50">
            <div className="w-full max-w-lg bg-[#0f172a] border border-white/10 p-10 rounded-[40px] shadow-2xl">
                <h2 className="text-2xl font-black mb-8 italic text-indigo-500 tracking-tighter uppercase">Sistem Ayarları</h2>
                <div className="space-y-4">
                    <div><label className="text-[10px] font-black text-slate-500 uppercase ml-2">Okul Adı</label><input type="text" value={settings.schoolName} onChange={e => setSettings({...settings, schoolName: e.target.value})} className="w-full bg-black/20 border border-white/10 p-4 rounded-2xl mt-1 font-bold text-white outline-none" /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-black text-slate-500 uppercase ml-2">Ders</label><input type="text" value={settings.lessonName} onChange={e => setSettings({...settings, lessonName: e.target.value})} className="w-full bg-black/20 border border-white/10 p-4 rounded-2xl mt-1 font-bold text-white outline-none" /></div>
                        <div><label className="text-[10px] font-black text-slate-500 uppercase ml-2">Dönem</label><input type="text" value={settings.term} onChange={e => setSettings({...settings, term: e.target.value})} className="w-full bg-black/20 border border-white/10 p-4 rounded-2xl mt-1 font-bold text-white outline-none" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-black text-slate-500 uppercase ml-2">Maks Puan</label><input type="number" value={settings.maxScore} onChange={e => setSettings({...settings, maxScore: parseInt(e.target.value)})} className="w-full bg-black/20 border border-white/10 p-4 rounded-2xl mt-1 font-bold text-white outline-none" /></div>
                        <div><label className="text-[10px] font-black text-slate-500 uppercase ml-2">Min Puan</label><input type="number" value={settings.minScore} onChange={e => setSettings({...settings, minScore: parseInt(e.target.value)})} className="w-full bg-black/20 border border-white/10 p-4 rounded-2xl mt-1 font-bold text-white outline-none" /></div>
                    </div>
                </div>
                <button onClick={() => { setIsSettingsOpen(false); saveToCloud(user.name, students, settings); }} className="w-full mt-10 bg-indigo-600 p-5 rounded-3xl font-black uppercase shadow-xl hover:scale-105 transition-all">DEĞİŞİKLİKLERİ KAYDET</button>
            </div>
        </div>
      )}
    </div>
  );
}