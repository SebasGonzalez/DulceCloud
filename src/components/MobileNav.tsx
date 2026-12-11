import { Cloud, FolderOpen, Layers } from 'lucide-react';
import type { WorkspaceMode, WorkspaceSection } from '../types/cloud';

interface MobileNavProps {
  mode: WorkspaceMode;
  activeSection: WorkspaceSection;
  onModeChange: (nextMode: WorkspaceMode) => void;
  onSectionChange: (nextSection: WorkspaceSection) => void;
}

export function MobileNav({
  mode,
  activeSection,
  onModeChange,
  onSectionChange,
}: MobileNavProps) {
  return (
    <header className="md:hidden border-b border-white/10 bg-[#0B1124]/90 backdrop-blur-md px-4 py-3 space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-[#C4B5FD] shrink-0" aria-hidden="true" />
            <span className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
              DulceCloud
            </span>
          </div>
          <p className="text-[11px] text-slate-400 truncate">
            Modo demo · datos ficticios
          </p>
        </div>

        <div
          role="group"
          aria-label="Selector de vista"
          className="inline-flex items-center p-0.5 rounded-lg bg-white/[0.05] border border-white/10 shrink-0"
        >
          <button
            type="button"
            onClick={() => onModeChange('family')}
            aria-pressed={mode === 'family'}
            className={`min-h-[36px] px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap ${
              mode === 'family'
                ? 'bg-[#7C3AED] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Vista familiar
          </button>
          <button
            type="button"
            onClick={() => onModeChange('guest')}
            aria-pressed={mode === 'guest'}
            className={`min-h-[36px] px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap ${
              mode === 'guest'
                ? 'bg-[#7C3AED] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Vista invitado
          </button>
        </div>
      </div>

      <nav className="flex items-center gap-2" aria-label="Secciones en móvil">
        {mode === 'family' && (
          <button
            type="button"
            onClick={() => onSectionChange('files')}
            aria-current={activeSection === 'files' ? 'page' : undefined}
            className={`flex-1 min-h-[42px] px-3 py-2 rounded-lg flex items-center justify-center gap-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap ${
              activeSection === 'files'
                ? 'bg-white/10 text-white border border-[#A78BFA]/40'
                : 'bg-white/[0.03] text-slate-300 border border-white/10'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0" aria-hidden="true" />
            <span>Mis archivos</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onSectionChange('betas')}
          aria-current={activeSection === 'betas' ? 'page' : undefined}
          className={`flex-1 min-h-[42px] px-3 py-2 rounded-lg flex items-center justify-center gap-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] cursor-pointer whitespace-nowrap ${
            activeSection === 'betas'
              ? 'bg-white/10 text-white border border-[#A78BFA]/40'
              : 'bg-white/[0.03] text-slate-300 border border-white/10'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0" aria-hidden="true" />
          <span>Betas Dulce</span>
        </button>
      </nav>
    </header>
  );
}
