import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { apiRequest } from '../../core/api';
import { formatInr } from '../../core/helpers';
import { COLORS } from '../../shared/theme';
import { MobileService } from '../../shared/types';

interface ProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
}

const DEFAULT_PRODUCTS: ProductItem[] = [
  { id: 'p1', name: 'Sona Masoori Rice (25 kg)', category: 'Groceries', price: 1450, description: 'Aged Karnataka harvest · Member wholesale price' },
  { id: 'p2', name: 'Cold-Pressed Groundnut Oil (5L)', category: 'Groceries', price: 980, description: 'Pure wood-pressed community co-op batch' },
  { id: 'p3', name: '22K 916 Gold Coin (1g)', category: 'Jewellery', price: 7650, description: 'Swarna Heritage certified tamper-proof pack' },
  { id: 'p4', name: 'LED Emergency Inverter Bulb (Set of 2)', category: 'Electronics', price: 699, description: '4-hour battery backup with 1yr warranty' },
];

interface Props {
  visible: boolean;
  accessToken: string;
  service: MobileService | null;
  onClose: () => void;
  onOrderPlaced: (summary: string, amount: number) => void;
}

export const ShopModal: React.FC<Props> = ({
  visible,
  accessToken,
  service,
  onClose,
  onOrderPlaced,
}) => {
  const [products, setProducts] = useState<ProductItem[]>(DEFAULT_PRODUCTS);
  const [selectedCat, setSelectedCat] = useState('All');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orderMsg, setOrderMsg] = useState('');

  useEffect(() => {
    if (!visible || !accessToken) return;
    apiRequest<Array<Record<string, unknown>>>('/ecommerce/products', { token: accessToken }).then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        setProducts(
          data.map((p) => ({
            id: String(p.id),
            name: String(p.name),
            category: String(p.category || 'General'),
            price: Number(p.price || 0),
            description: String(p.description || ''),
          })),
        );
      }
    });
  }, [visible, accessToken]);

  if (!visible || !service) return null;

  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];
  const visibleProducts = selectedCat === 'All' ? products : products.filter((p) => p.category === selectedCat);

  const cartEntries = Object.entries(cart).filter(([, qty]) => qty > 0);
  const cartTotal = cartEntries.reduce((sum, [id, qty]) => {
    const prod = products.find((p) => p.id === id);
    return sum + (prod ? prod.price * qty : 0);
  }, 0);

  const adjustQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleCheckout = async () => {
    if (cartEntries.length === 0) return;
    if (accessToken) {
      await apiRequest('/ecommerce/orders', {
        method: 'POST',
        token: accessToken,
        body: { items: cartEntries.map(([productId, quantity]) => ({ productId, quantity })) },
      });
    }
    const itemCount = cartEntries.reduce((s, [, q]) => s + q, 0);
    onOrderPlaced(`Meenakshi Mart Order (${itemCount} items)`, cartTotal);
    setCart({});
    setOrderMsg(`Order placed for ${formatInr(cartTotal)}!`);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.partner}>{service.partner}</Text>
              <Text style={styles.title}>{service.name}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={{ fontWeight: '800', color: COLORS.text }}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 42, marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {categories.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.catChip, selectedCat === c && styles.catChipActive]}
                  onPress={() => setSelectedCat(c)}
                >
                  <Text style={[styles.catText, selectedCat === c && styles.catTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {orderMsg ? <Text style={styles.successMsg}>{orderMsg}</Text> : null}

          <ScrollView style={{ maxHeight: 340 }}>
            {visibleProducts.map((p) => {
              const qty = cart[p.id] || 0;
              return (
                <View key={p.id} style={styles.prodCard}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.prodCat}>{p.category}</Text>
                    <Text style={styles.prodName}>{p.name}</Text>
                    <Text style={styles.prodDesc}>{p.description}</Text>
                    <Text style={styles.prodPrice}>{formatInr(p.price)}</Text>
                  </View>
                  {qty === 0 ? (
                    <TouchableOpacity style={styles.addBtn} onPress={() => adjustQty(p.id, 1)}>
                      <Text style={styles.addBtnText}>+ Add</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.qtyRow}>
                      <TouchableOpacity style={styles.qtyBtn} onPress={() => adjustQty(p.id, -1)}>
                        <Text style={styles.qtyBtnText}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.qtyVal}>{qty}</Text>
                      <TouchableOpacity style={styles.qtyBtn} onPress={() => adjustQty(p.id, 1)}>
                        <Text style={styles.qtyBtnText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>

          {cartTotal > 0 && (
            <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
              <Text style={styles.checkoutText}>Place Order · {formatInr(cartTotal)}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '88%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  partner: { fontSize: 11, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase' },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginTop: 2 },
  closeBtn: { padding: 8, backgroundColor: '#F1F5F9', borderRadius: 99 },
  catChip: { backgroundColor: COLORS.inputBg, borderRadius: 99, paddingHorizontal: 13, paddingVertical: 7, borderWidth: 1, borderColor: COLORS.border },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catText: { fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  catTextActive: { color: '#FFFFFF' },
  successMsg: { backgroundColor: COLORS.successBg, color: COLORS.success, fontWeight: '700', fontSize: 12.5, padding: 10, borderRadius: 10, marginBottom: 10 },
  prodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    borderRadius: 16,
    padding: 13,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  prodCat: { fontSize: 10.5, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' },
  prodName: { fontSize: 14.5, fontWeight: '800', color: COLORS.text, marginTop: 2 },
  prodDesc: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  prodPrice: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginTop: 6 },
  addBtn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.primaryLight, borderRadius: 10, padding: 4 },
  qtyBtn: { width: 26, height: 26, borderRadius: 8, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  qtyVal: { fontWeight: '800', fontSize: 14, color: COLORS.text, minWidth: 16, textAlign: 'center' },
  checkoutBtn: { backgroundColor: COLORS.navy, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 12 },
  checkoutText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
});
