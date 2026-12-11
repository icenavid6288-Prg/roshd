import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TextInput, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components';
import { useTheme } from '../context/ThemeContext';
import { faNum } from '../theme';

interface DeliverableItem {
    id: number;
    stageNumber: number;
    title: string;
    type: 'file' | 'link';
    status: 'sent' | 'reviewing' | 'feedback_given';
    submittedAt: string;
    coachFeedback?: string;
    nextStep?: string;
}

const INITIAL_DELIVERABLES: DeliverableItem[] = [
    {
        id: 1,
        stageNumber: 1,
        title: 'پروفایل خودشناسی و ۵ استعداد کلیدی',
        type: 'file',
        status: 'feedback_given',
        submittedAt: '۱۴۰۴/۰۲/۰۱',
        coachFeedback: 'شناخت ارزش‌ها بسیار عالی تنظیم شده است. در بخش نقاط قوت، پیشنهاد می‌کنم نمونه‌کار مرحله ۳ را هم اضافه کنید.',
        nextStep: 'ورود به در ۴ و تمرین گفت‌وگوی دوطرفه',
    },
    {
        id: 2,
        stageNumber: 2,
        title: 'دفترچه شواهد موفقیت و ذهنیت رشد',
        type: 'link',
        status: 'reviewing',
        submittedAt: '۱۴۰۴/۰۲/۰۸',
        coachFeedback: 'در صف بررسی کوچ قرار دارد.',
        nextStep: 'انتظار برای تأیید و بازخورد',
    },
];

