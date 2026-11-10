// Global Material UI Authentication & Guest Mode Gate Modal
// Allows users to browse in Guest Mode or Sign In / Create Account to unlock authenticated actions

import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { MaterialRipple } from './MaterialRipple';

export const AuthModal: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useThemeStore();
  const {
    authModalVisible,
    authPromptReason,
    closeAuthModal,
    login,
    register,
    isLoading,
  } = useAuthStore();

  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleQuickDemoFill = () => {
    setMode('LOGIN');
    setEmail('admin@gamerbase.co');
    setPassword('AdminPassword2026!');
  };

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Details', 'Please enter your email address and password.');
      return;
    }
    if (mode === 'REGISTER' && !username.trim()) {
      Alert.alert('Username Required', 'Please enter a display username for your profile.');
      return;
    }

    try {
      if (mode === 'LOGIN') {
        await login(email.trim(), password);
      } else {
        await register(username.trim(), email.trim(), password);
      }
      setEmail('');
      setPassword('');
      setUsername('');
    } catch (e: any) {
      Alert.alert(
        mode === 'LOGIN' ? 'Sign In Failed' : 'Registration Failed',
        e?.response?.data?.message ||
          e?.response?.data?.errors?.[0]?.message ||
          e?.message ||
          'Please check your credentials and try again.'
      );
    }
  };

  return (
    <Modal
      visible={authModalVisible}
      transparent
      animationType="slide"
      onRequestClose={closeAuthModal}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableWithoutFeedback onPress={closeAuthModal}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.backgroundCard,
              borderColor: isDark ? '#00E676' : '#00A76F',
              paddingBottom: Math.max(insets.bottom + 16, 24),
            },
          ]}
        >
          <View style={styles.dragHandle} />

          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.brandBadge}>
              <Ionicons name="shield-checkmark" size={18} color="#051A10" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>
                {mode === 'LOGIN' ? 'Sign In to GamerBase' : 'Create Gamer Account'}
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                {authPromptReason ||
                  'Sign in to post discussions, join squad rooms, vote, and submit FPS runs.'}
              </Text>
            </View>
            <MaterialRipple borderless style={styles.closeBtn} onPress={closeAuthModal}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </MaterialRipple>
          </View>

          {/* Mode Tabs */}
          <View
            style={[
              styles.tabsRow,
              { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
            ]}
          >
            <MaterialRipple
              style={[styles.tabBtn, mode === 'LOGIN' && styles.tabBtnActive]}
              onPress={() => setMode('LOGIN')}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: colors.textSecondary },
                  mode === 'LOGIN' && styles.tabTextActive,
                ]}
              >
                Sign In
              </Text>
            </MaterialRipple>

            <MaterialRipple
              style={[styles.tabBtn, mode === 'REGISTER' && styles.tabBtnActive]}
              onPress={() => setMode('REGISTER')}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: colors.textSecondary },
                  mode === 'REGISTER' && styles.tabTextActive,
                ]}
              >
                Create Account
              </Text>
            </MaterialRipple>
          </View>

          {/* Inputs */}
          {mode === 'REGISTER' && (
            <View
              style={[
                styles.inputBox,
                { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
              ]}
            >
              <Ionicons name="person-outline" size={18} color="#00E676" />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Gamer Username (e.g. ShadowViper)"
                placeholderTextColor={colors.textMuted}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />
            </View>
          )}

          <View
            style={[
              styles.inputBox,
              { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
            ]}
          >
            <Ionicons name="mail-outline" size={18} color="#00E676" />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Email Address"
              placeholderTextColor={colors.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View
            style={[
              styles.inputBox,
              { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
            ]}
          >
            <Ionicons name="lock-closed-outline" size={18} color="#00E676" />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Password (min 8 characters)"
              placeholderTextColor={colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <MaterialRipple
              borderless
              onPress={() => setShowPassword(!showPassword)}
              style={{ padding: 4 }}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color={colors.textMuted}
              />
            </MaterialRipple>
          </View>

          {/* Quick Demo Account Fill */}
          <View style={styles.helperRow}>
            <MaterialRipple style={styles.demoChip} onPress={handleQuickDemoFill}>
              <Ionicons name="flash" size={13} color="#00E676" />
              <Text style={styles.demoChipText}>Fill Verified Demo Account</Text>
            </MaterialRipple>
          </View>

          {/* Submit Button */}
          <MaterialRipple
            rippleColor="rgba(255, 255, 255, 0.35)"
            style={styles.submitWrap}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <LinearGradient
              colors={['#69F0AE', '#00E676', '#00A76F']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.submitGradient}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#051A10" />
              ) : (
                <>
                  <Ionicons
                    name={mode === 'LOGIN' ? 'log-in-outline' : 'person-add-outline'}
                    size={18}
                    color="#051A10"
                  />
                  <Text style={styles.submitText}>
                    {mode === 'LOGIN' ? 'Sign In & Continue' : 'Create Account & Continue'}
                  </Text>
                </>
              )}
            </LinearGradient>
          </MaterialRipple>

          {/* Continue as Guest */}
          <MaterialRipple style={styles.guestBtn} onPress={closeAuthModal}>
            <Text style={[styles.guestBtnText, { color: colors.textSecondary }]}>
              Continue Browsing in Guest Mode
            </Text>
          </MaterialRipple>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 10, 14, 0.82)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 2,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  dragHandle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(145, 158, 171, 0.35)',
    alignSelf: 'center',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  brandBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#00E676',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 16,
  },
  tabsRow: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: 'rgba(0, 230, 118, 0.18)',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#00E676',
    fontWeight: '900',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 10,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  helperRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 14,
  },
  demoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.35)',
  },
  demoChipText: {
    color: '#00E676',
    fontSize: 11,
    fontWeight: '800',
  },
  submitWrap: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    gap: 8,
  },
  submitText: {
    color: '#051A10',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  guestBtn: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 4,
  },
  guestBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
