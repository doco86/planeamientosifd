export type PlanType = "semestral" | "modular";
export type Day = "Lunes" | "Martes" | "Miércoles" | "Jueves" | "Viernes" | "Sábado" | "Domingo";

export type PlanInput = {
  tipo: PlanType;
  nombre: string;
  programa?: string;
  profesorado?: string;
  inicio: string;
  finalizacion: string;
  docente: string;
  anio: string;
  dias: Day[];
  diasAsincronicos?: Day[];
  modalidad?: "B-Learning" | "Presencial" | "A Distancia";
  competencia?: string;
  objetivoGeneral?: string;
  programaTexto: string;
  referenciasTexto: string;
};

export type SessionPlan = {
  fecha: string;
  unidad: string;
  contenido: string;
  competenciaObjetivo: string;
  indicadores: { tipo: "Conceptual" | "Procedimental" | "Actitudinal"; texto: string; ejercicio: string }[];
  estrategias: string[];
  evaluacion: string;
  recursos: string[];
  temporalizacion: string;
  materialPpt: string;
  guiaTitulo: string;
  guiaInstrucciones: string;
  ejercicios: { indicador: string; consigna: string }[];
};

export type GeneratedPlan = {
  titulo: string;
  objetivoGeneral?: string;
  unidades: { nombre: string; sesiones: SessionPlan[] }[];
  bibliografia: string[];
  notas: string[];
};
