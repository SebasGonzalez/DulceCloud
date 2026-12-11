import type {
  BetaCardItem,
  CloudEntry,
  CloudFolder,
  CloudTextFile,
  DulceCloudDataService,
  FolderListing,
  ServiceResult,
} from '../types/cloud';

export const MAX_TXT_SIZE_BYTES = 1_048_576; // 1 MB

const INITIAL_ENTRIES: CloudEntry[] = [
  {
    id: 'folder-familia',
    kind: 'folder',
    name: 'Documentos Familiares (Ejemplo)',
    parentId: null,
    updatedAtLabel: 'Ejemplo · en memoria',
    isSampleData: true,
  },
  {
    id: 'folder-notas',
    kind: 'folder',
    name: 'Notas Dulce Universe',
    parentId: null,
    updatedAtLabel: 'Ejemplo · en memoria',
    isSampleData: true,
  },
  {
    id: 'file-bienvenida',
    kind: 'txt',
    name: 'leeme-demo.txt',
    parentId: null,
    content: [
      'DulceCloud · Archivo de demostración en memoria',
      '',
      'Este archivo .txt existe únicamente en la memoria del navegador.',
      'Si recargas la página, cualquier archivo o carpeta nueva desaparecerá.',
      '',
      'En el dispositivo final (TV Box HK1 Max con Android 10),',
      'este servicio leerá y escribirá directamente en el almacenamiento USB local.',
    ].join('\n'),
    sizeBytes: new TextEncoder().encode(
      [
        'DulceCloud · Archivo de demostración en memoria',
        '',
        'Este archivo .txt existe únicamente en la memoria del navegador.',
        'Si recargas la página, cualquier archivo o carpeta nueva desaparecerá.',
        '',
        'En el dispositivo final (TV Box HK1 Max con Android 10),',
        'este servicio leerá y escribirá directamente en el almacenamiento USB local.',
      ].join('\n')
    ).byteLength,
    updatedAtLabel: 'Ejemplo · en memoria',
    isSampleData: true,
  },
  {
    id: 'file-lista-mercado',
    kind: 'txt',
    name: 'lista-casa-ejemplo.txt',
    parentId: 'folder-familia',
    content: [
      'Lista de prueba · Espacio familiar (datos ficticios)',
      '- Café molido',
      '- Pan artesanal',
      '- Fruta para la semana',
      '',
      'Nota: Archivo ficticio creado para probar navegación entre carpetas y descarga.',
    ].join('\n'),
    sizeBytes: new TextEncoder().encode(
      [
        'Lista de prueba · Espacio familiar (datos ficticios)',
        '- Café molido',
        '- Pan artesanal',
        '- Fruta para la semana',
        '',
        'Nota: Archivo ficticio creado para probar navegación entre carpetas y descarga.',
      ].join('\n')
    ).byteLength,
    updatedAtLabel: 'Ejemplo · en memoria',
    isSampleData: true,
  },
  {
    id: 'file-ideas-dulce',
    kind: 'txt',
    name: 'ideas-dulcecloud.txt',
    parentId: 'folder-notas',
    content: [
      'Borrador de notas · DulceCloud (datos ficticios)',
      '1. Separar el espacio familiar privado de la vista de Betas Dulce.',
      '2. Mantener la interfaz ligera para PC modestos y celulares Android.',
      '3. Conectar más adelante con el servicio local del TV Box HK1 Max.',
    ].join('\n'),
    sizeBytes: new TextEncoder().encode(
      [
        'Borrador de notas · DulceCloud (datos ficticios)',
        '1. Separar el espacio familiar privado de la vista de Betas Dulce.',
        '2. Mantener la interfaz ligera para PC modestos y celulares Android.',
        '3. Conectar más adelante con el servicio local del TV Box HK1 Max.',
      ].join('\n')
    ).byteLength,
    updatedAtLabel: 'Ejemplo · en memoria',
    isSampleData: true,
  },
];

