import OpenAI from "openai";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema=z.object({
 tipo:z.enum(["semestral","modular"]),nombre:z.string().min(1),inicio:z.string(),finalizacion:z.string(),docente:z.string(),
 anio:z.string(),dias:z.array(z.string()),diasAsincronicos:z.array(z.string()).optional(),modalidad:z.string().optional(),
 competencia:z.string().optional(),objetivoGeneral:z.string().optional(),programaTexto:z.string().min(20),
 referenciasTexto:z.string().optional(),fechas:z.array(z.string()).min(1)
});
export async function POST(req:Request){
 try{
  const body=schema.parse(await req.json());
  if(!process.env.GROQ_API_KEY)return NextResponse.json({error:"Falta configurar GROQ_API_KEY en Vercel."},{status:503});
  const ai=new OpenAI({
   apiKey:process.env.GROQ_API_KEY,
   baseURL:"https://api.groq.com/openai/v1"
  });
  // Se limita el material enviado para respetar el cupo gratuito de tokens de Groq.
  // Se prioriza el programa; las referencias adicionales tienen un límite menor.
  const programa=body.programaTexto.slice(0,14000);
  const referencias=(body.referenciasTexto||"No se adjuntaron materiales adicionales.").slice(0,3000);
  const prompt=`Eres especialista en planificación y evaluación educativa en Paraguay. Elabora una planificación rigurosa usando EXCLUSIVAMENTE la información de las fuentes proporcionadas para los contenidos disciplinares. No inventes unidades, temas, datos ni bibliografía. Si falta información, indícalo en notas. Distribuye el programa equilibradamente en las fechas disponibles y cubre los contenidos presentes en el material proporcionado. Cada indicador debe ser observable, medible, expresar una sola acción y comenzar con verbo conjugado en tercera persona singular. Cada indicador tendrá un ejercicio único cuya consigna evalúe exactamente esa acción. Clasifica indicadores como Conceptual, Procedimental o Actitudinal. Evita indicadores actitudinales no verificables. Las estrategias y recursos deben ser adecuados al contenido.
DATOS: ${JSON.stringify({...body,programaTexto:undefined,referenciasTexto:undefined})}
PROGRAMA: ${programa}
MATERIALES DE REFERENCIA: ${referencias}
Devuelve exclusivamente JSON con esta estructura:
{"titulo":"...","objetivoGeneral":"...","unidades":[{"nombre":"...","sesiones":[{"fecha":"YYYY-MM-DD","unidad":"...","contenido":"...","competenciaObjetivo":"...","indicadores":[{"tipo":"Conceptual|Procedimental|Actitudinal","texto":"...","ejercicio":"..."}],"estrategias":["..."],"evaluacion":"Lista de Cotejo","recursos":["..."],"temporalizacion":"...","materialPpt":"Texto amplio, organizado con títulos y explicaciones para una presentación","guiaTitulo":"...","guiaInstrucciones":"...","ejercicios":[{"indicador":"texto exacto del indicador","consigna":"consigna inequívoca y realizable"}]}]}],"bibliografia":["..."],"notas":["..."]}
Debe generar exactamente una sesión por cada fecha proporcionada. Para planes semestrales, usa competencia en cada fila como en el modelo; para modulares usa objetivo general. Si el texto fuente fue recortado por extensión, acláralo en notas.`;
  const completion=await ai.chat.completions.create({
   model:process.env.GROQ_MODEL||"openai/gpt-oss-120b",
   response_format:{type:"json_object"},
   messages:[{role:"system",content:"Responde solo con JSON válido. No agregues contenido ajeno a las fuentes."},{role:"user",content:prompt}],
   temperature:0.2,
   max_tokens:5000
  });
  const raw=completion.choices[0]?.message?.content;
  if(!raw)throw new Error("La IA no devolvió contenido.");
  const plan=JSON.parse(raw);
  return NextResponse.json({plan});
 }catch(e){
  console.error(e);
  const status=e instanceof OpenAI.APIError && e.status ? e.status : 400;
  const message=status===429
   ?"Groq alcanzó el límite gratuito de solicitudes o tokens. Espera un momento y vuelve a intentar."
   :e instanceof Error?e.message:"Error al procesar la solicitud.";
  return NextResponse.json({error:message},{status});
 }
}
