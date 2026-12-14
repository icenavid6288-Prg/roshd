import React, { useState, useEffect, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useRoadmapProgress } from '../context/RoadmapProgressContext';
import { faNum } from '../theme';
import type { RootStackNavigation } from '../navigation/types';

const MANSION_ROOMS: Array<{
    id: string;
    num: number;
    title: string;
    wing: string;
    target: 'Roadmap' | 'FutureFile' | 'ParentView' | 'AssessmentRequest';
}> = [
    { id: 'map_hall', num: 1, title: 'تالار نقشه', wing: 'راهروی ۱۲ در · ۶ فاز', target: 'Roadmap' },
    { id: 'workshop', num: 2, title: 'کارگاه ساختن', wing: 'تجربهٔ عملی در ۴', target: 'FutureFile' },
    { id: 'veranda', num: 3, title: 'ایوان خانواده و کوچ', wing: 'ایوان همراهی بدون مقایسه', target: 'ParentView' },
    { id: 'future_room', num: 4, title: 'اتاق آینده', wing: 'پروندهٔ آینده (Future Portfolio)', target: 'FutureFile' },
    { id: 'about_center', num: 5, title: 'دربارهٔ مرکز و پذیرش', wing: 'مشخصات اجرایی و میز پذیرش', target: 'AssessmentRequest' },
];

