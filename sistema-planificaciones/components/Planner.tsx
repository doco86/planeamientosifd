 "use client";
import { useMemo, useState } from "react";
import type { Day, GeneratedPlan, PlanInput, PlanType } from "@/lib/types";
import { sessionDates } from "@/lib/schedule";
import { createClient } from "@/lib/supabase";
import { exportPlanPdf, exportGuideDocx, exportPptPdf, exportIndicators } from "@/lib/exports";

const days:Day[]=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
const contingency=[
"Presenta el trabajo en el tiempo establecido.",
"Respeta las normas gramaticales en la elaboración de trabajos.",
"Respeta las reglas ortográficas en la redacción de los trabajos.",
"Presenta el trabajo según el formato solicitado (acorde a las normas académicas).",
"Participa activamente durante el desarrollo de las clases.",
"Demuestra actitud de respeto ante las opiniones de los demás (compañeros y docentes).",
"Asiste puntualmente en las clases.",
"Utiliza correctamente el uniforme establecido por la institución.",
"Demuestra actitud colaborativa para el cuidado del medio que le rodea.",
"Participa activamente de las actividades realizadas por la institución."
];
async function readFiles(files:FileList|null){if(!files?.length)return "";const out:string[]=[];for(const f of Array.from(files)){if(f.type==="application/pdf"){const pdfjs=await import("pdfjs-dist");pdfjs.GlobalWorkerOptions.workerSrc=`https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;const data=new Uint8Array(await f.arrayBuffer());const pdf=await pdfjs.getDocument({data}).promise;let txt="";for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p);const c=await page.getTextContent();txt+=c.items.map((x:any)=>x.str).join(" ")+"\\n";}out.push(`ARCHIVO: ${f.name}\\n${txt}`);}else if(f.name.endsWith(".docx")){const mammoth=await import("mammoth");const r=await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()});out.push(`ARCHIVO: ${f.name}\\n${r.value}`);}else{out.push(`ARCHIVO: ${f.name}\\n${await f.text()}`);}}return out.join("\\n\\n");}
export default function Planner(){
 const [tipo,setTipo]=useState<PlanType>("semestral");const [form,setForm]=useState<any>({nombre:"",programa:"",profesorado:"",inicio:"",finalizacion:"",docente:"",anio:"2026",dias:["Sábado"],diasAsincronicos:[],modalidad:"Presencial",competencia:"",objetivoGeneral:""});
 const [programText,setProgramText]=useState("");const [refText,setRefText]=useState("");const [programName,setProgramName]=useState("");const [refName,setRefName]=useState("");const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [plan,setPlan]=useState<GeneratedPlan|null>(null);const [saved,setSaved]=useState(false);
 const dates=useMemo(()=>sessionDates(form.inicio,form.finalizacion,form.dias||[]),[form.inicio,form.finalizacion,form.dias]);
 function set(k:string,v:any){setForm((p:any)=>({...p,[k]:v}));setPlan(null)}
 function toggleDay(k:string,d:Day){const a=form[k] as Day[];set(k,a.includes(d)?a.filter(x=>x!==d):[...a,d]);}
 async function generate(){setBusy(true);setError("");setPlan(null);try{if(!programText.trim())throw new Error("Adjunta el programa de estudios.");if(!form.nombre||!form.inicio||!form.finalizacion||!form.docente)throw new Error("Completa los datos obligatorios.");if(!dates.length)throw new Error("No hay sesiones en el rango de fechas con los días seleccionados.");const res=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,tipo,programaTexto:programText,referenciasTexto:refText,fechas:dates})});const data=await res.json();if(!res.ok)throw new Error(data.error||"No se pudo generar.");setPlan(data.plan);setSaved(false);}catch(e){setError(e instanceof Error?e.message:"Error inesperado.");}finally{setBusy(false)}}
 async function save(){if(!plan)return;try{const s=createClient();const {data:{user}}=await s.auth.getUser();const {error}=await s.from("plans").insert({user_id:user?.id,plan_type:tipo,title:form.nombre,metadata:form,content:plan});if(error)throw error;setSaved(true);}catch(e){setError(e instanceof Error?e.message:"No se pudo guardar.");}}
 const field=(label:string,key:string,type="text",required=false)=><div className="field"><label>{label}{required?" *":""}</label><input type={type} required={required} value={form[key]||""} onChange={e=>set(key,e.target.value)}/></div>;
 return <div className="shell">
  <header className="topbar"><div className="brand"><img src="/assets/logo-dora.webp"/><div><h1>Sistema de Planificaciones</h1><p>Instituto de Formación Docente “Dora Giménez”</p></div></div><button className="btn secondary" onClick={async()=>{await createClient().auth.signOut();location.href="/login"}}>Cerrar sesión</button></header>
  <section className="panel hero"><h2>Crear planificación educativa</h2><p>Selecciona el tipo de planeamiento y completa los datos para generar los documentos.</p></section>
  <section className="panel">
   <h3 className="sectiontitle">1. Tipo de planificación</h3>
   <div className="cards"><button className="choice" onClick={()=>{setTipo("semestral");setPlan(null)}} style={{borderColor:tipo==="semestral"?"#b51f2b":undefined}}><div className="symbol">📅</div><h3>Plan Semestral</h3><p>Por asignatura, competencia y frecuencia semanal.</p></button><button className="choice" onClick={()=>{setTipo("modular");setPlan(null)}} style={{borderColor:tipo==="modular"?"#b51f2b":undefined}}><div className="symbol">📚</div><h3>Plan Modular</h3><p>Por módulo, objetivo general y sesiones sincrónicas/asincrónicas.</p></button></div>
   <h3 className="sectiontitle" style={{marginTop:28}}>2. Datos del planeamiento</h3>
   <div className="formgrid">
    {field(tipo==="semestral"?"Nombre de la asignatura":"Nombre del módulo","nombre","text",true)}
    {tipo==="modular"?field("Programa","programa"):field("Profesorado","profesorado")}
    {field("Fecha de inicio","inicio","date",true)}{field("Fecha de finalización","finalizacion","date",true)}
    {field("Docente","docente","text",true)}{field("Año lectivo","anio","number",true)}
    {tipo==="semestral"?<div className="field"><label>Modalidad</label><select value={form.modalidad} onChange={e=>set("modalidad",e.target.value)}><option>B-Learning</option><option>Presencial</option><option>A Distancia</option></select></div>:null}
    {tipo==="semestral"?<div className="field full"><label>Competencia única</label><textarea value={form.competencia} onChange={e=>set("competencia",e.target.value)} placeholder="Escribe la competencia que alcanzarán los alumnos."/></div>:<div className="field full"><label>Objetivo general (si el programa lo contiene, la IA lo identificará y propondrá)</label><textarea value={form.objetivoGeneral} onChange={e=>set("objetivoGeneral",e.target.value)}/></div>}
    <div className="field full"><label>{tipo==="semestral"?"Frecuencia":"Sesiones sincrónicas"} · selecciona uno o más días</label><div>{days.map(d=><label className="pill" key={d}><input type="checkbox" checked={(form.dias as Day[]).includes(d)} onChange={()=>toggleDay("dias",d)}/> {d}</label>)}</div></div>
    {tipo==="modular"?<div className="field full"><label>Sesiones asincrónicas</label><div>{days.map(d=><label className="pill" key={d}><input type="checkbox" checked={(form.diasAsincronicos as Day[]).includes(d)} onChange={()=>toggleDay("diasAsincronicos",d)}/> {d}</label>)}</div></div>:null}
   </div>
   <h3 className="sectiontitle" style={{marginTop:28}}>3. Materiales de referencia</h3>
   <div className="formgrid">
    <div className="field"><label>Programa de estudios / Programa del módulo *</label><div className="filebox"><input type="file" accept=".pdf,.docx,.txt" onChange={async e=>{setProgramName(e.target.files?.[0]?.name||"");setProgramText(await readFiles(e.target.files));}}/><p className="hint">{programName||"Selecciona PDF, DOCX o TXT."}</p></div></div>
    <div className="field"><label>Materiales de referencia</label><div className="filebox"><input type="file" multiple accept=".pdf,.docx,.txt" onChange={async e=>{setRefName(Array.from(e.target.files||[]).map(f=>f.name).join(", "));setRefText(await readFiles(e.target.files));}}/><p className="hint">{refName||"Puedes seleccionar varios archivos."}</p></div></div>
   </div>
   <div className="notice">El motor utiliza el programa y los materiales adjuntos como fuentes. Revisa el resultado antes de utilizarlo oficialmente. La cantidad de sesiones se calcula con las fechas y días seleccionados: {dates.length} sesiones encontradas.</div>
   <div className="actions"><button className="btn" disabled={busy} onClick={generate}>{busy?"Analizando programa…":"Generar Planeamiento"}</button></div>{error&&<p className="status" style={{color:"#b51f2b"}}>{error}</p>}
  </section>
  {plan&&<section className="panel results"><h3 className="sectiontitle">4. Vista previa y anexos</h3><p><b>{plan.titulo}</b> · {plan.unidades.reduce((n,u)=>n+u.sesiones.length,0)} sesiones</p>
   {plan.unidades.map((u,i)=><div key={i}><h3>{u.nombre}</h3>{u.sesiones.map((s,j)=><article className="session" key={j}><h4>{s.fecha} · {s.contenido}</h4><p><b>Indicadores:</b> {s.indicadores.map(x=>x.texto).join(" · ")}</p><p><b>Guía:</b> {s.guiaTitulo}</p><p><b>Material PPT:</b> {s.materialPpt.slice(0,180)}…</p></article>)}</div>)}
   <div className="actions"><button className="btn" onClick={()=>exportPlanPdf(form,plan, tipo==="semestral"?contingency:[])}>Descargar planeamiento PDF</button><button className="btn secondary" onClick={()=>exportIndicators(plan)}>Lista de indicadores TXT</button><button className="btn secondary" onClick={save}>{saved?"Guardado":"Guardar en historial"}</button></div>
   <h3 style={{marginTop:28}}>Anexos por sesión</h3><div className="field"><label>Seleccionar fecha</label><select id="session-date" defaultValue={plan.unidades[0]?.sesiones[0]?.fecha||""}>{plan.unidades.flatMap(u=>u.sesiones).map(s=><option key={s.fecha} value={s.fecha}>{s.fecha} · {s.contenido}</option>)}</select></div>
   <div className="actions"><button className="btn secondary" onClick={()=>{const d=(document.getElementById("session-date") as HTMLSelectElement).value;const s=plan.unidades.flatMap(u=>u.sesiones).find(x=>x.fecha===d);if(s)exportGuideDocx(form,s)}}>Descargar Guía Word</button><button className="btn secondary" onClick={()=>{const d=(document.getElementById("session-date") as HTMLSelectElement).value;const s=plan.unidades.flatMap(u=>u.sesiones).find(x=>x.fecha===d);if(s)exportPptPdf(form,s)}}>Descargar material PPT PDF</button></div>
  </section>}
 </div>
}
