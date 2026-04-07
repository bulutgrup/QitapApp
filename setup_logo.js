const fs = require('fs');
const path = require('path');

const src = 'C:\\Users\\bemir\\.gemini\\antigravity\\brain\\ef5f07a1-934b-430e-af1d-63b16492bc7a\\kitabligim_logo_1773967729102.png';
const res = 'c:\\Andro\\KitabligimApp\\android\\app\\src\\main\\res';
const assets = 'c:\\Andro\\KitabligimApp\\android\\app\\src\\main\\assets';

if (!fs.existsSync(assets)) {
  fs.mkdirSync(assets, { recursive: true });
}

['mipmap-anydpi-v26/ic_launcher.xml', 'mipmap-anydpi-v26/ic_launcher_round.xml'].forEach(file => {
  try { fs.unlinkSync(path.join(res, file)); } catch(e){}
});

['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi'].forEach(dpi => {
  const dpiPath = path.join(res, `mipmap-${dpi}`);
  fs.copyFileSync(src, path.join(dpiPath, 'ic_launcher.png'));
  fs.copyFileSync(src, path.join(dpiPath, 'ic_launcher_round.png'));
});

console.log('Logo setup complete');
