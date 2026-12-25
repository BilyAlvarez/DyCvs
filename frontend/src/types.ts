export type TemplateId = 'modern' | 'elegant' | 'classic' | 'minimal' | 'executive' | 'compact' | 'creative' | 'technical' | 'chronological';
export type InputMode = 'form' | 'wizard';
export type Lang = 'es' | 'en';
export type FontFamily = 'sans' | 'serif' | 'mono';
export type Theme = 'system' | 'light' | 'dark';

export interface PersonalInfo {
  name: string;
  idNumber: string;
  city: string;
  phone: string;
  email: string;
  address?: string;
  website?: string;
  linkedin?: string;
}

export interface Profile {
  title: string;
  summary: string;
}

export interface Education {
  id: string;
  institution: string;
  title: string;
  startYear: string;
  endYear: string;
  inProgress: boolean;
}

export interface Duty {
  id: string;
  text: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  city: string;
  dates: string;
  duties: Duty[];
}

export interface TechnicalSkill {
  id: string;
  tool: string;
  description: string;
}

export interface LanguageSkill {
  id: string;
  name: string;
  level: string;
}

export interface Certification {
  id: string;
  course: string;
  institution: string;
}

export interface CVData {
  personal: PersonalInfo;
  profile: Profile;
  education: Education[];
  experience: Experience[];
  competencies: string[];
  technicalSkills: TechnicalSkill[];
  languages: LanguageSkill[];
  certifications: Certification[];
}

export interface PaletteColors {
  primary: string;
  accent: string;
  background: string;
  text: string;
  sidebar: string;
  textLight: string;
}

export interface Palette {
  id: string;
  name: string;
  colors: PaletteColors;
}

export interface CVSettings {
  palette: Palette | null;
  template: TemplateId;
  font: FontFamily;
  lang: Lang;
  mode: InputMode;
  theme: Theme;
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
  lang: Lang;
  theme: Theme;
}

export interface DraftStore {
  version: number;
  currentId: string;
  drafts: Draft[];
}

export type SectionKey =
  | 'personal'
  | 'profile'
  | 'experience'
  | 'education'
  | 'competencies'
  | 'skills'
  | 'languages'
  | 'certifications';
