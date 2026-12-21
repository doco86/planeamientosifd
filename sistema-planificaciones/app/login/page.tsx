 "use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase";
export default function LoginPage(){
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  async function login(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const s=createClient();const {error}=await s.auth.signInWithPassword({email,password});if(error)throw error;window.location.href="/";}catch(err){setError(err instanceof Error?err.message:"No se pudo iniciar sesión.");}finally{setBusy(false)}}
  return <main className="login"><div className="panel"><div className="brand"><img src="/assets/logo-dora.webp"/><div><h1>Sistema de Planificaciones</h1><p>Acceso privado · DORA GIMÉNEZ</p></div></div><form onSubmit={login} style={{display:"grid",gap:14,marginTop:28}}><div className="field"><label>Correo electrónico</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="field"><label>Contraseña</label><input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></div><button className="btn" disabled={busy}>{busy?"Ingresando…":"Iniciar sesión"}</button>{error&&<p className="status" style={{color:"#b51f2b"}}>{error}</p>}</form></div></main>
}
