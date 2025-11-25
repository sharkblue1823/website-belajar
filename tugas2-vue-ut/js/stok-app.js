var app = new Vue({
  el: '#app',
  data: {
    upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
    kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
    pengirimanList: [
      { kode: "REG", nama: "Reguler (3-5 hari)" },
      { kode: "EXP", nama: "Ekspres (1-2 hari)" }
    ],
    paket: [
      { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116","EKMA4115"], harga: 120000 },
      { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201","FISIP4001"], harga: 140000 }
    ],
    stok: [
      {
        kode: "EKMA4116",
        judul: "Pengantar Manajemen",
        kategori: "MK Wajib",
        upbjj: "Jakarta",
        lokasiRak: "R1-A3",
        harga: 65000,
        qty: 28,
        safety: 20,
        catatanHTML: "<em>Edisi 2024, cetak ulang</em>"
      },
      {
        kode: "EKMA4115",
        judul: "Pengantar Akuntansi",
        kategori: "MK Wajib",
        upbjj: "Jakarta",
        lokasiRak: "R1-A4",
        harga: 60000,
        qty: 7,
        safety: 15,
        catatanHTML: "<strong>Cover baru</strong>"
      },
      {
        kode: "BIOL4201",
        judul: "Biologi Umum (Praktikum)",
        kategori: "Praktikum",
        upbjj: "Surabaya",
        lokasiRak: "R3-B2",
        harga: 80000,
        qty: 12,
        safety: 10,
        catatanHTML: "Butuh <u>pendingin</u> untuk kit basah"
      },
      {
        kode: "FISIP4001",
        judul: "Dasar-Dasar Sosiologi",
        kategori: "MK Pilihan",
        upbjj: "Makassar",
        lokasiRak: "R2-C1",
        harga: 55000,
        qty: 2,
        safety: 8,
        catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder"
      }
    ],
    // Filter states
    searchQuery: '',
    filterUPBJJ: '',
    filterKategori: '',
    filterStatus: '',
    // Form data
    formStok: {
      kode: '',
      judul: '',
      kategori: '',
      upbjj: '',
      lokasiRak: '',
      harga: 0,
      qty: 0,
      safety: 0,
      catatanHTML: ''
    },
    successMessage: '',
    validasiKode: ''
  },
  computed: {
    // Computed property untuk filter stok
    filteredStok() {
      let result = this.stok;
      
      // Filter berdasarkan search query (kode atau judul)
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        result = result.filter(item => 
          item.kode.toLowerCase().includes(query) || 
          item.judul.toLowerCase().includes(query)
        );
      }
      
      // Filter berdasarkan UPBJJ
      if (this.filterUPBJJ) {
        result = result.filter(item => item.upbjj === this.filterUPBJJ);
      }
      
      // Filter berdasarkan kategori
      if (this.filterKategori) {
        result = result.filter(item => item.kategori === this.filterKategori);
      }
      
      // Filter berdasarkan status stok
      if (this.filterStatus) {
        result = result.filter(item => {
          const status = this.getStokStatus(item);
          return status === this.filterStatus;
        });
      }
      
      return result;
    },
    
    // Computed property untuk statistik
    totalStok() {
      return this.stok.length;
    },
    
    stokAman() {
      return this.stok.filter(item => item.qty > item.safety).length;
    },
    
    stokMenipis() {
      return this.stok.filter(item => 
        item.qty <= item.safety && item.qty > item.safety * 0.5
      ).length;
    },
    
    stokKritis() {
      return this.stok.filter(item => item.qty <= item.safety * 0.5).length;
    },
    
    // Validasi form
    isFormValid() {
      return this.formStok.kode && 
             this.formStok.judul && 
             this.formStok.kategori && 
             this.formStok.upbjj && 
             this.formStok.lokasiRak && 
             this.formStok.harga > 0 && 
             this.formStok.qty >= 0 && 
             this.formStok.safety >= 0 &&
             !this.validasiKode;
    }
  },
  watch: {
    // Watcher 1: Monitor perubahan pada searchQuery
    searchQuery(newVal, oldVal) {
      console.log(`Pencarian berubah dari "${oldVal}" ke "${newVal}"`);
      console.log(`Hasil filter: ${this.filteredStok.length} item`);
    },
    
    // Watcher 2: Monitor perubahan pada form kode untuk validasi
    'formStok.kode'(newVal) {
      // Validasi kode tidak boleh duplikat
      const isDuplicate = this.stok.some(item => 
        item.kode.toLowerCase() === newVal.toLowerCase()
      );
      
      if (isDuplicate) {
        this.validasiKode = 'Kode bahan ajar sudah ada!';
      } else if (newVal && !/^[A-Z]{4}\d{4}$/.test(newVal)) {
        this.validasiKode = 'Format kode harus: 4 huruf kapital + 4 angka (contoh: EKMA4116)';
      } else {
        this.validasiKode = '';
      }
    },
    
    // Watcher 3: Monitor stok yang kritis
    stokKritis(newVal, oldVal) {
      if (newVal > oldVal) {
        console.warn(`⚠️ PERINGATAN: Stok kritis bertambah! Sekarang ada ${newVal} item kritis`);
      }
    }
  },
  methods: {
    // Method untuk format Rupiah
    formatRupiah(angka) {
      return 'Rp ' + angka.toLocaleString('id-ID');
    },
    
    // Method untuk mendapatkan status stok
    getStokStatus(item) {
      if (item.qty > item.safety) {
        return 'aman';
      } else if (item.qty <= item.safety && item.qty > item.safety * 0.5) {
        return 'menipis';
      } else {
        return 'kritis';
      }
    },
    
    // Method untuk mendapatkan text status
    getStatusText(item) {
      const status = this.getStokStatus(item);
      if (status === 'aman') return 'Stok Aman';
      if (status === 'menipis') return 'Stok Menipis';
      return 'Stok Kritis';
    },
    
    // Method untuk mendapatkan class badge status
    getStatusBadgeClass(item) {
      const status = this.getStokStatus(item);
      return {
        'badge': true,
        'badge-status': true,
        'badge-success': status === 'aman',
        'badge-warning': status === 'menipis',
        'badge-danger': status === 'kritis'
      };
    },
    
    // Method untuk mendapatkan class row
    getRowClass(item) {
      const status = this.getStokStatus(item);
      return {
        'row-warning': status === 'menipis',
        'row-danger': status === 'kritis'
      };
    },
    
    // Method untuk mendapatkan judul berdasarkan kode
    getJudulByKode(kode) {
      const item = this.stok.find(s => s.kode === kode);
      return item ? item.judul : 'Tidak ditemukan';
    },
    
    // Method untuk menghitung hemat paket
    hitungHemat(paket) {
      let totalHargaSatuan = 0;
      paket.isi.forEach(kode => {
        const item = this.stok.find(s => s.kode === kode);
        if (item) {
          totalHargaSatuan += item.harga;
        }
      });
      return totalHargaSatuan - paket.harga;
    },
    
    // Method untuk tambah stok
    tambahStok() {
      if (!this.isFormValid) {
        alert('Mohon lengkapi semua field yang wajib diisi!');
        return;
      }
      
      // Tambahkan ke array stok
      this.stok.push({
        kode: this.formStok.kode,
        judul: this.formStok.judul,
        kategori: this.formStok.kategori,
        upbjj: this.formStok.upbjj,
        lokasiRak: this.formStok.lokasiRak,
        harga: this.formStok.harga,
        qty: this.formStok.qty,
        safety: this.formStok.safety,
        catatanHTML: this.formStok.catatanHTML || '<em>Tidak ada catatan</em>'
      });
      
      this.successMessage = `✓ Berhasil menambahkan ${this.formStok.kode} - ${this.formStok.judul}`;
      
      // Reset form
      this.resetForm();
      
      // Hapus success message setelah 5 detik
      setTimeout(() => {
        this.successMessage = '';
      }, 5000);
    },
    
    // Method untuk reset form
    resetForm() {
      this.formStok = {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ''
      };
      this.validasiKode = '';
    }
  },
  mounted() {
    console.log('Vue App Stok Bahan Ajar berhasil dimuat!');
    console.log(`Total stok: ${this.totalStok} item`);
    console.log(`Stok aman: ${this.stokAman}, Menipis: ${this.stokMenipis}, Kritis: ${this.stokKritis}`);
  }
});
