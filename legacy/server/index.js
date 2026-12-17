import { createServer } from './app.js';
import { resolve } from 'node:path';

const port = Number(process.env.PORT || 3000);
const dataFile = resolve(process.env.DATA_FILE || 'data/registrations.json');
const capacity = Number(process.env.CAPACITY || 50);

createServer({ dataFile, capacity }).listen(port, () =>
  console.log(`Hackathon site on http://localhost:${port} (capacity ${capacity}, data ${dataFile})`));
