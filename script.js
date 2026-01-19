// Inisialisasi variabel global
let currentQueueNumber = 1;
let queueHistory = [];
let operatorStatus = Array(8).fill("available"); // 8 operator
let speechSynthesis = window.speechSynthesis;

// Operator data
const operators = [
    { id: 1, name: "Operator 1", description: "Administrasi" },
    { id: 2, name: "Operator 2", description: "Verifikasi Dokumen" },
    { id: 3, name: "Operator 3", description: "Tes Akademik" },
    { id: 4, name: "Operator 4", description: "Wawancara" },
    { id: 5, name: "Operator 5", description: "Pendaftaran Ulang" },
    { id: 6, name: "Operator 6", description: "Pembayaran" },
    { id: 7, name: "Operator 7", description: "Konseling" },
    { id: 8, name: "Operator 8", description: "Pengambilan Seragam" }
];

// Fungsi untuk format nomor antrian
function formatQueueNumber(number) {
    return `A${number.toString().padStart(3, '0')}`;
}

// Fungsi untuk memperbarui tampilan tanggal dan waktu
function updateDateTime() {
    const now = new Date();
    
    // Format tanggal
    const optionsDate = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = now.toLocaleDateString('id-ID', optionsDate);
    
    // Format waktu
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const formattedTime = `${hours}:${minutes}:${seconds}`;
    
    // Update elemen HTML
    document.getElementById('current-date').textContent = formattedDate;
    document.getElementById('current-time').textContent = formattedTime;
}

// Fungsi untuk memperbarui tampilan antrian saat ini
function updateCurrentQueueDisplay() {
    const formattedNumber = formatQueueNumber(currentQueueNumber);
    const operatorSelect = document.getElementById('operator-select');
    const selectedOperator = operators[parseInt(operatorSelect.value) - 1];
    
    document.getElementById('queue-number').value = formattedNumber;
    document.getElementById('current-number-display').textContent = formattedNumber;
    document.getElementById('current-operator-display').textContent = 
        `${selectedOperator.name} - ${selectedOperator.description}`;
}

// Fungsi untuk memperbarui daftar antrian
function updateQueueList() {
    const queueList = document.getElementById('queue-list');
    queueList.innerHTML = '';
    
    // Tampilkan maksimal 10 antrian terakhir
    const recentQueues = queueHistory.slice(-10).reverse();
    
    if (recentQueues.length === 0) {
        queueList.innerHTML = '<div class="queue-item"><div class="queue-number">Tidak ada antrian</div></div>';
        return;
    }
    
    recentQueues.forEach(queue => {
        const queueItem = document.createElement('div');
        queueItem.className = `queue-item ${queue.called ? 'called' : ''}`;
        
        queueItem.innerHTML = `
            <div>
                <div class="queue-number">${queue.number}</div>
                <div class="queue-operator">${queue.operator}</div>
            </div>
            <div class="queue-time">${queue.time}</div>
        `;
        
        queueList.appendChild(queueItem);
    });
}

// Fungsi untuk memperbarui status operator
function updateOperatorsStatus() {
    const operatorsGrid = document.getElementById('operators-grid');
    operatorsGrid.innerHTML = '';
    
    operators.forEach((operator, index) => {
        const operatorCard = document.createElement('div');
        const status = operatorStatus[index];
        
        operatorCard.className = `operator-card ${status === 'busy' ? 'busy' : 'active'}`;
        operatorCard.innerHTML = `
            <div class="operator-id">Operator ${operator.id}</div>
            <div class="operator-name">${operator.description}</div>
            <div class="operator-status ${status === 'available' ? 'status-available' : 'status-busy'}">
                ${status === 'available' ? 'Tersedia' : 'Sedang Melayani'}
            </div>
        `;
        
        operatorsGrid.appendChild(operatorCard);
    });
}

// Fungsi untuk menambahkan antrian baru
function addToQueueHistory(number, operator, called = false) {
    const now = new Date();
    const time = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    
    queueHistory.push({
        number: number,
        operator: operator,
        time: time,
        called: called
    });
    
    updateQueueList();
}

