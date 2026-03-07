import { sql } from '@vercel/postgres';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  // GET — fetch all stories
  if (req.method === 'GET') {
    try {
      const { rows } = await sql`
        SELECT id, title, content, category, cover_emoji, fires, created_at
        FROM stories
        ORDER BY created_at DESC;
      `;
      return res.status(200).json(rows);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: err.message });
    }
  }

  // POST — create a new story (admin only)
  if (req.method === 'POST') {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');

    if (!token || token !== process.env.ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { title, content, category, cover_emoji } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    try {
      const { rows } = await sql`
        INSERT INTO stories (title, content, category, cover_emoji)
        VALUES (${title}, ${content}, ${category || 'General'}, ${cover_emoji || '📖'})
        RETURNING *;
      `;
      return res.status(201).json(rows[0]);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: err.message });
    }
  }

  // DELETE — remove a story (admin only)
  if (req.method === 'DELETE') {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');

    if (!token || token !== process.env.ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'Story ID required' });

    try {
      await sql`DELETE FROM stories WHERE id = ${id};`;
      return res.status(200).json({ message: 'Story deleted' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
