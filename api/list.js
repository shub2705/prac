const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const IGNORE = ['node_modules', '.git', '.angular', '.DS_Store', 'api', 'explorer'];

module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const dirPath = req.query.path || '';
  const safePath = path.join(ROOT, dirPath);
  if (!safePath.startsWith(ROOT)) return res.status(403).json({ error: 'Forbidden' });

  try {
    const entries = fs.readdirSync(safePath, { withFileTypes: true });
    const items = entries
      .filter(e => !IGNORE.some(ig => e.name === ig || e.name.startsWith('.DS_')))
      .map(e => {
        const ep = dirPath ? `${dirPath}/${e.name}` : e.name;
        if (e.isDirectory()) return { name: e.name, type: 'directory', path: ep };
        const stat = fs.statSync(path.join(safePath, e.name));
        return { name: e.name, type: 'file', path: ep, size: stat.size };
      })
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
    res.json({ items, currentPath: dirPath });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
