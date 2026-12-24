import { Ionicons } from '@expo/vector-icons';
import { urunleriDinle, StoredProduct } from '@/services/productService';
import { fisleriDinle, Receipt } from '@/services/salesService';
import { auth } from '@/firebase/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AnaEkran() {
  const insets = useSafeAreaInsets();
  const [products, setProducts] = useState<StoredProduct[]>([]);
  const [lowStockVisible, setLowStockVisible] = useState(false);
  const [receiptsVisible, setReceiptsVisible] = useState(false);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    let unsubscribeProducts = () => {};
    let unsubscribeReceipts = () => {};
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeProducts();
      unsubscribeReceipts();
      setProducts([]);
      setReceipts([]);
      if (user) {
        unsubscribeProducts = urunleriDinle(setProducts, user.uid);
        unsubscribeReceipts = fisleriDinle(setReceipts, user.uid);
      }
    });
    return () => {
      unsubscribeProducts();
      unsubscribeReceipts();
      unsubscribeAuth();
    };
  }, []);

  const totalStock = products.reduce((sum, product) => sum + product.stok, 0);
  const lowStockCount = products.filter((product) => product.stok <= product.minimumStok).length;
  const totalValue = products.reduce((sum, product) => sum + product.stok * product.fiyat, 0);
  const recent = [...products].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)).slice(0, 3);
  const lowStock = products.filter((product) => product.stok <= product.minimumStok);

  const summaryCards = [
    { label: 'Toplam Ürün', value: String(products.length), icon: 'cube-outline' as const, color: '#A85B78' },
    { label: 'Toplam Stok', value: String(totalStock), icon: 'layers-outline' as const, color: '#667FA8' },
    { label: 'Düşük Stok', value: String(lowStockCount), icon: 'alert-circle-outline' as const, color: '#B87A66' },
    { label: 'Stok Değeri', value: `₺${totalValue.toLocaleString('tr-TR')}`, icon: 'wallet-outline' as const, color: '#6D8C78' },
    { label: 'Fişler', value: String(receipts.length), icon: 'receipt-outline' as const, color: '#9A7087' },
  ];

  return (
    <View style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: 118 }]}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Merhaba 👋</Text>
            <Text style={styles.title}>Dashboard</Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="notifications-outline" size={22} color="#A85B78" />
          </View>
        </View>
        <View style={styles.summaryGrid}>
          {summaryCards.map((card) => (
            <Pressable
              key={card.label}
              style={styles.summaryCard}
              onPress={
                card.label === 'Düşük Stok'
                  ? () => setLowStockVisible(true)
                  : card.label === 'Fişler'
                    ? () => setReceiptsVisible(true)
                    : undefined
              }>
              <View style={[styles.summaryIcon, { backgroundColor: `${card.color}18` }]}>
                <Ionicons name={card.icon} size={22} color={card.color} />
              </View>
              <Text style={styles.summaryValue}>{card.value}</Text>
              <Text style={styles.summaryLabel}>{card.label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Son Eklenen Ürünler</Text>
          <View style={styles.productCard}>
            {recent.length ? recent.map((product) => (
              <View key={product.id} style={styles.productRow}>
                <View style={styles.productIcon}><Ionicons name="cube-outline" size={21} color="#A85B78" /></View>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.ad}</Text>
                  <Text style={styles.productDetail}>{product.kategori}</Text>
                </View>
                <Text style={styles.productStock}>{product.stok} adet</Text>
              </View>
            )) : <Text style={styles.emptyText}>Henüz ürün yok</Text>}
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stoku Azalan Ürünler</Text>
          <View style={styles.productCard}>
            {lowStock.length ? lowStock.slice(0, 3).map((product) => (
              <View key={product.id} style={styles.productRow}>
                <View style={styles.productIcon}><Ionicons name="alert-circle-outline" size={21} color="#B87A66" /></View>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.ad}</Text>
                  <Text style={styles.productDetail}>Minimum: {product.minimumStok} adet</Text>
                </View>
                <Text style={styles.productStock}>{product.stok} adet</Text>
              </View>
            )) : <Text style={styles.emptyText}>Azalan stok bulunmuyor</Text>}
          </View>
        </View>
      </ScrollView>
      <Modal
        visible={lowStockVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLowStockVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.lowStockPopup}>
            <View style={styles.popupHandle} />
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>Düşük Stoklu Ürünler</Text>
              <Pressable onPress={() => setLowStockVisible(false)} hitSlop={12}>
                <Ionicons name="close" size={24} color="#684550" />
              </Pressable>
            </View>
            {lowStock.length ? (
              <ScrollView style={styles.lowStockScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.tableHeaderText, styles.nameColumn]}>Ürün Adı</Text>
                  <Text style={[styles.tableHeaderText, styles.numberColumn]}>Stok</Text>
                  <Text style={[styles.tableHeaderText, styles.numberColumn]}>Min.</Text>
                  <Text style={[styles.tableHeaderText, styles.unitColumn]}>Birim</Text>
                  <Text style={[styles.tableHeaderText, styles.categoryColumn]}>Kategori</Text>
                </View>
                {lowStock.map((product) => (
                  <View key={product.id} style={styles.tableRow}>
                    <Text style={[styles.tableCell, styles.nameColumn]} numberOfLines={2}>{product.ad}</Text>
                    <Text style={[styles.tableCell, styles.numberColumn]}>{product.stok}</Text>
                    <Text style={[styles.tableCell, styles.numberColumn]}>{product.minimumStok}</Text>
                    <Text style={[styles.tableCell, styles.unitColumn]}>{product.birim}</Text>
                    <Text style={[styles.tableCell, styles.categoryColumn]} numberOfLines={2}>{product.kategori}</Text>
                  </View>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.noLowStockText}>Düşük stoklu ürün bulunmuyor</Text>
            )}
          </View>
        </View>
      </Modal>
      <Modal visible={receiptsVisible} transparent animationType="fade" onRequestClose={() => setReceiptsVisible(false)}>
        <View style={styles.receiptsBackdrop}>
          <View style={styles.receiptsPopup}>
            <View style={styles.popupHandle} />
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>{selectedReceipt ? 'Fiş Detayı' : 'Fişler'}</Text>
              <Pressable
                onPress={() => selectedReceipt ? setSelectedReceipt(null) : setReceiptsVisible(false)}
                hitSlop={12}>
                <Ionicons name={selectedReceipt ? 'arrow-back' : 'close'} size={24} color="#684550" />
              </Pressable>
            </View>
            {selectedReceipt ? (
              <ScrollView>
                {selectedReceipt.products.map((product, index) => (
                  <View key={`${product.productId}-${index}`} style={styles.receiptDetailRow}>
                    <Text style={styles.receiptProductName}>{product.ad}</Text>
                    <Text style={styles.receiptDetailText}>{product.quantity} {product.birim ?? ''} × ₺{product.salePrice}</Text>
                    <Text style={styles.receiptDetailText}>KDV %{product.kdvOrani} • ₺{product.kdvTutari.toFixed(2)}</Text>
                  </View>
                ))}
                <Text style={styles.receiptTotal}>Genel Toplam: ₺{selectedReceipt.genelToplam.toFixed(2)}</Text>
              </ScrollView>
            ) : receipts.length ? (
              <ScrollView>
                {receipts.map((receipt) => (
                  <Pressable key={receipt.id} style={styles.receiptRow} onPress={() => setSelectedReceipt(receipt)}>
                    <Text style={styles.receiptDate}>{new Date(receipt.createdAt).toLocaleString('tr-TR')}</Text>
                    <Text style={styles.receiptDetailText}>Satış: ₺{receipt.genelToplam.toFixed(2)} • KDV: ₺{receipt.toplamKdv.toFixed(2)}</Text>
                    <Text style={styles.receiptProfit}>Kâr: ₺{receipt.toplamKar.toFixed(2)}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.noLowStockText}>Kayıtlı fiş bulunmuyor</Text>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8EDF1' },
  content: { paddingHorizontal: 18 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  greeting: { color: '#9A7A86', fontSize: 13 },
  title: { color: '#5D3746', fontSize: 26, fontWeight: '800' },
  headerIcon: { width: 44, height: 44, borderRadius: 15, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  summaryCard: { width: '48.4%', minHeight: 118, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 14 },
  summaryIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  summaryValue: { color: '#503841', fontSize: 21, fontWeight: '800' },
  summaryLabel: { color: '#9A7A86', fontSize: 12, marginTop: 2 },
  section: { marginTop: 20 },
  sectionTitle: { color: '#5D3746', fontSize: 16, fontWeight: '800', marginBottom: 10 },
  productCard: { backgroundColor: '#FFFFFF', borderRadius: 20, paddingHorizontal: 14 },
  productRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center' },
  productIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#F5DEE6', alignItems: 'center', justifyContent: 'center' },
  productInfo: { flex: 1, marginHorizontal: 10 },
  productName: { color: '#503841', fontSize: 14, fontWeight: '700' },
  productDetail: { color: '#9A7A86', fontSize: 11, marginTop: 2 },
  productStock: { color: '#A85B78', fontSize: 12, fontWeight: '700' },
  emptyText: { color: '#9A7A86', textAlign: 'center', paddingVertical: 18 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(93,55,70,0.35)', justifyContent: 'flex-end', paddingBottom: 106 },
  lowStockPopup: { maxHeight: '72%', backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 16, paddingBottom: 24 },
  popupHandle: { width: 42, height: 4, borderRadius: 2, backgroundColor: '#DCCBD1', alignSelf: 'center', marginVertical: 10 },
  popupHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  popupTitle: { color: '#5D3746', fontSize: 19, fontWeight: '800' },
  lowStockScroll: { flexGrow: 0 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#F8EDF1', borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  tableHeaderText: { color: '#684550', fontSize: 10, fontWeight: '800', paddingHorizontal: 3 },
  tableRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F1E5E9', paddingVertical: 10 },
  tableCell: { color: '#503841', fontSize: 11, paddingHorizontal: 3 },
  nameColumn: { width: '30%' },
  numberColumn: { width: '13%', textAlign: 'center' },
  unitColumn: { width: '14%', textAlign: 'center' },
  categoryColumn: { width: '30%' },
  noLowStockText: { color: '#9A7A86', textAlign: 'center', paddingVertical: 28 },
  receiptsBackdrop: { flex: 1, backgroundColor: 'rgba(93,55,70,0.35)', justifyContent: 'flex-end', paddingBottom: 106 },
  receiptsPopup: { maxHeight: '72%', backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 16, paddingBottom: 24 },
  receiptRow: { borderBottomWidth: 1, borderBottomColor: '#F1E5E9', paddingVertical: 12 },
  receiptDate: { color: '#503841', fontSize: 13, fontWeight: '700' },
  receiptDetailText: { color: '#9A7A86', fontSize: 12, marginTop: 3 },
  receiptProfit: { color: '#527B62', fontSize: 12, fontWeight: '700', marginTop: 3 },
  receiptDetailRow: { borderBottomWidth: 1, borderBottomColor: '#F1E5E9', paddingVertical: 10 },
  receiptProductName: { color: '#503841', fontSize: 14, fontWeight: '700' },
  receiptTotal: { color: '#5D3746', fontSize: 16, fontWeight: '800', marginTop: 14 },
});
