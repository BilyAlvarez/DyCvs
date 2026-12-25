const BI: Record<string, string> = {
  home: 'house-door',
  edit: 'pencil-square',
  pencil: 'pencil',
  palette: 'palette',
  eye: 'eye',
  download: 'download',
  printer: 'printer',
  file: 'file-earmark-text',
  upload: 'upload',
  undo: 'arrow-counterclockwise',
  redo: 'arrow-clockwise',
  more: 'three-dots-vertical',
  sun: 'sun',
  moon: 'moon-stars',
  monitor: 'display',
  plus: 'plus-lg',
  trash: 'trash3',
  up: 'chevron-up',
  down: 'chevron-down',
  left: 'chevron-left',
  right: 'chevron-right',
  x: 'x-lg',
  check: 'check-lg',
  sparkles: 'stars',
  refresh: 'arrow-repeat',
  globe: 'globe2',
  minus: 'dash-lg',
  maximize: 'arrows-fullscreen',
  user: 'person',
  briefcase: 'briefcase',
  school: 'mortarboard',
  star: 'star',
  code: 'code-slash',
  languages: 'translate',
  award: 'award',
  idcard: 'person-vcard',
  copy: 'files',
  folder: 'folder2-open',
  alert: 'exclamation-triangle',
  search: 'search',
  swap: 'arrow-left-right',
  ciudad: 'geo-alt-fill',
  telefono: 'telephone-fill',
  correo: 'envelope-fill',
  linkedin: 'linkedin',
  web: 'globe',
  cedula: 'person-vcard-fill',
};

interface Props {
  name: string;
  size?: number;
  className?: string;
}

export default function Icon({ name, size = 18, className }: Props) {
  return (
    <i
      className={`bi bi-${BI[name] ?? 'circle'}${className ? ` ${className}` : ''}`}
      style={{ fontSize: size }}
      aria-hidden="true"
    />
  );
}