const EXAMPLE_BETA_CARDS: BetaCardItem[] = [
  {
    id: 'beta-dulceapp',
    appName: 'DulceApp',
    platform: 'Android',
    summary: 'Asistente personal para dispositivos Android dentro de Dulce Universe.',
    releaseLabel: 'Compilación de ejemplo',
    fictionalNotes: [
      'Nota ficticia: ajuste visual en tarjetas de respuestas rápidas para pantallas pequeñas.',
      'Nota ficticia: optimización de arranque en equipos Android de gama media.',
      'Nota ficticia: pruebas internas con grupo cerrado de amigos antes de publicar.',
    ],
    isExample: true,
    downloadAvailable: false,
  },
  {
    id: 'beta-dulcebot',
    appName: 'DulceBot',
    platform: 'Windows',
    summary: 'Copiloto ligero de escritorio para flujos diarios en Windows.',
    releaseLabel: 'Compilación de ejemplo',
    fictionalNotes: [
      'Nota ficticia: atajo rápido de teclado para abrir el panel lateral en escritorio.',
      'Nota ficticia: reducción de consumo en segundo plano cuando la ventana está minimizada.',
      'Nota ficticia: sin instalador publicado en este prototipo web.',
    ],
    isExample: true,
    downloadAvailable: false,
  },
  {
    id: 'beta-dulceop',
    appName: 'DulceOP',
    platform: 'Windows',
    summary: 'Utilidad enfocada en orden y optimización del sistema en Windows.',
    releaseLabel: 'Compilación de ejemplo',
    fictionalNotes: [
      'Nota ficticia: vista previa del resumen de perfiles de energía antes de aplicarlos.',
      'Nota ficticia: limpieza guiada de archivos temporales sin modificar rutas del sistema.',
      'Nota ficticia: tarjeta ilustrativa de beta cerrada para pruebas de interfaz.',
    ],
    isExample: true,
    downloadAvailable: false,
  },
];

function formatCurrentTimeLabel(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `Hoy, ${hours}:${minutes}`;
}

