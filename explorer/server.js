const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = 4321;

const IGNORE_PATTERNS = [
  'node_modules',
  '.git',
  '.angular',
  '.DS_Store',
  'explorer'
];

function shouldIgnore(name) {
  return IGNORE_PATTERNS.some(p => name === p || name.startsWith('.DS_'));
}

function getFileTree(dirPath, relativePath = '') {
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    const items = [];

    for (const entry of entries) {
      if (shouldIgnore(entry.name)) continue;

      const entryRelative = relativePath ? `${relativePath}/${entry.name}` : entry.name;
      const entryAbsolute = path.join(dirPath, entry.name);

      if (entry.isDirectory()) {
        items.push({
          name: entry.name,
          type: 'directory',
          path: entryRelative,
        });
      } else {
        const stat = fs.statSync(entryAbsolute);
        items.push({
          name: entry.name,
          type: 'file',
          path: entryRelative,
          size: stat.size,
          modified: stat.mtime.toISOString(),
        });
      }
    }

    // Sort: directories first, then files, alphabetically
    items.sort((a, b) => {
      if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return items;
  } catch (e) {
    return [];
  }
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.ts': 'text/plain',
    '.txt': 'text/plain',
    '.md': 'text/plain',
    '.pdf': 'application/pdf',
    '.jpeg': 'image/jpeg',
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.zip': 'application/zip',
    '.xml': 'text/xml',
    '.map': 'application/json',
  };
  return mimeTypes[ext] || 'application/octet-stream';
}

function isTextFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const textExts = ['.html', '.css', '.js', '.ts', '.json', '.txt', '.md', '.xml', '.svg', '.map', '.gitignore', '.prettierrc', '.editorconfig'];
  return textExts.includes(ext) || !path.extname(filePath);
}

function isBinaryOrLarge(filePath) {
  const stat = fs.statSync(filePath);
  if (stat.size > 500 * 1024) return true; // > 500KB
  const ext = path.extname(filePath).toLowerCase();
  return ['.jpeg', '.jpg', '.png', '.gif', '.ico', '.zip', '.pdf'].includes(ext);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Serve the explorer UI
  if (pathname === '/' || pathname === '/index.html') {
    const indexPath = path.join(__dirname, 'index.html');
    fs.readFile(indexPath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
    return;
  }

  // API: list directory
  if (pathname === '/api/list') {
    const dirPath = url.searchParams.get('path') || '';
    const safePath = path.join(ROOT_DIR, dirPath);

    if (!safePath.startsWith(ROOT_DIR)) {
      res.writeHead(403);
      res.end(JSON.stringify({ error: 'Forbidden' }));
      return;
    }

    const items = getFileTree(safePath, dirPath);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ items, currentPath: dirPath }));
    return;
  }

  // API: read file content
  if (pathname === '/api/file') {
    const filePath = url.searchParams.get('path') || '';
    const safePath = path.join(ROOT_DIR, filePath);

    if (!safePath.startsWith(ROOT_DIR)) {
      res.writeHead(403);
      res.end(JSON.stringify({ error: 'Forbidden' }));
      return;
    }

    if (!fs.existsSync(safePath)) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'File not found' }));
      return;
    }

    if (isBinaryOrLarge(safePath)) {
      const mime = getMimeType(safePath);
      res.writeHead(200, { 
        'Content-Type': mime,
        'Content-Disposition': `inline; filename="${path.basename(safePath)}"`,
      });
      fs.createReadStream(safePath).pipe(res);
      return;
    }

    fs.readFile(safePath, 'utf8', (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Could not read file' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ 
        content: data, 
        name: path.basename(safePath),
        path: filePath,
        mime: getMimeType(safePath)
      }));
    });
    return;
  }

  // API: download file
  if (pathname === '/api/download') {
    const filePath = url.searchParams.get('path') || '';
    const safePath = path.join(ROOT_DIR, filePath);

    if (!safePath.startsWith(ROOT_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    if (!fs.existsSync(safePath)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const stat = fs.statSync(safePath);

    if (stat.isDirectory()) {
      // Download folder as zip using zip command
      const zipName = path.basename(safePath) + '.zip';
      const tmpZip = path.join(require('os').tmpdir(), zipName);
      try {
        execSync(`cd "${path.dirname(safePath)}" && zip -r "${tmpZip}" "${path.basename(safePath)}" --exclude "*/node_modules/*" --exclude "*/.git/*"`);
        res.writeHead(200, {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="${zipName}"`,
        });
        const stream = fs.createReadStream(tmpZip);
        stream.pipe(res);
        stream.on('end', () => {
          try { fs.unlinkSync(tmpZip); } catch(e) {}
        });
      } catch (e) {
        res.writeHead(500);
        res.end('Could not create zip: ' + e.message);
      }
      return;
    }

    const mime = getMimeType(safePath);
    res.writeHead(200, {
      'Content-Type': mime,
      'Content-Disposition': `attachment; filename="${path.basename(safePath)}"`,
      'Content-Length': stat.size,
    });
    fs.createReadStream(safePath).pipe(res);
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`\n🚀 WADL File Explorer running at http://localhost:${PORT}\n`);
});
