import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ACTIVE_COLOR = '#67A7FF';
const INACTIVE_COLOR = '#DDE5F0';
const TAB_BAR_COLOR = '#18263F';

type IoniconsName = ComponentProps<typeof Ionicons>['name'];

const TAB_CONFIG: Record<string, { label: string; icon: IoniconsName }> = {
  index: { label: 'Ana Ekran', icon: 'home' },
  'urun-ekle': { label: 'Ürün Ekle', icon: 'add-circle' },
  tara: { label: 'QR / Barkod', icon: 'qr-code' },
  urunler: { label: 'Ürünler', icon: 'cube' },
  hesap: { label: 'Hesap', icon: 'person' },
};

type CustomTabBarProps = {
  state: {
    index: number;
    routes: Array<{ key: string; name: string }>;
  };
  navigateToTab: (routeKey: string) => void;
};

function CustomTabBar({ state, navigateToTab }: CustomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.tabBar,
        {
          bottom: Math.max(insets.bottom, 10),
        },
      ]}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const config = TAB_CONFIG[route.name];

        const onPress = () => {
          if (!isFocused) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            onPress={onPress}
            style={styles.tabButton}>
            <View style={[styles.tabContent, isFocused && styles.activeTab]}>
              <Ionicons
                name={config.icon}
                size={26}
                color={isFocused ? ACTIVE_COLOR : INACTIVE_COLOR}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.tabLabel,
                  { color: isFocused ? ACTIVE_COLOR : INACTIVE_COLOR },
                ]}>
                {config.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => (
        <CustomTabBar state={props.state} navigateToTab={props.navigateToTab} />
      )}
      screenOptions={{
        headerShown: false,
      }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="urun-ekle" />
      <Tabs.Screen name="tara" />
      <Tabs.Screen name="urunler" />
      <Tabs.Screen name="hesap" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    height: 86,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: TAB_BAR_COLOR,
    borderRadius: 28,
    paddingHorizontal: 6,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  tabButton: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContent: {
    width: '92%',
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
  },
  activeTab: {
    backgroundColor: '#2C456D',
  },
  tabLabel: {
    marginTop: 3,
    fontSize: 10,
    fontWeight: '700',
  },
});
