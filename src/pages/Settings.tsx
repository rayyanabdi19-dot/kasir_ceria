import { useState, useEffect, useRef } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Store, Printer, CreditCard, Bell, Building2, QrCode, Upload, X, Image } from 'lucide-react';
import { toast } from 'sonner';

const Settings = () => {
  const [storeName, setStoreName] = useState('KasirPro');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [autoPrint, setAutoPrint] = useState(false);
  const [previewBeforePrint, setPreviewBeforePrint] = useState(true);
  const [lowStockNotification, setLowStockNotification] = useState(true);
  const [dailySummary, setDailySummary] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Payment settings
  const [enableTransfer, setEnableTransfer] = useState(true);
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [enableQris, setEnableQris] = useState(true);
  const [qrisName, setQrisName] = useState('');
  const [qrisMerchantId, setQrisMerchantId] = useState('');
  const [qrisImage, setQrisImage] = useState<string>('');
  const qrisFileRef = useRef<HTMLInputElement>(null);

  // Load saved settings on mount
  useEffect(() => {
    const saved = localStorage.getItem('pos_settings');
    if (saved) {
      const s = JSON.parse(saved);
      if (s.storeName) setStoreName(s.storeName);
      if (s.address) setAddress(s.address);
      if (s.phone) setPhone(s.phone);
      if (s.autoPrint !== undefined) setAutoPrint(s.autoPrint);
      if (s.previewBeforePrint !== undefined) setPreviewBeforePrint(s.previewBeforePrint);
      if (s.lowStockNotification !== undefined) setLowStockNotification(s.lowStockNotification);
      if (s.dailySummary !== undefined) setDailySummary(s.dailySummary);
      if (s.payment?.transfer) {
        setEnableTransfer(s.payment.transfer.enabled);
        setBankName(s.payment.transfer.bankName || '');
        setAccountNumber(s.payment.transfer.accountNumber || '');
        setAccountName(s.payment.transfer.accountName || '');
      }
      if (s.payment?.qris) {
        setEnableQris(s.payment.qris.enabled);
        setQrisName(s.payment.qris.qrisName || '');
        setQrisMerchantId(s.payment.qris.qrisMerchantId || '');
        setQrisImage(s.payment.qris.qrisImage || '');
      }
    }
  }, []);

  const handleQrisImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setQrisImage(ev.target?.result as string);
      toast.success('Gambar QRIS berhasil diunggah');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    setIsSaving(true);
    
    const settings = {
      storeName,
      address,
      phone,
      autoPrint,
      previewBeforePrint,
      lowStockNotification,
      dailySummary,
      payment: {
        transfer: {
          enabled: enableTransfer,
          bankName,
          accountNumber,
          accountName,
        },
        qris: {
          enabled: enableQris,
          qrisName,
          qrisMerchantId,
          qrisImage,
        },
      },
    };
    
    localStorage.setItem('pos_settings', JSON.stringify(settings));
    
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Pengaturan berhasil disimpan!');
    }, 500);
  };

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Pengaturan</h1>
        <p className="text-muted-foreground mt-1">Kelola preferensi dan konfigurasi sistem</p>
      </div>

      <div className="max-w-2xl space-y-8">
        {/* Store Settings */}
        <div className="bg-card rounded-xl border border-border/50 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Store className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Informasi Toko</h2>
              <p className="text-sm text-muted-foreground">Detail toko yang muncul di invoice</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="storeName">Nama Toko</Label>
              <Input 
                id="storeName" 
                value={storeName} 
                onChange={(e) => setStoreName(e.target.value)} 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Alamat</Label>
              <Input 
                id="address" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Masukkan alamat toko" 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Nomor Telepon</Label>
              <Input 
                id="phone" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Masukkan nomor telepon" 
              />
            </div>
          </div>
        </div>

        {/* Transfer Payment Settings */}
        <div className="bg-card rounded-xl border border-border/50 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Pembayaran Transfer Bank</h2>
              <p className="text-sm text-muted-foreground">Konfigurasi rekening untuk transfer</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Aktifkan Transfer Bank</p>
                <p className="text-sm text-muted-foreground">Terima pembayaran via transfer</p>
              </div>
              <Switch checked={enableTransfer} onCheckedChange={setEnableTransfer} />
            </div>
            
            {enableTransfer && (
              <>
                <Separator />
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bankName">Nama Bank</Label>
                    <Input 
                      id="bankName" 
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="Contoh: BCA, Mandiri, BNI" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accountNumber">Nomor Rekening</Label>
                    <Input 
                      id="accountNumber" 
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="Masukkan nomor rekening" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accountName">Nama Pemilik Rekening</Label>
                    <Input 
                      id="accountName" 
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder="Nama sesuai rekening" 
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* QRIS Payment Settings */}
        <div className="bg-card rounded-xl border border-border/50 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <QrCode className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Pembayaran QRIS</h2>
              <p className="text-sm text-muted-foreground">Konfigurasi QRIS untuk pembayaran digital</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Aktifkan QRIS</p>
                <p className="text-sm text-muted-foreground">Terima pembayaran via QRIS</p>
              </div>
              <Switch checked={enableQris} onCheckedChange={setEnableQris} />
            </div>
            
            {enableQris && (
              <>
                <Separator />
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="qrisName">Nama Merchant QRIS</Label>
                    <Input 
                      id="qrisName" 
                      value={qrisName}
                      onChange={(e) => setQrisName(e.target.value)}
                      placeholder="Nama yang tampil di QRIS" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="qrisMerchantId">Merchant ID</Label>
                    <Input 
                      id="qrisMerchantId" 
                      value={qrisMerchantId}
                      onChange={(e) => setQrisMerchantId(e.target.value)}
                      placeholder="ID Merchant dari provider QRIS" 
                    />
                  </div>
                  {/* QRIS Image Upload */}
                  <div className="space-y-2">
                    <Label>Gambar QRIS Statis</Label>
                    <input
                      ref={qrisFileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleQrisImageUpload}
                    />
                    {qrisImage ? (
                      <div className="relative w-48 mx-auto">
                        <img src={qrisImage} alt="QRIS" className="w-full rounded-lg border border-border" />
                        <button
                          onClick={() => setQrisImage('')}
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => qrisFileRef.current?.click()}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Gambar QRIS
                      </Button>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Upload gambar QR Code QRIS statis Anda. Gambar ini akan ditampilkan saat pelanggan memilih pembayaran QRIS.
                    </p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs text-muted-foreground">
                      💡 Untuk integrasi QRIS dinamis, hubungkan dengan Lovable Cloud dan provider pembayaran seperti Midtrans atau Xendit.
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Printer Settings */}
        <div className="bg-card rounded-xl border border-border/50 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Printer className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Pengaturan Printer</h2>
              <p className="text-sm text-muted-foreground">Konfigurasi printer untuk mencetak struk</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Cetak Otomatis</p>
                <p className="text-sm text-muted-foreground">Cetak struk secara otomatis setelah transaksi</p>
              </div>
              <Switch checked={autoPrint} onCheckedChange={setAutoPrint} />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Preview Sebelum Cetak</p>
                <p className="text-sm text-muted-foreground">Tampilkan preview struk sebelum mencetak</p>
              </div>
              <Switch checked={previewBeforePrint} onCheckedChange={setPreviewBeforePrint} />
            </div>
          </div>
        </div>

        {/* Cloud Integration */}
        <div className="bg-card rounded-xl border border-border/50 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Integrasi Pembayaran Digital</h2>
              <p className="text-sm text-muted-foreground">Hubungkan dengan gateway pembayaran</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground text-center">
                Untuk mengaktifkan integrasi pembayaran digital otomatis (QRIS dinamis, e-wallet), silakan hubungkan dengan Lovable Cloud.
              </p>
              <Button className="w-full mt-4 gradient-primary text-primary-foreground">
                Hubungkan Cloud
              </Button>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-card rounded-xl border border-border/50 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Notifikasi</h2>
              <p className="text-sm text-muted-foreground">Atur preferensi notifikasi</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Notifikasi Stok Rendah</p>
                <p className="text-sm text-muted-foreground">Terima notifikasi saat stok menipis</p>
              </div>
              <Switch checked={lowStockNotification} onCheckedChange={setLowStockNotification} />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Ringkasan Harian</p>
                <p className="text-sm text-muted-foreground">Kirim ringkasan penjualan harian</p>
              </div>
              <Switch checked={dailySummary} onCheckedChange={setDailySummary} />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <Button 
          onClick={handleSave}
          disabled={isSaving}
          className="w-full gradient-primary text-primary-foreground h-12"
        >
          {isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </Button>
      </div>
    </MainLayout>
  );
};

export default Settings;
