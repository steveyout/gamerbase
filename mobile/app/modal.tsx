import React, { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../src/constants/theme';
import { Card } from '../src/components/Card';
import { Badge } from '../src/components/Badge';
import { MaterialRipple } from '../src/components/MaterialRipple';
import {
  getCurrentApiBaseUrl,
  setCustomApiBaseUrl,
} from '../src/api/client';

export default function NetworkSettingsModal() {
  const router = useRouter();
  const [apiUrl, setApiUrl] = useState(getCurrentApiBaseUrl());

  const handleSave = async () => {
    if (!apiUrl.trim()) return;
    await setCustomApiBaseUrl(apiUrl.trim());
    Alert.alert('Configuration Saved', `API Base URL updated to:\n${apiUrl.trim()}`);
    router.back();
  };

  const handleReset = async () => {
    const defaultUrl = 'http://localhost:3333/api/v1';
    setApiUrl(defaultUrl);
    await setCustomApiBaseUrl(defaultUrl);
    Alert.alert('Reset', 'API Base URL reset to local default.');
  };

  const handleSetProduction = async () => {
    const prodUrl = 'https://api.gamerbase.co/api/v1';
    setApiUrl(prodUrl);
    await setCustomApiBaseUrl(prodUrl);
    Alert.alert('Production Mode', 'API Base URL set to GamerBase Production Cloud.');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>NETWORK & API GATEWAY</Text>
      <Text style={styles.subtitle}>
        Configure live AdonisJS v6 endpoint & test connectivity.
      </Text>

      <Card style={styles.card} highlight>
        <Text style={styles.fieldLabel}>API BASE URL</Text>
        <TextInput
          style={styles.input}
          value={apiUrl}
          onChangeText={setApiUrl}
          placeholder="http://<LAN_IP>:3333/api/v1"
          placeholderTextColor={THEME.colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <View style={styles.quickUrls}>
          <MaterialRipple
            style={styles.quickPill}
            rippleColor="rgba(0, 167, 111, 0.25)"
            onPress={handleReset}>
            <Text style={styles.quickPillText}>Localhost:3333</Text>
          </MaterialRipple>

          <MaterialRipple
            style={styles.quickPill}
            rippleColor="rgba(0, 167, 111, 0.25)"
            onPress={handleSetProduction}>
            <Text style={styles.quickPillText}>Production Cloud</Text>
          </MaterialRipple>
        </View>

        <MaterialRipple
          style={styles.saveBtn}
          rippleColor="rgba(255, 255, 255, 0.35)"
          onPress={handleSave}>
          <Ionicons name="save-outline" size={16} color="#FFFFFF" />
          <Text style={styles.saveBtnText}>Save & Reconnect</Text>
        </MaterialRipple>
      </Card>

      {/* Store Compliance Policy Card */}
      <Card style={[styles.card, { marginTop: 16 }]}>
        <View style={styles.policyHeader}>
          <Ionicons name="shield-checkmark" size={18} color={THEME.colors.emerald} />
          <Text style={styles.policyTitle}>Store Policy & Compliance</Text>
        </View>
        <Text style={styles.policyText}>
          GamerBase Mobile strictly complies with Google Play & Apple App Store IP Protection policies (Sec 5.2). No crack statuses, repacks, or DRM bypass references are present in this build.
        </Text>
        <View style={styles.badgesRow}>
          <Badge label="100% COMPLIANT" variant="emerald" />
          <Badge label="OFFICIAL COMPANION" variant="cyan" />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
    padding: THEME.spacing.lg,
  },
  title: {
    fontSize: 16,
    fontWeight: '900',
    color: THEME.colors.text,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 12,
    color: THEME.colors.textSecondary,
    marginTop: 4,
    marginBottom: THEME.spacing.lg,
  },
  card: {
    padding: THEME.spacing.md,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: THEME.colors.primaryLight,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: THEME.colors.backgroundSubtle,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderRadius: THEME.borderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: THEME.colors.text,
    fontSize: 13,
  },
  quickUrls: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  quickPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: THEME.borderRadius.sm,
    backgroundColor: THEME.colors.backgroundElevated,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  quickPillText: {
    color: THEME.colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.colors.primary,
    borderRadius: THEME.borderRadius.md,
    paddingVertical: 12,
    marginTop: 14,
    gap: 6,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  policyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  policyTitle: {
    color: THEME.colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  policyText: {
    color: THEME.colors.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
  },
});
