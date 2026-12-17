/**
 * Utilidades puras para construir enlaces externos y rutas de imágenes
 * compatibles con la base '/natalia/' de Vite.
 */

export type ConsultaModalidad = 'presencial' | 'online';

export function buildConsultaWhatsappMessage(
  baseMessage: string,
  modalidad?: ConsultaModalidad,
): string {
  if (modalidad === 'presencial') {
    return 'Hola, quiero pedir un turno presencial en Neuquén con Natalia Sandoval';
  }
  if (modalidad === 'online') {
    return 'Hola, quiero pedir un turno por teleconsulta con Natalia Sandoval';
  }
  return baseMessage;
}

export function buildWhatsappUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) {
    return '#consultas';
  }
  const encodedMessage = encodeURIComponent(message.trim());
  return `https://wa.me/${digits}?text=${encodedMessage}`;
}

export function buildMailtoUrl(email: string, subject: string): string {
  const cleanEmail = email.trim();
  if (!cleanEmail) {
    return '#medicos';
  }
  const encodedSubject = encodeURIComponent(subject.trim());
  return `mailto:${cleanEmail}?subject=${encodedSubject}`;
}

export function resolvePublicImagePath(filename: string, baseUrl = '/natalia/'): string {
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const cleanName = filename.replace(/^\/+/, '');
  if (cleanName.startsWith('assets/')) {
    return `${cleanBase}${cleanName}`;
  }
  return `${cleanBase}img/${cleanName}`;
}

export function formatMatriculaLabel(matricula: string): string {
  const value = matricula.trim();
  if (!value) {
    return 'Matrícula [completar]';
  }
  if (value.toLowerCase().startsWith('matrícula')) {
    return value;
  }
  return `Matrícula ${value}`;
}
