import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pythonPath = path.resolve(__dirname, '..', '..', '.venv', 'Scripts', 'python.exe');
console.log('pythonPath=' + pythonPath);
console.log('exists=' + fs.existsSync(pythonPath));
