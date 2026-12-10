import AppHeader from '@/components/base/AppHeader';
import CustomText from '@/components/base/CustomText';
import { useAppTheme } from '@/core/theme/ThemeContext';
import { hp, normalize } from '@/utils/layout';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from '../styles/SelectWalletTypeScreen.styles';

interface WalletType {
  id: 'tracking';
  name: string;
  icon: string;
  description: string;
  nextRoute: string;
}


const SelectWalletTypeScreen: React.FC = () => {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const [selectedType, setSelectedType] =
    useState<WalletType | null>(null);

  const WALLET_TYPES: WalletType[] = [
    {
      id: 'tracking',
      name: t('wallet.type_tracking_name'),
      icon: 'wallet-outline',
      description: t('wallet.type_tracking_desc'),
      nextRoute: '/(protected)/wallet/tracker/create-basic',
    },
  ];

  const handleContinue = () => {
    if (!selectedType) return;
    router.replace(selectedType.nextRoute as any);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <AppHeader title={t("wallet.select_type_title")} showBackButton />

      <ScrollView style={styles.content}>
        <View style={{ alignItems: 'center' }}>
          <CustomText style={[styles.subtitle, { color: colors.icon }]}>
            {t("wallet.select_type_subtitle")}
          </CustomText>
        </View>

        <View style={styles.typeList}>
          {WALLET_TYPES.map((type) => {
            const active = selectedType?.id === type.id;

            return (
              <TouchableOpacity
                key={type.id}
                activeOpacity={0.7}
                onPress={() => setSelectedType(type)}
                style={[
                  styles.typeCard,
                  { backgroundColor: colors.card },
                  active && {
                    borderColor: colors.tint,
                    borderWidth: 2,
                  },
                ]}
              >
                <View style={styles.leftContent}>
                  <LinearGradient
                    colors={colors.gradianBase}
                    style={styles.iconContainer}
                  >
                    <Ionicons
                      name={type.icon as any}
                      size={normalize(28)}
                      color="#fff"
                    />
                  </LinearGradient>
                </View>

                <View style={styles.rightContent}>
                  <CustomText
                    style={[styles.typeName, { color: colors.text }]}
                  >
                    {type.name}
                  </CustomText>
                  <CustomText
                    style={[
                      styles.typeDescription,
                      { color: colors.icon },
                    ]}
                  >
                    {type.description}
                  </CustomText>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: hp(10) }} />
      </ScrollView>

      <View
        style={[
          styles.bottomButton,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleContinue}
          disabled={!selectedType}
          style={styles.continueButton}
        >
          <LinearGradient
            colors={
              selectedType
                ? colors.gradianBase
                : [colors.border, colors.border]
            }
            style={styles.continueButtonGradient}
          >
            <CustomText style={styles.continueButtonText}>
              {t("common.continue")}
            </CustomText>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};



export default SelectWalletTypeScreen;
