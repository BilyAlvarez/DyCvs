const LABELS = {
  es: {
    namePlaceholder: 'Tu nombre',
    profile: 'Perfil',
    contact: 'Contacto',
    experience: 'Experiencia laboral',
    education: 'Formación',
    competencies: 'Competencias',
    technicalSkills: 'Habilidades técnicas',
    languages: 'Idiomas',
    certifications: 'Certificaciones',
    inProgress: 'En curso',
    id: 'C.I.',
  },
  en: {
    namePlaceholder: 'Your name',
    profile: 'Profile',
    contact: 'Contact',
    experience: 'Work experience',
    education: 'Education',
    competencies: 'Core skills',
    technicalSkills: 'Technical skills',
    languages: 'Languages',
    certifications: 'Certifications',
    inProgress: 'In progress',
    id: 'ID',
  },
};

const labelsFor = (idioma) => LABELS[idioma === 'en' ? 'en' : 'es'];

module.exports = { labelsFor };
