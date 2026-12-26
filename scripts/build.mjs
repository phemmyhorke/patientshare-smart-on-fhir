import { mkdir, copyFile, access } from 'node:fs/promises';
await mkdir('dist/vendor', { recursive: true });
await mkdir('dist/fonts', { recursive: true });
for (const weight of ['Regular', 'Medium', 'SemiBold', 'Bold']) {
  await copyFile(`node_modules/@ibm/plex-sans/fonts/complete/woff2/IBMPlexSans-${weight}.woff2`, `dist/fonts/IBMPlexSans-${weight}.woff2`);
}
await copyFile('node_modules/@ibm/plex-sans/LICENSE.txt', 'dist/fonts/OFL-LICENSE.txt');
await copyFile('node_modules/fhirclient/bundle/fhir-client.min.js', 'dist/vendor/fhir-client.js');
await copyFile('node_modules/js-base64/LICENSE.md', 'dist/vendor/js-base64-LICENSE.md');
await copyFile('node_modules/jose/LICENSE.md', 'dist/vendor/jose-LICENSE.md');
await copyFile('node_modules/fhirclient/LICENSE', 'dist/vendor/fhirclient-LICENSE');
for (const file of ['index.html','app.js','style.css','model.js','sample.js','connection.js','config.js']) await access(`dist/${file}`);
console.log('Static app ready in dist/');
