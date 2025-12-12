import electron from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';

const { app, BrowserWindow, ipcMain, dialog } = electron;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isDev = process.env.NODE_ENV === 'development';
let mainWindow: BrowserWindow | null = null;

const getIconPath = () => {
  const basePath = app.isPackaged
    ? path.join(process.resourcesPath, 'dist')
    : path.join(process.cwd(), 'public');
  return path.join(basePath, 'logo.png');
};

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    icon: getIconPath(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// 인쇄 핸들러
ipcMain.handle('print', async () => {
  if (!mainWindow) return;
  await mainWindow.webContents.print({
    silent: false,
    printBackground: true,
    margins: { marginType: 'none' },
  });
});

// PDF 저장 핸들러
ipcMain.handle('print-to-pdf', async (event, options) => {
  if (!mainWindow) return;
  const { filePath } = await dialog.showSaveDialog({
    defaultPath: 'id-card.pdf',
    filters: [{ name: 'PDF Files', extensions: ['pdf'] }],
  });
  if (!filePath) return;
  const data = await mainWindow.webContents.printToPDF({
    pageSize: 'A4',
    printBackground: true,
    ...options,
  });
  await fs.writeFile(filePath, data);
  return filePath;
});

// 이미지 저장 핸들러
ipcMain.handle('save-image', async (event, dataUrl, fileName) => {
  const { filePath } = await dialog.showSaveDialog({
    defaultPath: fileName,
    filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png'] }],
  });
  if (!filePath) return null;
  const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '');
  const buffer = Buffer.from(base64Data, 'base64');
  await fs.writeFile(filePath, buffer);
  return filePath;
});

// 이미지 일괄 저장 핸들러
ipcMain.handle('save-images-batch', async (event, items: { dataUrl: string; fileName: string }[]) => {
  const { filePaths } = await dialog.showOpenDialog({
    properties: ['openDirectory', 'createDirectory'],
    message: 'JPG를 저장할 폴더를 선택하세요.',
  });

  const targetDir = filePaths?.[0];
  if (!targetDir) return null;

  for (const item of items) {
    const sanitized = item.fileName.replace(/[\\/:*?"<>|]/g, '_');
    const targetPath = path.join(targetDir, sanitized);
    const base64Data = item.dataUrl.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    await fs.writeFile(targetPath, buffer);
  }

  return targetDir;
});

// PDF 저장 핸들러 (dataUrl -> 파일)
ipcMain.handle('save-pdf', async (event, dataUrl: string, fileName: string) => {
  const { filePath } = await dialog.showSaveDialog({
    defaultPath: fileName,
    filters: [{ name: 'PDF Files', extensions: ['pdf'] }],
  });
  if (!filePath) return null;

  const base64Data = dataUrl.replace(/^data:application\/pdf;base64,/, '');
  const buffer = Buffer.from(base64Data, 'base64');
  await fs.writeFile(filePath, buffer);
  return filePath;
});

// Excel 파일 열기
ipcMain.handle('open-excel-file', async () => {
  const { filePaths } = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [{ name: 'Excel Files', extensions: ['xlsx', 'xls'] }],
  });
  if (!filePaths.length) return null;
  const data = await fs.readFile(filePaths[0]);
  return { path: filePaths[0], data: Array.from(data) };
});

// Excel 파일 저장
ipcMain.handle('save-excel', async (event, data, fileName) => {
  const { filePath } = await dialog.showSaveDialog({
    defaultPath: fileName,
    filters: [{ name: 'Excel Files', extensions: ['xlsx'] }],
  });
  if (!filePath) return null;
  await fs.writeFile(filePath, Buffer.from(data));
  return filePath;
});
