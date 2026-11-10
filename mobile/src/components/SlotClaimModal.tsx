import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { THEME } from '../constants/theme';
import { Badge } from './Badge';
import { MaterialRipple } from './MaterialRipple';

interface SlotClaimModalProps {
  visible: boolean;
  slotNumber: number | null;
  gameTitle?: string;
  onClose: () => void;
  onClaim: (gamerTag: string, discordTag?: string) => void;
  initialGamerTag?: string;
  initialDiscordTag?: string;
  defaultGamertag?: string;
  defaultDiscord?: string;
}

export const SlotClaimModal: React.FC<SlotClaimModalProps> = ({
  visible,
  slotNumber,
  gameTitle = 'Squad Mission',
  onClose,
  onClaim,
  initialGamerTag,
  initialDiscordTag,
  defaultGamertag = '',
  defaultDiscord = '',
}) => {
  const [gamerTag, setGamerTag] = useState(initialGamerTag || defaultGamertag);
  const [discordTag, setDiscordTag] = useState(initialDiscordTag || defaultDiscord);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!gamerTag.trim()) {
      setError('Please provide your In-Game ID or Gamertag');
      return;
    }
    onClaim(gamerTag.trim(), discordTag.trim());
    setError('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Claim Squad Slot #{slotNumber}</Text>
              <Text style={styles.subtitle}>Deploy into {gameTitle}</Text>
            </View>
            <Badge label="LOBBY" variant="cyan" />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>IN-GAME ID / GAMERTAG *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Riot#TAG, SteamID, PUBG Name"
              placeholderTextColor={THEME.colors.textMuted}
              value={gamerTag}
              onChangeText={(text) => {
                setGamerTag(text);
                setError('');
              }}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>DISCORD TAG (OPTIONAL)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. gamer_hero#1234 or @username"
              placeholderTextColor={THEME.colors.textMuted}
              value={discordTag}
              onChangeText={setDiscordTag}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.actions}>
            <MaterialRipple
              style={styles.cancelBtn}
              rippleColor="rgba(255, 255, 255, 0.15)"
              onPress={onClose}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </MaterialRipple>

            <MaterialRipple
              style={styles.claimBtn}
              rippleColor="rgba(255, 255, 255, 0.35)"
              onPress={handleSubmit}>
              <Text style={styles.claimBtnText}>Lock Slot #{slotNumber}</Text>
            </MaterialRipple>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 15, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: THEME.spacing.lg,
  },
  modalContent: {
    width: '100%',
    backgroundColor: THEME.colors.backgroundCard,
    borderRadius: THEME.borderRadius.xl,
    padding: THEME.spacing.xl,
    borderWidth: 1,
    borderColor: THEME.colors.primary,
    ...THEME.shadows.dialog,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: THEME.spacing.lg,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: THEME.colors.textSecondary,
    marginTop: 2,
  },
  errorText: {
    color: THEME.colors.crimson,
    fontSize: 12,
    marginBottom: THEME.spacing.md,
  },
  inputGroup: {
    marginBottom: THEME.spacing.md,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.primaryLight,
    marginBottom: THEME.spacing.xs,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: THEME.colors.backgroundSubtle,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderRadius: THEME.borderRadius.md,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 12,
    color: THEME.colors.text,
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: THEME.spacing.lg,
    gap: THEME.spacing.sm,
  },
  cancelBtn: {
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: 12,
    borderRadius: THEME.borderRadius.md,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: THEME.colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  claimBtn: {
    backgroundColor: THEME.colors.primary,
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: 12,
    borderRadius: THEME.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
});
