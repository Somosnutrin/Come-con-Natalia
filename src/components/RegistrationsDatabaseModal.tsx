import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  LogOut,
  RefreshCw,
  X,
} from 'lucide-react';
import {onAuthStateChanged, type User} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  type Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ADMIN_EMAIL,
  auth,
  clearCachedAccessToken,
  db,
  getCachedAccessToken,
  handleFirestoreError,
  OperationType,
  signInWithGoogleWorkspace,
  signOutGoogle,
} from '../firebase';
import {
  createNutrinSheet,
  type DriveSheetFile,
  findExistingNutrinSheet,
  NUTRIN_SHEET_TITLE,
  WorkspaceAuthError,
  writeRowsToNutrinSheet,
} from '../utils/googleSheets';
import {
  buildRegistrationsCsv,
  filterRegistrations,
  type RegistrationFilter,
  type RegistrationOrigin,
  type RegistrationRecord,
  type RegistrationStatus,
  type UsaGlp1Option,
} from '../utils/registrations';

interface RegistrationsDatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatDateIso(createdAt: unknown): string {
  if (
    createdAt &&
    typeof createdAt === 'object' &&
    'toDate' in createdAt &&
    typeof (createdAt as Timestamp).toDate === 'function'
  ) {
    return (createdAt as Timestamp).toDate().toISOString();
  }
  return '';
}

function formatShortDate(iso: string): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });
}

