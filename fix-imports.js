import fs from 'fs';
import path from 'path';

function fixImports(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      fixImports(filePath);
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Fix @ imports to relative paths
      content = content.replace(/from\s+["']@\/components\/([^"']+)["']/g, (match, p1) => {
        const depth = filePath.split('/').length - 3; // Adjust for client/src
        const prefix = '../'.repeat(depth);
        return `from "${prefix}components/${p1}"`;
      });
      
      content = content.replace(/from\s+["']@\/hooks\/([^"']+)["']/g, (match, p1) => {
        const depth = filePath.split('/').length - 3;
        const prefix = '../'.repeat(depth);
        return `from "${prefix}hooks/${p1}"`;
      });
      
      content = content.replace(/from\s+["']@\/lib\/([^"']+)["']/g, (match, p1) => {
        const depth = filePath.split('/').length - 3;
        const prefix = '../'.repeat(depth);
        return `from "${prefix}lib/${p1}"`;
      });
      
      content = content.replace(/from\s+["']@\/pages\/([^"']+)["']/g, (match, p1) => {
        const depth = filePath.split('/').length - 3;
        const prefix = '../'.repeat(depth);
        return `from "${prefix}pages/${p1}"`;
      });
      
      fs.writeFileSync(filePath, content);
    }
  });
}

console.log('Fixing imports...');
fixImports('./client/src');
console.log('Imports fixed!');