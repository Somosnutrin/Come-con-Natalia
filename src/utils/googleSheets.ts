import type {RegistrationRecord} from './registrations';

export const NUTRIN_SHEET_TITLE = 'Registros Nutrin · Natalia Sandoval';

export interface DriveSheetFile {
  id: string;
  name: string;
  webViewLink?: string;
}

export class WorkspaceAuthError extends Error {
  constructor(message = 'La sesión de Google Drive expiró. Volvé a iniciar sesión.') {
    super(message);
    this.name = 'WorkspaceAuthError';
  }
}

function formatDateReadable(iso: string): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildNutrinSheetRows(items: RegistrationRecord[]): string[][] {
  const header = [
    'Nombre',
    'Apellido',
    'Mail',
    'Usuario GLP1',
    'Solicitud',
    'Programa de interés',
    'Estado envío PDF',
    'Fecha de registro',
  ];

  const rows = items.map((item) => [
    item.nombre,
    item.apellido,
    item.email,
    item.usaGlp1 === 'si' ? 'Sí' : 'No',
    item.origen === 'guia_glp1' ? 'Guía Fiestas GLP1' : 'Lista de espera',
    item.programaInteres || '-',
    item.estado === 'enviado' ? 'Enviado' : 'Pendiente',
    formatDateReadable(item.createdAtIso),
  ]);

  return [header, ...rows];
}

export function quoteSheetTabName(sheetTitle: string): string {
  const escaped = sheetTitle.replace(/'/g, "''");
  return `'${escaped}'`;
}

async function fetchWorkspaceJson<T>(
  url: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });

  if (res.status === 401 || res.status === 403) {
    throw new WorkspaceAuthError(
      'Necesitás volver a autorizar el acceso a Google Drive y Google Sheets.',
    );
  }

  if (!res.ok) {
    const errorText = await res.text().catch(() => '');
    throw new Error(
      `Error al conectar con Google Drive/Sheets (${res.status}): ${errorText.slice(0, 140)}`,
    );
  }

  return (await res.json()) as T;
}

export async function findExistingNutrinSheet(
  accessToken: string,
): Promise<DriveSheetFile | null> {
  const query = `mimeType='application/vnd.google-apps.spreadsheet' and name='${NUTRIN_SHEET_TITLE.replace(/'/g, "\\'")}' and trashed=false`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,webViewLink)&orderBy=modifiedTime%20desc&pageSize=5`;

  const data = await fetchWorkspaceJson<{files?: DriveSheetFile[]}>(
    url,
    accessToken,
  );
  return data.files && data.files.length > 0 ? data.files[0] : null;
}

export async function createNutrinSheet(
  accessToken: string,
): Promise<{spreadsheetId: string; spreadsheetUrl: string; sheetTitle: string}> {
  const data = await fetchWorkspaceJson<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    sheets?: Array<{properties?: {title?: string}}>;
  }>('https://sheets.googleapis.com/v4/spreadsheets', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: {
        title: NUTRIN_SHEET_TITLE,
        locale: 'es_AR',
      },
    }),
  });

  const sheetTitle = data.sheets?.[0]?.properties?.title ?? 'Sheet1';
  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    sheetTitle,
  };
}

export async function writeRowsToNutrinSheet(
  accessToken: string,
  spreadsheetId: string,
  items: RegistrationRecord[],
): Promise<{spreadsheetId: string; spreadsheetUrl: string; writtenRows: number}> {
  const meta = await fetchWorkspaceJson<{
    spreadsheetUrl?: string;
    sheets?: Array<{properties?: {title?: string}}>;
  }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetUrl,sheets.properties.title`,
    accessToken,
  );

  const firstSheetTitle = meta.sheets?.[0]?.properties?.title;
  if (!firstSheetTitle) {
    throw new Error('No se encontró ninguna pestaña en la planilla de Google Sheets.');
  }

  const quotedTab = quoteSheetTabName(firstSheetTitle);

  await fetchWorkspaceJson<unknown>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`${quotedTab}!A1:H`)}:clear`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({}),
    },
  );

  const values = buildNutrinSheetRows(items);
  await fetchWorkspaceJson<unknown>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`${quotedTab}!A1`)}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({
        range: `${quotedTab}!A1`,
        majorDimension: 'ROWS',
        values,
      }),
    },
  );

  return {
    spreadsheetId,
    spreadsheetUrl:
      meta.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    writtenRows: items.length,
  };
}
