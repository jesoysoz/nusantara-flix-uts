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
    // Ambil data dengan nama kolom database, tapi aliaskan agar frontend tetap bisa pakai
    const [rows] = await db.query(`
      SELECT 
        id_media,
        judul as title,
        tahun_rilis as year,
        genre
      FROM media 
      ORDER BY id_media DESC
    `);
    res.status(200).json(rows);
  } catch (err) {
    console.error('Error saat mengambil data:', err);
    res.status(500).json({ message: 'Kesalahan Server', error: err.message });
  }
});

// GET berdasarkan ID
app.get('/api/media/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        id_media,
        judul as title,
        tahun_rilis as year,
        genre
      FROM media 
      WHERE id_media = ?
    `, [req.params.id]);
    if (rows.length > 0) {
      res.status(200).json(rows[0]);
    } else {
      res.status(404).json({ message: 'Media tidak ditemukan' });
    }
  } catch (error) {
    console.error('Error saat mengambil data:', error);
    res.status(500).json({ message: 'Kesalahan Server', error: error.message });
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
    // Sesuaikan nama kolom dengan database: judul, tahun_rilis, genre
    const sql = 'INSERT INTO media (judul, tahun_rilis, genre) VALUES (?, ?, ?)';
    const [result] = await db.query(sql, [title, year, genre]);
    res.status(201).json({ id_media: result.insertId, title, year, genre });
  } catch (error) {
    console.error('Error saat menyimpan:', error);
    res.status(500).json({ message: 'Kesalahan Server', error: error.message });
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
    // Sesuaikan nama kolom dengan database
    const sql = 'UPDATE media SET judul = ?, tahun_rilis = ?, genre = ? WHERE id_media = ?';
    const [result] = await db.query(sql, [title, year, genre, id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Media tidak ditemukan untuk diperbarui' });
    }

    res.status(200).json({ id_media: parseInt(id), title, year, genre });
  } catch (error) {
    console.error('Error saat update:', error);
    res.status(500).json({ message: 'Kesalahan Server', error: error.message });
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
