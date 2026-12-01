import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
const files=['index.html','pricing-style.css','pricing-app.mjs','finance.mjs','docx-export.mjs','data.mjs','.nojekyll'];
const contents=new Map(await Promise.all(files.map(async f=>[f,await fs.readFile(f,'utf8')])));
const revision=createHash('sha256').update([...contents.values()].join('\n')).digest('hex').slice(0,12);
await fs.mkdir('dist',{recursive:true});
for(const [file,source] of contents){
 let built=source;
 if(file==='index.html')built=built.replace('./pricing-style.css','./pricing-style.css?rev='+revision).replace('./pricing-app.mjs','./pricing-app.mjs?rev='+revision);
 if(file.endsWith('.mjs'))built=built.replace(/from (['"])(\.\/[^'"?]+\.mjs)\1/g,(_,quote,path)=>`from ${quote}${path}?rev=${revision}${quote}`);
 await fs.writeFile('dist/'+file,built);
}
console.log('Production build created:',files.length,'files; asset revision',revision);
