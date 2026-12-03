import fs from 'node:fs/promises';
import path from 'node:path';
let sequence=0;
/** Atomic replacement avoids partially served JSON/HTML and short Windows reader locks. */
export async function writeGenerated(file,text){
 let before;try{before=await fs.readFile(file,'utf8');}catch{}if(before===text)return;
 const target=path.resolve(file),temporary=target+'.'+process.pid+'.'+(sequence++)+'.tmp';
 await fs.writeFile(temporary,text);
 try{for(let attempt=0;;attempt++){try{await fs.rename(temporary,target);return;}catch(error){if(attempt>=3||!['UNKNOWN','EPERM','EBUSY','EACCES'].includes(error.code))throw error;await new Promise(resolve=>setTimeout(resolve,80*(attempt+1)));}}}
 finally{try{await fs.unlink(temporary);}catch{}}
}
