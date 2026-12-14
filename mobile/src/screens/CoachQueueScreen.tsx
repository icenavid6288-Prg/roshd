import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TextInput, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components';
import { useTheme } from '../context/ThemeContext';
import { faNum } from '../theme';

interface QueueItem {
    id: number;
    studentName: string;
    stageNumber: number;
    title: string;
    link: string;
    status: 'pending' | 'reviewed';
    feedback: string;
}

const INITIAL_QUEUE: QueueItem[] = [
    {
        id: 1,
        studentName: 'نوجوان نمونهٔ ۱ (نمایشی)',
        stageNumber: 4,
        title: 'ساختار ارائه ۳ دقیقه‌ای و فن بیان شفاف',
        link: 'https://example.com/demo-door-4',
        status: 'pending',
        feedback: '',
    },
    {
        id: 2,
        studentName: 'نوجوان نمونهٔ ۲ (نمایشی)',
        stageNumber: 3,
        title: 'تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه',
        link: 'https://example.com/demo-door-3',
        status: 'reviewed',
        feedback: 'نمونهٔ نمایشی: تقویم هفتگی و برنامهٔ عادت برای ورود به در ۴ تأیید شده است.',
    },
];

export function CoachQueueScreen() {
    const { colors } = useTheme();
    const [queue, setQueue] = useState<QueueItem[]>(INITIAL_QUEUE);
    const [feedbackInput, setFeedbackInput] = useState('');
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const pendingItem = queue.find((q) => q.status === 'pending');
    const reviewedItems = queue.filter((q) => q.status === 'reviewed');

    const handleReview = (id: number) => {
        if (!feedbackInput.trim()) return;
        setQueue(
            queue.map((q) => (q.id === id ? { ...q, status: 'reviewed', feedback: feedbackInput.trim() } : q))
        );
        setFeedbackInput('');
        setSuccessMsg('مُهر تأیید کوچ و بازخورد در نسخهٔ نمایشی ثبت شد.');
    };

    return (
        <Screen>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                {/* 1. Deep Emerald Atelier & Pendant Lamp Scene (echoes SceneWorkshop.tsx) */}
                <View style={styles.atelierScene}>
                    <View style={styles.pendantRod} />
                    <View style={styles.pendantShade} />
                    <View style={styles.draftingTable}>
                        <View style={styles.sheetCard}>
                            <View style={styles.stampDot} />
                            <View style={styles.sheetLines}>
                                <View style={styles.sheetLineLong} />
                                <View style={styles.sheetLineShort} />
                            </View>
                        </View>
                    </View>
                </View>

                {/* 2. Headline */}
                <View style={styles.headBlock}>
                    <Text style={[styles.eyebrow, { color: '#C9652B' }]}>
                        رصدخانه همراهی · در {faNum(4)} · بازخورد کیفی بدون نمره
                    </Text>
                    <Text style={[styles.title, { color: colors.text }]}>میز بررسی دست‌ساخته‌ها</Text>
                    <Text style={[styles.subtitle, { color: colors.muted }]}>
                        ارزیابی دست‌ساخته‌های نمونه و مشخص کردن قدم عملی بعدی برای نوجوان.
                    </Text>
                </View>

                {successMsg ? (
                    <View style={styles.successBox}>
                        <Ionicons name="checkmark-circle-outline" size={16} color="#15543A" />
                        <Text style={styles.successText}>{successMsg}</Text>
                    </View>
                ) : null}

                {/* 3. Single Active Review Card */}
                {pendingItem ? (
                    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: '#C9652B' }]}>
                        <View style={styles.itemTop}>
                            <Text style={styles.stageTag}>در انتظار بررسی · در {faNum(pendingItem.stageNumber)}</Text>
                            <Text style={[styles.studentName, { color: colors.text }]}>{pendingItem.studentName}</Text>
                        </View>
                        <Text style={[styles.itemTitle, { color: colors.text }]}>{pendingItem.title}</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.bg, borderColor: colors.border, color: colors.text }]}
                            value={feedbackInput}
                            onChangeText={setFeedbackInput}
                            placeholder="بازخورد کوتاه و روشن کوچ..."
                            placeholderTextColor={colors.muted}
                            multiline
                        />
                        <Pressable
                            accessibilityRole="button"
                            onPress={() => handleReview(pendingItem.id)}
                            style={({ pressed }) => [styles.reviewBtn, pressed && styles.pressed]}
                        >
                            <Text style={styles.reviewBtnText}>تأیید و ثبت در پروندهٔ آینده (نمایشی)</Text>
                        </Pressable>
                    </View>
                ) : (
                    <View style={styles.successBox}>
                        <Ionicons name="checkmark-circle-outline" size={16} color="#15543A" />
                        <Text style={styles.successText}>تمام خروجی‌های نمونهٔ فعلی بررسی شده‌اند.</Text>
                    </View>
                )}

                {/* 4. Archive List */}
                <View style={[styles.archiveWrap, { borderTopColor: colors.border }]}>
                    {reviewedItems.map((item) => (
                        <View key={item.id} style={[styles.archiveRow, { borderBottomColor: colors.border }]}>
                            <View style={styles.itemTop}>
                                <Text style={styles.doneLabel}>تأییدشده</Text>
                                <Text style={[styles.archiveTitle, { color: colors.text }]}>
                                    در {faNum(item.stageNumber)} · {item.title}
                                </Text>
                            </View>
                            <Text style={[styles.reviewedText, { color: colors.muted }]}>{item.feedback}</Text>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: { padding: 18, paddingBottom: 44, gap: 18, maxWidth: 720, alignSelf: 'center', width: '100%' },
    atelierScene: {
        borderRadius: 22,
        backgroundColor: '#061C14',
        borderWidth: 1.5,
        borderColor: '#C89A54',
        overflow: 'hidden',
        alignItems: 'center',
    },
    pendantRod: { width: 2, height: 18, backgroundColor: '#C89A54' },
    pendantShade: {
        width: 54,
        height: 18,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        backgroundColor: '#0B2F22',
        borderWidth: 1.5,
        borderColor: '#F5CE85',
        marginBottom: 14,
    },
    draftingTable: {
        width: '100%',
        backgroundColor: '#F3F0E6',
        borderTopWidth: 2,
        borderTopColor: '#C89A54',
        padding: 14,
        alignItems: 'center',
    },
    sheetCard: {
        width: 190,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        borderWidth: 1.2,
        borderColor: '#0B2F22',
        padding: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
    },
    stampDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#C9652B' },
    sheetLines: { flex: 1, alignItems: 'flex-end', gap: 5 },
    sheetLineLong: { width: '90%', height: 3, borderRadius: 2, backgroundColor: '#0B2F22' },
    sheetLineShort: { width: '65%', height: 2.5, borderRadius: 2, backgroundColor: '#325243' },
    headBlock: { gap: 4 },
    eyebrow: { fontFamily: 'VazirmatnBold', fontSize: 11, textAlign: 'right' },
    title: { fontFamily: 'VazirmatnBlack', fontSize: 20, textAlign: 'right' },
    subtitle: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', lineHeight: 21 },
    successBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#EBF5F0', padding: 12, borderRadius: 12 },
    successText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#15543A', textAlign: 'right', flex: 1 },
    card: { padding: 16, borderRadius: 18, borderWidth: 1.5, gap: 12 },
    itemTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    stageTag: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#C9652B' },
    studentName: { fontFamily: 'VazirmatnBlack', fontSize: 12 },
    itemTitle: { fontFamily: 'VazirmatnBold', fontSize: 14, textAlign: 'right' },
    input: { height: 74, borderWidth: 1, borderRadius: 12, padding: 12, fontFamily: 'Vazirmatn', fontSize: 13, textAlign: 'right', textAlignVertical: 'top' },
    reviewBtn: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#0B2F22', borderWidth: 1, borderColor: '#C89A54', height: 46, borderRadius: 12 },
    reviewBtnText: { fontFamily: 'VazirmatnBlack', fontSize: 13, color: '#FAF8F2' },
    archiveWrap: { borderTopWidth: 1 },
    archiveRow: { paddingVertical: 12, borderBottomWidth: 1, gap: 4 },
    archiveTitle: { fontFamily: 'VazirmatnBold', fontSize: 13, textAlign: 'right', flex: 1 },
    doneLabel: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#15543A' },
    reviewedText: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', lineHeight: 20 },
    pressed: { opacity: 0.88 },
});
