import electron from 'electron';

const { contextBridge, ipcRenderer } = electron;

contextBridge.exposeInMainWorld('electronAPI', {
  print: () => ipcRenderer.invoke('print'),
  printToPDF: (options: any) => ipcRenderer.invoke('print-to-pdf', options),
  saveImage: (dataUrl: string, fileName: string) =>
    ipcRenderer.invoke('save-image', dataUrl, fileName),
  saveImagesBatch: (items: { dataUrl: string; fileName: string }[]) =>
    ipcRenderer.invoke('save-images-batch', items),
  savePdf: (dataUrl: string, fileName: string) =>
    ipcRenderer.invoke('save-pdf', dataUrl, fileName),
  openExcelFile: () => ipcRenderer.invoke('open-excel-file'),
  saveExcel: (data: Uint8Array, fileName: string) =>
    ipcRenderer.invoke('save-excel', data, fileName),
});
