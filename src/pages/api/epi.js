import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
  const filePath = path.join(process.cwd(), 'data.json');
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, JSON.stringify([]));
  const fileData = fs.readFileSync(filePath);
  let data = JSON.parse(fileData);

  const { method } = req;
  const { id } = req.query;

  switch (method) {
    case 'GET':
      return res.status(200).json(data);
    case 'POST':
      const newItem = { id: Date.now().toString(), ...req.body };
      data.push(newItem);
      fs.writeFileSync(filePath, JSON.stringify(data));
      return res.status(201).json(newItem);
    case 'PUT':
      data = data.map(item => item.id === id ? { ...item, ...req.body } : item);
      fs.writeFileSync(filePath, JSON.stringify(data));
      return res.status(200).json({ status: 'updated' });
    case 'DELETE':
      data = data.filter(item => item.id !== id);
      fs.writeFileSync(filePath, JSON.stringify(data));
      return res.status(200).json({ status: 'deleted' });
    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
