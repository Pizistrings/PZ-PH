import { execSync } from 'child_process';
import { existsSync } from 'fs';

const zipPath = '/vercel/share/v0-project/string-art-gen-main.zip';

if (existsSync(zipPath)) {
  console.log('Extracting zip file...');
  execSync(`unzip -o "${zipPath}" -d /vercel/share/v0-project/`, { stdio: 'inherit' });
  console.log('Extraction complete!');
  
  // List extracted contents
  execSync('ls -la /vercel/share/v0-project/', { stdio: 'inherit' });
} else {
  console.log('Zip file not found at:', zipPath);
}
