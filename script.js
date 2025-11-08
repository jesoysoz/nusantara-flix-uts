const API_URL = 'http://localhost:3000/api/media';
const mediaTableBody = document.getElementById('mediasTableBody');
const mediaModal = new bootstrap.Modal(document.getElementById('mediaModal'));
const mediaForm = document.getElementById('mediaForm');
const mediaIdInput = document.getElementById('mediaId');
const modalTitle = document.getElementById('mediaModalLabel');
const saveButton = document.getElementById('saveButton');
const alertMessage = document.getElementById('alertMessage');

// =======================================================
// === 1. READ (GET DATA) ================================
// =======================================================
async function fetchMedia() {
    try {
        const response = await fetch(API_URL);
        const media = await response.json();
        renderMedia(media);
    } catch (error) {
        mediaTableBody.innerHTML = `<tr><td colspan="5" class="text-center text-danger">Gagal memuat data.</td></tr>`;
    }
}

function renderMedia(media) {
    mediaTableBody.innerHTML = '';

    if (media.length === 0) {
        mediaTableBody.innerHTML = '<tr><td colspan="5" class="text-center">Belum ada data film.</td></tr>';
        return;
    }

    media.forEach(item => {
        const row = mediaTableBody.insertRow();
        row.insertCell().textContent = item.id_media;
        row.insertCell().textContent = item.title;
        row.insertCell().textContent = item.year;
        row.insertCell().textContent = item.genre;

        const actionsCell = row.insertCell();
        actionsCell.innerHTML = `
            <button class="btn btn-sm btn-warning me-2" onclick="prepareEdit(${item.id_media}, '${item.title}', '${item.year}', '${item.genre}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="deleteMedia(${item.id_media}, '${item.title}')">Hapus</button>
        `;
    });
}

// =======================================================
// === 2. CREATE & UPDATE =================================
// =======================================================
mediaForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id_media = mediaIdInput.value;
    const title = document.getElementById('title').value;
    const year = document.getElementById('year').value;
    const genre = document.getElementById('genre').value;

    const method = id_media ? 'PUT' : 'POST';
    const url = id_media ? `${API_URL}/${id_media}` : API_URL;

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, year, genre })
        });

        if (!response.ok) throw new Error('Gagal menyimpan data.');

        showAlert(`Media berhasil ${id_media ? 'diperbarui' : 'ditambahkan'}!`, 'success');
        mediaModal.hide();
        mediaForm.reset();
        fetchMedia();
    } catch (error) {
        showAlert(error.message, 'danger');
    }
});

function prepareCreate() {
    modalTitle.textContent = 'Tambah Media Baru';
    saveButton.textContent = 'Simpan';
    mediaIdInput.value = '';
    mediaForm.reset();
}

function prepareEdit(id_media, title, year, genre) {
    modalTitle.textContent = 'Edit Media';
    saveButton.textContent = 'Perbarui';

    mediaIdInput.value = id_media;
    document.getElementById('title').value = title;
    document.getElementById('year').value = year;
    document.getElementById('genre').value = genre;

    mediaModal.show();
}

// =======================================================
// === 3. DELETE =========================================
// =======================================================
async function deleteMedia(id_media, title) {
    if (!confirm(`Yakin ingin menghapus "${title}" ?`)) return;

    try {
        const response = await fetch(`${API_URL}/${id_media}`, { method: 'DELETE' });
        if (response.status !== 204) throw new Error('Gagal menghapus data.');

        showAlert(`Media "${title}" berhasil dihapus`, 'warning');
        fetchMedia();
    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

// =======================================================
// === 4. ALERT ==========================================
// =======================================================
function showAlert(message, type) {
    alertMessage.textContent = message;
    alertMessage.className = `alert alert-${type}`;
    alertMessage.classList.remove('d-none');
    setTimeout(() => alertMessage.classList.add('d-none'), 3000);
}

document.addEventListener('DOMContentLoaded', fetchMedia);
