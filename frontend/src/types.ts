export type PlantillaId = 'moderno' | 'elegante' | 'clasico' | 'minimalista' | 'ejecutivo' | 'compacto' | 'creativo' | 'tecnico' | 'cronologico';
export type ModoEntrada = 'form' | 'wizard';
export type Idioma = 'es' | 'en';
export type Tipografia = 'sans' | 'serif' | 'mono';
export type Tema = 'system' | 'light' | 'dark';

export interface DatosPersonales {
  nombre: string;
  cedula: string;
  ciudad: string;
  telefono: string;
  correo: string;
  direccion?: string;
  sitioWeb?: string;
  linkedin?: string;
}

export interface Perfil {
  titulo: string;
  resumen: string;
}

export interface Formacion {
  id: string;
  institucion: string;
  titulo: string;
  anioInicio: string;
  anioFin: string;
  enCurso: boolean;
}

export interface Funcion {
  id: string;
  texto: string;
}

export interface Experiencia {
  id: string;
  empresa: string;
  cargo: string;
  ciudad: string;
  fechas: string;
  funciones: Funcion[];
}

export interface HabilidadTecnica {
  id: string;
  herramienta: string;
  descripcion: string;
}

export interface IdiomaNivel {
  id: string;
  nombre: string;
  nivel: string;
}

export interface Certificacion {
  id: string;
  curso: string;
  institucion: string;
}

export interface CVData {
  datosPersonales: DatosPersonales;
  perfil: Perfil;
  formacion: Formacion[];
  experiencia: Experiencia[];
  competencias: string[];
  habilidadesTecnicas: HabilidadTecnica[];
  idiomas: IdiomaNivel[];
  certificaciones: Certificacion[];
}

export interface PaletaColores {
  primary: string;
  accent: string;
  background: string;
  text: string;
  sidebar: string;
  textLight: string;
}

export interface Paleta {
  id: string;
  name: string;
  colors: PaletaColores;
}

export interface CVSettings {
  paleta: Paleta | null;
  plantilla: PlantillaId;
  tipografia: Tipografia;
  idioma: Idioma;
  modo: ModoEntrada;
  tema: Tema;
}

export interface Draft {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  data: CVData;
  settings: CVSettings;
}

export interface Prefs {
  idioma: Idioma;
  tema: Tema;
}

export interface DraftStore {
  version: number;
  currentId: string;
  drafts: Draft[];
}

export type SectionKey =
  | 'personal'
  | 'perfil'
  | 'experiencia'
  | 'formacion'
  | 'competencias'
  | 'habilidades'
  | 'idiomas'
  | 'certificaciones';
