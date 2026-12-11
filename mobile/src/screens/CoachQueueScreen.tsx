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
        studentName: 'آریا کریمی (نوجوان)',
        stageNumber: 3,
        title: 'تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه',
        link: 'https://example.com/arya-plan',
        status: 'pending',
        feedback: '',
    },
    {
        id: 2,
        studentName: 'سینا مهدوی (نوجوان)',
        stageNumber: 4,
        title: 'ساختار ارائه ۳ دقیقه‌ای و فن بیان شفاف',
        link: 'https://example.com/sina-speech',
        status: 'pending',
        feedback: '',
    },
];

export function CoachQueueScreen() {
    const { colors } = useTheme();
    const [queue, setQueue] = useState<QueueItem[]>(INITIAL_QUEUE);
    const [activeId, setActiveId] = useState<number | null>(null);
    const [feedbackInput, setFeedbackInput] = useState('');
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const handleReview = (id: number) => {
        if (!feedbackInput.trim()) return;
        setQueue(
            queue.map((q) => (q.id === id ? { ...q, status: 'reviewed', feedback: feedbackInput.trim() } : q))
        );
        setFeedbackInput('');
        setActiveId(null);
        setSuccessMsg('بازخورد و وضعیت جدید با موفقیت برای خروجی نوجوان ثبت شد.');
    };

    return (
        <Screen>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                <View style={[styles.headerCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={styles.badgeRow}>
                        <Ionicons name="people-outline" size={16} color="#C89A54" />
                        <Text style={styles.badgeText}>صف کوچ و راهبر · بررسی خروجی‌ها</Text>
                    </View>
                    <Text style={[styles.title, { color: colors.text }]}>صف ارزیابی و بازخورد خروجی‌ها</Text>
                    <Text style={[styles.subtitle, { color: colors.muted }]}>
                        بررسی تکالیف و دست‌ساخته‌های نوجوانان و ارائهٔ بازخورد سازنده و قدم بعدی.
                    </Text>
                </View>

                {successMsg ? (
                    <View style={styles.successBox}>
                        <Ionicons name="checkmark-circle-outline" size={16} color="#15803D" />
                        <Text style={styles.successText}>{successMsg}</Text>
                    </View>
                ) : null}

                {queue.map((item) => (
                    <View key={item.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.itemTop}>
                            <View style={styles.stagePill}>
                                <Text style={styles.stagePillText}>در {faNum(item.stageNumber)}</Text>
                            </View>
                            <Text style={[styles.studentName, { color: colors.text }]}>{item.studentName}</Text>
                        </View>

                        <Text style={[styles.itemTitle, { color: colors.text }]}>{item.title}</Text>
                        <Text style={[styles.itemLink, { color: '#C89A54' }]} numberOfLines={1}>
                            لینک خروجی: {item.link}
                        </Text>

                        {item.status === 'reviewed' ? (
                            <View style={[styles.reviewedBox, { backgroundColor: colors.bg }]}>
                                <Text style={[styles.reviewedLabel, { color: colors.primary }]}>بازخورد ثبت‌شده:</Text>
                                <Text style={[styles.reviewedText, { color: colors.text }]}>{item.feedback}</Text>
                            </View>
                        ) : activeId === item.id ? (
                            <View style={styles.formBox}>
                                <TextInput
                                    style={[styles.input, { backgroundColor: colors.bg, borderColor: colors.border, color: colors.text }]}
                                    value={feedbackInput}
                                    onChangeText={setFeedbackInput}
                                    placeholder="متن بازخورد سازنده و قدم بعدی..."
                                    placeholderTextColor={colors.muted}
                                    multiline
                                />
                                <View style={styles.btnRow}>
                                    <Pressable
                                        accessibilityRole="button"
                                        onPress={() => handleReview(item.id)}
                                        style={styles.saveBtn}
                                    >
                                        <Text style={styles.saveBtnText}>ثبت و تایید نهایی</Text>
                                    </Pressable>
                                    <Pressable
                                        accessibilityRole="button"
                                        onPress={() => setActiveId(null)}
                                        style={styles.cancelBtn}
                                    >
                                        <Text style={[styles.cancelBtnText, { color: colors.muted }]}>انصراف</Text>
                                    </Pressable>
                                </View>
                            </View>
                        ) : (
                            <Pressable
                                accessibilityRole="button"
                                onPress={() => {
                                    setActiveId(item.id);
                                    setFeedbackInput(item.feedback);
                                }}
                                style={styles.reviewBtn}
                            >
                                <Ionicons name="create-outline" size={14} color="#072118" />
                                <Text style={styles.reviewBtnText}>درج بازخورد و تعیین وضعیت</Text>
                            </Pressable>
                        )}
                    </View>
                ))}
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: { padding: 16, gap: 16, maxWidth: 800, alignSelf: 'center', width: '100%' },
    headerCard: { padding: 20, borderRadius: 20, borderWidth: 1, gap: 8 },
    badgeRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
    badgeText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#C89A54' },
    title: { fontFamily: 'VazirmatnBlack', fontSize: 20, textAlign: 'right' },
    subtitle: { fontFamily: 'Vazirmatn', fontSize: 13, textAlign: 'right', lineHeight: 22 },
    successBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#DCFCE7', padding: 12, borderRadius: 14 },
    successText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#15803D', textAlign: 'right', flex: 1 },
    card: { padding: 18, borderRadius: 20, borderWidth: 1, gap: 10 },
    itemTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
    stagePill: { backgroundColor: '#0B2F22', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
    stagePillText: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#C89A54' },
    studentName: { fontFamily: 'VazirmatnBold', fontSize: 12 },
    itemTitle: { fontFamily: 'VazirmatnBold', fontSize: 14, textAlign: 'right' },
    itemLink: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right' },
    reviewedBox: { padding: 12, borderRadius: 12, gap: 4, marginTop: 4 },
    reviewedLabel: { fontFamily: 'VazirmatnBold', fontSize: 11, textAlign: 'right' },
    reviewedText: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right' },
    formBox: { gap: 8, marginTop: 6 },
    input: { height: 76, borderWidth: 1, borderRadius: 12, padding: 10, fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', textAlignVertical: 'top' },
    btnRow: { flexDirection: 'row-reverse', gap: 8 },
    saveBtn: { backgroundColor: '#C89A54', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
    saveBtnText: { fontFamily: 'VazirmatnBlack', fontSize: 12, color: '#072118' },
    cancelBtn: { paddingHorizontal: 10, paddingVertical: 8, justifyContent: 'center' },
    cancelBtnText: { fontFamily: 'VazirmatnBold', fontSize: 12 },
    reviewBtn: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#C89A54', paddingVertical: 10, borderRadius: 12, marginTop: 4 },
    reviewBtnText: { fontFamily: 'VazirmatnBlack', fontSize: 12, color: '#072118' },
});
