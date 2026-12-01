import fs from 'node:fs/promises';
const files=['index.html','pricing-style.css','pricing-app.mjs','finance.mjs','docx-export.mjs','data.mjs','.nojekyll'];
await fs.mkdir('dist',{recursive:true});for(const f of files)await fs.copyFile(f,'dist/'+f);console.log('Production build created:',files.length,'files');
