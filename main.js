// Lobby Downloader - Main Process (NSIS Production Version)
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let currentProcess = null;

/**
 * פונקציה וודאית למציאת נתיב הקבצים.
 * בגרסה מותקנת: הקבצים נמצאים בדיוק באותה תיקייה של ה-EXE.
 * בזמן פיתוח: הקבצים נמצאים בתיקיית הפרויקט.
 */
function getResourcePath(fileName) {
  if (app.isPackaged) {
    // הדרך הבטוחה ביותר ב-NSIS: הקבצים יושבים ליד ה-EXE המותקן
    return path.join(path.dirname(app.getPath('exe')), fileName);
  } else {
    return path.join(__dirname, fileName);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 700,
    height: 850,
    resizable: false,
    icon: getResourcePath('icon.ico'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.setMenu(null);
  mainWindow.loadFile('index.html');
}

app.whenReady().then(createWindow);

ipcMain.on('download-request', (event, data) => {
  const { url, format, quality } = data;
  
  // נתיבים וודאיים למנועי ההורדה
  const ytdlpPath = getResourcePath('yt-dlp.exe');
  const ffmpegPath = app.isPackaged ? path.dirname(app.getPath('exe')) : __dirname;
  
  const downloadsPath = path.join(app.getPath('downloads'), '%(title)s.%(ext)s');
  
  const runDownload = (useProxy) => {
    let args = [
      '--no-check-certificate',
      '--prefer-insecure',
      '--ffmpeg-location', ffmpegPath,
      '-o', downloadsPath
    ];

    if (useProxy) {
      args.push('--proxy', 'http://zarchive.netfree.link:8080');
    }

    // הגדרות איכות ופורמט
    if (format === 'mp3') {
      args.push('-x', '--audio-format', 'mp3', '--audio-quality', '0');
    } else {
      let formatArg;
      if (quality === '1080') {
        formatArg = 'bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best';
      } else if (quality === '720') {
        formatArg = 'bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best';
      } else if (quality === '480') {
        formatArg = 'bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best';
      } else if (quality === '360') {
        formatArg = 'bestvideo[height<=360][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best';
      } else {
        formatArg = 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best';
      }
      args.push('-f', formatArg, '--merge-output-format', 'mp4');
    }

    args.push(url);

    // הרצה
    currentProcess = spawn(ytdlpPath, args);

    currentProcess.stdout.on('data', (data) => {
      const output = data.toString();
      if (output.includes('%')) {
        event.reply('download-status', output);
      }
    });

    currentProcess.stderr.on('data', (data) => {
      console.error('Error:', data.toString());
    });

    currentProcess.on('close', (code) => {
      if (code !== 0 && !useProxy) {
        runDownload(true); // ניסיון שני עם פרוקסי
      } else {
        event.reply('download-finished', code === 0);
        currentProcess = null;
      }
    });
  };

  runDownload(false);
});

ipcMain.on('cancel-download', (event) => {
  if (currentProcess) {
    currentProcess.kill();
    currentProcess = null;
    event.reply('download-finished', false);
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});