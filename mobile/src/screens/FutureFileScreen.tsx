import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TextInput, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components';
import { useTheme } from '../context/ThemeContext';
import { useRoadmapProgress } from '../context/RoadmapProgressContext';
import { faNum } from '../theme';

interface DeliverableItem {
    id: number;
    stageNumber: number;
    title: string;
    type: 'file' | 'link';
    status: 'sent' | 'reviewing' | 'feedback_given';
    submittedAt: string;
    coachFeedback?: string;
}

const INITIAL_DELIVERABLES: DeliverableItem[] = [
    {
        id: 4,
        stageNumber: 4,
        title: 'ساختار ارائه ۳ دقیقه‌ای و فن بیان شفاف',
        type: 'link',
        status: 'reviewing',
        submittedAt: 'در جریان · در ۴',
        coachFeedback: 'نمونهٔ نمایشی: در صف بررسی کوچ داخل رصدخانه قرار دارد.',
    },
    {
        id: 3,
        stageNumber: 3,
        title: 'تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه',
        type: 'file',
        status: 'feedback_given',
        submittedAt: 'نمونهٔ نمایشی · در ۳',
        coachFeedback: 'نمونهٔ نمایشی: تقویم هفتگی و برنامهٔ عادت ممهور و تأیید شد.',
    },
    {
        id: 2,
        stageNumber: 2,
        title: 'دفترچه شواهد موفقیت و ذهنیت رشد',
        type: 'link',
        status: 'feedback_given',
        submittedAt: 'نمونهٔ نمایشی · در ۲',
        coachFeedback: 'نمونهٔ نمایشی: شواهد عبور از چالش در پرونده ثبت شد.',
    },
    {
        id: 1,
        stageNumber: 1,
        title: 'پروفایل خودشناسی کامل و ۵ استعداد کلیدی',
        type: 'file',
        status: 'feedback_given',
        submittedAt: 'نمونهٔ نمایشی · در ۱',
        coachFeedback: 'نمونهٔ نمایشی: پروفایل خودشناسی تأیید و بایگانی شد.',
    },
];

