import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../constants/theme';
import { useThemeStore } from '../store/useThemeStore';
import { MaterialRipple } from './MaterialRipple';

export interface SearchOption {
  id: string | number;
  label: string;
  sublabel?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  coverUrl?: string;
  badge?: string;
  data?: any;
}

interface SearchSelectModalProps {
  visible: boolean;
  title: string;
  searchPlaceholder?: string;
  options: SearchOption[];
  selectedId?: string | number | null;
  onSelect: (option: SearchOption) => void;
  onClose: () => void;
  onSearchAsync?: (query: string) => Promise<SearchOption[]> | void;
  allowClear?: boolean;
  clearLabel?: string;
  allowCustomInput?: boolean;
  customInputLabel?: string;
}

export const SearchSelectModal: React.FC<SearchSelectModalProps> = ({
  visible,
  title,
  searchPlaceholder = 'Search options...',
  options,
  selectedId,
  onSelect,
  onClose,
  onSearchAsync,
  allowClear = false,
  clearLabel = 'None / Clear Selection',
  allowCustomInput = false,
  customInputLabel = 'Use Custom',
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useThemeStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [asyncResults, setAsyncResults] = useState<SearchOption[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!visible) {
      setSearchQuery('');
      setAsyncResults(null);
      setIsSearching(false);
    }
  }, [visible]);

  useEffect(() => {
    if (!onSearchAsync || !searchQuery.trim()) {
      setAsyncResults(null);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        const res = await onSearchAsync(searchQuery.trim());
        if (Array.isArray(res)) {
          setAsyncResults(res);
        }
      } catch {
        // Fallback to local filter
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [searchQuery, onSearchAsync]);

  const displayedOptions = asyncResults !== null
    ? asyncResults
    : options.filter((opt) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          opt.label.toLowerCase().includes(q) ||
          (opt.sublabel && opt.sublabel.toLowerCase().includes(q))
        );
      });

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: isDark ? '#0A130E' : '#FFFFFF',
              borderColor: isDark ? '#00A76F' : '#00A76F',
              paddingBottom: Math.max(insets.bottom + 10, 20),
            },
          ]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.dragHandle} />
            <View style={styles.headerRow}>
              <View style={styles.titleWrap}>
                <Ionicons name="search" size={17} color="#00A76F" />
                <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
              </View>
              <MaterialRipple borderless onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </MaterialRipple>
            </View>

            {/* Search Input Bar */}
            <View
              style={[
                styles.searchBar,
                { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
              ]}>
              <Ionicons name="search-outline" size={16} color={colors.textMuted} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder={searchPlaceholder}
                placeholderTextColor={colors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCorrect={false}
                autoCapitalize="none"
                clearButtonMode="while-editing"
              />
              {isSearching && <ActivityIndicator size="small" color="#00A76F" />}
              {searchQuery.length > 0 && !isSearching && (
                <MaterialRipple borderless onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={16} color={colors.textMuted} />
                </MaterialRipple>
              )}
            </View>
          </View>

          {/* Optional Clear / Deselect Button */}
          {allowClear && (
            <MaterialRipple
              style={[
                styles.clearPill,
                { borderColor: colors.border, backgroundColor: colors.backgroundElevated },
              ]}
              onPress={() => {
                onSelect({ id: '', label: clearLabel });
                onClose();
              }}>
              <Ionicons name="remove-circle-outline" size={15} color="#FF5630" />
              <Text style={styles.clearText}>{clearLabel}</Text>
            </MaterialRipple>
          )}

          {/* Custom Free-Text Option when user types any model */}
          {allowCustomInput && searchQuery.trim().length > 0 && (
            <MaterialRipple
              style={[
                styles.customPill,
                {
                  backgroundColor: 'rgba(0, 167, 111, 0.14)',
                  borderColor: 'rgba(0, 167, 111, 0.45)',
                },
              ]}
              onPress={() => {
                const customVal = searchQuery.trim();
                onSelect({ id: customVal, label: customVal, badge: 'CUSTOM' });
                onClose();
              }}>
              <Ionicons name="create-outline" size={16} color="#00A76F" />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.customPillTitle} numberOfLines={1}>
                  {customInputLabel}: "{searchQuery.trim()}"
                </Text>
                <Text style={[styles.customPillSub, { color: colors.textSecondary }]} numberOfLines={1}>
                  Apply exact custom hardware model to your PC profile
                </Text>
              </View>
              <View style={styles.badgePill}>
                <Text style={styles.badgeText}>CUSTOM</Text>
              </View>
            </MaterialRipple>
          )}

          {/* Options List */}
          <FlatList
            data={displayedOptions}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Ionicons name="search-outline" size={36} color={colors.textMuted} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  {isSearching ? 'Searching database...' : 'No matching options found'}
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const isSelected = String(selectedId) === String(item.id);
              return (
                <MaterialRipple
                  style={[
                    styles.optionItem,
                    {
                      backgroundColor: isSelected
                        ? 'rgba(0, 167, 111, 0.14)'
                        : colors.backgroundCard,
                      borderColor: isSelected ? '#00A76F' : colors.border,
                    },
                  ]}
                  onPress={() => {
                    onSelect(item);
                    onClose();
                  }}>
                  {item.coverUrl ? (
                    <Image source={{ uri: item.coverUrl }} style={styles.coverImage} />
                  ) : item.icon ? (
                    <View
                      style={[
                        styles.iconBox,
                        {
                          backgroundColor: isSelected
                            ? 'rgba(0, 167, 111, 0.22)'
                            : colors.backgroundElevated,
                        },
                      ]}>
                      <Ionicons
                        name={item.icon}
                        size={18}
                        color={isSelected ? '#00A76F' : colors.textSecondary}
                      />
                    </View>
                  ) : (
                    <View style={styles.defaultAvatarBox}>
                      <Text style={styles.defaultAvatarText}>
                        {item.label.slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                  )}

                  <View style={styles.labelCol}>
                    <Text
                      style={[
                        styles.itemLabel,
                        { color: colors.text },
                        isSelected && styles.itemLabelActive,
                      ]}
                      numberOfLines={1}>
                      {item.label}
                    </Text>
                    {item.sublabel ? (
                      <Text
                        style={[styles.itemSublabel, { color: colors.textSecondary }]}
                        numberOfLines={1}>
                        {item.sublabel}
                      </Text>
                    ) : null}
                  </View>

                  {item.badge ? (
                    <View style={styles.badgePill}>
                      <Text style={styles.badgeText}>{item.badge}</Text>
                    </View>
                  ) : null}

                  <View style={styles.checkCol}>
                    <Ionicons
                      name={isSelected ? 'checkmark-circle' : 'chevron-forward'}
                      size={18}
                      color={isSelected ? '#00A76F' : colors.textMuted}
                    />
                  </View>
                </MaterialRipple>
              );
            }}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 8, 6, 0.82)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '82%',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 2,
    ...THEME.shadows.dialog,
  },
  dragHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0, 167, 111, 0.45)',
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 999,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 2,
  },
  clearPill: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  clearText: {
    color: '#FF5630',
    fontSize: 12,
    fontWeight: '700',
  },
  customPill: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.2,
    gap: 10,
  },
  customPillTitle: {
    color: '#00A76F',
    fontSize: 13,
    fontWeight: '800',
  },
  customPillSub: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 1,
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
    gap: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.2,
    gap: 12,
  },
  coverImage: {
    width: 38,
    height: 48,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 167, 111, 0.1)',
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  defaultAvatarBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  defaultAvatarText: {
    color: '#00A76F',
    fontWeight: '900',
    fontSize: 12,
  },
  labelCol: {
    flex: 1,
    minWidth: 0,
  },
  itemLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  itemLabelActive: {
    color: '#00A76F',
    fontWeight: '900',
  },
  itemSublabel: {
    fontSize: 11,
    marginTop: 2,
  },
  badgePill: {
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    color: '#00A76F',
    fontSize: 10,
    fontWeight: '800',
  },
  checkCol: {
    marginLeft: 4,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
