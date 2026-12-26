import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AVAILABLE_LANGUAGES, LanguageCode, useI18n } from '../../core/i18n';
import { BackArrowIcon } from '../../shared/components/AppIcons';
import { COLORS } from '../../shared/theme';

interface Props {
  onDone: () => void;
  showBack?: boolean;
}

export const LanguageScreen: React.FC<Props> = ({ onDone, showBack = false }) => {
  const { language, confirmLanguage, t } = useI18n();
  const [selected, setSelected] = useState<LanguageCode>(language);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        {showBack ? (
          <TouchableOpacity style={styles.backBtn} onPress={onDone}>
            <BackArrowIcon size={20} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <View style={styles.backSpacer} />
        )}
        <Text style={styles.headerTitle}>{t.languageHeader}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t.chooseLanguage}</Text>
        <Text style={styles.sub}>{t.languageSub}</Text>

        <View style={styles.grid}>
          {AVAILABLE_LANGUAGES.map((item) => {
            const active = selected === item.code;
            return (
              <TouchableOpacity
                key={item.code}
                style={[styles.langCard, active && styles.langCardActive]}
                onPress={() => setSelected(item.code)}
                activeOpacity={0.85}
              >
                <Text style={[styles.langText, active && styles.langTextActive]}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={styles.continueBtn}
          onPress={() => {
            confirmLanguage(selected);
            onDone();
          }}
          activeOpacity={0.85}
        >
          <Text style={styles.continueText}>{t.continue}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.canvas },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 12,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backSpacer: { width: 12 },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  body: { padding: 18, paddingBottom: 40 },
  title: { fontSize: 25, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3 },
  sub: { fontSize: 13.5, color: COLORS.muted, marginTop: 6, marginBottom: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  langCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.navy,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  langCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  langText: { fontSize: 16.5, fontWeight: '800', color: COLORS.text },
  langTextActive: { color: COLORS.primaryDark },
  continueBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 22,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  continueText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '800' },
});