export function FutureFileScreen() {
    const { colors } = useTheme();
    const { progress, bookmarkedIds, toggleBookmark } = useRoadmapProgress();
    const [deliverables, setDeliverables] = useState<DeliverableItem[]>(INITIAL_DELIVERABLES);
    const [linkInput, setLinkInput] = useState('');
    const [titleInput, setTitleInput] = useState('');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const handleUpload = () => {
        setErrorMsg(null);
        setSuccessMsg(null);

        const cleanTitle = titleInput.trim();
        const cleanLink = linkInput.trim();

        if (!cleanTitle) {
            setErrorMsg('لطفاً عنوان دست‌ساخته یا خروجی این در را وارد کنید.');
            return;
        }
        if (!cleanLink || (!cleanLink.startsWith('http://') && !cleanLink.startsWith('https://'))) {
            setErrorMsg('لطفاً یک لینک معتبر (شروع شده با http یا https) وارد کنید.');
            return;
        }

        const newItem: DeliverableItem = {
            id: Date.now(),
            stageNumber: 4,
            title: cleanTitle,
            type: 'link',
            status: 'sent',
            submittedAt: 'در ۴ · همین الان',
            coachFeedback: 'سند نمونه به پروندهٔ آینده افزوده شد (در صف بررسی کوچ).',
        };

        setDeliverables([newItem, ...deliverables]);
        setTitleInput('');
        setLinkInput('');
        setSuccessMsg('برگهٔ جدید با موفقیت در پروندهٔ آینده (نمایشی) ثبت شد.');
    };

    return (
        <Screen>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                {/* 1. Future Room Window & Bound Portfolio Dossier (echoes SceneFutureRoom.tsx) */}
                <View style={styles.futureRoomScene}>
                    {/* Pointed Horizon Arch Window */}
                    <View style={styles.horizonArchWindow}>
                        <View style={styles.horizonSun} />
                        <View style={styles.horizonRidge} />
                    </View>

                    {/* Carved Sill & Bound Emerald/Brass Dossier */}
                    <View style={styles.deskSurface}>
                        <View style={styles.tabsRow}>
                            <View style={styles.sheetTab} />
                            <View style={[styles.sheetTab, styles.sheetTabActive]} />
                            <View style={styles.sheetTab} />
                        </View>
                        <View style={styles.dossierCover}>
                            <View style={styles.dossierSeal}>
                                <Ionicons name="checkmark" size={12} color="#FFF5D9" />
                            </View>
                            <View style={styles.dossierTextWrap}>
                                <Text style={styles.dossierTitle}>پروندهٔ آینده</Text>
                                <Text style={styles.dossierSub}>
                                    Future Portfolio · {progress.progressFractionLabel} تأیید · {progress.bookmarkedFractionLabel} نشان‌شده
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* 2. Big Headline */}
                <View style={styles.headBlock}>
                    <Text style={[styles.eyebrow, { color: '#C9652B' }]}>
                        اتاق آینده · کارگاه ساختن · {progress.progressSummaryLabel} · {faNum(progress.bookmarkedCount)} نشان‌شده از ۱۲
                    </Text>
                    <Text style={[styles.title, { color: colors.text }]}>پروندهٔ آینده (Future Portfolio)</Text>
                    <Text style={[styles.subtitle, { color: colors.muted }]}>
                        خروجی هر در پس از تأیید کوچ، با مُهر آن در داخل این دفتر صحافی‌شده ثبت می‌شود و فهرست نشان‌شده‌ها با وب هماهنگ است.
                    </Text>
                </View>

                {/* 2.5. Synced Bookmarked Doors Shelf */}
                <View style={styles.bookmarkedCard}>
                    <View style={styles.bookmarkedHeader}>
                        <Text style={styles.bookmarkedFraction}>{progress.bookmarkedFractionLabel}</Text>
                        <Text style={styles.bookmarkedTitle}>کیف نمونه‌کار نشان‌شده (مشترک با وب)</Text>
                    </View>
                    {bookmarkedIds.length > 0 ? (
                        bookmarkedIds.map((stageNum) => {
                            const door = progress.doors.find((d) => d.stageNumber === stageNum);
                            if (!door) return null;
                            return (
                                <View key={stageNum} style={styles.bookmarkedRow}>
                                    <Pressable
                                        accessibilityRole="button"
                                        onPress={() => toggleBookmark(stageNum)}
                                        style={styles.unbookmarkBtn}
                                    >
                                        <Text style={styles.unbookmarkText}>حذف نشان</Text>
                                    </Pressable>
                                    <View style={styles.bookmarkedRowText}>
                                        <Text style={styles.bookmarkedDoorTitle}>
                                            {door.doorLabel} · {door.title}
                                        </Text>
                                        <Text style={styles.bookmarkedDoorSub} numberOfLines={1}>
                                            {door.deliverable}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })
                    ) : (
                        <Text style={styles.bookmarkedEmpty}>
                            هنوز خروجی‌ای نشان نشده است؛ از تب «۱۲ در» یا صفحهٔ وب خروجی دلخواهت را نشان کن.
                        </Text>
                    )}
                </View>

                {/* 3. Single Primary Upload Form */}
                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.gold }]}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                        ثبت دست‌ساختهٔ {progress.currentDoor.doorLabel}: {progress.currentDoor.title} (حالت نمایشی)
                    </Text>

                    {errorMsg ? (
                        <View style={styles.errorBox}>
                            <Ionicons name="alert-circle-outline" size={16} color="#B91C1C" />
                            <Text style={styles.errorText}>{errorMsg}</Text>
                        </View>
                    ) : null}

                    {successMsg ? (
                        <View style={styles.successBox}>
                            <Ionicons name="checkmark-circle-outline" size={16} color="#15543A" />
                            <Text style={styles.successText}>{successMsg}</Text>
                        </View>
                    ) : null}

                    <TextInput
                        style={[styles.input, { backgroundColor: colors.bg, borderColor: colors.border, color: colors.text }]}
                        value={titleInput}
                        onChangeText={setTitleInput}
                        placeholder="عنوان سند یا تمرین (مثلاً ساختار ارائه ۳ دقیقه‌ای)"
                        placeholderTextColor={colors.muted}
                    />
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.bg, borderColor: colors.border, color: colors.text }]}
                        value={linkInput}
                        onChangeText={setLinkInput}
                        placeholder="https://example.com/my-work"
                        placeholderTextColor={colors.muted}
                        autoCapitalize="none"
                    />

                    <Pressable
                        accessibilityRole="button"
                        onPress={handleUpload}
                        style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]}
                    >
                        <Text style={styles.submitBtnText}>افزودن برگه به پروندهٔ آینده (نمایشی)</Text>
                    </Pressable>
                </View>

                {/* 4. Stamped Dossier Pages */}
                <View style={styles.archiveWrap}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>برگه‌های ممهور پروندهٔ آینده</Text>
                    {deliverables.map((item) => (
                        <View key={item.id} style={[styles.archiveRow, { borderBottomColor: colors.border }]}>
                            <View style={styles.itemTop}>
                                <Text
                                    style={[
                                        styles.statusText,
                                        item.status === 'feedback_given' ? styles.statusDone : styles.statusWait,
                                    ]}
                                >
                                    {item.status === 'feedback_given' ? 'تأییدشده' : 'در حال بررسی'}
                                </Text>
                                <Text style={[styles.itemTitle, { color: colors.text }]}>
                                    در {faNum(item.stageNumber)} · {item.title}
                                </Text>
                            </View>
                            {item.coachFeedback ? (
                                <Text style={[styles.feedbackText, { color: colors.muted }]}>
                                    {item.coachFeedback}
                                </Text>
                            ) : null}
                        </View>
                    ))}
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: { padding: 18, paddingBottom: 44, gap: 18, maxWidth: 720, alignSelf: 'center', width: '100%' },
    futureRoomScene: {
        borderRadius: 22,
        backgroundColor: '#061C14',
        borderWidth: 1.5,
        borderColor: '#C89A54',
        overflow: 'hidden',
        paddingTop: 18,
        alignItems: 'center',
    },
    horizonArchWindow: {
        width: 190,
        height: 82,
        borderTopLeftRadius: 95,
        borderTopRightRadius: 95,
        backgroundColor: '#F4DCAD',
        borderWidth: 2,
        borderBottomWidth: 0,
        borderColor: '#C89A54',
        alignItems: 'center',
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    horizonSun: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#C9652B',
        marginBottom: -10,
    },
    horizonRidge: {
        width: '120%',
        height: 24,
        borderTopLeftRadius: 60,
        borderTopRightRadius: 80,
        backgroundColor: '#0B2F22',
    },
    deskSurface: {
        width: '100%',
        backgroundColor: '#F3F0E6',
        borderTopWidth: 2,
        borderTopColor: '#C89A54',
        paddingVertical: 14,
        paddingHorizontal: 24,
        alignItems: 'center',
    },
    tabsRow: { flexDirection: 'row', gap: 8, marginBottom: -6 },
    sheetTab: {
        width: 44,
        height: 14,
        borderTopLeftRadius: 4,
        borderTopRightRadius: 4,
        backgroundColor: '#FAF8F2',
        borderWidth: 1,
        borderColor: '#C89A54',
    },
    sheetTabActive: { backgroundColor: '#FFF5D9', borderColor: '#C9652B' },
    dossierCover: {
        width: 210,
        borderRadius: 10,
        backgroundColor: '#0B2F22',
        borderWidth: 2,
        borderColor: '#F5CE85',
        padding: 12,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    dossierTextWrap: { alignItems: 'flex-end', gap: 2 },
    dossierTitle: { fontFamily: 'VazirmatnBlack', fontSize: 13, color: '#FAF8F2' },
    dossierSub: { fontFamily: 'VazirmatnBold', fontSize: 10, color: '#F5CE85' },
    dossierSeal: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#C9652B',
        borderWidth: 1,
        borderColor: '#F5CE85',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headBlock: { gap: 4 },
    eyebrow: { fontFamily: 'VazirmatnBold', fontSize: 11, textAlign: 'right' },
    title: { fontFamily: 'VazirmatnBlack', fontSize: 20, textAlign: 'right' },
    subtitle: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', lineHeight: 21 },
    card: { padding: 16, borderRadius: 18, borderWidth: 1.2, gap: 12 },
    cardTitle: { fontFamily: 'VazirmatnBlack', fontSize: 13, textAlign: 'right' },
    errorBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#FEE2E2', padding: 10, borderRadius: 12 },
    errorText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#B91C1C', textAlign: 'right', flex: 1 },
    successBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#EBF5F0', padding: 10, borderRadius: 12 },
    successText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#15543A', textAlign: 'right', flex: 1 },
    input: { height: 46, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontFamily: 'Vazirmatn', fontSize: 13, textAlign: 'right' },
    submitBtn: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#C9652B', height: 46, borderRadius: 12 },
    submitBtnText: { fontFamily: 'VazirmatnBlack', fontSize: 13, color: '#FFFFFF' },
    archiveWrap: { gap: 4 },
    sectionTitle: { fontFamily: 'VazirmatnBlack', fontSize: 14, textAlign: 'right', marginBottom: 4 },
    archiveRow: { paddingVertical: 12, borderBottomWidth: 1, gap: 4 },
    itemTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    itemTitle: { fontFamily: 'VazirmatnBold', fontSize: 13, textAlign: 'right', flex: 1 },
    statusText: { fontFamily: 'VazirmatnBlack', fontSize: 11 },
    statusDone: { color: '#15543A' },
    statusWait: { color: '#C9652B' },
    feedbackText: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', lineHeight: 20 },
    bookmarkedCard: {
        borderRadius: 18,
        backgroundColor: '#0B2F22',
        borderWidth: 1.5,
        borderColor: '#C89A54',
        padding: 14,
        gap: 8,
    },
    bookmarkedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    bookmarkedTitle: { fontFamily: 'VazirmatnBlack', fontSize: 12, color: '#FAF8F2', textAlign: 'right' },
    bookmarkedFraction: { fontFamily: 'VazirmatnBlack', fontSize: 12, color: '#F5CE85' },
    bookmarkedRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        padding: 10,
        borderRadius: 12,
        backgroundColor: '#061C14',
        borderWidth: 1,
        borderColor: 'rgba(200, 154, 84, 0.35)',
    },
    bookmarkedRowText: { flex: 1, alignItems: 'flex-end', gap: 2 },
    bookmarkedDoorTitle: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#F5CE85', textAlign: 'right' },
    bookmarkedDoorSub: { fontFamily: 'Vazirmatn', fontSize: 10, color: '#D7E6DF', textAlign: 'right' },
    unbookmarkBtn: {
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 8,
        backgroundColor: 'rgba(250, 248, 242, 0.12)',
    },
    unbookmarkText: { fontFamily: 'VazirmatnBold', fontSize: 10, color: '#FAF8F2' },
    bookmarkedEmpty: { fontFamily: 'Vazirmatn', fontSize: 11, color: '#D7E6DF', textAlign: 'right', lineHeight: 20 },
    pressed: { opacity: 0.88 },
});
