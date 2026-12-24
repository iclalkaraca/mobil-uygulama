import { Ionicons } from '@expo/vector-icons';
import { urunEkle, urunGuncelle, urunSil } from '@/services/productService';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CATEGORIES = [
  'Gıda',
  'İçecek',
  'Meyve & Sebze',
  'Süt Ürünleri',
  'Et & Şarküteri',
  'Atıştırmalık',
  'Temizlik',
  'Kişisel Bakım',
  'Unlu Mamuller',
  'Dondurulmuş Gıda',
  'Ev & Yaşam',
  'Diğer',
] as const;

type FormFieldProps = {
  label: string;
  placeholder: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  keyboardType?: 'default' | 'numeric';
  value: string;
  onChangeText: (text: string) => void;
};

function FormField({ label, placeholder, icon, keyboardType = 'default', value, onChangeText }: FormFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <Ionicons name={icon} size={20} color="#A85B78" />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#B7A5AC"
          keyboardType={keyboardType}
          value={value}
          onChangeText={onChangeText}
        />
      </View>
    </View>
  );
}

export default function UrunEkle() {
  const insets = useSafeAreaInsets();
  const [ad, setAd] = useState('');
  const [stok, setStok] = useState('');
  const [fiyat, setFiyat] = useState('');
  const [alisFiyati, setAlisFiyati] = useState('');
  const [kategori, setKategori] = useState('');
  const [kategoriAcik, setKategoriAcik] = useState(false);
  const [birim, setBirim] = useState<'Adet' | 'Kg'>('Adet');
  const [minimumStok, setMinimumStok] = useState('');
  const [kdvSecimi, setKdvSecimi] = useState('20');
  const [kdvDiger, setKdvDiger] = useState('');
  const [kdvAcik, setKdvAcik] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('error');

  const clearForm = () => {
    setAd('');
    setStok('');
    setFiyat('');
    setAlisFiyati('');
    setKategori('');
    setBirim('Adet');
    setMinimumStok('');
    setKdvSecimi('20');
    setKdvDiger('');
  };

  const validate = () => {
    if (!ad.trim() || !stok.trim() || !fiyat.trim() || !alisFiyati.trim() || !kategori.trim() || !birim || !minimumStok.trim()) {
      setMessageType('error');
      setMessage('Tüm alanları doldurun.');
      return null;
    }
    const stokNumber = Number(stok);
    const fiyatNumber = Number(fiyat);
    const alisNumber = Number(alisFiyati);
    const minimumNumber = Number(minimumStok);
    if (!Number.isFinite(stokNumber) || stokNumber < 0 ||
        !Number.isFinite(fiyatNumber) || fiyatNumber < 0 ||
        !Number.isFinite(minimumNumber) || minimumNumber < 0 ||
        !Number.isFinite(alisNumber) || alisNumber < 0) {
      setMessageType('error');
      setMessage('Stok, fiyat ve minimum stok geçerli sayılar olmalıdır.');
      return null;
    }
    const kdvOrani = kdvSecimi === 'Diğer' ? Number(kdvDiger) : Number(kdvSecimi);
    if (!Number.isFinite(kdvOrani) || kdvOrani < 0) {
      setMessageType('error');
      setMessage('Geçerli bir KDV oranı girin.');
      return null;
    }
    return { ad: ad.trim(), stok: stokNumber, fiyat: fiyatNumber, alisFiyati: alisNumber, kategori: kategori.trim(), birim, minimumStok: minimumNumber, kdvOrani };
  };

  const handleAdd = async () => {
    setMessage('');
    const product = validate();
    if (!product) return;
    setLoading(true);
    try {
      const productId = await urunEkle(product);
      setSelectedProductId(productId);
      clearForm();
      setMessageType('success');
      setMessage('Ürün başarıyla eklendi.');
    } catch (error) {
      setMessageType('error');
      setMessage(error instanceof Error ? error.message : 'Ürün eklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    setMessage('');
    if (!selectedProductId) {
      setMessageType('error');
      setMessage('Önce Ekleyip seçili ürün oluşturun.');
      return;
    }
    const product = validate();
    if (!product) return;
    setLoading(true);
    try {
      await urunGuncelle(selectedProductId, product);
      clearForm();
      setMessageType('success');
      setMessage('Ürün başarıyla güncellendi.');
    } catch (error) {
      setMessageType('error');
      setMessage(error instanceof Error ? error.message : 'Ürün güncellenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setMessage('');
    if (!selectedProductId) {
      setMessageType('error');
      setMessage('Silinecek seçili ürün bulunmuyor.');
      return;
    }
    setLoading(true);
    try {
      await urunSil(selectedProductId);
      setSelectedProductId(null);
      clearForm();
      setMessageType('success');
      setMessage('Ürün başarıyla silindi.');
    } catch (error) {
      setMessageType('error');
      setMessage(error instanceof Error ? error.message : 'Ürün silinemedi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 16, paddingBottom: 118 },
        ]}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="cube-outline" size={26} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.title}>Ürün Ekle</Text>
            <Text style={styles.subtitle}>Yeni ürün bilgilerini girin</Text>
          </View>
        </View>

        <View style={styles.card}>
          <FormField
            label="Ürün Adı"
            placeholder="Ürün adını girin"
            icon="pricetag-outline"
            value={ad}
            onChangeText={setAd}
          />
          <FormField
            label="Stok Miktarı"
            placeholder="Örn. 25"
            icon="layers-outline"
            keyboardType="numeric"
            value={stok}
            onChangeText={setStok}
          />
          <View style={styles.field}>
            <Text style={styles.label}>Birim</Text>
            <View style={styles.unitRow}>
              {(['Adet', 'Kg'] as const).map((unit) => (
                <Pressable
                  key={unit}
                  style={[styles.unitButton, birim === unit && styles.unitButtonActive]}
                  onPress={() => setBirim(unit)}>
                  <Text style={[styles.unitText, birim === unit && styles.unitTextActive]}>{unit}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <FormField
            label="Fiyat"
            placeholder="Örn. 299"
            icon="cash-outline"
            keyboardType="numeric"
            value={fiyat}
            onChangeText={setFiyat}
          />
          <FormField
            label="Alış Fiyatı"
            placeholder="Örn. 200"
            icon="wallet-outline"
            keyboardType="numeric"
            value={alisFiyati}
            onChangeText={setAlisFiyati}
          />
          <View style={styles.field}>
            <Text style={styles.label}>Kategori</Text>
            <Pressable style={styles.inputRow} onPress={() => setKategoriAcik(true)}>
              <Ionicons name="grid-outline" size={20} color="#A85B78" />
              <Text style={[styles.dropdownValue, !kategori && styles.dropdownPlaceholder]}>
                {kategori || 'Kategori seçin'}
              </Text>
              <Ionicons name="chevron-down-outline" size={19} color="#A85B78" />
            </Pressable>
          </View>
          <FormField
            label="Minimum Stok Seviyesi"
            placeholder="Örn. 5"
            icon="alert-circle-outline"
            keyboardType="numeric"
            value={minimumStok}
            onChangeText={setMinimumStok}
          />
          <View style={styles.field}>
            <Text style={styles.label}>KDV Oranı</Text>
            <Pressable style={styles.inputRow} onPress={() => setKdvAcik(true)}>
              <Ionicons name="receipt-outline" size={20} color="#A85B78" />
              <Text style={styles.dropdownValue}>%{kdvSecimi === 'Diğer' ? (kdvDiger || 'Diğer') : kdvSecimi}</Text>
              <Ionicons name="chevron-down-outline" size={19} color="#A85B78" />
            </Pressable>
            {kdvSecimi === 'Diğer' && (
              <TextInput
                style={[styles.inputRow, styles.input]}
                placeholder="Özel KDV oranı"
                keyboardType="numeric"
                value={kdvDiger}
                onChangeText={setKdvDiger}
              />
            )}
          </View>
        </View>

        <Modal visible={kdvAcik} transparent animationType="fade" onRequestClose={() => setKdvAcik(false)}>
          <Pressable style={styles.modalBackdrop} onPress={() => setKdvAcik(false)}>
            <Pressable style={styles.categoryModal} onPress={() => undefined}>
              <Text style={styles.categoryTitle}>KDV Oranı Seçin</Text>
              {['15', '20', '38', 'Diğer'].map((item) => (
                <Pressable key={item} style={styles.categoryOption} onPress={() => { setKdvSecimi(item); setKdvAcik(false); }}>
                  <Text style={styles.categoryOptionText}>{item === 'Diğer' ? 'Diğer' : `%${item}`}</Text>
                </Pressable>
              ))}
            </Pressable>
          </Pressable>
        </Modal>

        <Modal visible={kategoriAcik} transparent animationType="fade" onRequestClose={() => setKategoriAcik(false)}>
          <Pressable style={styles.modalBackdrop} onPress={() => setKategoriAcik(false)}>
            <Pressable style={styles.categoryModal} onPress={() => undefined}>
              <Text style={styles.categoryTitle}>Kategori Seçin</Text>
              <ScrollView style={styles.categoryList}>
                {CATEGORIES.map((item) => (
                  <Pressable
                    key={item}
                    style={[styles.categoryOption, kategori === item && styles.categoryOptionActive]}
                    onPress={() => {
                      setKategori(item);
                      setKategoriAcik(false);
                    }}>
                    <Text style={[styles.categoryOptionText, kategori === item && styles.categoryOptionTextActive]}>{item}</Text>
                    {kategori === item && <Ionicons name="checkmark" size={20} color="#A85B78" />}
                  </Pressable>
                ))}
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>

        {message ? (
          <Text style={[styles.message, messageType === 'success' ? styles.successMessage : styles.errorMessage]}>
            {message}
          </Text>
        ) : null}

        <View style={styles.actions}>
          <Pressable disabled={loading} onPress={handleAdd} style={[styles.actionButton, styles.primaryButton]}>
            {loading ? <ActivityIndicator color="#FFFFFF" /> : (
              <>
                <Ionicons name="add-circle-outline" size={21} color="#FFFFFF" />
                <Text style={styles.primaryActionText}>Ekle</Text>
              </>
            )}
          </Pressable>
          <Pressable disabled={loading} onPress={handleUpdate} style={[styles.actionButton, styles.secondaryButton]}>
            <Ionicons name="create-outline" size={21} color="#A85B78" />
            <Text style={styles.secondaryActionText}>Düzenle</Text>
          </Pressable>
          <Pressable disabled={loading} onPress={handleDelete} style={[styles.actionButton, styles.deleteButton]}>
            <Ionicons name="trash-outline" size={21} color="#B55265" />
            <Text style={styles.deleteActionText}>Sil</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8EDF1',
  },
  scrollContent: {
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C97896',
  },
  title: {
    color: '#5D3746',
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: '#9A7A86',
    fontSize: 13,
    marginTop: 2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  field: {
    paddingVertical: 8,
  },
  label: {
    color: '#684550',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 7,
  },
  inputRow: {
    height: 52,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E8CDD6',
    backgroundColor: '#FFF8FA',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    height: '100%',
    marginLeft: 10,
    color: '#503841',
    fontSize: 15,
  },
  dropdownValue: {
    flex: 1,
    marginLeft: 10,
    color: '#503841',
    fontSize: 15,
  },
  dropdownPlaceholder: {
    color: '#B7A5AC',
  },
  unitRow: {
    flexDirection: 'row',
    gap: 8,
  },
  unitButton: {
    flex: 1,
    height: 46,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E8CDD6',
    backgroundColor: '#FFF8FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitButtonActive: {
    backgroundColor: '#F2DCE4',
    borderColor: '#C97896',
  },
  unitText: {
    color: '#9A7A86',
    fontWeight: '700',
  },
  unitTextActive: {
    color: '#A85B78',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(93,55,70,0.28)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  categoryModal: {
    maxHeight: '70%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
  },
  categoryTitle: {
    color: '#5D3746',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
  },
  categoryList: {
    flexGrow: 0,
  },
  categoryOption: {
    height: 46,
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryOptionActive: {
    backgroundColor: '#F8EDF1',
  },
  categoryOptionText: {
    color: '#503841',
  },
  categoryOptionTextActive: {
    color: '#A85B78',
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  message: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 12,
  },
  successMessage: {
    color: '#527B62',
  },
  errorMessage: {
    color: '#A84D61',
  },
  actionButton: {
    flex: 1,
    height: 48,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  primaryButton: {
    backgroundColor: '#C97896',
  },
  secondaryButton: {
    backgroundColor: '#F2DCE4',
  },
  deleteButton: {
    backgroundColor: '#F8E4E7',
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  secondaryActionText: {
    color: '#A85B78',
    fontWeight: '700',
  },
  deleteActionText: {
    color: '#B55265',
    fontWeight: '700',
  },
});
