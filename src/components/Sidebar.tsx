import { Cloud, FolderOpen, Layers, ShieldAlert } from 'lucide-react';
import type { WorkspaceMode, WorkspaceSection } from '../types/cloud';

interface SidebarProps {
  mode: WorkspaceMode;
  activeSection: WorkspaceSection;
  onModeChange: (nextMode: WorkspaceMode) => void;
  onSectionChange: (nextSection: WorkspaceSection) => void;
}

export function Sidebar({
  mode,
  activeSection,
  onModeChange,
  onSectionChange,
}: SidebarProps) {
  return (
    <aside
      aria-label="Navegación principal"
      className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:justify-between border-r border-white/10 bg-[#0B1124]/80 backdrop-blur-md px-5 py-6"
    >
      <div className="space-y-8">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#7C3AED]/20 border border-[#A78BFA]/30 flex items-center justify-center text-[#C4B5FD]">
              <Cloud className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              DulceCloud
            </span>
          </div>
          <p className="mt-2.5 text-xs text-slate-400">
            Modo demo · datos ficticios
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-medium text-slate-400">
            Modo de vista (simulado)
          </p>
          <div
            role="group"
            aria-label="Selector de vista"
            className="grid grid-cols-1 gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10"
          >
            <button
              type="button"
              onClick={() => onModeChange('family')}
              aria-pressed={mode === 'family'}
              className={`min-h-[40px] px-3 py-2 rounded-lg text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap ${
                mode === 'family'
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              Vista familiar
            </button>
            <button
              type="button"
              onClick={() => onModeChange('guest')}
              aria-pressed={mode === 'guest'}
              className={`min-h-[40px] px-3 py-2 rounded-lg text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap ${
                mode === 'guest'
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              Vista invitado
            </button>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Simulación visual sin autenticación ni permisos reales.
          </p>
        </div>

        <nav className="space-y-1.5" aria-label="Espacios de DulceCloud">
          <p className="mb-2 text-xs font-medium text-slate-400">
            Espacios
          </p>

          {mode === 'family' ? (
            <button
              type="button"
              onClick={() => onSectionChange('files')}
              aria-current={activeSection === 'files' ? 'page' : undefined}
              className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap ${
                activeSection === 'files'
                  ? 'bg-white/10 text-white border border-[#A78BFA]/35'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05] border border-transparent'
              }`}
            >
              <FolderOpen className="w-4 h-4 text-[#C4B5FD] shrink-0" aria-hidden="true" />
              <span>Mis archivos</span>
            </button>
          ) : (
            <div className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/[0.02] text-xs text-slate-400 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#C4B5FD] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Espacio familiar oculto en modo invitado.</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => onSectionChange('betas')}
            aria-current={activeSection === 'betas' ? 'page' : undefined}
            className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap ${
              activeSection === 'betas'
                ? 'bg-white/10 text-white border border-[#A78BFA]/35'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.05] border border-transparent'
            }`}
          >
            <Layers className="w-4 h-4 text-[#C4B5FD] shrink-0" aria-hidden="true" />
            <span>Betas Dulce</span>
          </button>
        </nav>
      </div>

      <div className="pt-6 border-t border-white/10 space-y-1.5">
        <p className="text-xs font-medium text-slate-300">
          Dulce Universe · Prototipo local
        </p>
        <p className="text-xs leading-relaxed text-slate-400">
          Datos en memoria del navegador. Sin nube activa ni USB conectado.
        </p>
      </div>
    </aside>
  );
}
