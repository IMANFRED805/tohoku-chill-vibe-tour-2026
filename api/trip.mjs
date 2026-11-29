import {readFile} from 'node:fs/promises';
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  const snapshot = JSON.parse(await readFile(new URL('../public/trip.json', import.meta.url),'utf8'));
  const page = String(req.query.page);
  if (!Object.hasOwn(snapshot,page)) return res.status(404).end();
  return res.json(snapshot[page]);
}