export function HomeScreen() {
    const navigation = useNavigation<RootStackNavigation>();
    const { colors } = useTheme();
    const { user } = useAuth();
    const { progress, refresh: refreshProgress } = useRoadmapProgress();
    const [refreshing, setRefreshing] = useState(false);
    const [execSpecs, setExecSpecs] = useState<any>(null);

    const loadSpecs = useCallback(async () => {
        try {
            const res = await api<any>('/api/v1/mansion/executive-specs');
            setExecSpecs(res);
        } catch {
            setExecSpecs(null);
        } finally {
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        void loadSpecs();
    }, [loadSpecs]);

    const tuition = execSpecs?.tuition || 'به‌زودی اعلام می‌شود';
    const capacity = execSpecs?.capacity || 'به‌زودی اعلام می‌شود';
    const duration = execSpecs?.duration || 'به‌زودی اعلام می‌شود';

    return (
        <Screen>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.container}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => {
                            setRefreshing(true);
                            void Promise.all([loadSpecs(), refreshProgress()]);
                        }}
                        tintColor="#C9652B"
                    />
                }
            >
                {/* Quiet Website-Matched Mansion Top Bar */}
                <View style={styles.topbar}>
                    <View style={styles.brand}>
                        <View style={styles.crestMedallion}>
                            <Text style={styles.crestChar}>ر</Text>
                        </View>
                        <Text style={[styles.greeting, { color: colors.text }]}>عمارت رشد</Text>
                    </View>
                    <Text style={[styles.demoLabel, { color: colors.muted }]}>
                        {user?.name ? `${user.name} · حالت نمایشی` : 'حالت نمایشی · داده‌ی نمونه'}
                    </Text>
                </View>

                {/* 1. Deep Emerald Mansion Lobby Threshold (12 Clerestory Arches + Open Door 4) */}
                <View style={styles.lobbyHero}>
                    {/* 12 Clerestory Mansion Arches showing completed/current/locked doors */}
                    <View style={styles.clerestoryRow}>
                        {progress.doors.map((door) => {
                            const isDone = door.status === 'completed';
                            const isActive = door.status === 'current';
                            return (
                                <View
                                    key={door.stageNumber}
                                    style={[
                                        styles.clerestoryArch,
                                        isActive
                                            ? styles.clerestoryActive
                                            : isDone
                                              ? styles.clerestoryDone
                                              : styles.clerestoryLocked,
                                    ]}
                                />
                            );
                        })}
                    </View>

                    {/* Central Pointed-Arch Current Doorway with Open Leaves & Floor Light Spill */}
                    <View style={styles.doorwayStage}>
                        <View style={styles.keystoneDiamond}>
                            <Text style={styles.keystoneText}>{faNum(progress.currentDoor.stageNumber)}</Text>
                        </View>
                        <View style={styles.archOuterFrame}>
                            <View style={styles.archInnerGlow}>
                                <View style={styles.doorLeafLeft}>
                                    <View style={styles.knocker} />
                                </View>
                                <View style={styles.doorLeafRight}>
                                    <View style={styles.knocker} />
                                </View>
                            </View>
                        </View>
                        <View style={styles.thresholdBeam} />
                    </View>

                    {/* Lobby Text & Primary Copper CTA */}
                    <View style={styles.lobbyMetaRow}>
                        <Text style={styles.lobbyMetaGold}>
                            {progress.currentDoor.doorLabel} از {faNum(progress.totalStages)} · {progress.progressSummaryLabel}
                        </Text>
                        <Text style={styles.lobbyMetaMuted}>
                            درهای ۱ تا {faNum(progress.completedCount)} تأییدشده
                        </Text>
                    </View>

                    <Text style={styles.lobbyTitle}>
                        {progress.currentDoor.doorLabel}: {progress.currentDoor.title}
                    </Text>
                    <Text style={styles.lobbySub}>
                        مأموریت امروز در کارگاه: {progress.currentDoor.assignmentTitle} — خروجی این در به پروندهٔ آینده ({progress.bookmarkedFractionLabel} نشان‌شده) افزوده می‌شود.
                    </Text>

                    <Pressable
                        accessibilityRole="button"
                        onPress={() => navigation.navigate('Roadmap')}
                        style={({ pressed }) => [styles.primaryCta, pressed && styles.pressed]}
                    >
                        <Text style={styles.primaryCtaText}>
                            گشودن {progress.currentDoor.doorLabel} در راهروی ۱۲ در
                        </Text>
                        <Ionicons name="arrow-back" size={16} color="#FFFFFF" />
                    </Pressable>

                    <Pressable
                        accessibilityRole="button"
                        onPress={() => navigation.navigate('FutureFile')}
                        style={styles.secondaryAction}
                    >
                        <Text style={styles.secondaryActionText}>
                            ثبت یا مرور خروجی در پروندهٔ آینده ({faNum(progress.bookmarkedCount)} نشان‌شده از ۱۲)
                        </Text>
                    </Pressable>
                </View>

                {/* 2. 5 Main Mansion Rooms Navigation */}
                <View style={styles.roomsSection}>
                    <View style={styles.roomsHeader}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>۵ اتاق اصلی عمارت رشد</Text>
                        <Text style={[styles.sectionSub, { color: colors.muted }]}>مسیر ۱۳ تا ۲۰ سال</Text>
                    </View>

                    <View style={styles.roomsList}>
                        {MANSION_ROOMS.map((room) => (
                            <Pressable
                                key={room.id}
                                onPress={() => navigation.navigate(room.target)}
                                style={({ pressed }) => [
                                    styles.roomCard,
                                    { backgroundColor: colors.surface, borderColor: colors.border },
                                    pressed && styles.pressed,
                                ]}
                            >
                                <View style={styles.roomArchBadge}>
                                    <Text style={styles.roomArchNum}>{faNum(room.num)}</Text>
                                </View>
                                <View style={styles.roomInfo}>
                                    <Text style={[styles.roomTitle, { color: colors.text }]}>{room.title}</Text>
                                    <Text style={[styles.roomWing, { color: colors.muted }]}>{room.wing}</Text>
                                </View>
                                <Ionicons name="chevron-back" size={16} color="#C9652B" />
                            </Pressable>
                        ))}
                    </View>
                </View>

                {/* 3. Coach Observatory Shortcut + Executive Specs Ledger */}
                <Pressable
                    onPress={() => navigation.navigate('CoachQueue')}
                    style={[styles.coachLinkRow, { borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}
                >
                    <Ionicons name="chevron-back" size={16} color="#C9652B" />
                    <Text style={[styles.coachLinkText, { color: colors.text }]}>
                        رصدخانه همراهی (صف بررسی نمونهٔ کوچ)
                    </Text>
                </Pressable>

                <View style={[styles.specsLedger, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.specsHeading, { color: colors.text }]}>مشخصات اجرایی دورهٔ مسیر کامل رشد و کارآفرینی</Text>
                    <Text style={[styles.specsLine, { color: colors.muted }]}>
                        شهریه: {tuition} · ظرفیت: {capacity} · مدت: {duration}
                    </Text>
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: { padding: 18, paddingBottom: 40, gap: 18, maxWidth: 720, alignSelf: 'center', width: '100%' },
    topbar: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
    brand: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
    crestMedallion: {
        width: 34,
        height: 36,
        borderTopLeftRadius: 14,
        borderTopRightRadius: 14,
        borderBottomLeftRadius: 6,
        borderBottomRightRadius: 6,
        backgroundColor: '#0B2F22',
        borderWidth: 1.5,
        borderColor: '#C89A54',
        alignItems: 'center',
        justifyContent: 'center',
    },
    crestChar: { fontFamily: 'VazirmatnBlack', fontSize: 15, color: '#F5CE85' },
    greeting: { fontFamily: 'VazirmatnBlack', fontSize: 16 },
    demoLabel: { fontFamily: 'Vazirmatn', fontSize: 11 },
    lobbyHero: {
        borderRadius: 24,
        backgroundColor: '#0B2F22',
        borderWidth: 1.5,
        borderColor: '#C89A54',
        padding: 18,
        gap: 10,
    },
    clerestoryRow: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 4,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(200, 154, 84, 0.25)',
    },
    clerestoryArch: {
        flex: 1,
        height: 18,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        borderBottomLeftRadius: 2,
        borderBottomRightRadius: 2,
        borderWidth: 1,
    },
    clerestoryDone: { backgroundColor: '#F5CE85', borderColor: '#C89A54' },
    clerestoryActive: { backgroundColor: '#C9652B', borderColor: '#FFF5D9', borderWidth: 1.5 },
    clerestoryLocked: { backgroundColor: '#061C14', borderColor: 'rgba(200, 154, 84, 0.35)' },
    doorwayStage: { alignItems: 'center', paddingTop: 6, paddingBottom: 2 },
    keystoneDiamond: {
        width: 24,
        height: 24,
        borderRadius: 6,
        backgroundColor: '#C9652B',
        borderWidth: 1.5,
        borderColor: '#FFF5D9',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: -10,
        zIndex: 2,
    },
    keystoneText: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#FFF5D9' },
    archOuterFrame: {
        width: 112,
        height: 118,
        borderTopLeftRadius: 56,
        borderTopRightRadius: 56,
        borderBottomLeftRadius: 4,
        borderBottomRightRadius: 4,
        backgroundColor: '#061C14',
        borderWidth: 2,
        borderColor: '#C89A54',
        padding: 8,
        justifyContent: 'flex-end',
    },
    archInnerGlow: {
        flex: 1,
        borderTopLeftRadius: 46,
        borderTopRightRadius: 46,
        backgroundColor: '#FFF5D9',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        overflow: 'hidden',
    },
    doorLeafLeft: {
        width: 22,
        height: '86%',
        backgroundColor: '#124231',
        borderRightWidth: 1,
        borderColor: '#F5CE85',
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingRight: 4,
    },
    doorLeafRight: {
        width: 22,
        height: '86%',
        backgroundColor: '#124231',
        borderLeftWidth: 1,
        borderColor: '#F5CE85',
        justifyContent: 'center',
        alignItems: 'flex-start',
        paddingLeft: 4,
    },
    knocker: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#E07B42' },
    thresholdBeam: {
        width: 136,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#C9652B',
        marginTop: 4,
    },
    lobbyMetaRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
    lobbyMetaGold: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#F5CE85' },
    lobbyMetaMuted: { fontFamily: 'Vazirmatn', fontSize: 11, color: '#CFE0D7' },
    lobbyTitle: { fontFamily: 'VazirmatnBlack', fontSize: 21, color: '#FFF5D9', textAlign: 'right', lineHeight: 32 },
    lobbySub: { fontFamily: 'Vazirmatn', fontSize: 12, color: '#D7E6DF', textAlign: 'right', lineHeight: 22 },
    primaryCta: {
        minHeight: 48,
        borderRadius: 14,
        backgroundColor: '#C9652B',
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: 4,
    },
    primaryCtaText: { fontFamily: 'VazirmatnBlack', fontSize: 13, color: '#FFFFFF' },
    secondaryAction: { alignItems: 'center', paddingVertical: 6 },
    secondaryActionText: { fontFamily: 'VazirmatnBold', fontSize: 11, color: '#F5CE85', textDecorationLine: 'underline' },
    roomsSection: { gap: 10 },
    roomsHeader: { flexDirection: 'row-reverse', alignItems: 'baseline', justifyContent: 'space-between' },
    sectionTitle: { fontFamily: 'VazirmatnBlack', fontSize: 14, textAlign: 'right' },
    sectionSub: { fontFamily: 'Vazirmatn', fontSize: 11 },
    roomsList: { gap: 10 },
    roomCard: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
    },
    roomArchBadge: {
        width: 34,
        height: 38,
        borderTopLeftRadius: 17,
        borderTopRightRadius: 17,
        borderBottomLeftRadius: 6,
        borderBottomRightRadius: 6,
        backgroundColor: '#0B2F22',
        borderWidth: 1,
        borderColor: '#C89A54',
        alignItems: 'center',
        justifyContent: 'center',
    },
    roomArchNum: { fontFamily: 'VazirmatnBlack', fontSize: 12, color: '#F5CE85' },
    roomInfo: { flex: 1, alignItems: 'flex-end', gap: 2 },
    roomTitle: { fontFamily: 'VazirmatnBlack', fontSize: 13, textAlign: 'right' },
    roomWing: { fontFamily: 'Vazirmatn', fontSize: 11, textAlign: 'right' },
    coachLinkRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 14,
        borderRadius: 14,
        borderWidth: 1,
    },
    coachLinkText: { fontFamily: 'VazirmatnBold', fontSize: 12, textAlign: 'right' },
    specsLedger: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 4 },
    specsHeading: { fontFamily: 'VazirmatnBold', fontSize: 12, textAlign: 'right' },
    specsLine: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', lineHeight: 20 },
    pressed: { opacity: 0.88 },
});
