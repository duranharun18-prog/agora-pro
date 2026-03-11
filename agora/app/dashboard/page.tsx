"use client";
import { useState } from "react";

export default function ProDashboard() {
  const [students, setStudents] = useState([
    { id: 1, name: "Harun Duran", class: "12-A", score: 100, status: "Aktif", avatar: "HD" },
    { id: 2, name: "Mehmet Yılmaz", class: "12-A", score: 85, status: "Aktif", avatar: "MY" },
    { id: 3, name: "Ayşe Demir", class: "11-B", score: 92, status: "Beklemede", avatar: "AD" },
  ]);

  const updateScore = (id: number, amount: number) => {
    setStudents(students.map(s => s.id === id ? { ...s, score: s.score + amount } : s));
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      {/* SOL MENÜ (SIDEBAR) - Arkadaşında olup bizde olmayan eksik buydu */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col p-6">
        <div className="mb-10 text-2xl font-black text-indigo-600 tracking-tighter">AGORA PRO</div>
        <nav className="space-y-2 flex-1">
          <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl font-bold flex items-center gap-3 cursor-pointer">
            <span>🏠</span> Dashboard
          </div>
          <div className="text-slate-500 p-3 rounded-xl font-semibold flex items-center gap-3 hover:bg-slate-50 cursor-pointer transition-all">
            <span>👥</span> Öğrenciler
          </div>
          <div className="text-slate-500 p-3 rounded-xl font-semibold flex items-center gap-3 hover:bg-slate-50 cursor-pointer transition-all">
            <span>📊</span> Raporlar
          </div>
        </nav>
        <div className="bg-slate-900 text-white p-4 rounded-2xl">
            <p className="text-xs opacity-70">Giriş Yapıldı</p>
            <p className="font-bold text-sm">Harun Duran (Admin)</p>
        </div>
      </aside>

      {/* ANA İÇERİK */}
      <main className="flex-1 p-4 md:p-10">
        {/* ÜST İSTATİSTİK KARTLARI */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-white p-6 rounded-[30px] border border-slate-200 shadow-sm">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Toplam Öğrenci</p>
                <h2 className="text-3xl font-black text-slate-800 mt-1">{students.length}</h2>
            </div>
            <div className="bg-indigo-600 p-6 rounded-[30px] shadow-lg shadow-indigo-200 text-white">
                <p className="opacity-80 text-xs font-bold uppercase tracking-widest">Ortalama Puan</p>
                <h2 className="text-3xl font-black mt-1">92.3</h2>
            </div>
            <div className="bg-white p-6 rounded-[30px] border border-slate-200 shadow-sm">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Aktiflik</p>
                <h2 className="text-3xl font-black text-emerald-500 mt-1">%98</h2>
            </div>
        </div>

        {/* ÖĞRENCİ TABLOSU - ARKADAŞININ SİTESİNDEKİNDEN DAHA ŞIK */}
        <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Sınıf Yönetimi</h3>
            <button className="bg-slate-100 text-slate-800 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all">
                Filtrele
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 text-[11px] font-bold uppercase tracking-[2px]">
                  <th className="px-6 py-4">Öğrenci</th>
                  <th className="px-6 py-4">Sınıf</th>
                  <th className="px-6 py-4">Durum</th>
                  <th className="px-6 py-4">Puan</th>
                  <th className="px-6 py-4 text-center">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/50 transition-all group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold text-sm">
                          {st.avatar}
                        </div>
                        <span className="font-bold text-slate-700">{st.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 font-medium">{st.class}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${st.status === 'Aktif' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                        {st.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-black text-indigo-600 text-lg">{st.score}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => updateScore(st.id, -1)} className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-red-500 hover:text-white transition-all font-bold">-</button>
                        <button onClick={() => updateScore(st.id, 1)} className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-emerald-500 hover:text-white transition-all font-bold">+</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}