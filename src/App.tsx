/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { BetasWorkspace } from './components/BetasWorkspace';
import { FilesWorkspace } from './components/FilesWorkspace';
import { MobileNav } from './components/MobileNav';
import { Sidebar } from './components/Sidebar';
import { createInMemoryCloudService } from './services/inMemoryCloudService';
import type { WorkspaceMode, WorkspaceSection } from './types/cloud';

export default function App() {
  const cloudService = useMemo(() => createInMemoryCloudService(), []);
  const [mode, setMode] = useState<WorkspaceMode>('family');
  const [section, setSection] = useState<WorkspaceSection>('files');

  const handleModeChange = (nextMode: WorkspaceMode) => {
    setMode(nextMode);
    if (nextMode === 'guest') {
      setSection('betas');
    }
  };

  const handleSectionChange = (nextSection: WorkspaceSection) => {
    if (mode === 'guest' && nextSection === 'files') {
      setSection('betas');
      return;
    }
    setSection(nextSection);
  };

  const effectiveSection: WorkspaceSection = mode === 'guest' ? 'betas' : section;

  return (
    <div className="min-h-screen dulce-backdrop text-slate-100 flex flex-col md:flex-row">
      <Sidebar
        mode={mode}
        activeSection={effectiveSection}
        onModeChange={handleModeChange}
        onSectionChange={handleSectionChange}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <MobileNav
          mode={mode}
          activeSection={effectiveSection}
          onModeChange={handleModeChange}
          onSectionChange={handleSectionChange}
        />

        <main className="flex-1 px-4 sm:px-8 lg:px-10 py-6 sm:py-8">
          <div className="mx-auto max-w-5xl">
            {effectiveSection === 'files' ? (
              <FilesWorkspace service={cloudService} />
            ) : (
              <BetasWorkspace service={cloudService} mode={mode} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
