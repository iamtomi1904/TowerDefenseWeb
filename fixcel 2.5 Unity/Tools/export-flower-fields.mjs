import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=path.join(root,'ReferenceWebSnapshot/src/openworld/flower-density.ts');
const {FLOWER_FIELDS}=await import(pathToFileURL(source));
const out=path.join(root,'Assets/StreamingAssets/Fixcel25D/flower-fields.json');
await fs.writeFile(out,JSON.stringify({fields:FLOWER_FIELDS}));
console.log(`Exported ${FLOWER_FIELDS.length} authored flower/undergrowth fields from the web source.`);
