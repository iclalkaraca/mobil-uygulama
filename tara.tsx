import { Ionicons } from '@expo/vector-icons';
import {
  barkodaGoreUrunBul,
  urunEkle,
  urunGuncelle,
  uruneStokEkle,
  StoredProduct,
} from '@/services/productService';
import { satişiTamamla, SaleItem } from '@/services/salesService';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CATEGORIES = ['Gıda', 'İçecek', 'Meyve & Sebze', 'Süt Ürünleri', 'Et & Şarküteri', 'Atıştırmalık', 'Temizlik', 'Kişisel Bakım', 'Unlu Mamuller', 'Dondurulmuş Gıda', 'Ev & Yaşam', 'Diğer'];

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8EDF1' },
  permissionScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8EDF1', paddingHorizontal: 32 },
  permissionTitle: { color: '#5D3746', fontSize: 20, fontWeight: '800', marginTop: 14 },
  permissionText: { color: '#9A7A86', textAlign: 'center', lineHeight: 20, marginTop: 8 },
  permissionButton: { backgroundColor: '#C97896', borderRadius: 14, paddingHorizontal: 24, height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  permissionButtonText: { color: '#FFFFFF', fontWeight: '700' },
  content: { paddingHorizontal: 18 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  headerIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#C97896', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#5D3746', fontSize: 23, fontWeight: '800' },
  subtitle: { color: '#9A7A86', fontSize: 13, marginTop: 2 },
  cameraCard: { height: 270, borderRadius: 24, overflow: 'hidden', backgroundColor: '#D9CFD3' },
  camera: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  scanFrame: { width: '72%', height: 150, overflow: 'hidden' },
  scanLine: { position: 'absolute', left: 8, right: 8, height: 2, backgroundColor: '#F2C4D2', top: 10 },
  corner: { position: 'absolute', width: 30, height: 30, borderColor: '#F2C4D2' },
  topLeft: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 10 },
  topRight: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 10 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 10 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 10 },
  rescanButton: { height: 50, borderRadius: 15, backgroundColor: '#C97896', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 14 },
  saleButton: { height: 50, borderRadius: 15, backgroundColor: '#A85B78', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 },
  rescanText: { color: '#FFFFFF', fontWeight: '700' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(93,55,70,0.35)', justifyContent: 'flex-end', paddingBottom: 106 },
  popup: { maxHeight: '82%', backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 24 },
  popupScroll: { flexGrow: 0 },
  keyboardView: { maxHeight: '100%' },
  popupHandle: { width: 42, height: 4, borderRadius: 2, backgroundColor: '#DCCBD1', alignSelf: 'center', marginBottom: 10 },
  popupTitle: { color: '#5D3746', fontSize: 20, fontWeight: '800', textAlign: 'center' },
  barcodeLabel: { color: '#684550', fontSize: 12, fontWeight: '700', marginTop: 14 },
  readOnlyBarcode: { height: 42, borderRadius: 12, backgroundColor: '#F5EEF0', alignItems: 'center', justifyContent: 'center', marginTop: 5 },
  barcodeText: { color: '#503841', fontWeight: '700' },
  fieldLabel: { color: '#684550', fontSize: 12, fontWeight: '700', marginTop: 10, marginBottom: 5 },
  popupInput: { height: 44, borderRadius: 12, borderWidth: 1, borderColor: '#E8CDD6', backgroundColor: '#FFF8FA', paddingHorizontal: 12, color: '#503841' },
  unitRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  unitButton: { flex: 1, height: 40, borderRadius: 12, borderWidth: 1, borderColor: '#E8CDD6', alignItems: 'center', justifyContent: 'center' },
  unitButtonActive: { backgroundColor: '#F2DCE4', borderColor: '#C97896' },
  unitText: { color: '#9A7A86', fontWeight: '700' },
  unitTextActive: { color: '#A85B78' },
  categorySelect: { height: 44, borderRadius: 12, borderWidth: 1, borderColor: '#E8CDD6', backgroundColor: '#FFF8FA', paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  categorySelectText: { color: '#503841', flex: 1 },
  categorySelectPlaceholder: { color: '#B7A5AC' },
  categoryModalBackdrop: { flex: 1, backgroundColor: 'rgba(93,55,70,0.35)', justifyContent: 'flex-end', paddingBottom: 106 },
  categoryModal: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, marginHorizontal: 18, maxHeight: '55%', elevation: 20, zIndex: 30 },
  categoryModalTitle: { color: '#5D3746', fontSize: 17, fontWeight: '800', marginBottom: 8 },
  categoryOption: { height: 44, borderRadius: 12, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  categoryOptionActive: { backgroundColor: '#F8EDF1' },
  categoryOptionText: { color: '#503841' },
  categoryOptionTextActive: { color: '#A85B78', fontWeight: '700' },
  popupActions: { flexDirection: 'row', gap: 8, marginTop: 14 },
  popupButton: { height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  primaryPopup: { flex: 1, backgroundColor: '#C97896' },
  primaryPopupText: { color: '#FFFFFF', fontWeight: '700' },
  secondaryPopup: { flex: 1, backgroundColor: '#F2DCE4' },
  secondaryPopupText: { color: '#A85B78', fontWeight: '700' },
  existingName: { color: '#503841', fontSize: 18, fontWeight: '800', marginTop: 14 },
  existingDetail: { color: '#9A7A86', fontSize: 13, marginTop: 5 },
  message: { color: '#A84D61', fontSize: 12, textAlign: 'center', marginTop: 10 },
  saleModalBackdrop: { flex: 1, backgroundColor: 'rgba(93,55,70,0.35)', justifyContent: 'flex-end', paddingBottom: 106 },
  salePopup: { maxHeight: '78%', backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingBottom: 24 },
  saleRow: { borderBottomWidth: 1, borderBottomColor: '#F1E5E9', paddingVertical: 10 },
  saleName: { color: '#503841', fontWeight: '700', marginBottom: 6 },
  saleFields: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  saleInput: { flex: 1, height: 40, borderRadius: 10, borderWidth: 1, borderColor: '#E8CDD6', paddingHorizontal: 8, color: '#503841' },
  saleUnit: { color: '#9A7A86', width: 38 },
});

export default function QRBarkod() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [barcode, setBarcode] = useState('');
  const [popupVisible, setPopupVisible] = useState(false);
  const [existingProduct, setExistingProduct] = useState<StoredProduct | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [ad, setAd] = useState('');
  const [stok, setStok] = useState('');
  const [birim, setBirim] = useState<'Adet' | 'Kg'>('Adet');
  const [fiyat, setFiyat] = useState('');
  const [kategori, setKategori] = useState('');
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [stokEklenen, setStokEklenen] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [saleMode, setSaleMode] = useState(false);
  const [saleVisible, setSaleVisible] = useState(false);
  const [saleItems, setSaleItems] = useState<(SaleItem & { birim: 'Adet' | 'Kg' })[]>([]);
  const [saleMessage, setSaleMessage] = useState('');
  const popupScrollRef = useRef<ScrollViewInstance>(null);
  const insets = useSafeAreaInsets();
  const scanY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(scanY, { toValue: 118, duration: 1500, useNativeDriver: true }),
        Animated.timing(scanY, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [scanY]);

  if (!permission) return <View style={styles.screen} />;

  if (!permission.granted) {
    return (
      <View style={[styles.permissionScreen, { paddingTop: insets.top }]}>
        <Ionicons name="camera-outline" size={48} color="#A85B78" />
        <Text style={styles.permissionTitle}>Kamera izni gerekiyor</Text>
        <Text style={styles.permissionText}>QR veya barkod okutmak için kameraya erişime izin verin.</Text>
        <Pressable style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>İzin Ver</Text>
        </Pressable>
      </View>
    );
  }


  const resetScan = () => {
    setScanned(false);
    setBarcode('');
    setPopupVisible(false);
    setExistingProduct(null);
    setMessage('');
    setEditMode(false);
  };

  const handleScan = async (data: string) => {
    if (scanned) return;
    setScanned(true);
    setBarcode(data);
    if (saleMode) {
      try {
        const found = await barkodaGoreUrunBul(data);
        if (!found) {
          setSaleMessage('Bu barkoda ait ürün bulunamadı.');
          setSaleVisible(true);
          return;
        }
        setSaleItems((items) => {
          const existing = items.find((item) => item.productId === found.id);
          if (existing) {
            return items.map((item) =>
              item.productId === found.id ? { ...item, quantity: item.quantity + 1 } : item,
            );
          }
          return [...items, { productId: found.id, ad: found.ad, quantity: 1, salePrice: found.fiyat, birim: found.birim }];
        });
        setSaleVisible(true);
      } catch {
        setSaleMessage('Ürün bulunamadı.');
        setSaleVisible(true);
      }
      return;
    }
    setLoading(true);
    try {
      const found = await barkodaGoreUrunBul(data);
      setExistingProduct(found);
      setAd(found?.ad ?? '');
      setStok(found ? String(found.stok) : '');
      setBirim(found?.birim ?? 'Adet');
      setFiyat(found ? String(found.fiyat) : '');
      setKategori(found?.kategori ?? '');
      setStokEklenen('');
      setEditMode(false);
      setPopupVisible(true);
    } catch {
      setMessage('Ürün bilgileri alınamadı.');
      setPopupVisible(true);
    } finally {
      setLoading(false);
    }
  };

  const validateNew = () => {
    if (!ad.trim() || !stok.trim() || !fiyat.trim() || !kategori) {
      setMessage('Ürün adı, stok, fiyat ve kategori alanlarını doldurun.');
      return null;
    }
    const stokNumber = Number(stok);
    const fiyatNumber = Number(fiyat);
    if (!Number.isFinite(stokNumber) || stokNumber < 0 || !Number.isFinite(fiyatNumber) || fiyatNumber < 0) {
      setMessage('Stok ve fiyat geçerli sayılar olmalıdır.');
      return null;
    }
    return { ad: ad.trim(), stok: stokNumber, fiyat: fiyatNumber, kategori, birim, minimumStok: 0, barkod: barcode };
  };

  const addProduct = async () => {
    const product = validateNew();
    if (!product) return;
    setLoading(true);
    setMessage('');
    try {
      await urunEkle(product);
      setMessage('Ürün başarıyla eklendi.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Ürün eklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const addStock = async () => {
    if (!existingProduct) return;
    const amount = Number(stokEklenen);
    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage('Eklenilecek stok geçerli ve sıfırdan büyük olmalıdır.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      await uruneStokEkle(existingProduct.id, amount);
      setExistingProduct({ ...existingProduct, stok: existingProduct.stok + amount });
      setStok(String(existingProduct.stok + amount));
      setMessage('Stok başarıyla eklendi.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Stok eklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const saveEdit = async () => {
    if (!existingProduct) return;
    const product = validateNew();
    if (!product) return;
    setLoading(true);
    setMessage('');
    try {
      await urunGuncelle(existingProduct.id, { ...product, minimumStok: existingProduct.minimumStok });
      setExistingProduct({ ...existingProduct, ...product });
      setEditMode(false);
      setMessage('Ürün bilgileri güncellendi.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Ürün güncellenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const startSale = () => {
    setSaleMode(true);
    setSaleItems([]);
    setSaleVisible(false);
    setSaleMessage('');
    setScanned(false);
  };

  const updateSaleItem = (productId: string, field: 'quantity' | 'salePrice', value: string) => {
    const number = Number(value);
    setSaleItems((items) => items.map((item) =>
      item.productId === productId ? { ...item, [field]: Number.isFinite(number) ? number : 0 } : item,
    ));
  };

  const completeSale = async () => {
    if (!saleItems.length) {
      setSaleMessage('Satış listesi boş.');
      return;
    }
    if (saleItems.some((item) => item.quantity <= 0 || item.salePrice < 0)) {
      setSaleMessage('Miktar ve satış fiyatı geçerli olmalıdır.');
      return;
    }
    setLoading(true);
    setSaleMessage('');
    try {
      await satişiTamamla(saleItems);
      setSaleMessage('Satış tamamlandı.');
      setSaleItems([]);
    } catch (error) {
      setSaleMessage(error instanceof Error ? error.message : 'Satış tamamlanamadı.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: 118 }]}>
        <View style={styles.header}>
          <View style={styles.headerIcon}><Ionicons name="qr-code-outline" size={25} color="#FFFFFF" /></View>
          <View><Text style={styles.title}>QR / Barkod Okut</Text><Text style={styles.subtitle}>Ürünü kare içine yerleştirin</Text></View>
        </View>
        <View style={styles.cameraCard}>
          <CameraView
            style={styles.camera}
            facing="back"
            active={!scanned}
            barcodeScannerSettings={{ barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a'] }}
            onBarcodeScanned={scanned ? undefined : ({ data }) => { void handleScan(data); }}
          />
          <View style={styles.overlay} pointerEvents="none">
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.topLeft]} /><View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} /><View style={[styles.corner, styles.bottomRight]} />
              <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanY }] }]} />
            </View>
          </View>
        </View>
        <Pressable style={styles.rescanButton} onPress={resetScan}>
          <Ionicons name="scan-outline" size={21} color="#FFFFFF" />
          <Text style={styles.rescanText}>Tekrar Tara</Text>
        </Pressable>
        <Pressable style={styles.saleButton} onPress={startSale}>
          <Ionicons name="cart-outline" size={21} color="#FFFFFF" />
          <Text style={styles.rescanText}>Satış Yap</Text>
        </Pressable>
      </ScrollView>

      <Modal visible={saleVisible} transparent animationType="fade" onRequestClose={() => setSaleVisible(false)}>
        <View style={styles.saleModalBackdrop}>
          <View style={styles.salePopup}>
            <View style={styles.popupHandle} />
            <Text style={styles.popupTitle}>Satış Listesi</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {saleItems.map((item) => (
                <View key={item.productId} style={styles.saleRow}>
                  <Text style={styles.saleName}>{item.ad}</Text>
                  <View style={styles.saleFields}>
                    <TextInput
                      style={styles.saleInput}
                      keyboardType="numeric"
                      value={String(item.quantity)}
                      onChangeText={(value) => updateSaleItem(item.productId, 'quantity', value)}
                    />
                    <Text style={styles.saleUnit}>{item.birim}</Text>
                    <TextInput
                      style={styles.saleInput}
                      keyboardType="numeric"
                      value={String(item.salePrice)}
                      onChangeText={(value) => updateSaleItem(item.productId, 'salePrice', value)}
                    />
                  </View>
                </View>
              ))}
            </ScrollView>
            {!!saleMessage && <Text style={styles.message}>{saleMessage}</Text>}
            <Pressable
              style={styles.rescanButton}
              onPress={() => {
                setSaleVisible(false);
                setScanned(false);
              }}>
              <Ionicons name="barcode-outline" size={21} color="#FFFFFF" />
              <Text style={styles.rescanText}>Yeni Ürün Tara</Text>
            </Pressable>
            <Pressable style={[styles.rescanButton, { marginTop: 8 }]} onPress={completeSale} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.rescanText}>Satışı Tamamla</Text>}
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={popupVisible} transparent animationType="fade" onRequestClose={() => setPopupVisible(false)}>
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            style={styles.keyboardView}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.popup}>
            <ScrollView
              ref={popupScrollRef}
              style={styles.popupScroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets>
            <View style={styles.popupHandle} />
            <Text style={styles.popupTitle}>{existingProduct ? 'Kayıtlı Ürün' : 'Yeni Barkod'}</Text>
            <Text style={styles.barcodeLabel}>Barkod</Text>
            <View style={styles.readOnlyBarcode}><Text style={styles.barcodeText}>{barcode}</Text></View>
            {loading && <ActivityIndicator color="#C97896" style={{ marginVertical: 8 }} />}

            {existingProduct && !editMode ? (
              <>
                <Text style={styles.existingName}>{existingProduct.ad}</Text>
                <Text style={styles.existingDetail}>{existingProduct.kategori} • {existingProduct.stok} {existingProduct.birim}</Text>
                <Text style={styles.existingDetail}>Fiyat: {existingProduct.fiyat} TL</Text>
                <Text style={styles.fieldLabel}>Eklemek istediğiniz stok</Text>
                <TextInput
                  style={styles.popupInput}
                  keyboardType="numeric"
                  value={stokEklenen}
                  onChangeText={setStokEklenen}
                  placeholder="0"
                  placeholderTextColor="#B7A5AC"
                  onFocus={() => setTimeout(() => popupScrollRef.current?.scrollToEnd({ animated: true }), 100)}
                />
                <View style={styles.popupActions}>
                  <Pressable style={[styles.popupButton, styles.primaryPopup]} onPress={addStock}>
                    <Text style={styles.primaryPopupText}>Stok Ekle</Text>
                  </Pressable>
                  <Pressable style={[styles.popupButton, styles.secondaryPopup]} onPress={() => setEditMode(true)}>
                    <Text style={styles.secondaryPopupText}>Düzenle</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.fieldLabel}>Ürün Adı</Text>
                <TextInput
                  style={styles.popupInput}
                  value={ad}
                  onChangeText={setAd}
                  onFocus={() => setTimeout(() => popupScrollRef.current?.scrollTo({ y: 0, animated: true }), 100)}
                />
                <Text style={styles.fieldLabel}>Stok Miktarı</Text>
                <TextInput
                  style={styles.popupInput}
                  keyboardType="numeric"
                  value={stok}
                  onChangeText={setStok}
                  onFocus={() => setTimeout(() => popupScrollRef.current?.scrollTo({ y: 90, animated: true }), 100)}
                />
                <View style={styles.unitRow}>{(['Adet', 'Kg'] as const).map((unit) => (
                  <Pressable key={unit} style={[styles.unitButton, birim === unit && styles.unitButtonActive]} onPress={() => setBirim(unit)}>
                    <Text style={[styles.unitText, birim === unit && styles.unitTextActive]}>{unit}</Text>
                  </Pressable>
                ))}</View>
                <Text style={styles.fieldLabel}>Fiyat</Text>
                <TextInput
                  style={styles.popupInput}
                  keyboardType="numeric"
                  value={fiyat}
                  onChangeText={setFiyat}
                  onFocus={() => setTimeout(() => popupScrollRef.current?.scrollToEnd({ animated: true }), 100)}
                />
                <Text style={styles.fieldLabel}>Kategori</Text>
                <Pressable style={styles.categorySelect} onPress={() => setCategoryModalVisible(true)}>
                  <Text style={[styles.categorySelectText, !kategori && styles.categorySelectPlaceholder]}>
                    {kategori || 'Kategori seçin'}
                  </Text>
                  <Ionicons name="chevron-down-outline" size={19} color="#A85B78" />
                </Pressable>
                {existingProduct ? (
                  <Pressable style={[styles.popupButton, styles.primaryPopup]} onPress={saveEdit}>
                    <Text style={styles.primaryPopupText}>Kaydet</Text>
                  </Pressable>
                ) : (
                  <Pressable style={[styles.popupButton, styles.primaryPopup]} onPress={addProduct}>
                    <Text style={styles.primaryPopupText}>Ürünü Ekle</Text>
                  </Pressable>
                )}
              </>
            )}
            {!!message && <Text style={styles.message}>{message}</Text>}
            </ScrollView>
          </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
      <Modal
        visible={categoryModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCategoryModalVisible(false)}>
        <Pressable style={styles.categoryModalBackdrop} onPress={() => setCategoryModalVisible(false)}>
          <Pressable style={styles.categoryModal} onPress={() => undefined}>
            <Text style={styles.categoryModalTitle}>Kategori Seçin</Text>
            <ScrollView>
              {CATEGORIES.map((item) => (
                <Pressable
                  key={item}
                  style={[styles.categoryOption, kategori === item && styles.categoryOptionActive]}
                  onPress={() => {
                    setKategori(item);
                    setCategoryModalVisible(false);
                  }}>
                  <Text style={[styles.categoryOptionText, kategori === item && styles.categoryOptionTextActive]}>{item}</Text>
                  {kategori === item && <Ionicons name="checkmark" size={20} color="#A85B78" />}
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
