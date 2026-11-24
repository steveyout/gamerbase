import React, { useEffect, useState, useRef } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { THEME } from '../../src/constants/theme';
import { useSquadStore } from '../../src/store/useSquadStore';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useThemeStore } from '../../src/store/useThemeStore';
import { Card } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { SlotClaimModal } from '../../src/components/SlotClaimModal';
import { MaterialRipple } from '../../src/components/MaterialRipple';
import { SquadRoomDetailSkeleton } from '../../src/components/Skeleton';
import { ChatMessage, SquadSlot } from '../../src/types';

const QUICK_ACTIONS = [
  '⚡ Ready Up!',
  '🎯 Drop In-Game ID',
  '🚀 Launching Match',
  '🔥 Need 1 More!',
  '🛡️ GG Squad!',
];

export default function SquadRoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { colors } = useThemeStore();

  const {
    activeRoom,
    activeMessages,
    enterRoom,
    leaveCurrentRoom,
    claimSlot,
    releaseSlot,
    sendChatMessage,
    sendQuickAction,
    toggleMessageReaction,
  } = useSquadStore();

  const { user, guestGamertag, guestDiscordTag, isAuthenticated, requireAuth } = useAuthStore();

  const [messageInput, setMessageInput] = useState('');
  const [claimingSlotNumber, setClaimingSlotNumber] = useState<number | null>(null);
  const flatListRef = useRef<FlatList>(null);

  const currentGamerName = user?.username || guestGamertag || 'GuestPlayer';

  useEffect(() => {
    if (id) {
      enterRoom(id);
    }
    return () => {
      leaveCurrentRoom();
    };
  }, [id, enterRoom, leaveCurrentRoom]);

  useEffect(() => {
    if (activeMessages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 150);
    }
  }, [activeMessages]);

  const handleSendMessage = () => {
    const trimmed = messageInput.trim();
    if (!trimmed) return;
    requireAuth('Sign in to send messages in squad chat.', () => {
      const sender = useAuthStore.getState().user?.username || currentGamerName;
      sendChatMessage(trimmed, sender);
      setMessageInput('');
    });
  };

  const handleQuickAction = (actionText: string) => {
    requireAuth('Sign in to send quick alerts in squad chat.', () => {
      const sender = useAuthStore.getState().user?.username || currentGamerName;
      sendQuickAction(actionText, sender);
    });
  };

  const handleCopyTag = async (tag: string) => {
    await Clipboard.setStringAsync(tag);
    Alert.alert('Gamertag Copied! 📋', `${tag} is ready to paste into your game launcher.`);
  };

  const handleCopyInvite = async () => {
    const inviteLink = `https://gamerbase.co/squad/${activeRoom?.id || id}`;
    await Clipboard.setStringAsync(inviteLink);
    Alert.alert('Squad Invite Copied! 🔗', 'Share with friends to rally in this room.');
  };

  if (!activeRoom) {
    return <SquadRoomDetailSkeleton />;
  }

  const filledCount = activeRoom.slots.filter((s) => s.isFilled).length;

  const renderSlotItem = (slot: SquadSlot) => {
    const isMe =
      (user && slot.userId === user.id) ||
      slot.gamerTag === currentGamerName;

    return (
      <Card
        key={slot.slotNumber}
        style={[
          styles.slotCard,
          slot.isFilled ? styles.slotCardFilled : styles.slotCardEmpty,
          isMe ? styles.slotCardMine : null,
        ]}>
        <View style={styles.slotHeader}>
          <View style={styles.slotRoleRow}>
            {slot.role === 'LEADER' ? (
              <Badge label="LEADER" variant="amber" icon="👑" />
            ) : slot.isFilled ? (
              <Badge label="SQUADMATE" variant="emerald" icon="🛡️" />
            ) : (
              <Badge label={`SLOT #${slot.slotNumber}`} variant="muted" />
            )}
            {slot.isReady ? (
              <Badge label="READY" variant="emerald" />
            ) : null}
          </View>

          {slot.isFilled && slot.gamerTag ? (
            <MaterialRipple
              style={styles.copyTagBtn}
              rippleColor="rgba(0, 167, 111, 0.25)"
              onPress={() => handleCopyTag(slot.gamerTag!)}>
              <Ionicons name="copy-outline" size={13} color="#00A76F" />
              <Text style={styles.copyTagText}>Copy ID</Text>
            </MaterialRipple>
          ) : null}
        </View>

        {slot.isFilled ? (
          <View style={styles.slotBody}>
            <Text style={[styles.slotGamertag, { color: colors.text }]} numberOfLines={1}>
              {slot.gamerTag || 'Squad Player'}
            </Text>
            {slot.discordTag ? (
              <Text style={[styles.slotDiscord, { color: colors.textMuted }]}>
                Discord: {slot.discordTag}
              </Text>
            ) : null}

            {isMe && slot.role !== 'LEADER' ? (
              <MaterialRipple
                style={styles.leaveSlotBtn}
                rippleColor="rgba(255, 86, 48, 0.25)"
                onPress={() => releaseSlot(slot.slotNumber)}>
                <Text style={styles.leaveSlotText}>Leave Slot</Text>
              </MaterialRipple>
            ) : null}
          </View>
        ) : (
          <View style={styles.emptySlotBody}>
            <Text style={[styles.emptySlotHint, { color: colors.textMuted }]}>
              Open Slot Ready to Join
            </Text>
            <MaterialRipple
              style={styles.claimSlotBtn}
              rippleColor="rgba(255, 255, 255, 0.35)"
              onPress={() =>
                requireAuth('Sign in to claim a slot in this squad lobby.', () =>
                  setClaimingSlotNumber(slot.slotNumber)
                )
              }>
              <Text style={styles.claimSlotBtnText}>Claim Slot #{slot.slotNumber}</Text>
            </MaterialRipple>
          </View>
        )}
      </Card>
    );
  };

  const renderMessageBubble = ({ item }: { item: ChatMessage }) => {
    const isMe = item.senderName === currentGamerName;
    const isSystem = item.role === 'SYSTEM' || item.type === 'SYSTEM_ALERT';
    const isQuick = item.type === 'QUICK_ACTION';

    if (isSystem) {
      return (
        <View style={styles.systemBubble}>
          <Ionicons name="shield-checkmark" size={14} color="#00A76F" />
          <Text style={styles.systemMessageText}>{item.message}</Text>
        </View>
      );
    }

    return (
      <View
        style={[
          styles.bubbleWrapper,
          isMe ? styles.bubbleWrapperRight : styles.bubbleWrapperLeft,
        ]}>
        {!isMe && (
          <View style={styles.bubbleSenderRow}>
            <View
              style={[
                styles.senderAvatarCircle,
                { backgroundColor: colors.backgroundElevated },
              ]}>
              <Text style={styles.senderAvatarText}>
                {item.senderName.slice(0, 2).toUpperCase()}
              </Text>
            </View>
            {item.role === 'LEADER' ? (
              <Text style={styles.leaderBadge}>👑 Leader</Text>
            ) : null}
            <Text style={[styles.senderName, { color: colors.textSecondary }]}>
              {item.senderName}
            </Text>
          </View>
        )}

        <View
          style={[
            styles.bubbleContainer,
            isMe ? styles.bubbleContainerRight : styles.bubbleContainerLeft,
          ]}>
          {isMe && !isQuick ? (
            <LinearGradient
              colors={THEME.gradients.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.bubble, styles.bubbleRightGradient]}>
              <Text style={styles.messageTextRight}>{item.message}</Text>
              <View style={styles.metaRowRight}>
                <Text style={styles.timestampRight}>{item.timestamp}</Text>
                <Ionicons name="checkmark-done" size={14} color="#5BE49B" />
              </View>
            </LinearGradient>
          ) : (
            <View
              style={[
                styles.bubble,
                styles.bubbleLeft,
                { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                isQuick && styles.bubbleQuickAction,
              ]}>
              <Text
                style={[
                  styles.messageTextLeft,
                  { color: colors.text },
                  isQuick && styles.quickActionText,
                ]}>
                {item.message}
              </Text>
              <View style={styles.metaRowLeft}>
                <Text style={[styles.timestampLeft, { color: colors.textMuted }]}>
                  {item.timestamp}
                </Text>
              </View>
            </View>
          )}

          {/* Reactions Pill */}
          {item.reactions && item.reactions.length > 0 ? (
            <View
              style={[
                styles.reactionsWrapper,
                isMe ? styles.reactionsWrapperRight : styles.reactionsWrapperLeft,
              ]}>
              {item.reactions.map((r, rIdx) => (
                <MaterialRipple
                  key={rIdx}
                  style={[
                    styles.reactionPill,
                    { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                    r.userReacted && styles.reactionPillActive,
                  ]}
                  onPress={() =>
                    requireAuth('Sign in to react to squad chat messages.', () =>
                      toggleMessageReaction(item.id, r.emoji)
                    )
                  }>
                  <Text style={styles.reactionPillEmoji}>{r.emoji}</Text>
                  <Text
                    style={[
                      styles.reactionPillCount,
                      { color: colors.textSecondary },
                      r.userReacted && styles.reactionPillCountActive,
                    ]}>
                    {r.count}
                  </Text>
                </MaterialRipple>
              ))}
            </View>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 92 : 84}>
      {/* Top Squad Room Header */}
      <View
        style={[
          styles.briefingHeader,
          { backgroundColor: colors.backgroundCard, borderBottomColor: colors.border },
        ]}>
        <View style={styles.headerLeft}>
          <Text style={styles.briefingGame}>{activeRoom.gameTitle}</Text>
          <Text style={[styles.briefingTitle, { color: colors.text }]} numberOfLines={1}>
            {activeRoom.title}
          </Text>
          <View style={styles.headerBadges}>
            <Badge
              label={`${filledCount}/${activeRoom.maxSlots} SLOTS`}
              variant={filledCount >= activeRoom.maxSlots ? 'crimson' : 'emerald'}
            />
            <Badge label={activeRoom.region} variant="muted" />
            <Badge label="LIVE CHAT" variant="emerald" />
          </View>
        </View>

        {/* Invite & Share Action */}
        <View style={styles.headerActions}>
          <MaterialRipple
            style={[
              styles.inviteBtn,
              { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
            ]}
            rippleColor="rgba(0, 167, 111, 0.25)"
            onPress={handleCopyInvite}>
            <Ionicons name="share-social-outline" size={17} color="#00A76F" />
          </MaterialRipple>
        </View>
      </View>

      {/* Slots Section (Horizontal Drawer) */}
      <View style={[styles.slotsSection, { borderBottomColor: colors.border }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.slotsScrollContainer}>
          {activeRoom.slots.map(renderSlotItem)}
        </ScrollView>
      </View>

      {/* Quick Action Pills Bar */}
      <View
        style={[
          styles.quickActionsBar,
          { backgroundColor: colors.backgroundSubtle, borderBottomColor: colors.border },
        ]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {QUICK_ACTIONS.map((action, idx) => (
            <MaterialRipple
              key={idx}
              style={[
                styles.quickActionPill,
                { backgroundColor: colors.backgroundCard },
              ]}
              rippleColor="rgba(0, 167, 111, 0.25)"
              onPress={() => handleQuickAction(action)}>
              <Text style={styles.quickActionPillText}>{action}</Text>
            </MaterialRipple>
          ))}
        </ScrollView>
      </View>

      {/* Live Squad Room Chat */}
      <FlatList
        ref={flatListRef}
        data={activeMessages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessageBubble}
        contentContainerStyle={styles.messagesList}
        keyboardShouldPersistTaps="handled"
      />

      {/* Safe-Area Protected Input Bar (Above Native Navigation Buttons) */}
      <View
        style={[
          styles.inputBar,
          {
            backgroundColor: colors.backgroundCard,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom + 8, 14),
          },
        ]}>
        <TextInput
          style={[
            styles.inputField,
            {
              backgroundColor: colors.backgroundElevated,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          placeholder={
            isAuthenticated
              ? `Message squad as ${currentGamerName}...`
              : 'Sign in or type a message to join chat...'
          }
          placeholderTextColor={colors.textMuted}
          value={messageInput}
          onChangeText={setMessageInput}
          onSubmitEditing={handleSendMessage}
          returnKeyType="send"
        />

        <MaterialRipple
          style={[styles.sendBtn, !messageInput.trim() && styles.sendBtnDisabled]}
          rippleColor="rgba(255, 255, 255, 0.35)"
          onPress={handleSendMessage}
          disabled={!messageInput.trim()}>
          <Ionicons
            name="paper-plane"
            size={16}
            color={messageInput.trim() ? '#FFFFFF' : colors.textMuted}
          />
        </MaterialRipple>
      </View>

      {/* Slot Claim Modal */}
      <SlotClaimModal
        visible={claimingSlotNumber !== null}
        slotNumber={claimingSlotNumber || 1}
        initialGamerTag={user?.username || guestGamertag || ''}
        initialDiscordTag={guestDiscordTag || ''}
        onClose={() => setClaimingSlotNumber(null)}
        onClaim={(gamerTag, discordTag) => {
          if (claimingSlotNumber) {
            claimSlot(claimingSlotNumber, gamerTag, discordTag);
          }
          setClaimingSlotNumber(null);
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  briefingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: THEME.spacing.md,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flex: 1,
    marginRight: 10,
  },
  briefingGame: {
    fontSize: 11,
    fontWeight: '800',
    color: '#00A76F',
    letterSpacing: 0.8,
  },
  briefingTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginVertical: 2,
  },
  headerBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inviteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  slotsSection: {
    paddingVertical: THEME.spacing.sm,
    borderBottomWidth: 1,
  },
  slotsScrollContainer: {
    paddingHorizontal: THEME.spacing.lg,
    gap: THEME.spacing.md,
  },
  slotCard: {
    width: 200,
    padding: THEME.spacing.md,
  },
  slotCardFilled: {
    borderColor: '#00A76F',
    backgroundColor: 'rgba(0, 167, 111, 0.08)',
  },
  slotCardEmpty: {
    borderStyle: 'dashed',
  },
  slotCardMine: {
    borderColor: '#00A76F',
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
  },
  slotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  slotRoleRow: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  copyTagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: THEME.borderRadius.sm,
  },
  copyTagText: {
    color: '#00A76F',
    fontSize: 10,
    fontWeight: '700',
  },
  slotBody: {
    marginTop: 4,
  },
  slotGamertag: {
    fontSize: 14,
    fontWeight: '800',
  },
  slotDiscord: {
    fontSize: 11,
    marginTop: 2,
  },
  leaveSlotBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: THEME.borderRadius.sm,
  },
  leaveSlotText: {
    color: '#FF5630',
    fontSize: 11,
    fontWeight: '700',
  },
  emptySlotBody: {
    marginTop: 4,
    alignItems: 'center',
  },
  emptySlotHint: {
    fontSize: 11,
    marginBottom: 8,
    textAlign: 'center',
  },
  claimSlotBtn: {
    backgroundColor: THEME.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: THEME.borderRadius.sm,
  },
  claimSlotBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  quickActionsBar: {
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  quickActionPill: {
    borderWidth: 1,
    borderColor: 'rgba(0, 167, 111, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: THEME.borderRadius.full,
    marginRight: 8,
  },
  quickActionPillText: {
    color: '#00A76F',
    fontSize: 11,
    fontWeight: '700',
  },
  messagesList: {
    padding: THEME.spacing.lg,
    gap: THEME.spacing.md,
  },
  systemBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    borderColor: '#00A76F',
    borderWidth: 1,
    borderRadius: THEME.borderRadius.md,
    padding: 10,
    gap: 8,
    alignSelf: 'center',
  },
  systemMessageText: {
    color: '#00A76F',
    fontSize: 12,
    fontWeight: '600',
  },
  bubbleWrapper: {
    maxWidth: '85%',
    marginBottom: 4,
  },
  bubbleWrapperLeft: {
    alignSelf: 'flex-start',
  },
  bubbleWrapperRight: {
    alignSelf: 'flex-end',
  },
  bubbleSenderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  senderAvatarCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#00A76F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  senderAvatarText: {
    color: '#00A76F',
    fontSize: 9,
    fontWeight: '800',
  },
  leaderBadge: {
    fontSize: 10,
    color: '#FFAB00',
    fontWeight: '800',
  },
  senderName: {
    fontSize: 11,
    fontWeight: '600',
  },
  bubbleContainer: {
    position: 'relative',
  },
  bubbleContainerLeft: {
    alignItems: 'flex-start',
  },
  bubbleContainerRight: {
    alignItems: 'flex-end',
  },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleLeft: {
    borderWidth: 1,
    borderBottomLeftRadius: 4,
  },
  bubbleRightGradient: {
    borderBottomRightRadius: 4,
    ...THEME.shadows.card,
  },
  bubbleQuickAction: {
    backgroundColor: 'rgba(0, 167, 111, 0.18)',
    borderColor: '#00A76F',
  },
  messageTextLeft: {
    fontSize: 13,
    lineHeight: 18,
  },
  messageTextRight: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 18,
  },
  quickActionText: {
    color: '#00A76F',
    fontWeight: '700',
  },
  metaRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timestampLeft: {
    fontSize: 10,
  },
  metaRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  timestampRight: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.75)',
  },
  reactionsWrapper: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  reactionsWrapperLeft: {
    alignSelf: 'flex-start',
  },
  reactionsWrapperRight: {
    alignSelf: 'flex-end',
  },
  reactionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: THEME.borderRadius.full,
    gap: 3,
  },
  reactionPillActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  reactionPillEmoji: {
    fontSize: 12,
  },
  reactionPillCount: {
    fontSize: 10,
    fontWeight: '700',
  },
  reactionPillCountActive: {
    color: '#00A76F',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.md,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  inputField: {
    flex: 1,
    borderWidth: 1,
    borderRadius: THEME.borderRadius.full,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontSize: 13,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: THEME.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
});
