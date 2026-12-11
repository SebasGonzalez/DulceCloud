import { useEffect, useState } from 'react';
import { Download, Info, Monitor, Smartphone } from 'lucide-react';
import type { BetaCardItem, DulceCloudDataService, WorkspaceMode } from '../types/cloud';

interface BetasWorkspaceProps {
  service: DulceCloudDataService;
  mode: WorkspaceMode;
}

export function BetasWorkspace({ service, mode }: BetasWorkspaceProps) {
  const [cards, setCards] = useState<BetaCardItem[]>([]);

  useEffect(() => {
    void service.getBetaCards().then(setCards);
  }, [service]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Betas Dulce
          </h1>
          <span className="text-xs text-slate-400">
            {mode === 'guest'
              ? 'Vista invitado activa · Solo Betas Dulce'
              : 'Espacio de distribución para testers'}
          </span>
        </div>
        <p className="text-sm text-slate-300 max-w-2xl">
          Vista previa de las tarjetas donde amigos autorizados consultarán notas y compilaciones de prueba de Dulce Universe, separadas por completo del espacio familiar.
        </p>
      </div>

      <div className="rounded-xl border border-[#A78BFA]/25 bg-[#7C3AED]/10 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-slate-200">
        <Info className="w-4 h-4 text-[#C4B5FD] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-white">Tarjetas de ejemplo · Datos ficticios:</strong>{' '}
          no hay instaladores cargados, enlaces externos ni versiones publicadas en este prototipo.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {cards.map((card) => {
          const PlatformIcon = card.platform === 'Android' ? Smartphone : Monitor;

          return (
            <article
              key={card.id}
              className="rounded-2xl border border-white/10 bg-[#0E152B]/75 backdrop-blur-md p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                  <span className="font-medium text-[#C4B5FD]">
                    Ejemplo · Datos ficticios
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <PlatformIcon className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    <span>{card.platform}</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-display text-xl font-bold tracking-tight text-white">
                    {card.appName}
                  </h2>
                  <p className="text-xs font-mono text-slate-400">
                    {card.releaseLabel}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-300 pt-1">
                    {card.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 space-y-2">
                  <p className="text-xs font-medium text-slate-300">
                    Notas de versión ficticias
                  </p>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-slate-400 list-disc pl-4">
                    {card.fictionalNotes.map((note, idx) => (
                      <li key={`${card.id}-note-${idx}`}>{note}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-sm font-medium text-slate-400 inline-flex items-center justify-center gap-2 cursor-not-allowed opacity-80"
                >
                  <Download className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <span>Descarga no disponible</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
