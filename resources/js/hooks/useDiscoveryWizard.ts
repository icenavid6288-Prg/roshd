import { useCallback, useEffect, useState } from 'react';
import {
    DEFAULT_DISCOVERY_PROFILE,
    DISCOVERY_STORAGE_KEY,
    DISCOVERY_TEMP_DRAFT_KEY,
    buildWizardDatabasePayload,
    createTemporaryWizardDraft,
    markWizardDraftSyncedToDb,
    validateDiscoveryRegistration,
    validateOtpCodeFormat,
    type DiscoveryAgeGroup,
    type DiscoveryLearningStyle,
    type DiscoveryProfile,
    type DiscoveryRole,
    type SmartGoalId,
} from '@/lib/landingPageLogic';

export type WizardStepNumber = 1 | 2 | 3 | 4 | 5;
export type WizardOtpStage = 'request' | 'verify';

const WIZARD_SYNC_EVENT = 'roshd:discovery-wizard-sync';

export function readStoredDiscoveryProfile(): DiscoveryProfile | null {
    if (typeof window === 'undefined') return null;
    try {
        const rawTemp =
            window.sessionStorage.getItem(DISCOVERY_TEMP_DRAFT_KEY) ||
            window.localStorage.getItem(DISCOVERY_TEMP_DRAFT_KEY) ||
            window.localStorage.getItem(DISCOVERY_STORAGE_KEY);
        if (!rawTemp) return null;
        const parsed = JSON.parse(rawTemp);
        if (parsed && typeof parsed === 'object' && parsed.goalId) {
            return {
                ...DEFAULT_DISCOVERY_PROFILE,
                ...parsed,
            };
        }
    } catch {
        // Ignore storage read errors
    }
    return null;
}

export function writeStoredDiscoveryProfile(profile: DiscoveryProfile): void {
    if (typeof window === 'undefined') return;
    try {
        const serialized = JSON.stringify(profile);
        window.localStorage.setItem(DISCOVERY_STORAGE_KEY, serialized);
        if (profile.syncedToDb) {
            window.sessionStorage.removeItem(DISCOVERY_TEMP_DRAFT_KEY);
            window.localStorage.removeItem(DISCOVERY_TEMP_DRAFT_KEY);
        } else {
            window.sessionStorage.setItem(DISCOVERY_TEMP_DRAFT_KEY, serialized);
            window.localStorage.setItem(DISCOVERY_TEMP_DRAFT_KEY, serialized);
        }
        window.dispatchEvent(new CustomEvent(WIZARD_SYNC_EVENT, { detail: profile }));
    } catch {
        // Ignore storage quota errors
    }
}

export async function syncTemporaryWizardToDatabase(
    profileInput: DiscoveryProfile,
    fullNameInput?: string,
    phoneInput?: string
): Promise<{
    ok: boolean;
    profile: DiscoveryProfile;
    error?: string;
}> {
    const candidateName = String(fullNameInput ?? profileInput.fullName ?? '').trim();
    const candidatePhone = String(phoneInput ?? profileInput.phone ?? '').trim();

    const validation = validateDiscoveryRegistration(candidateName, candidatePhone);
    if (!validation.valid) {
        return {
            ok: false,
            profile: profileInput,
            error: validation.error || 'اطلاعات واردشده معتبر نیست.',
        };
    }

    const payload = buildWizardDatabasePayload(
        profileInput,
        validation.normalizedName,
        validation.normalizedPhone
    );

    let syncedAtIso = new Date().toISOString();
    try {
        const response = await fetch('/api/discovery/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (response.ok) {
            const data = await response.json();
            if (data?.syncedAt) {
                syncedAtIso = String(data.syncedAt);
            }
        }
    } catch {
        // Preserve locally if offline
    }

    const syncedProfile = markWizardDraftSyncedToDb(
        profileInput,
        validation.normalizedName,
        validation.normalizedPhone,
        syncedAtIso
    );
    writeStoredDiscoveryProfile(syncedProfile);

    return {
        ok: true,
        profile: syncedProfile,
    };
}

export async function flushPendingWizardDraftOnAuth(
    fullName: string,
    phone: string
): Promise<DiscoveryProfile | null> {
    const existing = readStoredDiscoveryProfile() || DEFAULT_DISCOVERY_PROFILE;
    const effectiveName = String(fullName || existing.fullName || 'کاربر مرکز رشد').trim();
    const result = await syncTemporaryWizardToDatabase(existing, effectiveName, phone);
    return result.ok ? result.profile : null;
}

