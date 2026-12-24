import { Ionicons } from '@expo/vector-icons';
import { auth } from '@/firebase/firebase';
import { urunGuncelle, urunSil, urunleriDinle, StoredProduct } from '@/services/productService';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CATEGORIES = ['Gıda', 'İçecek', 'Meyve & Sebze', 'Süt Ürünleri', 'Et & Şarküteri', 'Atıştırmalık', 'Temizlik', 'Kişisel Bakım', 'Unlu Mamuller', 'Dondurulmuş Gıda', 'Ev & Yaşam', 'Diğer'];

export default function UrunListesi() {
  const insets = useSafeAreaInsets();
  const [products, setProducts] = useState<StoredProduct[]>([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<StoredProduct | null>(null);
  const [deleting, setDeleting] = useState<StoredProduct | null>(null);
  const [ad, setAd] = useState('');
  const [stok, setStok] = useState('');
  const [birim, setBirim] = useState<'Adet' | 'Kg'>('Adet');
  const [fiyat, setFiyat] = useState('');
  const [alisFiyati, setAlisFiyati] = useState('');
  const [kategori, setKategori] = useState('');
  const [kdvOrani, setKdvOrani] = useState('');
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const openEdit = (product: StoredProduct) => {
    setEditing(product);
    setAd(product.ad);
    setStok(String(product.stok));
    setBirim(product.birim);
    setFiyat(String(product.fiyat));
    setAlisFiyati(String(product.alisFiyati ?? 0));
    setKategori(product.kategori);
    setKdvOrani(String(product.kdvOrani ?? 20));
    setMessage('');
  };

  const saveEdit = async () => {
    if (!editing) return;
    const stokNumber = Number(stok);
    const fiyatNumber = Number(fiyat);
    if (!ad.trim() || !kategori || !stok.trim() || !fiyat.trim() || !alisFiyati.trim() || !kdvOrani.trim() ||
      !Number.isFinite(stokNumber) || stokNumber < 0 ||
      !Number.isFinite(fiyatNumber) || fiyatNumber < 0 ||
      !Number.isFinite(Number(alisFiyati)) || Number(alisFiyati) < 0 ||
      !Number.isFinite(Number(kdvOrani)) || Number(kdvOrani) < 0) {
      setMessage('Tüm alanları geçerli şekilde doldurun.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      await urunGuncelle(editing.id, {
        ad: ad.trim(),
        stok: stokNumber,
        birim,
        fiyat: fiyatNumber,
        alisFiyati: Number(alisFiyati),
        kategori,
        kdvOrani: Number(kdvOrani),
        minimumStok: editing.minimumStok,
        ...(editing.barkod ? { barkod: editing.barkod } : {}),
      });
      setEditing(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Ürün güncellenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setLoading(true);
    setMessage('');
    try {
      await urunSil(deleting.id);
      setDeleting(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Ürün silinemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let unsubscribeProducts = () => {};
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeProducts();
      setProducts([]);
      if (user) unsubscribeProducts = urunleriDinle(setProducts, user.uid);
    });
    return () => {
      unsubscribeProducts();
      unsubscribeAuth();
    };
  }, []);

  const filtered = useMemo(
    () => products.filter((product) =>
      `${product.ad} ${product.kategori}`.toLocaleLowerCase('tr-TR').includes(search.toLocaleLowerCase('tr-TR'))),
    [products, search],
  );

  return (
    <View style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: 118 }]}>
        <View style={styles.header}>
          <View style={styles.headerIcon}><Ionicons name="cube-outline" size={25} color="#FFFFFF" /></View>
          <View>
            <Text style={styles.title}>Ürünler</Text>
            <Text style={styles.subtitle}>{products.length} ürün listelendi</Text>
          </View>
        </View>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={21} color="#A85B78" />
          <TextInput style={styles.searchInput} placeholder="Ürün ara" placeholderTextColor="#B7A5AC" value={search} onChangeText={setSearch} />
          <Ionicons name="options-outline" size={21} color="#A85B78" />
        </View>
        {filtered.map((product) => {
          const status = product.stok <= 0 ? 'Tükendi' : product.stok <= product.minimumStok ? 'Düşük Stok' : 'Stokta';
          const color = status === 'Stokta' ? '#6D9F7E' : status === 'Düşük Stok' ? '#C17B92' : '#A46A70';
          return (
            <View key={product.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.productIcon}><Ionicons name="cube-outline" size={24} color="#A85B78" /></View>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.ad}</Text>
                  <Text style={styles.category}>{product.kategori}</Text>
                </View>
                <View style={styles.actions}>
                  <Pressable style={styles.iconButton} onPress={() => openEdit(product)}><Ionicons name="create-outline" size={19} color="#A85B78" /></Pressable>
                  <Pressable style={styles.iconButton} onPress={() => { setDeleting(product); setMessage(''); }}><Ionicons name="trash-outline" size={19} color="#B55265" /></Pressable>
                </View>
              </View>
              <View style={styles.divider} />
              <View style={styles.details}>
                <View style={styles.detailItem}><Text style={styles.detailLabel}>Stok</Text><Text style={styles.detailValue}>{product.stok} {product.birim}</Text></View>
                <View style={styles.detailItem}><Text style={styles.detailLabel}>Fiyat</Text><Text style={styles.detailValue}>{product.fiyat} TL</Text></View>
                <View style={styles.detailItem}><Text style={styles.detailLabel}>KDV</Text><Text style={styles.detailValue}>%{product.kdvOrani ?? 20}</Text></View>
                <View style={[styles.status, { backgroundColor: `${color}20` }]}>
                  <View style={[styles.statusDot, { backgroundColor: color }]} />
                  <Text style={[styles.statusText, { color }]}>{status}</Text>
                </View>
              </View>
            </View>
          );
        })}
        {!filtered.length && <Text style={styles.emptyText}>Gösterilecek ürün bulunmuyor</Text>}
      </ScrollView>

      <Modal visible={!!editing} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
            <View style={styles.popup}>
              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <View style={styles.popupHandle} />
                <Text style={styles.popupTitle}>Ürünü Düzenle</Text>
                <Text style={styles.fieldLabel}>Ürün Adı</Text>
                <TextInput style={styles.popupInput} value={ad} onChangeText={setAd} />
                <Text style={styles.fieldLabel}>Stok Miktarı</Text>
                <TextInput style={styles.popupInput} keyboardType="numeric" value={stok} onChangeText={setStok} />
                <View style={styles.unitRow}>{(['Adet', 'Kg'] as const).map((unit) => (
                  <Pressable key={unit} style={[styles.unitButton, birim === unit && styles.unitButtonActive]} onPress={() => setBirim(unit)}>
                    <Text style={[styles.unitText, birim === unit && styles.unitTextActive]}>{unit}</Text>
                  </Pressable>
                ))}</View>
                <Text style={styles.fieldLabel}>Fiyat</Text>
                <TextInput style={styles.popupInput} keyboardType="numeric" value={fiyat} onChangeText={setFiyat} />
                <Text style={styles.fieldLabel}>Alış Fiyatı</Text>
                <TextInput style={styles.popupInput} keyboardType="numeric" value={alisFiyati} onChangeText={setAlisFiyati} />
                <Text style={styles.fieldLabel}>KDV Oranı (%)</Text>
                <TextInput style={styles.popupInput} keyboardType="numeric" value={kdvOrani} onChangeText={setKdvOrani} />
                <Text style={styles.fieldLabel}>Kategori</Text>
                <Pressable style={styles.categorySelect} onPress={() => setCategoryModalVisible(true)}>
                  <Text style={styles.categorySelectText}>{kategori}</Text>
                  <Ionicons name="chevron-down-outline" size={19} color="#A85B78" />
                </Pressable>
                {!!message && <Text style={styles.message}>{message}</Text>}
                <View style={styles.popupActions}>
                  <Pressable style={[styles.popupButton, styles.secondaryPopup]} onPress={() => setEditing(null)} disabled={loading}>
                    <Text style={styles.secondaryPopupText}>İptal</Text>
                  </Pressable>
                  <Pressable style={[styles.popupButton, styles.primaryPopup]} onPress={saveEdit} disabled={loading}>
                    {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryPopupText}>Kaydet</Text>}
                  </Pressable>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal visible={!!deleting} transparent animationType="fade" onRequestClose={() => setDeleting(null)}>
        <View style={styles.confirmBackdrop}>
          <View style={styles.confirmPopup}>
            <Ionicons name="trash-outline" size={34} color="#B55265" />
            <Text style={styles.confirmTitle}>Ürünü Sil?</Text>
            <Text style={styles.confirmText}>{deleting?.ad} ürününü silmek istediğinize emin misiniz?</Text>
            {!!message && <Text style={styles.message}>{message}</Text>}
            <View style={styles.popupActions}>
              <Pressable style={[styles.popupButton, styles.secondaryPopup]} onPress={() => setDeleting(null)} disabled={loading}>
                <Text style={styles.secondaryPopupText}>İptal</Text>
              </Pressable>
              <Pressable style={[styles.popupButton, styles.deletePopup]} onPress={confirmDelete} disabled={loading}>
                {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryPopupText}>Sil</Text>}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={categoryModalVisible} transparent animationType="fade" onRequestClose={() => setCategoryModalVisible(false)}>
        <Pressable style={styles.categoryBackdrop} onPress={() => setCategoryModalVisible(false)}>
          <Pressable style={styles.categoryModal} onPress={() => undefined}>
            <Text style={styles.categoryModalTitle}>Kategori Seçin</Text>
            <ScrollView>
              {CATEGORIES.map((item) => (
                <Pressable key={item} style={[styles.categoryOption, kategori === item && styles.categoryOptionActive]} onPress={() => { setKategori(item); setCategoryModalVisible(false); }}>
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8EDF1' },
  content: { paddingHorizontal: 18 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  headerIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#C97896' },
  title: { color: '#5D3746', fontSize: 24, fontWeight: '800' },
  subtitle: { color: '#9A7A86', fontSize: 13, marginTop: 2 },
  searchBox: { height: 52, borderRadius: 16, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, marginBottom: 14 },
  searchInput: { flex: 1, height: '100%', color: '#503841', marginHorizontal: 9 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 14, marginBottom: 12 },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  productIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#F5DEE6', alignItems: 'center', justifyContent: 'center' },
  productInfo: { flex: 1, marginHorizontal: 10 },
  productName: { color: '#503841', fontSize: 16, fontWeight: '800' },
  category: { color: '#9A7A86', fontSize: 12, marginTop: 3 },
  actions: { flexDirection: 'row', gap: 6 },
  iconButton: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#FFF5F8', alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, backgroundColor: '#F1E5E9', marginVertical: 12 },
  details: { flexDirection: 'row', alignItems: 'center' },
  detailItem: { width: 66 },
  detailLabel: { color: '#A58B94', fontSize: 11 },
  detailValue: { color: '#503841', fontSize: 14, fontWeight: '700', marginTop: 2 },
  status: { marginLeft: 'auto', height: 28, borderRadius: 14, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center' },
  statusDot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  statusText: { fontSize: 11, fontWeight: '700' },
  emptyText: { color: '#9A7A86', textAlign: 'center', marginTop: 24 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(93,55,70,0.35)', justifyContent: 'flex-end', paddingBottom: 106 },
  keyboardView: { maxHeight: '100%' },
  popup: { maxHeight: '82%', backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 24 },
  popupHandle: { width: 42, height: 4, borderRadius: 2, backgroundColor: '#DCCBD1', alignSelf: 'center', marginBottom: 10 },
  popupTitle: { color: '#5D3746', fontSize: 20, fontWeight: '800', textAlign: 'center', marginBottom: 6 },
  fieldLabel: { color: '#684550', fontSize: 12, fontWeight: '700', marginTop: 10, marginBottom: 5 },
  popupInput: { height: 44, borderRadius: 12, borderWidth: 1, borderColor: '#E8CDD6', backgroundColor: '#FFF8FA', paddingHorizontal: 12, color: '#503841' },
  unitRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  unitButton: { flex: 1, height: 40, borderRadius: 12, borderWidth: 1, borderColor: '#E8CDD6', alignItems: 'center', justifyContent: 'center' },
  unitButtonActive: { backgroundColor: '#F2DCE4', borderColor: '#C97896' },
  unitText: { color: '#9A7A86', fontWeight: '700' },
  unitTextActive: { color: '#A85B78' },
  categorySelect: { height: 44, borderRadius: 12, borderWidth: 1, borderColor: '#E8CDD6', backgroundColor: '#FFF8FA', paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center' },
  categorySelectText: { color: '#503841', flex: 1 },
  popupActions: { flexDirection: 'row', gap: 8, marginTop: 14 },
  popupButton: { flex: 1, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryPopup: { backgroundColor: '#C97896' },
  primaryPopupText: { color: '#FFFFFF', fontWeight: '700' },
  secondaryPopup: { backgroundColor: '#F2DCE4' },
  secondaryPopupText: { color: '#A85B78', fontWeight: '700' },
  deletePopup: { backgroundColor: '#B55265' },
  message: { color: '#A84D61', fontSize: 12, textAlign: 'center', marginTop: 10 },
  confirmBackdrop: { flex: 1, backgroundColor: 'rgba(93,55,70,0.35)', justifyContent: 'center', paddingHorizontal: 28 },
  confirmPopup: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, alignItems: 'center' },
  confirmTitle: { color: '#5D3746', fontSize: 20, fontWeight: '800', marginTop: 8 },
  confirmText: { color: '#9A7A86', textAlign: 'center', marginTop: 8 },
  categoryBackdrop: { flex: 1, backgroundColor: 'rgba(93,55,70,0.35)', justifyContent: 'flex-end', paddingBottom: 106 },
  categoryModal: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, marginHorizontal: 18, maxHeight: '55%', elevation: 20, zIndex: 30 },
  categoryModalTitle: { color: '#5D3746', fontSize: 17, fontWeight: '800', marginBottom: 8 },
  categoryOption: { height: 44, borderRadius: 12, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  categoryOptionActive: { backgroundColor: '#F8EDF1' },
  categoryOptionText: { color: '#503841' },
  categoryOptionTextActive: { color: '#A85B78', fontWeight: '700' },
});
