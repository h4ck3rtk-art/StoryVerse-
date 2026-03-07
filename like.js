import { sql } from '@vercel/postgres';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Story ID required' });

  try {
    const { rows } = await sql`
      UPDATE stories
      SET fires = fires + 1
      WHERE id = ${id}
      RETURNING id, fires;
    `;

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Story not found' });
    }

    return res.status(200).json({ id: rows[0].id, fires: rows[0].fires });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
