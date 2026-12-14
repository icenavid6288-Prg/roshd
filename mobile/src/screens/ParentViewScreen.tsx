import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components';
import { useTheme } from '../context/ThemeContext';
import { useRoadmapProgress } from '../context/RoadmapProgressContext';
import { faNum } from '../theme';

const EVENING_PROMPTS = [
    'امشب ۵ دقیقه بدون قضاوت یا اصلاح کردن، حرف نوجوان دربارهٔ گفتگوی روز را بشنوید.',
    'بپرسید: «در تمرین در ۴ چه لحظه‌ای حس کردی طرف مقابل حرف تو را درست شنید؟»',
    'تلاش کوچک امروز را تحسین کنید، نه نتیجه یا مقایسه با دیگران را.',
];

export function ParentViewScreen() {
    const { colors } = useTheme();
    const { progress } = useRoadmapProgress();
    const [promptIndex, setPromptIndex] = useState(0);
    const [savedPrompt, setSavedPrompt] = useState(false);

    return (
        <Screen>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                {/* 1. Deep Emerald Veranda Colonnade with Hanging Lantern (echoes SceneVeranda.tsx) */}
                <View style={styles.verandaScene}>
                    <View style={styles.verandaArchesRow}>
                        <View style={styles.verandaArch} />
                        <View style={[styles.verandaArch, styles.verandaArchCenter]}>
                            <View style={styles.lanternCord} />
                            <View style={styles.lanternBody} />
                        </View>
                        <View style={styles.verandaArch} />
                    </View>
                    <View style={styles.verandaBalustrade}>
                        <Text style={styles.verandaCaption}>
                            حالت نمایشی · ایوان همراهی والد بدون رتبه و مقایسه
                        </Text>
                    </View>
                </View>

                {/* 2. Headline */}
                <View style={styles.headBlock}>
                    <Text style={[styles.eyebrow, { color: '#C9652B' }]}>
                        ایوان خانواده و کوچ · {progress.currentDoor.doorLabel} · {progress.progressSummaryLabel}
                    </Text>
                    <Text style={[styles.title, { color: colors.text }]}>همراهی آگاهانه؛ بدون مقایسه</Text>
                    <Text style={[styles.subtitle, { color: colors.muted }]}>
                        نقش والد در عمارت رشد، تماشاگر نگران یا کنترل‌گر نیست؛ نخستین پایگاه امن گفت‌وگو است.
                    </Text>
                </View>

                {/* 3. Growth Status Lamp & Before/Now/Next Arc */}
                <View style={[styles.statusCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={styles.statusRow}>
                        <View style={styles.lampBadge}>
                            <Ionicons name="checkmark-circle" size={16} color="#15543A" />
                            <Text style={styles.lampValue}>آرام</Text>
                        </View>
                        <Text style={[styles.lampLabel, { color: colors.text }]}>چراغ وضعیت رشد (نمونه)</Text>
                    </View>
                    <Text style={[styles.lampDesc, { color: colors.muted }]}>
                        درهای ۱ تا {faNum(progress.completedCount)} تثبیت شده و نوجوان اکنون روی {progress.currentDoor.doorLabel} («{progress.currentDoor.title}») کار می‌کند.
                    </Text>
                    <View style={[styles.arcBox, { backgroundColor: colors.surfaceAlt, borderColor: colors.gold }]}>
                        <Text style={styles.arcMuted}>قبل: در ۳ · نظم</Text>
                        <Text style={styles.arcActive}>اکنون: {progress.currentDoor.doorLabel} · {progress.currentDoor.title}</Text>
                        <Text style={styles.arcMuted}>بعدی: در ۵</Text>
                    </View>
                </View>

                {/* 4. Tonight's Prompt inside Deep Emerald Mansion Card */}
                <View style={styles.promptCard}>
                    <Text style={styles.promptTag}>نقش والد در {progress.currentDoor.doorLabel} · گفت‌وگوی امشب</Text>
                    <Text style={styles.promptText}>{EVENING_PROMPTS[promptIndex]}</Text>
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                            setSavedPrompt(true);
                            setPromptIndex((prev) => (prev + 1) % EVENING_PROMPTS.length);
                        }}
                        style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
                    >
                        <Text style={styles.primaryBtnText}>
                            {savedPrompt ? 'پیشنهاد بعدی گفت‌وگو' : 'ثبت انجام گفت‌وگوی امشب'}
                        </Text>
                    </Pressable>
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: { padding: 18, paddingBottom: 44, gap: 18, maxWidth: 720, alignSelf: 'center', width: '100%' },
    verandaScene: {
        borderRadius: 22,
        backgroundColor: '#061C14',
        borderWidth: 1.5,
        borderColor: '#C89A54',
        overflow: 'hidden',
        paddingTop: 14,
    },
    verandaArchesRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        paddingHorizontal: 14,
        gap: 10,
        height: 82,
    },
    verandaArch: {
        flex: 1,
        height: 68,
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        backgroundColor: '#F2D7A4',
        borderWidth: 1.5,
        borderBottomWidth: 0,
        borderColor: '#F5CE85',
        opacity: 0.8,
    },
    verandaArchCenter: {
        height: 78,
        backgroundColor: '#FFF6DF',
        opacity: 1,
        alignItems: 'center',
    },
    lanternCord: { width: 1.5, height: 14, backgroundColor: '#C89A54' },
    lanternBody: {
        width: 14,
        height: 20,
        borderRadius: 6,
        backgroundColor: '#FFF6DE',
        borderWidth: 1.5,
        borderColor: '#C9652B',
    },
    verandaBalustrade: {
        backgroundColor: '#0B2F22',
        borderTopWidth: 2,
        borderTopColor: '#C89A54',
        paddingHorizontal: 14,
        paddingVertical: 9,
    },
    verandaCaption: { fontFamily: 'VazirmatnBold', fontSize: 11, color: '#F5CE85', textAlign: 'right' },
    headBlock: { gap: 4 },
    eyebrow: { fontFamily: 'VazirmatnBold', fontSize: 11, textAlign: 'right' },
    title: { fontFamily: 'VazirmatnBlack', fontSize: 20, textAlign: 'right' },
    subtitle: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', lineHeight: 21 },
    statusCard: { padding: 15, borderRadius: 18, borderWidth: 1, gap: 10 },
    statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    lampLabel: { fontFamily: 'VazirmatnBlack', fontSize: 13 },
    lampBadge: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5 },
    lampValue: { fontFamily: 'VazirmatnBlack', fontSize: 12, color: '#15543A' },
    lampDesc: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', lineHeight: 20 },
    arcBox: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 10,
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    arcMuted: { fontFamily: 'Vazirmatn', fontSize: 11, color: '#325243' },
    arcActive: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#C9652B' },
    promptCard: {
        padding: 18,
        borderRadius: 20,
        backgroundColor: '#0B2F22',
        borderWidth: 1.5,
        borderColor: '#C89A54',
        gap: 12,
    },
    promptTag: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#F5CE85', textAlign: 'right' },
    promptText: { fontFamily: 'VazirmatnBold', fontSize: 13, color: '#FAF8F2', textAlign: 'right', lineHeight: 24 },
    primaryBtn: {
        minHeight: 46,
        borderRadius: 12,
        backgroundColor: '#C9652B',
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryBtnText: { fontFamily: 'VazirmatnBlack', fontSize: 13, color: '#FFFFFF' },
    pressed: { opacity: 0.88 },
});