export function FutureFileScreen() {
    const { colors } = useTheme();
    const [deliverables, setDeliverables] = useState<DeliverableItem[]>(INITIAL_DELIVERABLES);
    const [linkInput, setLinkInput] = useState('');
    const [titleInput, setTitleInput] = useState('');
    const [stageNum, setStageNum] = useState('3');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const handleUpload = () => {
        setErrorMsg(null);
        setSuccessMsg(null);

        const cleanTitle = titleInput.trim();
        const cleanLink = linkInput.trim();
        const sNum = Number(stageNum);

        if (!cleanTitle) {
            setErrorMsg('لطفاً عنوان خروجی یا تکلیف را وارد کنید.');
            return;
        }
        if (!cleanLink || (!cleanLink.startsWith('http://') && !cleanLink.startsWith('https://'))) {
            setErrorMsg('لطفاً یک لینک معتبر (شروع شده با http یا https) یا فایل بی‌ضرر وارد کنید.');
            return;
        }

        const newItem: DeliverableItem = {
            id: Date.now(),
            stageNumber: isNaN(sNum) ? 3 : sNum,
            title: cleanTitle,
            type: 'link',
            status: 'sent',
            submittedAt: 'همین الان',
            coachFeedback: 'در صف انتظار بررسی کوچ قرار گرفت.',
            nextStep: 'بررسی توسط کوچ راهبر در روزهای آینده',
        };

        setDeliverables([newItem, ...deliverables]);
        setTitleInput('');
        setLinkInput('');
        setSuccessMsg('خروجی با موفقیت در پروندهٔ آینده ثبت شد و به صف کوچ ارسال گردید.');
    };

    return (
        <Screen>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                <View style={[styles.headerCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={styles.badgeRow}>
                        <Ionicons name="folder-open-outline" size={16} color="#C89A54" />
                        <Text style={styles.badgeText}>پروندهٔ آینده · خروجی‌ها و دست‌ساخته‌ها</Text>
                    </View>
                    <Text style={[styles.title, { color: colors.text }]}>مجموعه آثار و شواهد رشد شما</Text>
                    <Text style={[styles.subtitle, { color: colors.muted }]}>
                        خروجی هر مرحله از راهروی ۱۲ در در اینجا جمع‌آوری می‌شود و ملاک ارزیابی واقعی بدون نمره‌دهی سنتی است.
                    </Text>
                </View>

                {/* Upload Form Card */}
                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>ارسال خروجی یا تکلیف جدید</Text>
                    
                    {errorMsg ? (
                        <View style={styles.errorBox}>
                            <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
                            <Text style={styles.errorText}>{errorMsg}</Text>
                        </View>
                    ) : null}

                    {successMsg ? (
                        <View style={styles.successBox}>
                            <Ionicons name="checkmark-circle-outline" size={16} color="#15803D" />
                            <Text style={styles.successText}>{successMsg}</Text>
                        </View>
                    ) : null}

                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.text }]}>شماره در / مرحله (۱ تا ۱۲)</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.bg, borderColor: colors.border, color: colors.text }]}
                            value={stageNum}
                            onChangeText={setStageNum}
                            keyboardType="numeric"
                            placeholder="مثلا 3"
                            placeholderTextColor={colors.muted}
                        />
                    </View>

                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.text }]}>عنوان خروجی / دست‌ساخته</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.bg, borderColor: colors.border, color: colors.text }]}
                            value={titleInput}
                            onChangeText={setTitleInput}
                            placeholder="مثلا تقویم هفتگی متعادل و برنامه عادت"
                            placeholderTextColor={colors.muted}
                        />
                    </View>

                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.text }]}>لینک خروجی (فایل، مستند یا نمونه‌کار)</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.bg, borderColor: colors.border, color: colors.text }]}
                            value={linkInput}
                            onChangeText={setLinkInput}
                            placeholder="https://example.com/my-work"
                            placeholderTextColor={colors.muted}
                            autoCapitalize="none"
                        />
                    </View>

                    <Pressable
                        accessibilityRole="button"
                        onPress={handleUpload}
                        style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]}
                    >
                        <Ionicons name="cloud-upload-outline" size={16} color="#072118" />
                        <Text style={styles.submitBtnText}>ارسال برای بررسی کوچ</Text>
                    </Pressable>
                </View>

                {/* Deliverables List */}
                <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>تاریخچه خروجی‌های ثبت‌شده</Text>
                </View>

                {deliverables.map((item) => (
                    <View key={item.id} style={[styles.itemCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.itemTop}>
                            <View style={styles.stagePill}>
                                <Text style={styles.stagePillText}>در {faNum(item.stageNumber)}</Text>
                            </View>
                            <View style={[styles.statusChip, item.status === 'feedback_given' ? styles.statusGreen : styles.statusAmber]}>
                                <Text style={styles.statusText}>
                                    {item.status === 'feedback_given' ? 'بازخورد داده‌شده' : 'در حال بررسی'}
                                </Text>
                            </View>
                        </View>

                        <Text style={[styles.itemTitle, { color: colors.text }]}>{item.title}</Text>
                        <Text style={[styles.itemMeta, { color: colors.muted }]}>زمان ارسال: {item.submittedAt}</Text>

                        {item.coachFeedback ? (
                            <View style={[styles.feedbackBox, { backgroundColor: colors.bg }]}>
                                <View style={styles.feedbackHead}>
                                    <Ionicons name="chatbubble-ellipses-outline" size={14} color="#C89A54" />
                                    <Text style={styles.feedbackTitle}>بازخورد کوچ:</Text>
                                </View>
                                <Text style={[styles.feedbackContent, { color: colors.text }]}>{item.coachFeedback}</Text>
                                {item.nextStep ? (
                                    <Text style={[styles.nextStepText, { color: colors.primary }]}>
                                        قدم بعدی: {item.nextStep}
                                    </Text>
                                ) : null}
                            </View>
                        ) : null}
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
    card: { padding: 18, borderRadius: 20, borderWidth: 1, gap: 12 },
    cardTitle: { fontFamily: 'VazirmatnBold', fontSize: 15, textAlign: 'right' },
    errorBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#FEE2E2', padding: 10, borderRadius: 12 },
    errorText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#DC2626', textAlign: 'right', flex: 1 },
    successBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#DCFCE7', padding: 10, borderRadius: 12 },
    successText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#15803D', textAlign: 'right', flex: 1 },
    field: { gap: 6 },
    label: { fontFamily: 'VazirmatnBold', fontSize: 12, textAlign: 'right' },
    input: { height: 46, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontFamily: 'Vazirmatn', fontSize: 13, textAlign: 'right' },
    submitBtn: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#C89A54', height: 46, borderRadius: 14 },
    submitBtnText: { fontFamily: 'VazirmatnBlack', fontSize: 13, color: '#072118' },
    sectionHeader: { marginTop: 4 },
    sectionTitle: { fontFamily: 'VazirmatnBold', fontSize: 16, textAlign: 'right' },
    itemCard: { padding: 16, borderRadius: 18, borderWidth: 1, gap: 10 },
    itemTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
    stagePill: { backgroundColor: '#0B2F22', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
    stagePillText: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#C89A54' },
    statusChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
    statusGreen: { backgroundColor: '#DCFCE7' },
    statusAmber: { backgroundColor: '#FEF3C7' },
    statusText: { fontFamily: 'VazirmatnBold', fontSize: 10, color: '#072118' },
    itemTitle: { fontFamily: 'VazirmatnBold', fontSize: 14, textAlign: 'right' },
    itemMeta: { fontFamily: 'Vazirmatn', fontSize: 11, textAlign: 'right' },
    feedbackBox: { padding: 12, borderRadius: 12, gap: 6 },
    feedbackHead: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
    feedbackTitle: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#C89A54' },
    feedbackContent: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', lineHeight: 20 },
    nextStepText: { fontFamily: 'VazirmatnBold', fontSize: 12, textAlign: 'right', marginTop: 4 },
    pressed: { opacity: 0.8 },
});
