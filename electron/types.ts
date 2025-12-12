export interface PrintOptions {
  pageSize?: 'A4' | 'Letter';
  landscape?: boolean;
  marginsType?: number;
}

export interface ElectronAPI {
  print: () => Promise<void>;
  printToPDF: (options: PrintOptions) => Promise<void>;
  saveImage: (dataUrl: string, fileName: string) => Promise<string>;
  openExcelFile: () => Promise<any>;
  saveExcel: (data: Uint8Array, fileName: string) => Promise<string>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