export interface UseDiscoveryWizardReturn {
    profile: DiscoveryProfile;
    step: WizardStepNumber;
    otpStage: WizardOtpStage;
    pendingName: string;
    pendingPhone: string;
    otpCountdown: number;
    devOtpHint: string | null;
    isWizardOpen: boolean;
    isSyncing: boolean;
    syncError: string | null;
    hasTemporaryAnswers: boolean;
    isSyncedToDatabase: boolean;
    setStep: (step: WizardStepNumber) => void;
    openWizardAtStep: (step?: WizardStepNumber) => void;
    closeAndPreserveTemporarily: () => void;
    updateDraftField: <K extends keyof DiscoveryProfile>(
        field: K,
        value: DiscoveryProfile[K],
        nextStep?: WizardStepNumber
    ) => DiscoveryProfile;
    selectRole: (role: DiscoveryRole, advance?: boolean) => void;
    selectAgeGroup: (ageGroup: DiscoveryAgeGroup, advance?: boolean) => void;
    selectGoal: (goalId: SmartGoalId, advance?: boolean) => void;
    selectLearningStyle: (learningStyle: DiscoveryLearningStyle, advance?: boolean) => void;
    requestRegistrationOtp: (fullName: string, phone: string) => Promise<boolean>;
    verifyRegistrationOtp: (otpCode: string) => Promise<boolean>;
    resetOtpStage: () => void;
    submitFinalRegistration: (fullName: string, phone: string) => Promise<boolean>;
    clearSyncError: () => void;
}

