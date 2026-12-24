import { Ionicons } from '@expo/vector-icons';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import { onValue, ref, set } from 'firebase/database';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { auth, database } from '@/firebase/firebase';

type AuthMode = 'login' | 'register';

function PasswordField({
  label,
  placeholder,
  visible,
  onToggle,
  value,
  onChangeText,
}: {
  label: string;
  placeholder: string;
  visible: boolean;
  onToggle: () => void;
  value: string;
  onChangeText: (text: string) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <Ionicons name="lock-closed-outline" size={19} color="#A85B78" />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#B7A5AC"
          secureTextEntry={!visible}
          value={value}
          onChangeText={onChangeText}
        />
        <Pressable onPress={onToggle} hitSlop={12}>
          <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color="#A85B78" />
        </Pressable>
      </View>
    </View>
  );
}

export default function Hesap() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<AuthMode>('login');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [passwordAgainVisible, setPasswordAgainVisible] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('error');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [banned, setBanned] = useState(false);

  useEffect(() => {
    let unsubscribeBanned = () => {};
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeBanned();
      setBanned(false);
      setCurrentUser(user);
      setAuthResolved(true);
      if (user) {
        unsubscribeBanned = onValue(
          ref(database, `users/${user.uid}/banned`),
          (snapshot) => setBanned(snapshot.val() === true),
          () => setBanned(false),
        );
      }
    });
    return () => {
      unsubscribeBanned();
      unsubscribeAuth();
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      setMessageType('error');
      setMessage('Çıkış yapılırken bir hata oluştu.');
    }
  };

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setMessage('');
  };

  const getTurkishError = (error: unknown) => {
    const code =
      typeof error === 'object' && error && 'code' in error
        ? String((error as { code?: string }).code)
        : '';

    switch (code) {
      case 'auth/invalid-email':
        return 'Geçerli bir e-posta adresi girin.';
      case 'auth/email-already-in-use':
        return 'Bu e-posta adresi zaten kullanılıyor.';
      case 'auth/user-not-found':
      case 'auth/invalid-credential':
        return 'E-posta veya şifre hatalı.';
      case 'auth/wrong-password':
        return 'Şifre hatalı.';
      case 'auth/weak-password':
        return 'Şifre en az 6 karakter olmalıdır.';
      case 'auth/too-many-requests':
        return 'Çok fazla deneme yapıldı. Lütfen daha sonra tekrar deneyin.';
      case 'auth/network-request-failed':
        return 'İnternet bağlantınızı kontrol edin.';
      default:
        return 'İşlem gerçekleştirilemedi. Lütfen tekrar deneyin.';
    }
  };

  const handleSubmit = async () => {
    setMessage('');

    if (!email.trim() || !password) {
      setMessageType('error');
      setMessage('E-posta ve şifre alanları zorunludur.');
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setMessageType('error');
        setMessage('Ad Soyad alanı zorunludur.');
        return;
      }
      if (!passwordAgain) {
        setMessageType('error');
        setMessage('Şifre tekrar alanı zorunludur.');
        return;
      }
      if (password !== passwordAgain) {
        setMessageType('error');
        setMessage('Şifreler birbiriyle eşleşmiyor.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(credential.user, { displayName: fullName.trim() });
        await set(ref(database, `users/${credential.user.uid}`), {
          uid: credential.user.uid,
          adSoyad: fullName.trim(),
          email: email.trim(),
        });
        setMessageType('success');
        setMessage('Kayıt işlemi başarıyla tamamlandı.');
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        setMessageType('success');
        setMessage('Giriş başarılı.');
        router.replace('/(tabs)');
      }
    } catch (error) {
      setMessageType('error');
      setMessage(getTurkishError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: 118 },
        ]}>
        <View style={styles.brand}>
          <Image
            source={require('@/assets/logo/logo.png')}
            style={styles.brandLogo}
            resizeMode="contain"
          />
          <Text style={styles.brandName}>ismad</Text>
          <Text style={styles.description}>
            Ürünlerinizi kolayca yönetin ve stok takibini tek yerden yapın.
          </Text>
        </View>

        {!authResolved ? (
          <View style={styles.authLoading}>
            <ActivityIndicator color="#C97896" />
          </View>
        ) : banned ? (
          <View style={styles.bannedCard}>
            <View style={styles.bannedIcon}>
              <Ionicons name="shield-outline" size={34} color="#FFFFFF" />
            </View>
            <Text style={styles.bannedTitle}>Hesabınız askıya alınmış</Text>
            <Text style={styles.bannedMessage}>
              {'Hesabınız yönetici tarafından askıya alınmıştır.\nDetaylı bilgi ve itiraz için:\nadmin@iclal.com'}
            </Text>
            <Pressable style={styles.signOutButton} onPress={handleSignOut}>
              <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
              <Text style={styles.signOutText}>Çıkış Yap</Text>
            </Pressable>
          </View>
        ) : currentUser ? (
          <View style={styles.profileCard}>
            <View style={styles.profileIcon}>
              <Ionicons name="person" size={34} color="#FFFFFF" />
            </View>
            <Text style={styles.welcomeText}>
              Hoş geldin, {currentUser.displayName || 'Kullanıcı'}
            </Text>
            <Text style={styles.profileEmail}>{currentUser.email}</Text>
            <Pressable style={styles.signOutButton} onPress={handleSignOut}>
              <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
              <Text style={styles.signOutText}>Çıkış Yap</Text>
            </Pressable>
          </View>
        ) : (
        <View style={styles.card}>
          <View style={styles.tabs}>
            <Pressable
              style={[styles.tab, mode === 'login' && styles.activeTab]}
              onPress={() => changeMode('login')}>
              <Text style={[styles.tabText, mode === 'login' && styles.activeTabText]}>
                Giriş
              </Text>
            </Pressable>
            <Pressable
              style={[styles.tab, mode === 'register' && styles.activeTab]}
              onPress={() => changeMode('register')}>
              <Text style={[styles.tabText, mode === 'register' && styles.activeTabText]}>
                Kayıt
              </Text>
            </Pressable>
          </View>

          {mode === 'register' && (
            <View style={styles.field}>
              <Text style={styles.label}>Ad Soyad</Text>
              <View style={styles.inputRow}>
                <Ionicons name="person-outline" size={19} color="#A85B78" />
                <TextInput
                  style={styles.input}
                  placeholder="Adınız ve soyadınız"
                  placeholderTextColor="#B7A5AC"
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>E-posta</Text>
            <View style={styles.inputRow}>
              <Ionicons name="mail-outline" size={19} color="#A85B78" />
              <TextInput
                style={styles.input}
                placeholder="ornek@mail.com"
                placeholderTextColor="#B7A5AC"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>
          </View>

          <PasswordField
            label="Şifre"
            placeholder="Şifreniz"
            visible={passwordVisible}
            onToggle={() => setPasswordVisible((visible) => !visible)}
            value={password}
            onChangeText={setPassword}
          />

          {mode === 'register' && (
            <PasswordField
              label="Şifre Tekrar"
              placeholder="Şifrenizi tekrar girin"
              visible={passwordAgainVisible}
              onToggle={() => setPasswordAgainVisible((visible) => !visible)}
              value={passwordAgain}
              onChangeText={setPasswordAgain}
            />
          )}

          {mode === 'login' && (
            <Pressable style={styles.forgotButton}>
              <Text style={styles.forgotText}>Şifremi Unuttum</Text>
            </Pressable>
          )}

          {message ? (
            <Text
              style={[
                styles.message,
                messageType === 'success' ? styles.successMessage : styles.errorMessage,
              ]}>
              {message}
            </Text>
          ) : null}

          <Pressable
            style={[styles.mainButton, loading && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.mainButtonText}>
                  {mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
                </Text>
                <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
              </>
            )}
          </Pressable>
        </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8EDF1',
  },
  content: {
    paddingHorizontal: 18,
  },
  authLoading: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 28,
    alignItems: 'center',
  },
  bannedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 28,
    alignItems: 'center',
  },
  bannedIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#C97896',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannedTitle: {
    color: '#5D3746',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 16,
  },
  bannedMessage: {
    color: '#9A7A86',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  profileIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#C97896',
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeText: {
    color: '#5D3746',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 16,
  },
  profileEmail: {
    color: '#9A7A86',
    fontSize: 13,
    marginTop: 6,
  },
  signOutButton: {
    width: '100%',
    height: 52,
    borderRadius: 15,
    backgroundColor: '#C97896',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
  },
  signOutText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  brand: {
    alignItems: 'center',
    marginBottom: 22,
  },
  brandLogo: {
    width: 110,
    height: 110,
  },
  brandName: {
    color: '#5D3746',
    fontSize: 30,
    fontWeight: '800',
    marginTop: 8,
  },
  description: {
    maxWidth: 290,
    color: '#9A7A86',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 5,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  tabs: {
    height: 48,
    borderRadius: 15,
    backgroundColor: '#F8EDF1',
    flexDirection: 'row',
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTab: {
    backgroundColor: '#FFFFFF',
  },
  tabText: {
    color: '#9A7A86',
    fontSize: 14,
    fontWeight: '700',
  },
  activeTabText: {
    color: '#A85B78',
  },
  field: {
    marginBottom: 13,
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
    color: '#503841',
    fontSize: 15,
    marginHorizontal: 10,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: 14,
  },
  forgotText: {
    color: '#A85B78',
    fontSize: 12,
    fontWeight: '700',
  },
  mainButton: {
    height: 52,
    borderRadius: 15,
    backgroundColor: '#C97896',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 2,
  },
  disabledButton: {
    opacity: 0.65,
  },
  message: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 12,
  },
  successMessage: {
    color: '#527B62',
  },
  errorMessage: {
    color: '#A84D61',
  },
  mainButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
