# DulceCloud · Prototipo web (Demo)

Prototipo web navegable de **DulceCloud**, el espacio de almacenamiento familiar y distribución de betas del ecosistema **Dulce Universe** (creado por Sebas Gonzalez).

> **Aviso importante sobre esta demo:**
> - **Sin cuentas ni permisos reales:** el selector **Vista familiar / Vista invitado** simula únicamente la experiencia visual en la interfaz. No existe inicio de sesión, autenticación ni control de acceso real.
> - **Sin USB conectado ni nube operativa:** no se conecta al TV Box HK1 Max, no lee ni escribe en ningún disco USB y no sube archivos a internet ni a bases de datos externas.
> - **Almacenamiento temporal en memoria:** las carpetas y archivos `.txt` creados o cargados en **Mis archivos** viven solo en la memoria del navegador durante la sesión actual y desaparecen al recargar la página.
> - **Sin borrado en esta fase:** los botones de eliminación no están incluidos en esta versión de prueba.
> - **Betas Dulce de ejemplo:** las tarjetas de **DulceApp**, **DulceBot** y **DulceOP** muestran notas ficticias y el botón desactivado **Descarga no disponible** (no hay instaladores ni enlaces publicados).

## Qué incluye este prototipo

- **Mis archivos** (en `Vista familiar`):
  - Creación de carpetas virtuales y navegación hacia adentro y hacia atrás (**Volver** y ruta de carpetas).
  - Búsqueda en tiempo real dentro de la carpeta actual.
  - Carga de archivos `.txt` de hasta 1 MB en memoria y botón **Cargar archivo de ejemplo**.
  - Vista previa del contenido exacto y descarga local como `.txt` mediante `Blob`.
- **Betas Dulce** (visible en `Vista familiar` y único espacio visible en `Vista invitado`):
  - Tarjetas de ejemplo para **DulceApp** (Android), **DulceBot** (Windows) y **DulceOP** (Windows).

## Requisitos

- **Node.js** 18 o superior (probado con Node 22) y **npm** (o **bun**).
- No requiere archivo `.env`, claves de API ni servicios externos para ejecutarse.

## Cómo ejecutarlo localmente

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Inicia el servidor de desarrollo (puerto `3000`):

   ```bash
   npm run dev
   ```

3. Abre en tu navegador:

   ```text
   http://localhost:3000
   ```

## Compilación estática y verificación

- **Verificar tipos TypeScript:**

  ```bash
  npm run lint
  ```

- **Generar compilación estática (carpeta `dist/`):**

  ```bash
  npm run build
  ```

  La salida generada en `dist/` es 100 % estática (HTML, CSS y JS) y puede servirse desde cualquier servidor HTTP estático sin necesidad de Node.js en producción.

- **Previsualizar la compilación estática localmente:**

  ```bash
  npm run preview
  ```

## Estructura principal del código

- `src/App.tsx`: marco principal de la aplicación y conmutación entre `Vista familiar` y `Vista invitado`.
- `src/components/Sidebar.tsx` y `src/components/MobileNav.tsx`: navegación lateral para escritorio y compacta para móvil/Android.
- `src/components/FilesWorkspace.tsx`: interfaz de **Mis archivos** (carpetas virtuales, búsqueda, subida y descarga de `.txt`).
- `src/components/BetasWorkspace.tsx`: tarjetas de ejemplo de **Betas Dulce**.
- `src/types/cloud.ts`: contratos TypeScript del espacio de trabajo y de `DulceCloudDataService`.
- `src/services/inMemoryCloudService.ts`: implementación en memoria desacoplada de la interfaz, preparada para sustituirse en el futuro por el servicio local del TV Box HK1 Max.
- `src/utils/formatters.ts`: utilidades de formato de tamaño y descarga local de `.txt`.

## Exclusiones de exportación

Este código fuente no incluye archivos `.env`, claves privadas, llaves de firma (`.jks`, `.keystore`, `.p12`, `.pem`, `.key`), archivos personales, `node_modules/` ni `dist/`.
