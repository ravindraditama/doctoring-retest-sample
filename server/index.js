import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME, timezone: '+07:00', dateStrings: true, connectionLimit: 10,
});
const app = express();
app.use(cors());
app.use(express.json());

const admin = (req, res, next) =>
  req.get('x-admin-key') === process.env.ADMIN_KEY ? next() : res.status(401).json({ error: 'Unauthorized' });

// Employee: submit a record
app.post('/api/samples', async (req, res) => {
  const b = req.body || {};
  const defects = Array.isArray(b.defects) ? b.defects.join(',') : '';
  if (!b.operator?.trim() || !b.po?.trim() || !b.reel?.trim() || !defects || !b.position?.trim())
    return res.status(400).json({ error: 'Missing required fields' });
  await pool.query(
    `INSERT INTO retest_samples (shift, operator_name, po_number, reel_number, defect_types, defect_other, defect_position, remark)
     VALUES (?,?,?,?,?,?,?,?)`,
    [b.shift || null, b.operator.trim(), b.po.trim(), b.reel.trim(), defects, b.defectOther?.trim() || null, b.position.trim(), b.remark?.trim() || null]);
  res.json({ ok: true });
});

// QC admin: list with filters
app.get('/api/samples', admin, async (req, res) => {
  const { q, shift, from, to, defect } = req.query;
  const w = [], v = [];
  if (q) { w.push('(operator_name LIKE ? OR po_number LIKE ? OR reel_number LIKE ?)'); v.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  if (shift) { w.push('shift = ?'); v.push(shift); }
  if (from) { w.push('created_at >= ?'); v.push(`${from} 00:00:00`); }
  if (to) { w.push('created_at <= ?'); v.push(`${to} 23:59:59`); }
  if (defect) { w.push('FIND_IN_SET(?, defect_types)'); v.push(defect); }
  const [rows] = await pool.query(
    `SELECT * FROM retest_samples ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 2000`, v);
  res.json(rows);
});

app.delete('/api/samples/:id', admin, async (req, res) => {
  await pool.query('DELETE FROM retest_samples WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

app.listen(process.env.PORT || 3001, () => console.log('API ready'));
