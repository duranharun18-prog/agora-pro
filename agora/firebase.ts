"use client";
import { useState } from "react";
import { auth } from "@/firebase"; // Az önce oluşturduğumuz dosya
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const router = useRouter();

  const handleAuth = async () => {
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      router.push("/dashboard"); // Giriş ok ise Dashboard'a uçur
    } catch (error: any) {
      alert("Hata oluştu: " + error.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] p-4">
      <div className="bg-white/10 backdrop-blur-md p-8 rounded-[30px] w-full max-w-md border border-white/20">
        <h1 className="text-3xl font-black text-white text-center mb-6">AGORA <span className="text-indigo-400">PORTAL</span></h1>
        
        <input type="email" placeholder="E-posta" className="w-full p-4 mb-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none" onChange={(e)=>setEmail(e.target.value)} />
        <input type="password" placeholder="Şifre" className="w-full p-4 mb-6 rounded-xl bg-white/5 border border-white/10 text-white outline-none" onChange={(e)=>setPassword(e.target.value)} />
        
        <button onClick={handleAuth} className="w-full bg-indigo-500 text-white p-4 rounded-xl font-bold hover:bg-indigo-600 transition">
          {isLogin ? "Giriş Yap" : "Kayıt Ol"}
        </button>

        <p className="text-center text-gray-400 mt-4 text-sm cursor-pointer" onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? "Hesabınız yok mu? Kayıt Olun" : "Zaten hesabınız var mı? Giriş Yapın"}
        </p>
      </div>
    </div>
  );
}