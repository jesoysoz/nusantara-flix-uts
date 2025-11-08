const express = require('express');
const mysql = require('mysql2'); 
const cors = require('cors');
const app = express();
const port = 3000;

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'nusantara_flix'
}).promise();

app.use(cors());
app.use(express.json());

// =======================================================
// === 1. READ (GET) =====================================
// =======================================================

// GET semua media
app.get('/api/media', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM media ORDER BY id_media DESC');
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Kesalahan Server' });
  }
});

// GET berdasarkan ID
app.get('/api/media/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM media WHERE id_media = ?', [req.params.id]);
    if (rows.length > 0) {
      res.status(200).json(rows[0]);
    } else {
      res.status(404).json({ message: 'Media tidak ditemukan' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Kesalahan Server' });
  }
});

// =======================================================
// === 2. CREATE (POST) ==================================
// =======================================================

app.post('/api/media', async (req, res) => {
  const { title, year, genre } = req.body;
  if (!title || !year || !genre) {
    return res.status(400).json({ message: 'Title, Year, dan Genre harus diisi' });
  }
  try {
    const sql = 'INSERT INTO media (title, year, genre) VALUES (?, ?, ?)';
    const [result] = await db.query(sql, [title, year, genre]);
    res.status(201).json({ id_media: result.insertId, title, year, genre });
  } catch (error) {
    res.status(500).json({ message: 'Kesalahan Server' });
  }
});

// =======================================================
// === 3. UPDATE (PUT) ===================================
// =======================================================

app.put('/api/media/:id', async (req, res) => {
  const { title, year, genre } = req.body;
  const id = req.params.id;

  if (!title || !year || !genre) {
    return res.status(400).json({ message: 'Data tidak lengkap' });
  }

  try {
    const sql = 'UPDATE media SET title = ?, year = ?, genre = ? WHERE id_media = ?';
    const [result] = await db.query(sql, [title, year, genre, id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Media tidak ditemukan untuk diperbarui' });
    }

    res.status(200).json({ id_media: parseInt(id), title, year, genre });
  } catch (error) {
    res.status(500).json({ message: 'Kesalahan Server' });
  }
});

// =======================================================
// === 4. DELETE (DELETE) ================================
// =======================================================

app.delete('/api/media/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const [result] = await db.query('DELETE FROM media WHERE id_media = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Media tidak ditemukan untuk dihapus' });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Kesalahan Server' });
  }
});

// =======================================================
// === SERVER ============================================
// =======================================================

app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});
