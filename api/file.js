const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const TEXT_EXTS = ['.html','.css','.js','.ts','.json','.txt','.md','.xml','.svg','.gitignore','.prettierrc','.editorconfig','.map'];
const IMAGE_EXTS = ['.jpeg','.jpg','.png','.gif','.ico'];
const PDF_EXTS   = ['.pdf'];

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

  const ext = path.extname(safePath).toLowerCase();
  const stat = fs.statSync(safePath);

  if (IMAGE_EXTS.includes(ext) || PDF_EXTS.includes(ext)) {
    res.setHeader('Content-Type', getMime(safePath));
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(safePath)}"`);
    return fs.createReadStream(safePath).pipe(res);
  }

  if (TEXT_EXTS.includes(ext) && stat.size < 500 * 1024) {
    const content = fs.readFileSync(safePath, 'utf8');
    return res.json({ content, name: path.basename(safePath), path: filePath });
  }

  // Binary / large
  res.setHeader('Content-Type', getMime(safePath));
  res.setHeader('Content-Disposition', `inline; filename="${path.basename(safePath)}"`);
  fs.createReadStream(safePath).pipe(res);
};
