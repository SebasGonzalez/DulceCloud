import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Folder,
  FolderPlus,
  Info,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { MAX_TXT_SIZE_BYTES } from '../services/inMemoryCloudService';
import type {
  CloudTextFile,
  DulceCloudDataService,
  FolderListing,
} from '../types/cloud';
import { formatBytes, triggerTextDownload } from '../utils/formatters';

interface FilesWorkspaceProps {
  service: DulceCloudDataService;
}

interface FeedbackBanner {
  type: 'success' | 'error';
  message: string;
}

export function FilesWorkspace({ service }: FilesWorkspaceProps) {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [listing, setListing] = useState<FolderListing>({
    currentFolder: null,
    breadcrumbs: [],
    items: [],
    totalItemsInFolder: 0,
  });

  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [previewFile, setPreviewFile] = useState<CloudTextFile | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  const refreshListing = useCallback(
    async (folderId: string | null, query: string) => {
      const next = await service.listFolder(folderId, query);
      setListing(next);
    },
    [service]
  );

  useEffect(() => {
    void refreshListing(currentFolderId, searchQuery);
  }, [currentFolderId, searchQuery, refreshListing]);

  useEffect(() => {
    if (isCreatingFolder) {
      folderInputRef.current?.focus();
    }
  }, [isCreatingFolder]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (previewFile) {
          setPreviewFile(null);
        } else if (isCreatingFolder) {
          setIsCreatingFolder(false);
          setNewFolderName('');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewFile, isCreatingFolder]);

  const navigateToFolder = (targetFolderId: string | null) => {
    setSearchQuery('');
    setFeedback(null);
    setCurrentFolderId(targetFolderId);
  };

  const handleGoBack = () => {
    if (!listing.currentFolder) return;
    navigateToFolder(listing.currentFolder.parentId);
  };

  const handleCreateFolderSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = await service.createFolder(currentFolderId, newFolderName);
    if (!result.ok) {
      setFeedback({ type: 'error', message: result.error });
      return;
    }

    setNewFolderName('');
    setIsCreatingFolder(false);
    setFeedback({
      type: 'success',
      message: `Carpeta "${result.data.name}" creada en memoria.`,
    });
    await refreshListing(currentFolderId, searchQuery);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.txt')) {
      setFeedback({
        type: 'error',
        message: 'Formato no permitido. Selecciona un archivo con extensión .txt.',
      });
      return;
    }

    if (file.size > MAX_TXT_SIZE_BYTES) {
      setFeedback({
        type: 'error',
        message: `El archivo "${file.name}" pesa ${formatBytes(file.size)} y supera el máximo de 1 MB.`,
      });
      return;
    }

    try {
      const content = await file.text();
      const result = await service.addTextFile(currentFolderId, file.name, content, file.size);
      if (!result.ok) {
        setFeedback({ type: 'error', message: result.error });
        return;
      }

      setFeedback({
        type: 'success',
        message: `Archivo "${result.data.name}" (${formatBytes(result.data.sizeBytes)}) guardado en memoria.`,
      });
      await refreshListing(currentFolderId, searchQuery);
    } catch {
      setFeedback({
        type: 'error',
        message: 'No se pudo leer el contenido del archivo .txt seleccionado.',
      });
    }
  };

  const handleAddSampleFile = async () => {
    const result = await service.addSampleTextFile(currentFolderId);
    if (!result.ok) {
      setFeedback({ type: 'error', message: result.error });
      return;
    }

    setFeedback({
      type: 'success',
      message: `Se cargó "${result.data.name}" en esta carpeta para probar.`,
    });
    await refreshListing(currentFolderId, searchQuery);
  };

  const handleDownloadFile = async (file: CloudTextFile) => {
    const fresh = await service.getFileById(file.id);
    if (!fresh) {
      setFeedback({
        type: 'error',
        message: 'El archivo ya no se encuentra en memoria.',
      });
      return;
    }
    triggerTextDownload(fresh.name, fresh.content);
    setFeedback({
      type: 'success',
      message: `Descarga iniciada para "${fresh.name}" con su contenido exacto en memoria.`,
    });
  };

  const isFilteredEmpty = listing.totalItemsInFolder > 0 && listing.items.length === 0;
  const isFolderEmpty = listing.totalItemsInFolder === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Mis archivos
          </h1>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {listing.totalItemsInFolder}{' '}
            {listing.totalItemsInFolder === 1 ? 'elemento' : 'elementos'} en esta carpeta
          </span>
        </div>
        <p className="text-sm text-slate-300 max-w-2xl">
          Espacio privado de demostración para organizar carpetas y archivos de texto sin subir nada a internet.
        </p>
      </div>

      <div className="rounded-xl border border-[#A78BFA]/25 bg-[#7C3AED]/10 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-slate-200">
        <Info className="w-4 h-4 text-[#C4B5FD] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-white">Almacenamiento temporal en memoria:</strong>{' '}
          los archivos y carpetas que agregues viven solo durante esta sesión. Si recargas la página, desaparecen. No hay nube ni disco USB conectado.
        </p>
      </div>

      {/* Navigation breadcrumbs + Back action */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-sm px-4 py-2.5">
        <nav aria-label="Ruta de carpetas" className="flex flex-wrap items-center gap-1.5 text-sm min-w-0">
          <button
            type="button"
            onClick={() => navigateToFolder(null)}
            className={`min-h-[36px] px-2 py-1 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap ${
              currentFolderId === null
                ? 'font-semibold text-white'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            Mis archivos
          </button>

          {listing.breadcrumbs.map((crumb, index) => {
            const isLast = index === listing.breadcrumbs.length - 1;
            return (
              <div key={crumb.id} className="flex items-center gap-1.5 min-w-0">
                <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => navigateToFolder(crumb.id)}
                  className={`min-h-[36px] px-2 py-1 rounded-md truncate max-w-[180px] sm:max-w-[260px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer ${
                    isLast
                      ? 'font-semibold text-[#C4B5FD]'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {crumb.name}
                </button>
              </div>
            );
          })}
        </nav>

        {listing.currentFolder && (
          <button
            type="button"
            onClick={handleGoBack}
            className="min-h-[38px] px-3 py-1.5 rounded-lg border border-white/15 bg-white/[0.05] text-xs font-medium text-slate-100 hover:bg-white/10 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Volver</span>
          </button>
        )}
      </div>

      {/* Action toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Buscar en la carpeta actual..."
            aria-label="Buscar en la carpeta actual"
            className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-xl border border-white/15 bg-[#0B1124]/80 text-sm text-white placeholder:text-slate-400 focus:border-[#A78BFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#C4B5FD] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsCreatingFolder((prev) => !prev);
              setFeedback(null);
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.11] text-sm font-medium text-white inline-flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4 text-[#C4B5FD]" aria-hidden="true" />
            <span>Nueva carpeta</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,text/plain"
            onChange={handleFileUpload}
            className="sr-only"
            aria-label="Seleccionar archivo .txt de hasta 1 MB"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-sm font-medium text-white inline-flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Subir .txt (máx. 1 MB)</span>
          </button>

          <button
            type="button"
            onClick={handleAddSampleFile}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#A78BFA]/40 bg-[#7C3AED]/15 hover:bg-[#7C3AED]/25 text-sm font-medium text-[#E9D5FF] inline-flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-[#C4B5FD]" aria-hidden="true" />
            <span>Cargar archivo de ejemplo</span>
          </button>
        </div>
      </div>

      {/* Inline create-folder bar */}
      {isCreatingFolder && (
        <form
          onSubmit={handleCreateFolderSubmit}
          className="rounded-xl border border-[#A78BFA]/35 bg-[#0E152B]/90 backdrop-blur-md p-4 flex flex-col sm:flex-row sm:items-center gap-3"
        >
          <div className="flex-1 min-w-0">
            <label htmlFor="new-folder-input" className="block text-xs font-medium text-slate-300 mb-1.5">
              Nombre de la nueva carpeta virtual
            </label>
            <input
              id="new-folder-input"
              ref={folderInputRef}
              type="text"
              value={newFolderName}
              onChange={(event) => setNewFolderName(event.target.value)}
              placeholder="Ejemplo: Fotos paseo o Recibos"
              maxLength={60}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-white/15 bg-[#070B19] text-sm text-white placeholder:text-slate-500 focus:border-[#A78BFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD]"
            />
          </div>
          <div className="flex items-center gap-2 sm:self-end">
            <button
              type="submit"
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap"
            >
              Crear carpeta
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCreatingFolder(false);
                setNewFolderName('');
              }}
              className="min-h-[42px] px-3.5 py-2 rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/10 text-sm font-medium text-slate-200 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Status or error feedback */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-sm ${
            feedback.type === 'error'
              ? 'border-rose-400/35 bg-rose-950/40 text-rose-100'
              : 'border-emerald-400/30 bg-emerald-950/35 text-emerald-100'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
            )}
            <span className="break-words">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Cerrar aviso"
            className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#C4B5FD] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Folder & file list */}
      <section
        aria-label="Contenido de la carpeta"
        className="rounded-2xl border border-white/10 bg-[#0E152B]/70 backdrop-blur-md overflow-hidden"
      >
        {isFolderEmpty ? (
          <div className="px-6 py-14 text-center flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-2xl border border-white/10 bg-white/[0.04] flex items-center justify-center text-[#C4B5FD]">
              <Folder className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5 max-w-md">
              <h2 className="font-display text-lg font-semibold text-white">
                Esta carpeta está vacía
              </h2>
              <p className="text-sm text-slate-400">
                Puedes subir un archivo .txt propio de hasta 1 MB, cargar un archivo de ejemplo o crear otra carpeta adentro.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleAddSampleFile}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-sm font-medium text-white inline-flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Cargar archivo de ejemplo</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/10 text-sm font-medium text-white inline-flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-4 h-4 text-[#C4B5FD]" aria-hidden="true" />
                <span>Subir .txt</span>
              </button>
            </div>
          </div>
        ) : isFilteredEmpty ? (
          <div className="px-6 py-12 text-center flex flex-col items-center gap-3.5">
            <Search className="w-6 h-6 text-slate-400" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-white">
                No hay coincidencias para &ldquo;{searchQuery.trim()}&rdquo;
              </h2>
              <p className="text-sm text-slate-400">
                La búsqueda revisa únicamente los elementos de la carpeta actual.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="min-h-[40px] px-4 py-2 rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/10 text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer"
            >
              Limpiar búsqueda
            </button>
          </div>
        ) : (
          <div>
            {/* Table header on desktop */}
            <div className="hidden sm:grid sm:grid-cols-[minmax(0,1fr)_120px_160px_auto] gap-4 px-5 py-3 border-b border-white/10 text-xs font-medium text-slate-400">
              <span>Nombre</span>
              <span className="text-right">Tamaño</span>
              <span>Origen / hora</span>
              <span className="text-right">Acciones</span>
            </div>

            <ul className="divide-y divide-white/[0.08]">
              {listing.items.map((entry) => {
                if (entry.kind === 'folder') {
                  return (
                    <li
                      key={entry.id}
                      className="px-4 sm:px-5 py-3.5 flex flex-col sm:grid sm:grid-cols-[minmax(0,1fr)_120px_160px_auto] sm:items-center gap-3 sm:gap-4 hover:bg-white/[0.03] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => navigateToFolder(entry.id)}
                        className="flex items-center gap-3 text-left min-w-0 min-h-[40px] rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-lg bg-[#7C3AED]/15 border border-[#A78BFA]/25 flex items-center justify-center text-[#C4B5FD] shrink-0">
                          <Folder className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white group-hover:text-[#DDD6FE] truncate">
                            {entry.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            Carpeta · Pulsa para abrir
                          </p>
                        </div>
                      </button>

                      <span className="hidden sm:block text-right text-xs font-mono tabular-nums text-slate-400">
                        —
                      </span>

                      <span className="text-xs text-slate-400 pl-12 sm:pl-0">
                        {entry.updatedAtLabel}
                      </span>

                      <div className="flex items-center justify-end gap-2 pl-12 sm:pl-0">
                        <button
                          type="button"
                          onClick={() => navigateToFolder(entry.id)}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/10 text-xs font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap"
                        >
                          Abrir
                        </button>
                      </div>
                    </li>
                  );
                }

                return (
                  <li
                    key={entry.id}
                    className="px-4 sm:px-5 py-3.5 flex flex-col sm:grid sm:grid-cols-[minmax(0,1fr)_120px_160px_auto] sm:items-center gap-3 sm:gap-4 hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-slate-200 shrink-0">
                        <FileText className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {entry.name}
                        </p>
                        <p className="text-xs text-slate-400 sm:hidden font-mono tabular-nums">
                          {formatBytes(entry.sizeBytes)} · {entry.updatedAtLabel}
                        </p>
                        <p className="hidden sm:block text-xs text-slate-400">
                          Texto plano (.txt)
                        </p>
                      </div>
                    </div>

                    <span className="hidden sm:block text-right text-xs font-mono tabular-nums text-slate-300">
                      {formatBytes(entry.sizeBytes)}
                    </span>

                    <span className="hidden sm:block text-xs text-slate-400">
                      {entry.updatedAtLabel}
                    </span>

                    <div className="flex flex-wrap items-center justify-end gap-2 pl-12 sm:pl-0">
                      <button
                        type="button"
                        onClick={() => setPreviewFile(entry)}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/10 text-xs font-medium text-slate-100 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#C4B5FD]" aria-hidden="true" />
                        <span>Ver</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDownloadFile(entry)}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Descargar</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      {/* Text content inspection dialog */}
      {previewFile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-dialog-title"
          className="fixed inset-0 z-50 bg-[#050814]/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0E152B] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 id="preview-dialog-title" className="font-display text-base font-semibold text-white truncate">
                  {previewFile.name}
                </h2>
                <p className="text-xs font-mono tabular-nums text-slate-400">
                  {formatBytes(previewFile.sizeBytes)} · Contenido exacto en memoria
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                aria-label="Cerrar vista de archivo"
                className="min-h-[38px] min-w-[38px] rounded-lg border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#C4B5FD] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5">
              <pre className="max-h-72 overflow-auto rounded-xl border border-white/10 bg-[#070B19] p-4 text-xs sm:text-sm font-mono text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
                {previewFile.content}
              </pre>
            </div>

            <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="min-h-[40px] px-4 py-2 rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadFile(previewFile)}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Descargar .txt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