function GoogleLogoIcon() {
  return (
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className="h-5 w-5 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export function RegistrationsDatabaseModal({
  isOpen,
  onClose,
}: RegistrationsDatabaseModalProps) {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<RegistrationRecord[]>([]);
  const [filter, setFilter] = useState<RegistrationFilter>('todos');
  const [copiedEmails, setCopiedEmails] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [sheetBusy, setSheetBusy] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [pendingOverwriteSheet, setPendingOverwriteSheet] =
    useState<DriveSheetFile | null>(null);
  const [syncedSheetResult, setSyncedSheetResult] = useState<{
    url: string;
    rows: number;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsCheckingAuth(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const isAuthorizedAdmin = Boolean(
    user && user.emailVerified && user.email === ADMIN_EMAIL,
  );

  const loadRegistrations = useCallback(async () => {
    if (isCheckingAuth || !isAuthorizedAdmin) return;
    setLoading(true);
    const path = 'registrations';
    try {
      const q = query(
        collection(db, path),
        orderBy('createdAt', 'desc'),
        limit(200),
      );
      const snapshot = await getDocs(q);
      const loaded: RegistrationRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          nombre: String(data.nombre ?? ''),
          apellido: String(data.apellido ?? ''),
          email: String(data.email ?? ''),
          usaGlp1: (data.usaGlp1 === 'si' ? 'si' : 'no') as UsaGlp1Option,
          origen: (
            data.origen === 'guia_glp1' ? 'guia_glp1' : 'lista_espera'
          ) as RegistrationOrigin,
          programaInteres: String(data.programaInteres ?? ''),
          estado: (
            data.estado === 'enviado' ? 'enviado' : 'pendiente'
          ) as RegistrationStatus,
          createdAtIso: formatDateIso(data.createdAt),
        };
      });
      setItems(loaded);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setLoading(false);
    }
  }, [isCheckingAuth, isAuthorizedAdmin]);

  useEffect(() => {
    if (isOpen && !isCheckingAuth && isAuthorizedAdmin) {
      void loadRegistrations();
    }
  }, [isOpen, isCheckingAuth, isAuthorizedAdmin, loadRegistrations]);

  const filteredItems = useMemo(
    () => filterRegistrations(items, filter),
    [items, filter],
  );

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setAuthError(null);
    setSheetError(null);
    setIsSigningIn(true);
    try {
      await signInWithGoogleWorkspace();
    } catch {
      setAuthError(
        'No se pudo iniciar sesión con Google. Habilitá las ventanas emergentes e intentá nuevamente.',
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setItems([]);
    setPendingOverwriteSheet(null);
    setSyncedSheetResult(null);
    await signOutGoogle();
  };

  const handleToggleEstado = async (record: RegistrationRecord) => {
    if (!isAuthorizedAdmin || updatingId) return;
    const nextEstado: RegistrationStatus =
      record.estado === 'enviado' ? 'pendiente' : 'enviado';
    const path = `registrations/${record.id}`;
    setUpdatingId(record.id);
    try {
      await updateDoc(doc(db, 'registrations', record.id), {
        estado: nextEstado,
      });
      setItems((prev) =>
        prev.map((item) =>
          item.id === record.id ? {...item, estado: nextEstado} : item,
        ),
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDownloadCsv = () => {
    const csv = buildRegistrationsCsv(filteredItems);
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `registros-nutrin-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyEmails = async () => {
    const uniqueEmails = Array.from(
      new Set(filteredItems.map((item) => item.email).filter(Boolean)),
    );
    if (uniqueEmails.length === 0) return;
    await navigator.clipboard.writeText(uniqueEmails.join(', '));
    setCopiedEmails(true);
    window.setTimeout(() => setCopiedEmails(false), 2500);
  };

  const ensureWorkspaceToken = async (): Promise<string | null> => {
    const existingToken = getCachedAccessToken();
    if (existingToken) return existingToken;
    const res = await signInWithGoogleWorkspace();
    return res.accessToken;
  };

  const handleSyncToGoogleDrive = async () => {
    if (sheetBusy || items.length === 0) return;
    setSheetError(null);
    setSyncedSheetResult(null);
    setPendingOverwriteSheet(null);
    setSheetBusy(true);

    try {
      const token = await ensureWorkspaceToken();
      if (!token) {
        setSheetError(
          'Volvé a iniciar sesión con Google para autorizar el guardado en Google Drive.',
        );
        return;
      }

      const existing = await findExistingNutrinSheet(token);
      if (existing) {
        // Explicit user confirmation required before overwriting an existing Workspace file
        setPendingOverwriteSheet(existing);
        return;
      }

      const created = await createNutrinSheet(token);
      const written = await writeRowsToNutrinSheet(
        token,
        created.spreadsheetId,
        items,
      );
      setSyncedSheetResult({
        url: written.spreadsheetUrl,
        rows: written.writtenRows,
      });
    } catch (error) {
      if (error instanceof WorkspaceAuthError) {
        clearCachedAccessToken();
        setSheetError(error.message);
      } else {
        setSheetError(
          error instanceof Error
            ? error.message
            : 'No se pudo generar la planilla en Google Drive.',
        );
      }
    } finally {
      setSheetBusy(false);
    }
  };

  const handleConfirmOverwriteSheet = async () => {
    if (!pendingOverwriteSheet || sheetBusy) return;
    const targetSheet = pendingOverwriteSheet;
    setSheetBusy(true);
    setSheetError(null);

    try {
      const token = await ensureWorkspaceToken();
      if (!token) {
        setSheetError(
          'Volvé a iniciar sesión con Google para actualizar la planilla.',
        );
        return;
      }
      const written = await writeRowsToNutrinSheet(
        token,
        targetSheet.id,
        items,
      );
      setPendingOverwriteSheet(null);
      setSyncedSheetResult({
        url: written.spreadsheetUrl,
        rows: written.writtenRows,
      });
    } catch (error) {
      if (error instanceof WorkspaceAuthError) {
        clearCachedAccessToken();
        setSheetError(error.message);
      } else {
        setSheetError(
          error instanceof Error
            ? error.message
            : 'No se pudo actualizar la planilla en Google Drive.',
        );
      }
    } finally {
      setSheetBusy(false);
    }
  };

  const totalGuia = items.filter((i) => i.origen === 'guia_glp1').length;
  const totalLista = items.filter((i) => i.origen === 'lista_espera').length;
  const totalGlp1 = items.filter((i) => i.usaGlp1 === 'si').length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="db-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#100D0C]/65 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-[#E8E4DD] bg-white p-6 shadow-xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar base de registros"
          className="absolute top-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-md text-[#4F4438] transition-colors hover:bg-[#FAF8F5] hover:text-[#100D0C]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <p className="text-xs font-semibold tracking-wide text-[#6B1D2F]">
          Acceso profesional · Nutrin
        </p>
        <h2
          id="db-modal-title"
          className="mt-1.5 pr-10 font-serif text-2xl font-semibold text-[#100D0C] sm:text-3xl"
        >
          Base de registros y Google Drive
        </h2>

        {isCheckingAuth ? (
          <p className="mt-6 text-sm text-[#4F4438]">Verificando sesión...</p>
        ) : !user ? (
          <div className="mt-6 rounded-lg border border-[#E8E4DD] bg-[#FAF8F5] p-6">
            <p className="text-sm leading-relaxed text-[#322A22]">
              Iniciá sesión con tu cuenta de Google autorizada (
              <span className="font-semibold text-[#100D0C]">{ADMIN_EMAIL}</span>
              ) para ver los contactos registrados y crear o actualizar la
              planilla de cálculo en el Google Drive de Nutrin.
            </p>
            {authError && (
              <p className="mt-3 text-xs font-medium text-[#8B1A2B]">
                {authError}
              </p>
            )}
            <button
              type="button"
              disabled={isSigningIn}
              onClick={() => void handleSignIn()}
              className="mt-5 inline-flex min-h-[48px] items-center gap-3 rounded-md border border-[#747775] bg-white px-5 py-2.5 text-sm font-medium text-[#1F1F1F] shadow-xs transition-colors hover:bg-[#F8F9FA] disabled:opacity-70"
            >
              <GoogleLogoIcon />
              <span>
                {isSigningIn ? 'Conectando...' : 'Sign in with Google'}
              </span>
            </button>
          </div>
        ) : !isAuthorizedAdmin ? (
          <div className="mt-6 rounded-lg border border-[#E8E4DD] bg-[#FAF8F5] p-6">
            <p className="text-sm leading-relaxed text-[#322A22]">
              La cuenta <span className="font-semibold">{user.email}</span> no
              tiene permiso para consultar esta base de datos.
            </p>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-md border border-[#6B1D2F] px-5 py-2.5 text-sm font-semibold text-[#6B1D2F] hover:bg-white"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E4DD] pb-4 text-xs text-[#4F4438]">
              <span>
                Sesión iniciada como{' '}
                <strong className="text-[#100D0C]">{user.email}</strong>
              </span>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex min-h-[40px] items-center gap-1.5 font-semibold text-[#6B1D2F] hover:underline"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cerrar sesión</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-[#E8E4DD] bg-[#FAF8F5] p-3.5">
                <p className="text-xs text-[#4F4438]">Total registros</p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#100D0C]">
                  {items.length}
                </p>
              </div>
              <div className="rounded-lg border border-[#E8E4DD] bg-[#FAF8F5] p-3.5">
                <p className="text-xs text-[#4F4438]">Guía GLP1</p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#100D0C]">
                  {totalGuia}
                </p>
              </div>
              <div className="rounded-lg border border-[#E8E4DD] bg-[#FAF8F5] p-3.5">
                <p className="text-xs text-[#4F4438]">Lista de espera</p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#100D0C]">
                  {totalLista}
                </p>
              </div>
              <div className="rounded-lg border border-[#E8E4DD] bg-[#FAF8F5] p-3.5">
                <p className="text-xs text-[#4F4438]">Usan GLP1</p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#6B1D2F]">
                  {totalGlp1}
                </p>
              </div>
            </div>

            {/* Panel de Google Sheets / Drive */}
            <div className="rounded-lg border border-[#E8E4DD] bg-[#FAF8F5] p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#100D0C]">
                    Planilla en Google Drive ({NUTRIN_SHEET_TITLE})
                  </p>
                  <p className="mt-0.5 text-xs text-[#4F4438]">
                    Creá o actualizá directamente una hoja de cálculo en tu
                    Drive con todos los registros actuales.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={sheetBusy || items.length === 0}
                  onClick={() => void handleSyncToGoogleDrive()}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-md bg-[#6B1D2F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#531423] disabled:opacity-50 sm:text-sm"
                >
                  {sheetBusy ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {sheetBusy
                      ? 'Conectando con Drive...'
                      : 'Guardar en Google Drive'}
                  </span>
                </button>
              </div>

              {pendingOverwriteSheet && (
                <div
                  role="alertdialog"
                  aria-labelledby="overwrite-dialog-title"
                  className="mt-4 rounded-md border border-[#6B1D2F]/35 bg-white p-4"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1D2F]"
                      aria-hidden="true"
                    />
                    <div className="flex-1">
                      <p
                        id="overwrite-dialog-title"
                        className="text-sm font-semibold text-[#100D0C]"
                      >
                        ¿Actualizar la planilla existente en Google Drive?
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#322A22]">
                        Ya existe{' '}
                        <strong>“{pendingOverwriteSheet.name}”</strong> en tu
                        Drive. Si confirmás, se reemplazarán sus filas con los{' '}
                        {items.length} registros actuales de la base.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={sheetBusy}
                          onClick={() => void handleConfirmOverwriteSheet()}
                          className="inline-flex min-h-[40px] items-center rounded-md bg-[#6B1D2F] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#531423]"
                        >
                          Confirmar actualización
                        </button>
                        <button
                          type="button"
                          disabled={sheetBusy}
                          onClick={() => setPendingOverwriteSheet(null)}
                          className="inline-flex min-h-[40px] items-center rounded-md border border-[#C9C3B8] bg-white px-4 py-1.5 text-xs font-semibold text-[#322A22] hover:bg-[#FAF8F5]"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {syncedSheetResult && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E8E4DD] bg-white p-3.5">
                  <p className="text-xs font-medium text-[#100D0C] sm:text-sm">
                    ¡Planilla lista en Google Drive con {syncedSheetResult.rows}{' '}
                    registros!
                  </p>
                  <a
                    href={syncedSheetResult.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#6B1D2F] px-3.5 py-1.5 text-xs font-semibold text-[#6B1D2F] hover:bg-[#FAF8F5]"
                  >
                    <span>Abrir en Google Sheets</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}

              {sheetError && (
                <p
                  role="alert"
                  className="mt-3 text-xs font-medium text-[#8B1A2B]"
                >
                  {sheetError}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Filtrar registros"
                className="flex flex-wrap gap-2"
              >
                {(
                  [
                    {id: 'todos', label: 'Todos'},
                    {id: 'guia_glp1', label: 'Guía GLP1'},
                    {id: 'lista_espera', label: 'Lista de espera'},
                    {id: 'glp1_si', label: 'Usuarios GLP1'},
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={filter === tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`min-h-[40px] rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      filter === tab.id
                        ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                        : 'border-[#E8E4DD] bg-white text-[#322A22] hover:border-[#6B1D2F]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void loadRegistrations()}
                  disabled={loading}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#E8E4DD] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#322A22] hover:border-[#6B1D2F]"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Actualizar</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyEmails()}
                  disabled={filteredItems.length === 0}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#6B1D2F] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6B1D2F] hover:bg-[#FAF8F5] disabled:opacity-50"
                >
                  {copiedEmails ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {copiedEmails ? '¡Mails copiados!' : 'Copiar mails'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  disabled={filteredItems.length === 0}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#E8E4DD] bg-[#FAF8F5] px-4 py-1.5 text-xs font-semibold text-[#100D0C] hover:border-[#6B1D2F] disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Descargar CSV</span>
                </button>
              </div>
            </div>

            {loading && items.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#4F4438]">
                Cargando base de registros...
              </p>
            ) : filteredItems.length === 0 ? (
              <p className="rounded-lg border border-[#E8E4DD] bg-[#FAF8F5] py-8 text-center text-sm text-[#4F4438]">
                Todavía no hay registros en esta categoría.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-[#E8E4DD]">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead className="bg-[#FAF8F5] text-xs font-semibold text-[#4F4438]">
                    <tr>
                      <th className="px-3.5 py-3">Nombre y apellido</th>
                      <th className="px-3.5 py-3">Mail</th>
                      <th className="px-3.5 py-3">GLP1</th>
                      <th className="px-3.5 py-3">Solicitud</th>
                      <th className="px-3.5 py-3">Fecha</th>
                      <th className="px-3.5 py-3">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E4DD] bg-white text-[#100D0C]">
                    {filteredItems.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3.5 py-3 font-medium">
                          {item.nombre} {item.apellido}
                        </td>
                        <td className="px-3.5 py-3 text-[#322A22]">
                          {item.email}
                        </td>
                        <td className="px-3.5 py-3">
                          <span
                            className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                              item.usaGlp1 === 'si'
                                ? 'bg-[#6B1D2F]/10 text-[#6B1D2F]'
                                : 'bg-[#FAF8F5] text-[#4F4438]'
                            }`}
                          >
                            {item.usaGlp1 === 'si' ? 'Sí' : 'No'}
                          </span>
                        </td>
                        <td className="px-3.5 py-3 text-[#322A22]">
                          {item.origen === 'guia_glp1'
                            ? 'Guía Fiestas'
                            : item.programaInteres || 'Lista de espera'}
                        </td>
                        <td className="px-3.5 py-3 text-[#4F4438]">
                          {formatShortDate(item.createdAtIso)}
                        </td>
                        <td className="px-3.5 py-3">
                          <button
                            type="button"
                            disabled={updatingId === item.id}
                            onClick={() => void handleToggleEstado(item)}
                            className={`rounded border px-2.5 py-1 text-xs font-semibold transition-colors ${
                              item.estado === 'enviado'
                                ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                                : 'border-[#C9C3B8] bg-[#FAF8F5] text-[#322A22] hover:border-[#6B1D2F]'
                            }`}
                          >
                            {item.estado === 'enviado'
                              ? 'Enviado'
                              : 'Pendiente'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
