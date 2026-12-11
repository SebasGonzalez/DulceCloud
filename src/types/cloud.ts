export type WorkspaceMode = 'family' | 'guest';

export type WorkspaceSection = 'files' | 'betas';

export interface CloudFolder {
  id: string;
  kind: 'folder';
  name: string;
  parentId: string | null;
  updatedAtLabel: string;
  isSampleData: boolean;
}

export interface CloudTextFile {
  id: string;
  kind: 'txt';
  name: string;
  parentId: string | null;
  content: string;
  sizeBytes: number;
  updatedAtLabel: string;
  isSampleData: boolean;
}

export type CloudEntry = CloudFolder | CloudTextFile;

export interface FolderListing {
  currentFolder: CloudFolder | null;
  breadcrumbs: CloudFolder[];
  items: CloudEntry[];
  totalItemsInFolder: number;
}

export interface BetaCardItem {
  id: string;
  appName: 'DulceApp' | 'DulceBot' | 'DulceOP';
  platform: 'Android' | 'Windows';
  summary: string;
  releaseLabel: string;
  fictionalNotes: string[];
  isExample: true;
  downloadAvailable: false;
}

export interface ServiceMutationResult<T> {
  ok: true;
  data: T;
}

export interface ServiceMutationError {
  ok: false;
  error: string;
}

export type ServiceResult<T> = ServiceMutationResult<T> | ServiceMutationError;

export interface DulceCloudDataService {
  listFolder(folderId: string | null, query?: string): Promise<FolderListing>;
  createFolder(parentId: string | null, name: string): Promise<ServiceResult<CloudFolder>>;
  addTextFile(
    parentId: string | null,
    fileName: string,
    content: string,
    sizeBytes?: number
  ): Promise<ServiceResult<CloudTextFile>>;
  addSampleTextFile(parentId: string | null): Promise<ServiceResult<CloudTextFile>>;
  getFileById(fileId: string): Promise<CloudTextFile | null>;
  getBetaCards(): Promise<BetaCardItem[]>;
}
