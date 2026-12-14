import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components';
import { useTheme } from '../context/ThemeContext';
import { useRoadmapProgress } from '../context/RoadmapProgressContext';
import { faNum } from '../theme';
import type { RootStackNavigation } from '../navigation/types';

export function RoadmapScreen() {
    const navigation = useNavigation<RootStackNavigation>();
    const { colors } = useTheme();
    const { progress, toggleBookmark } = useRoadmapProgress();
    const [selectedStageNumber, setSelectedStageNumber] = useState<number>(
        progress.currentDoor.stageNumber
    );

    const currentDoor = progress.currentDoor;
    const selectedDoor =
        progress.doors.find((d) => d.stageNumber === selectedStageNumber) ?? currentDoor;

    return (
        <Screen>
            <ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                {/* 1. Deep Emerald Corridor Vault Header (echoes SceneCorridor / CorridorAtmosphereHeader) */}
                <View style={styles.corridorHeader}>
                    <View style={styles.vaultArchesRow}>
                        {[0, 1, 2, 3, 4].map((idx) => (
                            <View
                                key={idx}
                                style={[styles.vaultArch, idx === 2 && styles.vaultArchCenter]}
                            />
                        ))}
                    </View>
                    <View style={styles.headerMetaRow}>
                        <Text style={styles.headerProgress}>
                            {progress.progressSummaryLabel}
                        </Text>
                        <Text style={styles.headerEyebrow}>تالار نقشه · راهروی ۱۲ در</Text>
                    </View>
                    <Text style={styles.headerTitle}>مسیر کامل رشد و کارآفرینی</Text>
                    <Text style={styles.headerSubtitle}>
                        درهای ۱ تا {faNum(progress.completedCount)} تأییدشده · {currentDoor.doorLabel} («{currentDoor.title}») در پیش روی توست · {faNum(progress.bookmarkedCount)} نشان‌شده در کیف آینده.
                    </Text>
                </View>

                {/* 2. Selected Door Inspection Banner */}
                <View style={[styles.selectionBanner, { backgroundColor: colors.surface, borderColor: colors.gold }]}>
                    <View style={styles.selectionMetaRow}>
                        <Text style={styles.selectionStatus}>
                            {selectedDoor.status === 'completed'
                                ? 'گشوده و تأییدشده'
                                : selectedDoor.status === 'current'
                                  ? 'در فعلی'
                                  : 'بسته · پیش‌رو'}
                        </Text>
                        <Text style={styles.selectionEyebrow}>{selectedDoor.doorLabel}</Text>
                    </View>
                    <Text style={[styles.selectionTitle, { color: colors.text }]}>{selectedDoor.title}</Text>
                    <Text style={[styles.selectionBody, { color: colors.muted }]}>
                        خروجی پروندهٔ آینده: {selectedDoor.deliverable}
                    </Text>

                    <Pressable
                        accessibilityRole="button"
                        onPress={() => toggleBookmark(selectedDoor.stageNumber)}
                        style={({ pressed }) => [
                            styles.bookmarkBtn,
                            selectedDoor.bookmarked ? styles.bookmarkBtnActive : styles.bookmarkBtnIdle,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Text
                            style={[
                                styles.bookmarkBtnText,
                                selectedDoor.bookmarked ? styles.bookmarkBtnTextActive : styles.bookmarkBtnTextIdle,
                            ]}
                        >
                            {selectedDoor.bookmarked
                                ? 'نشان‌شده در کیف آینده (برداشتن نشان)'
                                : 'نشان‌کردن خروجی در کیف آینده'}
                        </Text>
                        <Ionicons
                            name={selectedDoor.bookmarked ? 'bookmark' : 'bookmark-outline'}
                            size={15}
                            color={selectedDoor.bookmarked ? '#F5CE85' : '#C9652B'}
                        />
                    </Pressable>

                    {selectedDoor.status === 'current' ? (
                        <Pressable
                            accessibilityRole="button"
                            onPress={() => navigation.navigate('FutureFile')}
                            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
                        >
                            <Text style={styles.primaryBtnText}>
                                ارسال دست‌ساخته {currentDoor.doorLabel} به پروندهٔ آینده
                            </Text>
                            <Ionicons name="arrow-back" size={15} color="#FFFFFF" />
                        </Pressable>
                    ) : null}
                </View>

                {/* 3. Deep Emerald 12-Door Architectural Corridor */}
                <View style={styles.corridorSurface}>
                    {progress.doors.map((door, idx) => {
                        const isCompleted = door.status === 'completed';
                        const isActive = door.status === 'current';
                        const isLocked = door.status === 'locked';
                        const isSelected = selectedDoor.stageNumber === door.stageNumber;
                        const isNodeRight = door.side === 'right';
                        const hasNext = idx < progress.doors.length - 1;
                        const isConnectorLit = door.status === 'completed';
                        const statusLabel = isActive
                            ? 'در فعلی'
                            : isCompleted
                              ? 'تأییدشده'
                              : 'بسته';

                        return (
                            <View key={door.stageNumber} style={styles.stepWrapper}>
                                <Pressable
                                    onPress={() => setSelectedStageNumber(door.stageNumber)}
                                    accessibilityRole="button"
                                    accessibilityLabel={`${door.doorLabel}: ${door.title} (${statusLabel})`}
                                    style={({ pressed }) => [
                                        styles.nodeRow,
                                        isNodeRight ? styles.rowNodeRight : styles.rowNodeLeft,
                                        isSelected && styles.rowSelected,
                                        pressed && styles.pressed,
                                    ]}
                                >
                                    {/* Pointed-Arch Mansion Door Frame */}
                                    <View style={styles.doorColumn}>
                                        <View
                                            style={[
                                                styles.keystoneBadge,
                                                isActive
                                                    ? styles.keystoneActive
                                                    : isCompleted
                                                      ? styles.keystoneCompleted
                                                      : styles.keystoneLocked,
                                            ]}
                                        >
                                            <Text style={styles.keystoneNumber}>{faNum(door.stageNumber)}</Text>
                                        </View>
                                        <View
                                            style={[
                                                styles.archDoorFrame,
                                                isActive
                                                    ? styles.archActive
                                                    : isCompleted
                                                      ? styles.archCompleted
                                                      : styles.archLocked,
                                            ]}
                                        >
                                            {isLocked ? (
                                                <Ionicons name="lock-closed-outline" size={16} color="#C89A54" />
                                            ) : isCompleted ? (
                                                <Ionicons name="checkmark" size={18} color="#061C14" />
                                            ) : (
                                                <Ionicons name="sunny-outline" size={18} color="#C9652B" />
                                            )}
                                        </View>
                                        {!isLocked && (
                                            <View
                                                style={[
                                                    styles.thresholdSpill,
                                                    isActive ? styles.spillActive : styles.spillCompleted,
                                                ]}
                                            />
                                        )}
                                    </View>

                                    {/* Door Plaque Copy */}
                                    <View style={[styles.labelColumn, isLocked && styles.labelDimmed]}>
                                        <View style={styles.metaRow}>
                                            {door.bookmarked ? (
                                                <Ionicons name="bookmark" size={11} color="#F5CE85" />
                                            ) : null}
                                            <Text
                                                style={[
                                                    styles.statusText,
                                                    isActive
                                                        ? styles.statusActive
                                                        : isCompleted
                                                          ? styles.statusCompleted
                                                          : styles.statusLocked,
                                                ]}
                                            >
                                                {statusLabel}
                                            </Text>
                                            <Text style={styles.metaDot}>·</Text>
                                            <Text
                                                style={[
                                                    styles.doorNumberLabel,
                                                    isActive && { color: '#E07B42' },
                                                    isCompleted && { color: '#F5CE85' },
                                                ]}
                                            >
                                                {door.doorLabel}
                                            </Text>
                                        </View>
                                        <Text style={styles.doorTitle} numberOfLines={2}>
                                            {door.title}
                                        </Text>
                                        <Text style={styles.doorDeliverable} numberOfLines={2}>
                                            {door.deliverable}
                                        </Text>
                                    </View>
                                </Pressable>

                                {hasNext && (
                                    <View style={styles.connectorBox} pointerEvents="none">
                                        {isNodeRight ? (
                                            <>
                                                <View
                                                    style={[
                                                        styles.connectorTopFromRight,
                                                        isConnectorLit ? styles.lineLit : styles.lineDim,
                                                    ]}
                                                />
                                                <View
                                                    style={[
                                                        styles.connectorBottomToLeft,
                                                        isConnectorLit ? styles.lineLit : styles.lineDim,
                                                    ]}
                                                />
                                            </>
                                        ) : (
                                            <>
                                                <View
                                                    style={[
                                                        styles.connectorTopFromLeft,
                                                        isConnectorLit ? styles.lineLit : styles.lineDim,
                                                    ]}
                                                />
                                                <View
                                                    style={[
                                                        styles.connectorBottomToRight,
                                                        isConnectorLit ? styles.lineLit : styles.lineDim,
                                                    ]}
                                                />
                                            </>
                                        )}
                                    </View>
                                )}
                            </View>
                        );
                    })}
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 18,
        paddingBottom: 68,
        gap: 16,
        maxWidth: 680,
        alignSelf: 'center',
        width: '100%',
    },
    corridorHeader: {
        borderRadius: 22,
        backgroundColor: '#0B2F22',
        borderWidth: 1.5,
        borderColor: '#C89A54',
        padding: 16,
        gap: 6,
    },
    vaultArchesRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 8,
        height: 36,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(200, 154, 84, 0.4)',
        marginBottom: 4,
    },
    vaultArch: {
        flex: 1,
        height: 28,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderWidth: 1,
        borderBottomWidth: 0,
        borderColor: 'rgba(200, 154, 84, 0.35)',
    },
    vaultArchCenter: {
        height: 34,
        borderColor: '#F5CE85',
        borderWidth: 1.5,
    },
    headerMetaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    headerEyebrow: { fontFamily: 'VazirmatnBold', fontSize: 11, color: '#F5CE85' },
    headerProgress: { fontFamily: 'VazirmatnBlack', fontSize: 12, color: '#F5CE85' },
    headerTitle: { fontFamily: 'VazirmatnBlack', fontSize: 19, color: '#FAF8F2', textAlign: 'right' },
    headerSubtitle: { fontFamily: 'Vazirmatn', fontSize: 12, color: '#D7E6DF', textAlign: 'right', lineHeight: 20 },
    selectionBanner: {
        padding: 15,
        borderRadius: 18,
        borderWidth: 1.2,
        gap: 6,
    },
    selectionMetaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    selectionEyebrow: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#C9652B' },
    selectionStatus: { fontFamily: 'VazirmatnBold', fontSize: 11, color: '#325243' },
    selectionTitle: { fontFamily: 'VazirmatnBlack', fontSize: 16, textAlign: 'right' },
    selectionBody: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', lineHeight: 20 },
    bookmarkBtn: {
        minHeight: 42,
        borderRadius: 12,
        borderWidth: 1,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        marginTop: 4,
    },
    bookmarkBtnActive: { backgroundColor: '#0B2F22', borderColor: '#C89A54' },
    bookmarkBtnIdle: { backgroundColor: '#FAF8F2', borderColor: '#C9652B' },
    bookmarkBtnText: { fontFamily: 'VazirmatnBlack', fontSize: 12 },
    bookmarkBtnTextActive: { color: '#FAF8F2' },
    bookmarkBtnTextIdle: { color: '#0B2F22' },
    primaryBtn: {
        minHeight: 44,
        borderRadius: 12,
        backgroundColor: '#C9652B',
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        marginTop: 4,
    },
    primaryBtnText: { fontFamily: 'VazirmatnBlack', fontSize: 12, color: '#FFFFFF' },
    corridorSurface: {
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: '#C89A54',
        backgroundColor: '#061C14',
        paddingHorizontal: 14,
        paddingVertical: 18,
    },
    stepWrapper: { width: '100%' },
    nodeRow: { alignItems: 'center', gap: 14, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 16 },
    rowSelected: { backgroundColor: 'rgba(245, 206, 133, 0.12)', borderWidth: 1, borderColor: 'rgba(245, 206, 133, 0.45)' },
    rowNodeRight: { flexDirection: 'row-reverse' },
    rowNodeLeft: { flexDirection: 'row' },
    doorColumn: { alignItems: 'center', width: 58 },
    keystoneBadge: {
        width: 22,
        height: 20,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: -8,
        zIndex: 2,
        borderWidth: 1,
    },
    keystoneCompleted: { backgroundColor: '#15543A', borderColor: '#F5CE85' },
    keystoneActive: { backgroundColor: '#C9652B', borderColor: '#FFF5D9' },
    keystoneLocked: { backgroundColor: '#0B2F22', borderColor: 'rgba(200, 154, 84, 0.5)' },
    keystoneNumber: { fontFamily: 'VazirmatnBlack', fontSize: 10, color: '#FFF5D9' },
    archDoorFrame: {
        width: 52,
        height: 62,
        borderTopLeftRadius: 26,
        borderTopRightRadius: 26,
        borderBottomLeftRadius: 4,
        borderBottomRightRadius: 4,
        borderWidth: 1.8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    archCompleted: { backgroundColor: '#F5CE85', borderColor: '#C89A54' },
    archActive: { backgroundColor: '#FFF6DE', borderColor: '#E07B42', borderWidth: 2.2 },
    archLocked: { backgroundColor: '#0B2F22', borderColor: 'rgba(200, 154, 84, 0.45)' },
    thresholdSpill: { width: 56, height: 5, borderRadius: 3, marginTop: 2 },
    spillActive: { backgroundColor: '#F7DCA0' },
    spillCompleted: { backgroundColor: 'rgba(245, 206, 133, 0.55)' },
    labelColumn: { flex: 1, alignItems: 'flex-end', gap: 2 },
    labelDimmed: { opacity: 0.68 },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    doorNumberLabel: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#B4C7BE' },
    metaDot: { color: '#7D998C', fontSize: 11 },
    statusText: { fontFamily: 'VazirmatnBold', fontSize: 11 },
    statusActive: { color: '#E07B42' },
    statusCompleted: { color: '#F5CE85' },
    statusLocked: { color: '#9CB3A8' },
    doorTitle: { fontFamily: 'VazirmatnBlack', fontSize: 14, color: '#FAF8F2', textAlign: 'right' },
    doorDeliverable: { fontFamily: 'Vazirmatn', fontSize: 11, color: '#CFE0D7', textAlign: 'right', lineHeight: 18 },
    connectorBox: { height: 38, marginHorizontal: 38, position: 'relative' },
    connectorTopFromRight: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: '50%',
        height: 20,
        borderRightWidth: 3,
        borderBottomWidth: 3,
        borderBottomRightRadius: 16,
    },
    connectorBottomToLeft: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: '50%',
        height: 20,
        borderLeftWidth: 3,
        borderTopWidth: 3,
        borderTopLeftRadius: 16,
    },
    connectorTopFromLeft: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '50%',
        height: 20,
        borderLeftWidth: 3,
        borderBottomWidth: 3,
        borderBottomLeftRadius: 16,
    },
    connectorBottomToRight: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: '50%',
        height: 20,
        borderRightWidth: 3,
        borderTopWidth: 3,
        borderTopRightRadius: 16,
    },
    lineLit: { borderColor: '#F5CE85' },
    lineDim: { borderColor: 'rgba(200, 154, 84, 0.35)' },
    pressed: { opacity: 0.88 },
});
