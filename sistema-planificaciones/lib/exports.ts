import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Document, Packer, Paragraph, HeadingLevel, TextRun } from "docx";
import type { GeneratedPlan, SessionPlan } from "./types";

async function logoPngBytes(){try{const response=await fetch("/assets/logo-dora.webp");if(!response.ok)return null;const bitmap=await createImageBitmap(await response.blob());const canvas=document.createElement("canvas");canvas.width=bitmap.width;canvas.height=bitmap.height;const context=canvas.getContext("2d");if(!context)return null;context.drawImage(bitmap,0,0);bitmap.close();const png=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/png"));return png?new Uint8Array(await png.arrayBuffer()):null}catch{return null}}
function saveBlob(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function clean(s:string){return (s||"").replace(/[^\x20-\x7EÁÉÍÓÚÜÑáéíóúüñ¿¡°ª–—]/g," ")}
export async function exportPlanPdf(form:any,plan:GeneratedPlan,contingency:string[]){
 const pdf=await PDFDocument.create();const font=await pdf.embedFont(StandardFonts.Helvetica);const bold=await pdf.embedFont(StandardFonts.HelveticaBold);const logo=await logoPngBytes();let page=pdf.addPage([842,595]);const margin=28;let y=565;
 const draw=(text:string,x:number,yy:number,size=8,b=false)=>page.drawText(clean(text),{x,y:yy,size,font:b?bold:font,color:rgb(0.08,0.08,0.08),maxWidth:780});
 if(logo){try{const image=await pdf.embedPng(logo);page.drawImage(image,{x:735,y:520,width:72,height:48})}catch{}}
 draw("MINISTERIO DE EDUCACIÓN Y CIENCIAS",margin,y,11,true);draw('INSTITUTO DE FORMACIÓN DOCENTE "DORA GIMÉNEZ"',margin,y-14,10,true);
 page.drawLine({start:{x:margin,y:y-23},end:{x:814,y:y-23},thickness:1});
 draw(plan.titulo||"Planeamiento",330,y-42,12,true);
 draw(`${form.tipo==="semestral"?"Disciplina":"Módulo"}: ${form.nombre}`,margin,y-68,9,true);
 draw(`Docente: ${form.docente}`,350,y-68,9,true);draw(`Año: ${form.anio}`,700,y-68,9,true);
 draw(`Inicio: ${form.inicio}   Finalización: ${form.finalizacion}`,margin,y-82,8);
 draw(form.tipo==="semestral"?`Profesorado: ${form.profesorado||""}   Modalidad: ${form.modalidad||""}`:`Programa: ${form.programa||""}`,margin,y-96,8);
 let top=y-122;
 const cols=[100,100,180,130,90,100,86];const headers=["Competencia / Objetivo","Contenido","Indicadores Imprescindibles","Estrategias Metodológicas","Evaluación","Recursos","Temporalización"];
 function tableHeader(){let x=margin;headers.forEach((h,i)=>{page.drawRectangle({x,y:top-25,width:cols[i],height:25,borderWidth:0.7,borderColor:rgb(0,0,0)});draw(h,x+3,top-15,7,true);x+=cols[i]});top-=25;}
 tableHeader();
 for(const unit of plan.unidades){
  if(top<90){page=pdf.addPage([842,595]);top=555;tableHeader();}
  draw(unit.nombre,margin,top-13,9,true);top-=20;
  for(const s of unit.sesiones){
   const vals=[s.competenciaObjetivo||plan.objetivoGeneral||form.competencia||"",s.contenido,s.indicadores.map(i=>i.texto).join("\n"),s.estrategias.join("\n"),s.evaluacion,s.recursos.join("\n"),s.temporalizacion||s.fecha];
   const lines=vals.map(v=>clean(v).split(/\n|(?<=.{34})\s/).filter(Boolean));const rowH=Math.max(72,...lines.map(a=>Math.min(8,a.length)*10+12));
   if(top-rowH<45){page=pdf.addPage([842,595]);top=555;tableHeader();}
   let x=margin;vals.forEach((v,i)=>{page.drawRectangle({x,y:top-rowH,width:cols[i],height:rowH,borderWidth:0.6,borderColor:rgb(0,0,0)});const arr=clean(v).split("\n");arr.slice(0,Math.floor((rowH-10)/9)).forEach((line,j)=>draw(line.slice(0,42),x+3,top-13-j*9,6.5));x+=cols[i]});top-=rowH;
  }
 }
 if(top<100){page=pdf.addPage([842,595]);top=555}
 draw("Bibliografía:",margin,top-18,9,true);top-=32;plan.bibliografia.forEach(b=>{draw(b,margin,top,8);top-=13});
 if(contingency.length){if(top<130){page=pdf.addPage([842,595]);top=555}draw("Observación: Indicadores de contingencia institucionales",margin,top-15,9,true);top-=32;contingency.forEach((c,i)=>{draw(`${i+1}. ${c}`,margin,top,8);top-=13})}
 const bytes=await pdf.save();const safeBuffer=new ArrayBuffer(bytes.byteLength);new Uint8Array(safeBuffer).set(bytes);saveBlob(new Blob([safeBuffer],{type:"application/pdf"}),`Planeamiento-${form.nombre}.pdf`);
}
export async function exportGuideDocx(form:any,s:SessionPlan){
 const children=[new Paragraph({text:"INSTITUTO DE FORMACIÓN DOCENTE “DORA GIMÉNEZ”",heading:HeadingLevel.HEADING_2}),new Paragraph({text:"GUÍA DE TRABAJO",heading:HeadingLevel.HEADING_1}),new Paragraph(`Asignatura/Módulo: ${form.nombre}`),new Paragraph(`Docente: ${form.docente} · Fecha: ${s.fecha}`),new Paragraph({text:s.guiaTitulo,heading:HeadingLevel.HEADING_2}),new Paragraph(s.guiaInstrucciones)];
 s.ejercicios.forEach((e,i)=>{children.push(new Paragraph({text:`${i+1}. ${e.consigna}`,bullet:{indent:360}}));children.push(new Paragraph({children:[new TextRun({text:`Indicador: ${e.indicador}`,italics:true,size:18})]}));});
 const doc=new Document({sections:[{children}]});const blob=await Packer.toBlob(doc);saveBlob(blob,`Guia-${s.fecha}.docx`);
}
export async function exportPptPdf(form:any,s:SessionPlan){
 const pdf=await PDFDocument.create();const font=await pdf.embedFont(StandardFonts.Helvetica);const bold=await pdf.embedFont(StandardFonts.HelveticaBold);
 const paragraphs=(s.materialPpt||s.contenido).split(/\n+/);let page=pdf.addPage([595,842]);let y=790;
 const add=(txt:string,size=12,b=false)=>{if(y<55){page=pdf.addPage([595,842]);y=790}page.drawText(clean(txt).slice(0,100),{x:48,y,size,font:b?bold:font,maxWidth:500});y-=size+10};
 add(form.nombre,18,true);add(s.fecha,10);add(s.contenido,16,true);y-=8;
 paragraphs.forEach(p=>{if(p.trim()){add(p.trim(),p.length<75?13:10,p.length<75);}});
 const bytes=await pdf.save();const safeBuffer=new ArrayBuffer(bytes.byteLength);new Uint8Array(safeBuffer).set(bytes);saveBlob(new Blob([safeBuffer],{type:"application/pdf"}),`Material-PPT-${s.fecha}.pdf`);
}
export function exportIndicators(plan:GeneratedPlan){const lines=plan.unidades.flatMap(u=>u.sesiones.flatMap(s=>s.indicadores.map(i=>`${s.fecha} | ${u.nombre} | ${i.tipo} | ${i.texto}`)));saveBlob(new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"}),"Lista-de-indicadores.txt")}
