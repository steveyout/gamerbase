import React from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Chip, Divider, List, Surface, Switch, Text } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME } from '../src/constants/theme';
import { Card } from '../src/components/Card';
import { useAuthStore } from '../src/store/useAuthStore';
import { useThemeStore } from '../src/store/useThemeStore';

const LEGAL_LINKS = [
  {
    title: 'Privacy Policy',
    subtitle: 'How GamerBase handles profile, hardware & telemetry data',
    icon: 'lock-outline',
    url: 'https://gamerbase.co/privacy-policy',
  },
  {
    title: 'Terms of Service',
    subtitle: 'Community rules, fair-play guidelines & user content terms',
    icon: 'file-document-outline',
    url: 'https://gamerbase.co/terms',
  },
  {
    title: 'Support & Account Deletion',
    subtitle: 'Contact support or request account and data removal',
    icon: 'lifebuoy',
    url: 'https://gamerbase.co/contact-us',
  },
];

export default function AppOverviewModal() {
  const { colors, isDark, toggleTheme } = useThemeStore();
  const { isAuthenticated, logout } = useAuthStore();

  const handleOpenLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Unable to Open Link', `Visit ${url} in your browser.`);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account & Data',
      'This will wipe your local GamerBase session, watchlist cache, and saved PC hardware profile on this device, and open our account deletion request portal.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete & Wipe Data',
          style: 'destructive',
          onPress: async () => {
            try {
              if (isAuthenticated) {
                await logout();
              }
              await AsyncStorage.multiRemove([
                '@gamerbase_my_pc_rig',
                '@gamerbase_watchlist_v1',
                '@gamerbase_moderation',
              ]);
            } catch {}
            handleOpenLink(
              'https://gamerbase.co/contact-us?subject=Account%20Deletion%20Request'
            );
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      <Text variant="titleMedium" style={[styles.title, { color: colors.text }]}>
        GAMERBASE OVERVIEW
      </Text>
      <Text variant="bodySmall" style={[styles.subtitle, { color: colors.textSecondary }]}>
        Official PC hardware compatibility, benchmark telemetry & squad companion.
      </Text>

      {/* Appearance Switch Card using React Native Paper List + Switch */}
      <Surface
        elevation={1}
        style={[
          styles.paperCard,
          { backgroundColor: colors.backgroundCard, borderColor: colors.border },
        ]}
      >
        <List.Item
          title={isDark ? 'Dark Emerald Material Theme' : 'Light Clean Material Theme'}
          description="Matches GamerBase Web Material 3 palette"
          left={(props) => (
            <List.Icon
              {...props}
              icon={isDark ? 'weather-night' : 'white-balance-sunny'}
              color={colors.primary}
            />
          )}
          right={() => (
            <Switch value={isDark} onValueChange={toggleTheme} color={colors.primary} />
          )}
          titleStyle={{ color: colors.text, fontWeight: '800', fontSize: 14 }}
          descriptionStyle={{ color: colors.textSecondary, fontSize: 11.5 }}
        />
      </Surface>

      {/* Verified Companion Overview */}
      <Card style={[styles.aboutCard, { marginTop: 14 }]} highlight>
        <Text variant="titleSmall" style={{ color: colors.text, fontWeight: '800', marginBottom: 6 }}>
          Verified GamerBase Companion
        </Text>
        <Text style={[styles.policyText, { color: colors.textSecondary }]}>
          GamerBase Mobile delivers verified PC system requirements, real-world FPS benchmarks,
          voice cast & trailer intel, hardware calculators, and community LFG squad lobbies.
        </Text>
        <View style={styles.chipsRow}>
          <Chip compact icon="shield-check" mode="flat">
            Official Specs
          </Chip>
          <Chip compact icon="speedometer" mode="flat">
            FPS Telemetry
          </Chip>
        </View>
      </Card>

      {/* Legal, Privacy & Support List Section */}
      <Surface
        elevation={1}
        style={[
          styles.paperCard,
          { backgroundColor: colors.backgroundCard, borderColor: colors.border, marginTop: 14 },
        ]}
      >
        <List.Section>
          <List.Subheader style={{ color: colors.textSecondary, fontWeight: '800', fontSize: 11 }}>
            LEGAL, PRIVACY & SUPPORT
          </List.Subheader>
          {LEGAL_LINKS.map((item, idx) => (
            <React.Fragment key={item.title}>
              {idx > 0 && <Divider style={{ backgroundColor: colors.border }} />}
              <List.Item
                title={item.title}
                description={item.subtitle}
                left={(props) => <List.Icon {...props} icon={item.icon} color={colors.primary} />}
                right={(props) => <List.Icon {...props} icon="open-in-new" color={colors.textMuted} />}
                onPress={() => handleOpenLink(item.url)}
                titleStyle={{ color: colors.text, fontWeight: '700', fontSize: 13.5 }}
                descriptionStyle={{ color: colors.textSecondary, fontSize: 11.5 }}
              />
            </React.Fragment>
          ))}
          <Divider style={{ backgroundColor: colors.border }} />
          <List.Item
            title="Delete Account & Local Data"
            description="Wipe local rig/watchlist data & submit permanent account deletion"
            left={(props) => <List.Icon {...props} icon="delete-alert-outline" color={colors.crimson} />}
            right={(props) => <List.Icon {...props} icon="chevron-right" color={colors.crimson} />}
            onPress={handleDeleteAccount}
            titleStyle={{ color: colors.crimson, fontWeight: '800', fontSize: 13.5 }}
            descriptionStyle={{ color: colors.textSecondary, fontSize: 11.5 }}
          />
        </List.Section>
      </Surface>

      {/* App Version & Status */}
      <Surface
        elevation={1}
        style={[
          styles.paperCard,
          { backgroundColor: colors.backgroundCard, borderColor: colors.border, marginTop: 14 },
        ]}
      >
        <List.Item
          title="GamerBase Mobile"
          description="Version 1.0.0 • Cloud Sync Active"
          left={(props) => <List.Icon {...props} icon="check-decagram" color={colors.emerald} />}
          right={() => (
            <Chip compact selected style={{ alignSelf: 'center', marginRight: 8 }}>
              Online
            </Chip>
          )}
          titleStyle={{ color: colors.text, fontWeight: '800', fontSize: 13.5 }}
          descriptionStyle={{ color: colors.textSecondary, fontSize: 11.5 }}
        />
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: THEME.spacing.lg,
    paddingBottom: 36,
  },
  title: {
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: THEME.spacing.lg,
  },
  paperCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  aboutCard: {
    padding: THEME.spacing.md,
  },
  policyText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
});
