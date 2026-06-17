const fs = require('fs');
const path = require('path');

const targetPath = path.join(__dirname, 'node_modules', 'face-api.js', 'package.json');

if (fs.existsSync(targetPath)) {
  try {
    const pkg = JSON.parse(fs.readFileSync(targetPath, 'utf8'));
    if (!pkg.browser) {
      pkg.browser = {};
    }
    if (pkg.browser.fs !== false) {
      pkg.browser.fs = false;
      fs.writeFileSync(targetPath, JSON.stringify(pkg, null, 2), 'utf8');
      console.log('Successfully patched face-api.js package.json to disable browser "fs" warning.');
    }
  } catch (err) {
    console.error('Failed to patch face-api.js package.json:', err);
  }
} else {
  console.log('face-api.js package.json not found in node_modules, skipping patch.');
}