export function useDiscoveryWizard(): UseDiscoveryWizardReturn {
    const [profile, setProfile] = useState<DiscoveryProfile>(DEFAULT_DISCOVERY_PROFILE);
    const [step, setStep] = useState<WizardStepNumber>(1);
    const [otpStage, setOtpStage] = useState<WizardOtpStage>('request');
    const [pendingName, setPendingName] = useState<string>('');
    const [pendingPhone, setPendingPhone] = useState<string>('');
    const [otpCountdown, setOtpCountdown] = useState<number>(0);
    const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
    const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);
    const [isSyncing, setIsSyncing] = useState<boolean>(false);
    const [syncError, setSyncError] = useState<string | null>(null);

    // Countdown timer for OTP resend
    useEffect(() => {
        if (otpCountdown <= 0) return;
        const timer = window.setInterval(() => {
            setOtpCountdown((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => window.clearInterval(timer);
    }, [otpCountdown]);

    // Hydrate temporary or synced profile on mount & listen for cross-component updates
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        const forceWizard = params.get('wizard') === '1' || params.get('cinema') === '1';

        const stored = readStoredDiscoveryProfile();
        if (stored) {
            setProfile(stored);
            setPendingName(stored.fullName || '');
            setPendingPhone(stored.phone || '');
            if (stored.lastStep) {
                setStep(stored.lastStep);
            }
        }
        if (forceWizard) {
            setIsWizardOpen(true);
        }

        const handleSyncEvent = (ev: Event) => {
            const customEv = ev as CustomEvent<DiscoveryProfile>;
            if (customEv.detail) {
                setProfile(customEv.detail);
            }
        };
        window.addEventListener(WIZARD_SYNC_EVENT, handleSyncEvent);
        return () => window.removeEventListener(WIZARD_SYNC_EVENT, handleSyncEvent);
    }, []);

    const updateDraftField = useCallback(
        <K extends keyof DiscoveryProfile>(
            field: K,
            value: DiscoveryProfile[K],
            nextStep?: WizardStepNumber
        ): DiscoveryProfile => {
            let nextProfile: DiscoveryProfile = DEFAULT_DISCOVERY_PROFILE;
            setProfile((prev) => {
                nextProfile = createTemporaryWizardDraft(
                    {
                        [field]: value,
                        ...(nextStep ? { lastStep: nextStep } : {}),
                    },
                    prev
                );
                writeStoredDiscoveryProfile(nextProfile);
                return nextProfile;
            });
            if (nextStep) {
                setStep(nextStep);
            }
            return nextProfile;
        },
        []
    );

    const selectRole = useCallback(
        (role: DiscoveryRole, advance = true) => {
            updateDraftField('role', role, advance ? 2 : undefined);
        },
        [updateDraftField]
    );

    const selectAgeGroup = useCallback(
        (ageGroup: DiscoveryAgeGroup, advance = true) => {
            updateDraftField('ageGroup', ageGroup, advance ? 3 : undefined);
        },
        [updateDraftField]
    );

    const selectGoal = useCallback(
        (goalId: SmartGoalId, advance = true) => {
            updateDraftField('goalId', goalId, advance ? 4 : undefined);
        },
        [updateDraftField]
    );

    const selectLearningStyle = useCallback(
        (learningStyle: DiscoveryLearningStyle, advance = true) => {
            updateDraftField('learningStyle', learningStyle, advance ? 5 : undefined);
        },
        [updateDraftField]
    );

    const openWizardAtStep = useCallback((targetStep: WizardStepNumber = 1) => {
        setSyncError(null);
        if (targetStep === 5) {
            setOtpStage('request');
        }
        setStep(targetStep);
        setIsWizardOpen(true);
    }, []);

    const closeAndPreserveTemporarily = useCallback(() => {
        setProfile((prev) => {
            const preserved = createTemporaryWizardDraft(
                {
                    completed: true,
                },
                prev
            );
            writeStoredDiscoveryProfile(preserved);
            return preserved;
        });
        setIsWizardOpen(false);
    }, []);

    const requestRegistrationOtp = useCallback(
        async (fullName: string, rawPhone: string): Promise<boolean> => {
            setSyncError(null);
            const validation = validateDiscoveryRegistration(fullName, rawPhone);
            if (!validation.valid) {
                setSyncError(validation.error || 'اطلاعات واردشده معتبر نیست.');
                return false;
            }

            setIsSyncing(true);
            try {
                // Temporarily save the user's name and phone in the draft before OTP verification
                setProfile((prev) => {
                    const updated = createTemporaryWizardDraft(
                        {
                            fullName: validation.normalizedName,
                            phone: validation.normalizedPhone,
                            syncedToDb: false,
                        },
                        prev
                    );
                    writeStoredDiscoveryProfile(updated);
                    return updated;
                });

                const res = await fetch('/api/discovery/otp/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        fullName: validation.normalizedName,
                        phone: validation.normalizedPhone,
                    }),
                });
                const data = await res.json();
                if (!res.ok) {
                    setSyncError(data?.message || 'خطا در ارسال کد تایید.');
                    return false;
                }

                setPendingName(validation.normalizedName);
                setPendingPhone(validation.normalizedPhone);
                setOtpCountdown(Number(data?.expiresInSeconds || 120));
                setDevOtpHint(data?.dev_code ? String(data.dev_code) : '12345');
                setOtpStage('verify');
                return true;
            } catch {
                setSyncError('خطا در برقراری ارتباط با سرور جهت ارسال پیامک تایید.');
                return false;
            } finally {
                setIsSyncing(false);
            }
        },
        []
    );

    const verifyRegistrationOtp = useCallback(
        async (rawOtpCode: string): Promise<boolean> => {
            setSyncError(null);
            const codeValidation = validateOtpCodeFormat(rawOtpCode);
            if (!codeValidation.valid) {
                setSyncError(codeValidation.error || 'کد تایید ۵ رقمی معتبر نیست.');
                return false;
            }

            const effectiveName = pendingName || profile.fullName || '';
            const effectivePhone = pendingPhone || profile.phone || '';
            const payload = buildWizardDatabasePayload(profile, effectiveName, effectivePhone);

            setIsSyncing(true);
            try {
                const res = await fetch('/api/discovery/otp/verify', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...payload,
                        code: codeValidation.normalizedCode,
                    }),
                });
                const data = await res.json();
                if (!res.ok || !data?.success) {
                    setSyncError(data?.message || 'کد تایید واردشده صحیح نیست.');
                    return false;
                }

                const syncedProfile = markWizardDraftSyncedToDb(
                    profile,
                    effectiveName,
                    effectivePhone,
                    data?.syncedAt ? String(data.syncedAt) : new Date().toISOString()
                );
                writeStoredDiscoveryProfile(syncedProfile);
                setProfile(syncedProfile);
                setOtpStage('request');
                setIsWizardOpen(false);
                return true;
            } catch {
                setSyncError('خطا در تایید کد و انتقال اطلاعات به دیتابیس.');
                return false;
            } finally {
                setIsSyncing(false);
            }
        },
        [pendingName, pendingPhone, profile]
    );

    const resetOtpStage = useCallback(() => {
        setSyncError(null);
        setOtpStage('request');
    }, []);

    const submitFinalRegistration = useCallback(
        async (fullName: string, phone: string): Promise<boolean> => {
            return requestRegistrationOtp(fullName, phone);
        },
        [requestRegistrationOtp]
    );

    const clearSyncError = useCallback(() => setSyncError(null), []);

    const isSyncedToDatabase = Boolean(
        profile.syncedToDb && profile.isRegistered && profile.otpVerified && profile.phone
    );
    const hasTemporaryAnswers = !isSyncedToDatabase;

    return {
        profile,
        step,
        otpStage,
        pendingName,
        pendingPhone,
        otpCountdown,
        devOtpHint,
        isWizardOpen,
        isSyncing,
        syncError,
        hasTemporaryAnswers,
        isSyncedToDatabase,
        setStep,
        openWizardAtStep,
        closeAndPreserveTemporarily,
        updateDraftField,
        selectRole,
        selectAgeGroup,
        selectGoal,
        selectLearningStyle,
        requestRegistrationOtp,
        verifyRegistrationOtp,
        resetOtpStage,
        submitFinalRegistration,
        clearSyncError,
    };
}
