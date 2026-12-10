import { AntDesign, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useOTAContext } from '@/contexts/OTAContext';
import { useAppTheme } from '../../core/theme/ThemeContext';
import { normalize } from '../../utils/layout';
import CustomText from '../base/CustomText';

const HIDE_DURATION = 3 * 60 * 1000; // 3 minutes
const HIDE_TIMESTAMP_KEY = 'updateBannerHideTimestampv2';

const UpdateOtaModal = () => {
    const {
        isOtaUpdateAvailable,
        isOtaDownloading,
        isOtaUpdateReady,
        startOtaUpdate,
        reloadOtaApp,
        otaPriority
    } = useOTAContext();

    const [isVisible, setIsVisible] = useState(false);
    const { colors } = useAppTheme();
    const { t } = useTranslation();

    useEffect(() => {
        let timerId: ReturnType<typeof setTimeout> | undefined;

        const checkVisibility = async () => {
            if (isOtaUpdateAvailable) {
                if (otaPriority === 'force') {
                    setIsVisible(true);
                    return;
                }

                const hideTimestamp = await AsyncStorage.getItem(HIDE_TIMESTAMP_KEY);
                if (hideTimestamp) {
                    const hiddenUntil = parseInt(hideTimestamp, 10);
                    if (Date.now() < hiddenUntil) {
                        const timeout = hiddenUntil - Date.now();
                        timerId = setTimeout(() => setIsVisible(true), timeout);
                    } else {
                        setIsVisible(true);
                    }
                } else {
                    setIsVisible(true);
                }
            } else {
                setIsVisible(false);
            }
        };

        checkVisibility();
        return () => {
            if (timerId) clearTimeout(timerId);
        };
    }, [isOtaUpdateAvailable, otaPriority]);

    const handleHideBanner = async () => {
        if (otaPriority === 'force') {
            return;
        }
        const hiddenUntil = Date.now() + HIDE_DURATION;
        await AsyncStorage.setItem(HIDE_TIMESTAMP_KEY, hiddenUntil.toString());
        setIsVisible(false);
        setTimeout(() => setIsVisible(true), HIDE_DURATION);
    };

    const renderContent = () => {
        if (isOtaUpdateReady) {
            return (
                <>
                    <View style={[styles.iconContainer, { backgroundColor: colors.tint + '1A' }]}>
                        <MaterialCommunityIcons name="check-decagram-outline" size={normalize(44)} color={colors.tint} />
                    </View>
                    <CustomText style={styles.titleText}>
                        {t("updateBanner.updateDownloaded")}
                    </CustomText>
                    <CustomText style={[styles.subtitleText, { color: colors.icon }]}>
                        {t("updateBanner.updateReadySubtitle")}
                    </CustomText>
                    <TouchableOpacity
                        style={[styles.updateButton, { backgroundColor: colors.tint }]}
                        onPress={reloadOtaApp}
                        activeOpacity={0.8}
                    >
                        <CustomText type="bold" style={styles.buttonText}>
                            {t("updateBanner.restartNow")}
                        </CustomText>
                    </TouchableOpacity>
                </>
            );
        }

        if (isOtaDownloading) {
            return (
                <>
                    <View style={[styles.iconContainer, { backgroundColor: colors.tint + '1A' }]}>
                        <MaterialCommunityIcons name="cloud-download-outline" size={normalize(44)} color={colors.tint} />
                    </View>
                    <CustomText style={styles.titleText}>
                        {t("updateBanner.downloadingTitle")}
                    </CustomText>
                    <CustomText style={[styles.subtitleText, { color: colors.icon }]}>
                        {t("updateBanner.downloadingSubtitle")}
                    </CustomText>
                    <ActivityIndicator color={colors.tint} size="large" style={{ marginVertical: normalize(10) }} />
                </>
            );
        }

        return (
            <>
                <View style={[styles.iconContainer, { backgroundColor: colors.tint + '1A' }]}>
                    <MaterialCommunityIcons name="rocket-launch-outline" size={normalize(44)} color={colors.tint} />
                </View>
                <CustomText style={styles.titleText}>
                    {t("updateBanner.newUpdateAvailable")}
                </CustomText>
                <CustomText style={[styles.subtitleText, { color: colors.icon }]}>
                    {t("updateBanner.updateSubtitle")}
                </CustomText>
                <TouchableOpacity
                    style={[styles.updateButton, { backgroundColor: colors.tint }]}
                    onPress={startOtaUpdate}
                    activeOpacity={0.8}
                >
                    <CustomText type="bold" style={styles.buttonText}>
                        {t("updateBanner.updateNow")}
                    </CustomText>
                </TouchableOpacity>
            </>
        );
    };

    if (!isVisible) {
        return null;
    }

    return (
        <Modal
            visible={isVisible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={otaPriority === 'force' ? () => {} : handleHideBanner}
        >
            <View style={styles.overlay}>
                <View style={[styles.bannerContainer, { backgroundColor: colors.card }]}>
                    {otaPriority !== 'force' && (
                        <TouchableOpacity onPress={handleHideBanner} style={[styles.closeButton, { backgroundColor: colors.background }]}>
                            <AntDesign name="close" size={normalize(20)} color={colors.icon} />
                        </TouchableOpacity>
                    )}
                    <View style={styles.contentWrapper}>
                        {renderContent()}
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bannerContainer: {
        width: '85%',
        borderRadius: normalize(24),
        padding: normalize(24),
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.15,
        shadowRadius: 15,
        elevation: 10,
    },
    contentWrapper: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: normalize(5),
    },
    iconContainer: {
        width: normalize(76),
        height: normalize(76),
        borderRadius: normalize(38),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: normalize(20),
    },
    titleText: {
        fontSize: normalize(18),
        textAlign: 'center',
        fontWeight: '800',
        marginBottom: normalize(10),
    },
    subtitleText: {
        fontSize: normalize(14),
        textAlign: 'center',
        marginBottom: normalize(24),
        lineHeight: normalize(20),
        paddingHorizontal: normalize(10),
    },
    updateButton: {
        width: '100%',
        paddingVertical: normalize(13),
        paddingHorizontal: normalize(20),
        borderRadius: normalize(30),
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 5,
        elevation: 3,
    },
    buttonText: {
        fontSize: normalize(15),
        color: '#fff',
        textAlign: 'center',
    },
    closeButton: {
        position: 'absolute',
        top: normalize(14),
        right: normalize(14),
        padding: normalize(8),
        zIndex: 1,
        borderRadius: normalize(20),
    }
});

export default UpdateOtaModal;