export function createInMemoryCloudService(): DulceCloudDataService {
  const entries: CloudEntry[] = INITIAL_ENTRIES.map((entry) => ({ ...entry }));
  let sequence = 1;

  const findFolder = (folderId: string | null): CloudFolder | null => {
    if (!folderId) return null;
    const match = entries.find((item) => item.id === folderId && item.kind === 'folder');
    return match && match.kind === 'folder' ? match : null;
  };

  const buildBreadcrumbs = (folderId: string | null): CloudFolder[] => {
    const chain: CloudFolder[] = [];
    let current = findFolder(folderId);
    const guard = new Set<string>();

    while (current && !guard.has(current.id)) {
      guard.add(current.id);
      chain.unshift(current);
      current = findFolder(current.parentId);
    }

    return chain;
  };

  return {
    async listFolder(folderId: string | null, query = ''): Promise<FolderListing> {
      const currentFolder = findFolder(folderId);
      const effectiveParentId = currentFolder ? currentFolder.id : null;
      const directChildren = entries.filter((item) => item.parentId === effectiveParentId);

      const normalizedQuery = query.trim().toLowerCase();
      const filtered = normalizedQuery
        ? directChildren.filter((item) => item.name.toLowerCase().includes(normalizedQuery))
        : directChildren;

      const sorted = [...filtered].sort((a, b) => {
        if (a.kind !== b.kind) {
          return a.kind === 'folder' ? -1 : 1;
        }
        return a.name.localeCompare(b.name, 'es-CO', { sensitivity: 'base' });
      });

      return {
        currentFolder,
        breadcrumbs: buildBreadcrumbs(effectiveParentId),
        items: sorted,
        totalItemsInFolder: directChildren.length,
      };
    },

    async createFolder(parentId: string | null, rawName: string): Promise<ServiceResult<CloudFolder>> {
      const cleanName = rawName.trim();
      if (!cleanName) {
        return { ok: false, error: 'Escribe un nombre válido para la carpeta.' };
      }
      if (cleanName.length > 60) {
        return { ok: false, error: 'El nombre de la carpeta no puede superar 60 caracteres.' };
      }
      if (/[\\/:*?"<>|]/.test(cleanName)) {
        return { ok: false, error: 'El nombre contiene caracteres no permitidos (\\ / : * ? " < > |).' };
      }

      const targetParent = findFolder(parentId)?.id ?? null;
      const duplicate = entries.some(
        (item) =>
          item.parentId === targetParent &&
          item.kind === 'folder' &&
          item.name.toLowerCase() === cleanName.toLowerCase()
      );

      if (duplicate) {
        return { ok: false, error: `Ya existe una carpeta llamada "${cleanName}" en esta ubicación.` };
      }

      const folder: CloudFolder = {
        id: `folder-${Date.now()}-${sequence++}`,
        kind: 'folder',
        name: cleanName,
        parentId: targetParent,
        updatedAtLabel: formatCurrentTimeLabel(),
        isSampleData: false,
      };

      entries.push(folder);
      return { ok: true, data: folder };
    },

    async addTextFile(
      parentId: string | null,
      rawFileName: string,
      content: string,
      providedByteSize?: number
    ): Promise<ServiceResult<CloudTextFile>> {
      const cleanName = rawFileName.trim();
      if (!cleanName) {
        return { ok: false, error: 'El archivo debe tener un nombre válido.' };
      }
      if (!cleanName.toLowerCase().endsWith('.txt')) {
        return { ok: false, error: 'Solo se permiten archivos de texto con extensión .txt.' };
      }

      const byteSize =
        typeof providedByteSize === 'number'
          ? providedByteSize
          : new TextEncoder().encode(content).byteLength;

      if (byteSize > MAX_TXT_SIZE_BYTES) {
        return {
          ok: false,
          error: 'El archivo supera el límite de 1 MB para esta prueba en memoria.',
        };
      }

      const targetParent = findFolder(parentId)?.id ?? null;

      // Avoid overwriting silently if same name exists in current folder; make unique if needed
      let finalName = cleanName;
      const baseWithoutExt = cleanName.slice(0, -4);
      let suffix = 2;
      while (
        entries.some(
          (item) =>
            item.parentId === targetParent &&
            item.kind === 'txt' &&
            item.name.toLowerCase() === finalName.toLowerCase()
        )
      ) {
        finalName = `${baseWithoutExt} (${suffix}).txt`;
        suffix++;
      }

      const txtFile: CloudTextFile = {
        id: `file-${Date.now()}-${sequence++}`,
        kind: 'txt',
        name: finalName,
        parentId: targetParent,
        content,
        sizeBytes: byteSize,
        updatedAtLabel: formatCurrentTimeLabel(),
        isSampleData: false,
      };

      entries.push(txtFile);
      return { ok: true, data: txtFile };
    },

    async addSampleTextFile(parentId: string | null): Promise<ServiceResult<CloudTextFile>> {
      const targetParent = findFolder(parentId);
      const locationName = targetParent ? targetParent.name : 'Inicio (Mis archivos)';
      const timestamp = new Date().toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const sampleContent = [
        'DulceCloud · Archivo de ejemplo generado en memoria',
        `Ubicación: ${locationName}`,
        `Hora de creación en sesión: ${timestamp}`,
        '',
        'Este archivo .txt sirve para probar la subida, búsqueda y descarga',
        'sin necesidad de seleccionar un archivo propio desde tu equipo.',
        'Al descargarlo, el contenido del archivo será exactamente este texto.',
      ].join('\n');

      return this.addTextFile(parentId, 'archivo-ejemplo.txt', sampleContent);
    },

    async getFileById(fileId: string): Promise<CloudTextFile | null> {
      const found = entries.find((item) => item.id === fileId && item.kind === 'txt');
      return found && found.kind === 'txt' ? found : null;
    },

    async getBetaCards(): Promise<BetaCardItem[]> {
      return EXAMPLE_BETA_CARDS.map((card) => ({
        ...card,
        fictionalNotes: [...card.fictionalNotes],
      }));
    },
  };
}
