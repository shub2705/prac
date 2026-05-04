const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const ROOT = process.cwd();

function getMime(fp) {
  const e = path.extname(fp).toLowerCase();
  return ({'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json',
    '.ts':'text/plain','.txt':'text/plain','.md':'text/plain','.pdf':'application/pdf',
    '.jpeg':'image/jpeg','.jpg':'image/jpeg','.png':'image/png','.gif':'image/gif',
    '.svg':'image/svg+xml','.ico':'image/x-icon','.zip':'application/zip'})[e] || 'application/octet-stream';
}

module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const filePath = req.query.path || '';
  const safePath = path.join(ROOT, filePath);
  if (!safePath.startsWith(ROOT)) return res.status(403).end('Forbidden');
  if (!fs.existsSync(safePath)) return res.status(404).end('Not found');

  const stat = fs.statSync(safePath);
  const name = path.basename(safePath);

  if (stat.isDirectory()) {
    const zipName = name + '.zip';
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);
    const archive = archiver('zip', { zlib: { level: 6 } });
    archive.on('error', err => { console.error(err); res.status(500).end(); });
    archive.pipe(res);
    archive.glob('**/*', {
      cwd: safePath,
      ignore: ['node_modules/**', '.git/**', '.angular/**']
    });
    archive.finalize();
    return;
  }

  res.setHeader('Content-Type', getMime(safePath));
  res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
  res.setHeader('Content-Length', stat.size);
  fs.createReadStream(safePath).pipe(res);
};