// Fungsi untuk memanggil antrian dengan suara
function callQueueWithVoice(queueNumber, operatorName) {
    // Hentikan ucapan yang sedang berlangsung
    speechSynthesis.cancel();
    
    // Buat pesan untuk diucapkan
    const message = new SpeechSynthesisUtterance();
    message.text = `Nomor antrian ${queueNumber.split('').join(' ')}, silakan menuju ${operatorName}`;
    message.lang = 'id-ID';
    message.rate = 0.9;
    message.pitch = 1.2;
    message.volume = 1;
    
    // Pilih suara wanita jika tersedia
    const voices = speechSynthesis.getVoices();
    const femaleVoice = voices.find(voice => voice.lang.includes('id') || voice.name.includes('Female'));
    if (femaleVoice) {
        message.voice = femaleVoice;
    }
    
    // Mainkan suara
    speechSynthesis.speak(message);
    
    // Putar suara panggilan
    document.getElementById('call-sound').play();
    
    // Update status antrian
    updateQueueStatus(queueNumber, true);
}

// Fungsi untuk memperbarui status antrian
function updateQueueStatus(queueNumber, isCalled) {
    // Update dalam queueHistory
    queueHistory = queueHistory.map(queue => {
        if (queue.number === queueNumber) {
            return { ...queue, called: isCalled };
        }
        return queue;
    });
    
    // Update tampilan
    updateQueueList();
    
    // Update status di display utama jika yang dipanggil adalah antrian saat ini
    const currentDisplayNumber = document.getElementById('current-number-display').textContent;
    if (currentDisplayNumber === queueNumber) {
        const statusElement = document.getElementById('current-status');
        statusElement.textContent = isCalled ? "Sedang Dipanggil" : "Menunggu Dipanggil";
        statusElement.className = isCalled ? "status-called" : "status-pending";
    }
}

// Fungsi untuk mengatur status operator
function setOperatorStatus(operatorId, status) {
    operatorStatus[operatorId - 1] = status;
    updateOperatorsStatus();
}

// Fungsi untuk menampilkan pengumuman
function showAnnouncement(message, duration = 5000) {
    const announcementElement = document.getElementById('announcement-text');
    announcementElement.textContent = message;
    
    // Reset pesan setelah durasi tertentu
    if (duration > 0) {
        setTimeout(() => {
            announcementElement.textContent = "Silakan menunggu nomor antrian Anda dipanggil";
        }, duration);
    }
}

// Fungsi untuk memanggil antrian saat ini
function callCurrentQueue() {
    const queueNumber = document.getElementById('queue-number').value;
    const operatorSelect = document.getElementById('operator-select');
    const selectedOperator = operators[parseInt(operatorSelect.value) - 1];
    const operatorText = `${selectedOperator.name} - ${selectedOperator.description}`;
    
    // Tambahkan ke riwayat antrian
    addToQueueHistory(queueNumber, operatorText, true);
    
    // Update status operator menjadi sibuk
    setOperatorStatus(selectedOperator.id, 'busy');
    
    // Update tampilan
    document.getElementById('current-status').textContent = "Sedang Dipanggil";
    document.getElementById('current-status').className = "status-called";
    
    // Tampilkan pengumuman
    showAnnouncement(`Nomor antrian ${queueNumber} dipanggil menuju ${operatorText}`, 8000);
    
    // Panggil dengan suara
    callQueueWithVoice(queueNumber, operatorText);
    
    // Putar suara notifikasi
    document.getElementById('queue-sound').play();
}

// Fungsi untuk pindah ke antrian berikutnya
function nextQueue() {
    // Reset status operator yang sebelumnya sibuk menjadi tersedia
    const previousOperatorSelect = document.getElementById('operator-select');
    const previousOperatorId = parseInt(previousOperatorSelect.value);
    setOperatorStatus(previousOperatorId, 'available');
    
    // Tambah nomor antrian
    currentQueueNumber++;
    
    // Reset status display
    document.getElementById('current-status').textContent = "Menunggu Dipanggil";
    document.getElementById('current-status').className = "status-pending";
    
    // Update semua tampilan
    updateCurrentQueueDisplay();
    
    // Tampilkan pengumuman
    showAnnouncement(`Antrian ${formatQueueNumber(currentQueueNumber)} silakan mengambil nomor`, 5000);
    
    // Putar suara notifikasi
    document.getElementById('queue-sound').play();
}

// Fungsi untuk mereset antrian
function resetQueue() {
    if (confirm("Apakah Anda yakin ingin mereset antrian? Semua data akan dihapus.")) {
        currentQueueNumber = 1;
        queueHistory = [];
        operatorStatus = Array(8).fill("available");
        
        // Reset semua tampilan
        updateCurrentQueueDisplay();
        updateQueueList();
        updateOperatorsStatus();
        
        // Reset status display
        document.getElementById('current-status').textContent = "Menunggu Dipanggil";
        document.getElementById('current-status').className = "status-pending";
        
        // Tampilkan pengumuman
        showAnnouncement("Sistem antrian telah direset. Silakan mengambil nomor antrian baru.", 5000);
    }
}

// Event listener ketika DOM sudah dimuat
document.addEventListener('DOMContentLoaded', function() {
    // Inisialisasi tampilan
    updateDateTime();
    updateCurrentQueueDisplay();
    updateQueueList();
    updateOperatorsStatus();
    
    // Tambah antrian pertama ke riwayat
    const formattedNumber = formatQueueNumber(currentQueueNumber);
    const operatorSelect = document.getElementById('operator-select');
    const selectedOperator = operators[parseInt(operatorSelect.value) - 1];
    addToQueueHistory(formattedNumber, `${selectedOperator.name} - ${selectedOperator.description}`);
    
    // Update waktu setiap detik
    setInterval(updateDateTime, 1000);
    
    // Event listener untuk tombol increment nomor antrian
    document.getElementById('increment-number').addEventListener('click', function() {
        currentQueueNumber++;
        updateCurrentQueueDisplay();
    });
    
    // Event listener untuk tombol decrement nomor antrian
    document.getElementById('decrement-number').addEventListener('click', function() {
        if (currentQueueNumber > 1) {
            currentQueueNumber--;
            updateCurrentQueueDisplay();
        }
    });
    
    // Event listener untuk perubahan operator
    document.getElementById('operator-select').addEventListener('change', function() {
        updateCurrentQueueDisplay();
    });
    
    // Event listener untuk tombol panggil antrian
    document.getElementById('call-button').addEventListener('click', callCurrentQueue);
    
    // Event listener untuk tombol antrian berikutnya
    document.getElementById('next-button').addEventListener('click', nextQueue);
    
    // Event listener untuk tombol reset antrian
    document.getElementById('reset-button').addEventListener('click', resetQueue);
    
    // Event listener untuk input manual nomor antrian
    document.getElementById('queue-number').addEventListener('change', function() {
        const value = this.value;
        const numberMatch = value.match(/\d+/);
        
        if (numberMatch) {
            currentQueueNumber = parseInt(numberMatch[0]);
            updateCurrentQueueDisplay();
        }
    });
    
    // Event listener untuk keyboard shortcuts
    document.addEventListener('keydown', function(event) {
        // Ctrl + P untuk memanggil antrian
        if (event.ctrlKey && event.key === 'p') {
            event.preventDefault();
            callCurrentQueue();
        }
        
        // Ctrl + N untuk antrian berikutnya
        if (event.ctrlKey && event.key === 'n') {
            event.preventDefault();
            nextQueue();
        }
        
        // Ctrl + R untuk reset antrian
        if (event.ctrlKey && event.key === 'r') {
            event.preventDefault();
            resetQueue();
        }
        
        // Tombol panah atas untuk increment antrian
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            currentQueueNumber++;
            updateCurrentQueueDisplay();
        }
        
        // Tombol panah bawah untuk decrement antrian
        if (event.key === 'ArrowDown' && currentQueueNumber > 1) {
            event.preventDefault();
            currentQueueNumber--;
            updateCurrentQueueDisplay();
        }
    });
    
    // Tunggu suara tersedia
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = function() {
            // Suara sudah dimuat, tidak perlu melakukan apa-apa
        };
    }
});