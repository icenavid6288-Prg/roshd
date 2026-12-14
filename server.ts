import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { resolveInertiaRoute } from './resources/js/lib/inertiaServerRoutes';
import {
    AttendanceStatus,
    CANONICAL_DEMO_DOOR_STATE,
    CURRICULUM_PHASES,
    buildUnifiedSchedule,
} from './resources/js/lib/curriculum';
import {
    DemoRole,
    bookLeadConsultationInDb,
    buildAdminCrmDashboardProps,
    buildAdminLeadsProps,
    buildAdminOperationalProps,
    buildAdminUsersProps,
    buildCartProps,
    buildCheckoutOrderProps,
    buildCoachDashboardProps,
    buildInstructorDashboardProps,
    buildLearningPlayerProps,
    buildMansionBootstrapPayload,
    buildParentDashboardProps,
    buildProtectedCrmProps,
    buildRoleCalendarProps,
    buildStudentDashboardProps,
    createAssessmentLeadInDb,
    createLandingLeadInDb,
    loadMvpDb,
    markAttendanceInDb,
    recordAuditEvent,
    resetExecutiveSpecsInDb,
    saveExecutiveSpecsInDb,
    saveMvpDb,
    savePortfolioStagesInDb,
    saveStartingPointInDb,
    updateLeadStatusInDb,
} from './server/mvpDb';
import {
    canAccessInternalCrm,
    DEFAULT_IN_APP_REMINDER_PREFERENCES,
    filterUnifiedCrmProfiles,
} from './resources/js/lib/panelExperienceLogic';
import { evaluateRoleGuard } from './resources/js/lib/authSecurity';
import {
    CONTACT_DRY_RUN_AFTER_MESSAGE,
    extractLeadAttribution,
    maskIranPhone,
    validateAssessmentLeadInput,
    validateLandingLeadInput,
} from './resources/js/lib/leadCapture';
import { validateIranMobile } from './resources/js/lib/format';
import {
    MANSION_DEMO_ROLES,
    getMansionDemoRoleMeta,
    isClosedLegacyDashboardPath,
    isClosedLegacyPublicPath,
    isDemoModeFlagEnabled,
    isProtectedPanelPath,
    parseDemoRoleCookie,
    resolveRequiredDemoRoleForPath,
    sanitizeDemoPersonaLabel,
} from './resources/js/lib/mansionDemoAuth';
import { sanitizePortfolioStageIds } from './resources/js/lib/mansionRooms';
import {
    MANSION_SINGLE_COURSE_SPEC,
    SHARED_MANSION_API_ENDPOINTS,
    SHARED_ROLE_REGISTRY,
} from './resources/js/lib/sharedMansionContract';
import { buildPublicExecutiveProjection } from './resources/js/lib/executiveSpecs';
import {
    DELIVERABLE_ALLOWED_TYPE_ERROR,
    DELIVERABLE_STATUS_META,
    MAX_DELIVERABLE_FILE_BYTES,
    hasValidDeliverableMagicBytes,
    normalizeDeliverableStatus,
    validateDeliverableUploadInput,
} from './resources/js/lib/deliverablePipeline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const ROLE_HOME_PATH: Record<DemoRole, string> = {
    student: '/dashboard',
    parent: '/panel/parent',
    instructor: '/panel/instructor',
    coach: '/panel/coach',
    admin: '/admin',
};

function todayPersianLike(): string {
    return new Date().toISOString().slice(0, 10);
}

function isServerDemoModeEnabled(): boolean {
    return isDemoModeFlagEnabled(process.env.ROSHD_DEMO_MODE);
}

function isContactDryRunActive(): boolean {
    const privacyDraft = process.env.ROSHD_PRIVACY_DRAFT !== 'false';
    return isServerDemoModeEnabled() || privacyDraft;
}

function getDemoUploadsDir(): string {
    return path.resolve(process.cwd(), 'storage/app/demo-uploads');
}

function storeDemoUploadFile(
    subId: number,
    file: { fileName: string; fileSizeKb: number; mimeType: string; buffer: Buffer },
    safeExt: string
): string {
    const dir = getDemoUploadsDir();
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    const cleanExt = safeExt.startsWith('.') ? safeExt.toLowerCase() : `.${safeExt.toLowerCase()}`;
    const rand = Math.random().toString(36).slice(2, 8);
    const storedFileName = `sub-${subId}-${Date.now()}-${rand}${cleanExt}`;
    const resolved = path.resolve(dir, storedFileName);
    if (!resolved.startsWith(dir + path.sep)) {
        throw new Error('Invalid upload target path');
    }
    fs.writeFileSync(resolved, file.buffer);
    return storedFileName;
}

/**
 * Binary-safe pure-Node multipart/form-data parser with strict size limit
 * so real file bytes (PDF/images/docs) persist accurately without third-party middleware.
 */
async function parseMultipartOrJson(req: Request): Promise<{
    fields: Record<string, string>;
    files: Record<string, { fileName: string; fileSizeKb: number; fileSizeBytes: number; mimeType: string; buffer: Buffer }>;
    tooLarge?: boolean;
}> {
    const contentType = String(req.headers['content-type'] || '');
    if (!contentType.includes('multipart/form-data')) {
        const fields: Record<string, string> = {};
        if (req.body && typeof req.body === 'object') {
            for (const [k, v] of Object.entries(req.body)) {
                if (v !== undefined && v !== null) fields[k] = String(v);
            }
        }
        return { fields, files: {} };
    }

    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
    if (!boundaryMatch) {
        return { fields: {}, files: {} };
    }
    const boundary = boundaryMatch[1] || boundaryMatch[2];
    const maxBodyBytes = MAX_DELIVERABLE_FILE_BYTES + 512 * 1024;

    const rawResult: { buffer: Buffer; tooLarge: boolean } = await new Promise((resolve, reject) => {
        const chunks: Buffer[] = [];
        let totalBytes = 0;
        let tooLarge = false;
        req.on('data', (chunk) => {
            const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
            totalBytes += buf.length;
            if (totalBytes > maxBodyBytes) {
                tooLarge = true;
                return;
            }
            chunks.push(buf);
        });
        req.on('end', () => resolve({ buffer: Buffer.concat(chunks), tooLarge }));
        req.on('error', reject);
    });

    if (rawResult.tooLarge) {
        return { fields: {}, files: {}, tooLarge: true };
    }

    const fields: Record<string, string> = {};
    const files: Record<
        string,
        { fileName: string; fileSizeKb: number; fileSizeBytes: number; mimeType: string; buffer: Buffer }
    > = {};

    const boundaryBuf = Buffer.from(`--${boundary}`, 'latin1');
    const headerSepBuf = Buffer.from('\r\n\r\n', 'latin1');
    const rawBuf = rawResult.buffer;

    let cursor = rawBuf.indexOf(boundaryBuf);
    while (cursor !== -1) {
        const nextIdx = rawBuf.indexOf(boundaryBuf, cursor + boundaryBuf.length);
        if (nextIdx === -1) break;

        // Slice part between `--boundary\r\n` and `\r\n--nextBoundary`
        let start = cursor + boundaryBuf.length;
        if (rawBuf[start] === 0x0d && rawBuf[start + 1] === 0x0a) {
            start += 2;
        }
        let end = nextIdx;
        if (end >= 2 && rawBuf[end - 2] === 0x0d && rawBuf[end - 1] === 0x0a) {
            end -= 2;
        }
        const partBuf = rawBuf.subarray(start, end);
        cursor = nextIdx;

        const headerEnd = partBuf.indexOf(headerSepBuf);
        if (headerEnd === -1) continue;

        const headerBlock = partBuf.subarray(0, headerEnd).toString('utf8');
        const bodyBuf = partBuf.subarray(headerEnd + 4);

        const nameMatch = headerBlock.match(/name="([^"]+)"/i);
        if (!nameMatch) continue;
        const fieldName = nameMatch[1];

        const filenameMatch = headerBlock.match(/filename="([^"]*)"/i);
        const typeMatch = headerBlock.match(/Content-Type:\s*([^\r\n]+)/i);

        if (filenameMatch && filenameMatch[1]) {
            const safeBaseName = path.basename(filenameMatch[1].trim());
            files[fieldName] = {
                fileName: safeBaseName,
                fileSizeBytes: bodyBuf.length,
                fileSizeKb: Math.max(1, Math.round(bodyBuf.length / 1024)),
                mimeType: typeMatch ? typeMatch[1].trim() : 'application/octet-stream',
                buffer: Buffer.from(bodyBuf),
            };
        } else {
            fields[fieldName] = bodyBuf.toString('utf8');
        }
    }

    return { fields, files };
}

function getResolvedPage(urlPath: string) {
    const db = loadMvpDb();
    const cleanPath = urlPath.split('?')[0].replace(/\/$/, '') || '/';
    const resolved = resolveInertiaRoute(cleanPath);

    const activePersona = db.personas[db.activeDemoRole] || db.personas.student;
    const activeRoleMeta = getMansionDemoRoleMeta(db.activeDemoRole);
    const isAdmin = db.activeDemoRole === 'admin';
    const baseAuthUser = resolved.props.auth?.user || {};

    const publicExecutiveSpecs = buildPublicExecutiveProjection(db.executiveSpecs);

    resolved.props.dynamicAppState = db.appState;
    resolved.props.public_executive_specs = publicExecutiveSpecs;
    if (resolved.component.startsWith('Admin/')) {
        resolved.props.settings = db.settings;
        resolved.props.executive_specs = db.executiveSpecs;
    } else {
        delete resolved.props.settings;
    }

    if (resolved.props.site) {
        resolved.props.site = {
            ...resolved.props.site,
            phone: publicExecutiveSpecs.contactChannels.phone || '',
            email: '',
            address: publicExecutiveSpecs.rawFinalized.locationOrPlatform || '',
            instagram: publicExecutiveSpecs.contactChannels.instagramUrl || '',
            eitaa: '',
            contact: {
                ...(resolved.props.site.contact || {}),
                phone: publicExecutiveSpecs.contactChannels.phone || '',
                email: '',
                eitaa: '',
                address: publicExecutiveSpecs.rawFinalized.locationOrPlatform || '',
                working_hours: '',
            },
            social: {
                instagram: publicExecutiveSpecs.contactChannels.instagramUrl || '',
                eitaa: '',
            },
        };
    }

    resolved.props.auth = {
        ...resolved.props.auth,
        user: {
            ...baseAuthUser,
            id: activePersona.id,
            name: activeRoleMeta.displayName,
            phone: '',
            email: '',
            roles: activePersona.roles,
            primaryRole: activePersona.primaryRole,
            permissions: isAdmin ? ['*'] : [],
            is_first_login: false,
        },
    };

    const isPreviewAuthEnv =
        process.env.NODE_ENV !== 'production' && process.env.APP_ENV !== 'production';
    const demoModeEnabled = isServerDemoModeEnabled();

    resolved.props.demoSession = {
        activeRole: activeRoleMeta.role,
        isDemoMode: demoModeEnabled,
        isDemoAuthEnabled:
            demoModeEnabled &&
            (isPreviewAuthEnv || process.env.ALLOW_PREVIEW_DEMO_AUTH === 'true'),
        personas: demoModeEnabled
            ? MANSION_DEMO_ROLES.map((item) => ({
                  role: item.role,
                  name: item.roomTitle,
                  label: item.title,
                  defaultPath: item.defaultPath,
              }))
            : [],
    };

    if (resolved.component === 'Auth/Login' || resolved.component === 'Auth/AdminLogin') {
        const isAdminLoginRoute = resolved.component === 'Auth/AdminLogin' || cleanPath === '/admin/login';
        const parsedLoginUrl = new URL(urlPath, 'http://localhost');
        const reqParam = parsedLoginUrl.searchParams.get('required');
        const nextParam = parsedLoginUrl.searchParams.get('next');
        const safeNext =
            nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')
                ? nextParam
                : null;
        resolved.component = 'Auth/Login';
        resolved.props = {
            ...resolved.props,
            requiredRole: isAdminLoginRoute ? 'admin' : reqParam || null,
            nextPath: safeNext,
        };
    }

    if (db.activeDemoRole === 'parent' || resolved.component.startsWith('Parent/')) {
        const pProps = buildParentDashboardProps(db);
        resolved.props.parentNavChildren = pProps.children.map((c) => ({
            id: c.id,
            name: sanitizeDemoPersonaLabel(c.name),
        }));
        resolved.props.selected_child_id = pProps.selected_child_id;
    }

    if (resolved.component === 'Dashboard') {
        const sProps = buildStudentDashboardProps(db, 1);
        const pProps = buildParentDashboardProps(db);
        resolved.props = {
            ...resolved.props,
            ...sProps,
            profile: {
                ...sProps.profile,
                name: 'نمایهٔ نمایشی نوجوان',
            },
            sessions: (sProps.sessions || []).map((s: any) => ({
                ...s,
                coach: sanitizeDemoPersonaLabel(s.coach),
                title: sanitizeDemoPersonaLabel(s.title),
            })),
            parent_focus_props: {
                ...pProps,
                children: (pProps.children || []).map((c: any) => ({
                    ...c,
                    name: sanitizeDemoPersonaLabel(c.name),
                    school: sanitizeDemoPersonaLabel(c.school),
                })),
            },
            completed_reminder_ids: db.appState.completedReminderIds || [],
            in_app_reminder_prefs:
                db.appState.inAppReminderPrefs || DEFAULT_IN_APP_REMINDER_PREFERENCES,
        };
    } else if (resolved.component === 'Dashboard/Reminders') {
        const sProps = buildStudentDashboardProps(db, 1);
        resolved.props = {
            ...resolved.props,
            unified_schedule: sProps.unified_schedule,
            assignments: sProps.assignments,
            sessions: sProps.sessions,
            completed_reminder_ids: db.appState.completedReminderIds || [],
            in_app_reminder_prefs:
                db.appState.inAppReminderPrefs || DEFAULT_IN_APP_REMINDER_PREFERENCES,
        };
    } else if (resolved.component === 'Crm/Index') {
        const authorized = canAccessInternalCrm({
            activeDemoRole: db.activeDemoRole,
            primaryRole: activePersona.primaryRole,
            userRoles: activePersona.roles,
        });
        resolved.props = {
            ...resolved.props,
            ...buildProtectedCrmProps(db, authorized, {
                demoSampleOnly: isContactDryRunActive(),
            }),
        };
    } else if (resolved.component === 'Dashboard/Courses') {
        const sProps = buildStudentDashboardProps(db, 1);
        resolved.props = {
            ...resolved.props,
            courses: sProps.courses,
            recommendations: [],
            stats: sProps.stats,
            roadmap_stages: sProps.roadmap_stages,
            program_progress: sProps.program_progress,
        };
    } else if (resolved.component === 'Dashboard/DiscoverCourses') {
        const sProps = buildStudentDashboardProps(db, 1);
        resolved.props = {
            ...resolved.props,
            discover_courses: sProps.discover_courses,
            recommendations: sProps.discover_courses,
            active_courses: sProps.courses,
        };
    } else if (resolved.component === 'Dashboard/Goals') {
        const sProps = buildStudentDashboardProps(db, 1);
        resolved.props = {
            ...resolved.props,
            roadmap_stages: sProps.roadmap_stages,
            program_progress: sProps.program_progress,
            goals: sProps.goals,
            unified_schedule: sProps.unified_schedule,
        };
    } else if (resolved.component === 'Dashboard/Sessions') {
        const sProps = buildStudentDashboardProps(db, 1);
        resolved.props = {
            ...resolved.props,
            sessions: sProps.sessions,
            unified_schedule: sProps.unified_schedule,
            attendance_records: sProps.attendance_records,
            attendance_summary: sProps.attendance_summary,
        };
    } else if (resolved.component === 'Dashboard/Calendar') {
        resolved.props = {
            ...resolved.props,
            ...buildRoleCalendarProps(db),
        };
    } else if (resolved.component === 'Legal/PrivacyConsent') {
        resolved.props = {
            ...resolved.props,
            privacyDraftMode: true,
            centerName: 'مرکز رشد و کارآفرینی دکتر بیدی',
        };
    } else if (resolved.component === 'Dashboard/Assignments') {
        const sProps = buildStudentDashboardProps(db, 1);
        resolved.props = {
            ...resolved.props,
            assignments: sProps.assignments,
            assignment_stats: sProps.assignment_stats,
            program_progress: sProps.program_progress,
            roadmap_stages: sProps.roadmap_stages,
            current_door_meta: sProps.current_door_meta,
        };
    } else if (resolved.component === 'Learning/Player') {
        const match = cleanPath.match(/^\/dashboard\/courses\/([^/]+)\/learn(?:\/(\d+))?$/);
        const courseSlug = match?.[1] || 'designing-teen-future-vip';
        const lessonId = match?.[2] ? Number(match[2]) : undefined;
        resolved.props = {
            ...resolved.props,
            ...buildLearningPlayerProps(db, courseSlug, lessonId, 1),
        };
    } else if (resolved.component === 'Instructor/Dashboard') {
        const iProps = buildInstructorDashboardProps(db);
        resolved.props = {
            ...resolved.props,
            ...iProps,
            profile: {
                ...iProps.profile,
                name: 'نمایهٔ نمایشی کوچ و مدرس',
            },
            learners: (iProps.learners || []).map((l: any) => ({
                ...l,
                name: sanitizeDemoPersonaLabel(l.name),
            })),
            submissions: (iProps.submissions || []).map((sub: any) => ({
                ...sub,
                student: sanitizeDemoPersonaLabel(sub.student),
            })),
        };
    } else if (resolved.component === 'Coach/Dashboard') {
        const cProps = buildCoachDashboardProps(db);
        resolved.props = {
            ...resolved.props,
            ...cProps,
            profile: {
                ...cProps.profile,
                name: 'نمایهٔ نمایشی کوچ و مدرس',
            },
            students: (cProps.students || []).map((st: any) => ({
                ...st,
                name: sanitizeDemoPersonaLabel(st.name),
            })),
            sessions: (cProps.sessions || []).map((s: any) => ({
                ...s,
                student: sanitizeDemoPersonaLabel(s.student),
                title: sanitizeDemoPersonaLabel(s.title),
            })),
            goals: (cProps.goals || []).map((g: any) => ({
                ...g,
                student: sanitizeDemoPersonaLabel(g.student),
            })),
            pending_feedback_items: (cProps.pending_feedback_items || []).map((item: any) => ({
                ...item,
                studentName: sanitizeDemoPersonaLabel(item.studentName),
            })),
        };
    } else if (resolved.component === 'Parent/Dashboard') {
        const pProps = buildParentDashboardProps(db) as Record<string, any>;
        const rawChildSessions = Array.isArray(pProps.child_sessions)
            ? pProps.child_sessions
            : Array.isArray(pProps.sessions)
              ? pProps.sessions
              : [];
        resolved.props = {
            ...resolved.props,
            ...pProps,
            profile: {
                ...(pProps.profile || {}),
                name: 'نمایهٔ نمایشی والد',
            },
            children: (pProps.children || []).map((c: any) => ({
                ...c,
                name: sanitizeDemoPersonaLabel(c.name),
                school: sanitizeDemoPersonaLabel(c.school),
            })),
            child_sessions: rawChildSessions.map((s: any) => ({
                ...s,
                coach: sanitizeDemoPersonaLabel(s.coach),
                title: sanitizeDemoPersonaLabel(s.title),
            })),
        };
    } else if (resolved.component === 'Parent/ChildReport') {
        const childMatch = cleanPath.match(/^\/panel\/parent\/children\/(\d+)$/);
        const childId = childMatch ? Number(childMatch[1]) : undefined;
        const pProps = buildParentDashboardProps(db, childId);
        resolved.props = {
            ...resolved.props,
            ...pProps,
            profile: {
                ...pProps.profile,
                name: 'نمایهٔ نمایشی والد',
            },
            children: (pProps.children || []).map((c: any) => ({
                ...c,
                name: sanitizeDemoPersonaLabel(c.name),
                school: sanitizeDemoPersonaLabel(c.school),
            })),
            child: pProps.child
                ? {
                      ...pProps.child,
                      name: sanitizeDemoPersonaLabel(pProps.child.name),
                      school: sanitizeDemoPersonaLabel(pProps.child.school),
                  }
                : pProps.child,
        };
    } else if (resolved.component === 'Admin/Dashboard') {
        const aProps = buildAdminOperationalProps(db, {
            demoSampleOnly: isContactDryRunActive(),
        });
        const sanitizeQueue = (items: any[] = []) =>
            items.map((item, idx) => ({
                ...item,
                title: sanitizeDemoPersonaLabel(item.title) || `مورد نمونهٔ ${idx + 1} (نمایشی)`,
                subtitle: sanitizeDemoPersonaLabel(item.subtitle),
            }));
        resolved.props = {
            ...resolved.props,
            ...aProps,
            operational_queues: aProps.operational_queues
                ? {
                      freshRegistrations: sanitizeQueue(aProps.operational_queues.freshRegistrations),
                      todaysFollowUps: sanitizeQueue(aProps.operational_queues.todaysFollowUps),
                      noActionItems: sanitizeQueue(aProps.operational_queues.noActionItems),
                  }
                : aProps.operational_queues,
        };
    } else if (resolved.component === 'Admin/Assignments/Index') {
        const parsedUrl = new URL(urlPath, 'http://localhost');
        const q = (parsedUrl.searchParams.get('search') || '').trim().toLowerCase();
        const rows = db.stages
            .map((stage) => {
                const subs = db.submissions.filter((s) => s.assignmentId === stage.assignment.id);
                const gradedCount = subs.filter(
                    (s) => normalizeDeliverableStatus(s.status) === 'graded'
                ).length;
                return {
                    id: stage.assignment.id,
                    title: stage.assignment.title,
                    description: stage.assignment.description,
                    lesson: { id: stage.stageNumber, title: `درِ ${stage.stageNumber}: ${stage.title}` },
                    course: { id: 100, title: 'طراحی آینده نوجوان (۱۳ تا ۲۰ سال)' },
                    max_score: stage.assignment.maxScore,
                    due_days: 7,
                    submissions_count: subs.length,
                    graded_count: gradedCount,
                    pending_count: subs.length - gradedCount,
                    created_at: stage.assignment.dueDateLabel || 'مسیر ۱۲ در',
                };
            })
            .filter(
                (row) =>
                    !q ||
                    row.title.toLowerCase().includes(q) ||
                    row.lesson.title.toLowerCase().includes(q)
            );
        resolved.props = {
            ...resolved.props,
            assignments: { data: rows, links: [], total: rows.length },
            filters: { search: q },
        };
    } else if (resolved.component === 'Admin/Assignments/Submissions') {
        const subMatch = cleanPath.match(/^\/admin\/assignments\/([^/]+)\/submissions$/);
        const assignmentId = Number(subMatch?.[1] || 3001);
        const stage =
            db.stages.find((st) => st.assignment.id === assignmentId) || db.stages[0];
        const parsedUrl = new URL(urlPath, 'http://localhost');
        const statusFilter = (parsedUrl.searchParams.get('status') || '').trim();
        const searchQ = (parsedUrl.searchParams.get('search') || '').trim().toLowerCase();
        const stageSubs = db.submissions.filter((s) => s.assignmentId === stage.assignment.id);
        const filtered = stageSubs.filter((s) => {
            if (statusFilter === 'graded' && normalizeDeliverableStatus(s.status) !== 'graded') {
                return false;
            }
            if (
                statusFilter === 'submitted' &&
                normalizeDeliverableStatus(s.status) === 'graded'
            ) {
                return false;
            }
            if (searchQ) {
                return (
                    s.studentName.toLowerCase().includes(searchQ) ||
                    s.title.toLowerCase().includes(searchQ)
                );
            }
            return true;
        });
        const gradedCount = stageSubs.filter(
            (s) => normalizeDeliverableStatus(s.status) === 'graded'
        ).length;
        resolved.props = {
            ...resolved.props,
            assignment: {
                id: stage.assignment.id,
                title: stage.assignment.title,
                description: stage.assignment.description,
                lesson: { id: stage.stageNumber, title: `درِ ${stage.stageNumber}: ${stage.title}` },
                course: { id: 100, title: 'طراحی آینده نوجوان (۱۳ تا ۲۰ سال)' },
                max_score: stage.assignment.maxScore,
                due_days: 7,
                submissions_count: stageSubs.length,
                graded_count: gradedCount,
                pending_count: stageSubs.length - gradedCount,
            },
            submissions: {
                data: filtered.map((s) => ({
                    id: s.id,
                    user: {
                        id: s.studentId,
                        name: sanitizeDemoPersonaLabel(s.studentName),
                        email: 'demo-student@roshd.ir',
                    },
                    content: s.content,
                    attachment: s.attachmentMeta?.fileName ?? null,
                    attachment_url: s.attachmentMeta?.storedFileName
                        ? `/api/submissions/${s.id}/attachment`
                        : null,
                    status: s.status === 'graded' ? 'graded' : 'submitted',
                    score: s.score,
                    feedback: s.feedback,
                    submitted_at: s.submittedAt,
                })),
                links: [],
                total: filtered.length,
            },
            filters: { status: statusFilter, search: searchQ },
        };
    } else if (resolved.component === 'Admin/Crm/Dashboard') {
        resolved.props = {
            ...resolved.props,
            ...buildAdminCrmDashboardProps(db, {
                demoSampleOnly: isContactDryRunActive(),
            }),
        };
    } else if (resolved.component === 'Cart/Index') {
        resolved.props = {
            ...resolved.props,
            ...buildCartProps(db),
        };
    } else if (resolved.component === 'Checkout/Show') {
        const orderMatch = cleanPath.match(/^\/checkout\/([^/]+)$/);
        resolved.props = {
            ...resolved.props,
            ...buildCheckoutOrderProps(db, orderMatch?.[1]),
        };
    } else if (resolved.component === 'Home') {
        resolved.props = {
            ...resolved.props,
            phases: CURRICULUM_PHASES,
            curriculumStages: db.stages,
            events: [],
            portfolioStageIds: sanitizePortfolioStageIds(db.portfolioStageIds || []),
            startingPoint: db.startingPoint || null,
        };
    } else if (resolved.component === 'Curriculum/Roadmap') {
        resolved.props = {
            ...resolved.props,
            phases: CURRICULUM_PHASES,
            stages: db.stages,
            portfolioStageIds: sanitizePortfolioStageIds(db.portfolioStageIds || []),
            startingPoint: db.startingPoint || null,
        };
    } else if (resolved.component === 'Discover/Index') {
        const parsedUrl = new URL(urlPath, 'http://localhost');
        const leadIdParam = Number(parsedUrl.searchParams.get('leadId') || 0);
        const activeLead =
            !isContactDryRunActive() && leadIdParam
                ? db.leads.find((l) => Number(l.id) === leadIdParam) || null
                : null;
        resolved.props = {
            ...resolved.props,
            events: [],
            portfolioStageIds: sanitizePortfolioStageIds(db.portfolioStageIds || []),
            savedStartingPoint: db.startingPoint || null,
            leadContext: activeLead
                ? {
                      id: activeLead.id,
                      name: sanitizeDemoPersonaLabel(activeLead.name),
                      teen_age_range: activeLead.teen_age_range || activeLead.child_age || '۱۵–۱۷',
                      main_concern: activeLead.main_concern || '',
                  }
                : null,
        };
    } else if (resolved.component === 'MobileApp/Preview') {
        resolved.props = {
            ...resolved.props,
            portfolioStageIds: sanitizePortfolioStageIds(db.portfolioStageIds || []),
        };
    } else if (resolved.component === 'Admin/Users/Index') {
        resolved.props = {
            ...resolved.props,
            ...buildAdminUsersProps(db),
        };
    } else if (resolved.component === 'Admin/Leads/Index') {
        const parsedUrl = new URL(urlPath, 'http://localhost');
        resolved.props = {
            ...resolved.props,
            ...buildAdminLeadsProps(
                db,
                {
                    search: parsedUrl.searchParams.get('search') || '',
                    status: parsedUrl.searchParams.get('status') || '',
                    sort: parsedUrl.searchParams.get('sort') || 'recent',
                },
                { demoSampleOnly: isContactDryRunActive() }
            ),
        };
    } else if (resolved.component === 'Admin/Courses/Index') {
        resolved.props = {
            ...resolved.props,
            mvpStages: db.stages,
            mvpStudents: db.students.map((st) => ({
                ...st,
                name: sanitizeDemoPersonaLabel(st.name),
                phone: maskIranPhone(st.phone),
                school: sanitizeDemoPersonaLabel(st.school),
            })),
            parentChildLinks: db.parentChildLinks,
            parentProfile: {
                ...db.personas.parent,
                name: sanitizeDemoPersonaLabel(db.personas.parent.name),
                phone: maskIranPhone(db.personas.parent.phone),
            },
            phases: CURRICULUM_PHASES,
        };
    } else if (resolved.component === 'Events/Index') {
        resolved.props = {
            ...resolved.props,
            events: {
                data: db.events,
                links: [],
                total: db.events.length,
            },
        };
    } else if (resolved.component === 'Events/Show') {
        const slug = cleanPath.replace('/events/', '');
        const event = db.events.find((e) => e.slug === slug) || db.events[0] || null;
        resolved.props = {
            ...resolved.props,
            event,
            has_access:
                Boolean(event && db.registeredEventSlugs.includes(event.slug)) ||
                Number(event?.price ?? 0) === 0,
        };
    } else if (resolved.component.startsWith('Admin/Settings')) {
        resolved.props = {
            ...resolved.props,
            settings: db.settings,
            health: {
                configured: false,
                enabled: false,
                webhook_url: 'https://drbidi.ir/api/instagram/webhook',
                graph_version: 'v25.0',
                account: null,
            },
        };
    }

    return resolved;
}

function sendInertiaResponse(
    req: Request,
    res: Response,
    targetPath: string,
    flashMessage: string | null,
    extraProps: Record<string, any> = {},
    flashError: string | null = null
) {
    if (req.headers['x-inertia']) {
        const resolved = getResolvedPage(targetPath);
        res.setHeader('X-Inertia', 'true');
        res.setHeader('Vary', 'Accept');
        return res.json({
            component: resolved.component,
            props: {
                ...resolved.props,
                ...extraProps,
                flash: { success: flashMessage, error: flashError },
            },
            url: targetPath,
            version: '1.0',
        });
    }
    return res.redirect(targetPath);
}

const VALID_SERVER_DEMO_ROLES = new Set<DemoRole>([
    'student',
    'parent',
    'instructor',
    'coach',
    'admin',
]);

function isHttpsRequest(req: Request): boolean {
    const xfProto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
    return Boolean(req.secure || xfProto.includes('https'));
}

function setDemoRoleCookie(req: Request, res: Response, role: DemoRole): void {
    const isHttps = isHttpsRequest(req);
    const cookieOpts: Record<string, any> = {
        path: '/',
        maxAge: 2592000,
        sameSite: isHttps ? 'none' : 'lax',
        secure: isHttps,
    };
    if (isHttps) {
        cookieOpts.partitioned = true;
    }
    res.cookie('roshd_demo_role', role, cookieOpts);
}

function extractExplicitRequestedDemoRole(req: Request): DemoRole | null {
    if (!isServerDemoModeEnabled()) {
        return null;
    }
    const candidates = [
        req.body?.role,
        req.query?.role,
        req.query?.demo_role,
        req.headers['x-demo-role'],
    ];
    for (const candidate of candidates) {
        const clean = String(candidate || '').trim() as DemoRole;
        if (VALID_SERVER_DEMO_ROLES.has(clean)) {
            return clean;
        }
    }
    return null;
}

// ==========================================
// Demo Role Switcher ("دموی نقش")
// ==========================================
const handleDemoSwitchRole = (req: Request, res: Response) => {
    if (!isServerDemoModeEnabled()) {
        const disabledMsg =
            'تغییر نقش عمومی غیرفعال است زیرا حالت نمایشی در پیکربندی سرور خاموش شده است.';
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(req, res, '/login', null, {}, disabledMsg);
        }
        return res.status(403).json({
            success: false,
            demoMode: false,
            message: disabledMsg,
        });
    }

    const requested = extractExplicitRequestedDemoRole(req);
    if (!requested) {
        return res.status(400).json({ success: false, message: 'نقش انتخاب‌شده معتبر نیست.' });
    }
    const db = loadMvpDb();
    db.activeDemoRole = requested;
    saveMvpDb(db);
    setDemoRoleCookie(req, res, requested);

    const roleMeta = getMansionDemoRoleMeta(requested);
    const rawTarget = String(
        req.body?.redirect_to || req.query?.redirect_to || ROLE_HOME_PATH[requested] || roleMeta.defaultPath
    ).trim();
    const targetPath =
        rawTarget.startsWith('/') && !rawTarget.startsWith('//') && !isClosedLegacyPublicPath(rawTarget)
            ? rawTarget
            : roleMeta.defaultPath;

    if (req.headers['x-inertia']) {
        return sendInertiaResponse(
            req,
            res,
            targetPath,
            `حالت نمایشی — داده‌ی نمونه به نقش «${roleMeta.title}» تغییر یافت.`
        );
    }
    return res.json({
        success: true,
        activeRole: requested,
        redirectTo: targetPath,
        roleTitle: roleMeta.title,
        demoMode: true,
    });
};

app.post('/api/demo/switch-role', handleDemoSwitchRole);
app.get('/api/demo/switch-role', handleDemoSwitchRole);
app.post('/demo/switch-role', handleDemoSwitchRole);

// ==========================================
// MVP State & Curriculum Endpoints
// ==========================================
app.get('/api/mvp/state', (_req: Request, res: Response) => {
    if (!isServerDemoModeEnabled()) {
        return res.status(403).json({
            success: false,
            message: 'دسترسی عمومی به داده‌های نمایشی پنل‌ها غیرفعال است.',
        });
    }
    const db = loadMvpDb();
    res.json({
        activeDemoRole: db.activeDemoRole,
        studentDashboard: buildStudentDashboardProps(db, 1),
        instructorDashboard: buildInstructorDashboardProps(db),
        coachDashboard: buildCoachDashboardProps(db),
        parentDashboard: buildParentDashboardProps(db),
    });
});

app.get('/api/mvp/curriculum', (_req: Request, res: Response) => {
    const db = loadMvpDb();
    res.json({
        phases: CURRICULUM_PHASES,
        stages: db.stages,
    });
});

app.get('/api/mvp/schedule', (_req: Request, res: Response) => {
    const db = loadMvpDb();
    res.json({
        schedule: buildUnifiedSchedule({
            stages: db.stages,
            events: db.events,
            coachingSessions: db.coachingSessions.filter((s) => s.studentId === 1),
        }),
    });
});

// Unified App & Website Dynamic State API (persisted in mvp-db.json)
app.get('/api/app-state', (_req: Request, res: Response) => {
    const db = loadMvpDb();
    res.json(db.appState);
});

app.post('/api/app-state', (req: Request, res: Response) => {
    const db = loadMvpDb();
    if (req.body && typeof req.body === 'object') {
        db.appState = {
            ...db.appState,
            ...req.body,
            userProfile: {
                ...db.appState.userProfile,
                ...(req.body.userProfile || {}),
            },
            notifSettings: {
                ...db.appState.notifSettings,
                ...(req.body.notifSettings || {}),
            },
            siteBuilder: req.body.siteBuilder
                ? {
                      ...db.appState.siteBuilder,
                      ...req.body.siteBuilder,
                  }
                : db.appState.siteBuilder,
        };
        saveMvpDb(db);
    }
    res.json({ success: true, appState: db.appState });
});

app.post('/api/reminders/preferences', (req: Request, res: Response) => {
    const db = loadMvpDb();
    if (Array.isArray(req.body?.completedReminderIds)) {
        db.appState.completedReminderIds = req.body.completedReminderIds.map((x: any) =>
            String(x)
        );
    }
    if (req.body?.inAppReminderPrefs && typeof req.body.inAppReminderPrefs === 'object') {
        const incoming = req.body.inAppReminderPrefs;
        const current =
            db.appState.inAppReminderPrefs || { ...DEFAULT_IN_APP_REMINDER_PREFERENCES };
        db.appState.inAppReminderPrefs = {
            inAppAssignmentDeadlines:
                typeof incoming.inAppAssignmentDeadlines === 'boolean'
                    ? incoming.inAppAssignmentDeadlines
                    : current.inAppAssignmentDeadlines,
            inAppSessionsAndWebinars:
                typeof incoming.inAppSessionsAndWebinars === 'boolean'
                    ? incoming.inAppSessionsAndWebinars
                    : current.inAppSessionsAndWebinars,
            inAppCoachFeedback:
                typeof incoming.inAppCoachFeedback === 'boolean'
                    ? incoming.inAppCoachFeedback
                    : current.inAppCoachFeedback,
        };
    }
    saveMvpDb(db);
    res.json({
        success: true,
        completedReminderIds: db.appState.completedReminderIds || [],
        inAppReminderPrefs:
            db.appState.inAppReminderPrefs || DEFAULT_IN_APP_REMINDER_PREFERENCES,
    });
});

app.get('/api/crm/contacts', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const persona = db.personas[db.activeDemoRole];
    const authorized = canAccessInternalCrm({
        activeDemoRole: db.activeDemoRole,
        primaryRole: persona?.primaryRole,
        userRoles: persona?.roles,
    });
    if (!authorized) {
        recordAuditEvent(db, {
            eventType: 'role_guard_denied',
            action: 'مسدودسازی دسترسی غیرمجاز به لیست CRM',
            actor: persona?.name || 'کاربر',
            actorRole: db.activeDemoRole,
            route: '/api/crm/contacts',
        });
        saveMvpDb(db);
        return res.status(403).json({
            authorized: false,
            contacts: [],
            stats: { total: 0, leads: 0, students: 0, consultation_booked: 0 },
            message: 'دسترسی به CRM داخلی فقط برای کوچ و مدیر مجاز است.',
        });
    }

    const crmProps = buildProtectedCrmProps(db, true, {
        demoSampleOnly: isContactDryRunActive(),
    });
    const filtered = filterUnifiedCrmProfiles(crmProps.contacts, {
        search: req.query?.search ? String(req.query.search) : undefined,
        role: req.query?.role ? String(req.query.role) : undefined,
        status: req.query?.status ? String(req.query.status) : undefined,
    });

    return res.json({
        authorized: true,
        demoMode: isContactDryRunActive(),
        contacts: filtered,
        stats: crmProps.stats,
    });
});

app.patch('/api/crm/contacts/:id/follow-up', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const persona = db.personas[db.activeDemoRole];
    const authorized = canAccessInternalCrm({
        activeDemoRole: db.activeDemoRole,
        primaryRole: persona?.primaryRole,
        userRoles: persona?.roles,
    });
    if (!authorized) {
        recordAuditEvent(db, {
            eventType: 'role_guard_denied',
            action: 'مسدودسازی ویرایش غیرمجاز پرونده CRM',
            actor: persona?.name || 'کاربر',
            actorRole: db.activeDemoRole,
            route: `/api/crm/contacts/${req.params.id}/follow-up`,
        });
        saveMvpDb(db);
        return res.status(403).json({
            success: false,
            message: 'دسترسی به CRM داخلی فقط برای کوچ و مدیر مجاز است.',
        });
    }

    if (isContactDryRunActive()) {
        return res.status(200).json({
            success: true,
            ok: true,
            dryRun: true,
            persisted: false,
            message: CONTACT_DRY_RUN_AFTER_MESSAGE,
            crm: buildProtectedCrmProps(db, true, { demoSampleOnly: true }),
        });
    }

    const contactId = Number(req.params.id);
    const result = updateLeadStatusInDb(
        db,
        contactId,
        String(req.body?.status || 'contact_needed'),
        req.body?.next_action !== undefined ? String(req.body.next_action) : undefined,
        {
            assignedOwner:
                req.body?.assigned_owner !== undefined
                    ? String(req.body.assigned_owner)
                    : undefined,
            nextFollowUpDate:
                req.body?.next_follow_up_date !== undefined
                    ? String(req.body.next_follow_up_date)
                    : undefined,
        }
    );
    if (!result.ok) {
        return res.status(422).json({
            success: false,
            message: 'message' in result ? result.message : 'به‌روزرسانی پیگیری انجام نشد.',
        });
    }

    return res.json({
        success: true,
        message: 'آخرین پیگیری با موفقیت ثبت شد.',
        crm: buildProtectedCrmProps(db, true),
    });
});

// ==========================================
// Public Leads, Contact & Auth Demo OTP (6-digit)
// ==========================================
app.post('/api/contact', (req: Request, res: Response) => {
    const consentRaw = req.body?.consent;
    const consentAccepted =
        consentRaw === true ||
        consentRaw === 'true' ||
        consentRaw === '1' ||
        consentRaw === 'on';
    const name = String(req.body?.name ?? '').trim();
    const rawPhone = String(req.body?.phone ?? '').trim();
    const message = String(req.body?.message ?? '').trim();
    const attribution = extractLeadAttribution({
        ...(req.query as Record<string, unknown>),
        ...(req.body as Record<string, unknown>),
    });

    const errors: Record<string, string> = {};
    if (name.length < 2) {
        errors.name = 'لطفاً نام خود را با حداقل ۲ حرف وارد کنید.';
    }
    if (rawPhone) {
        const phoneCheck = validateIranMobile(rawPhone);
        if (phoneCheck !== true) {
            errors.phone = phoneCheck;
        }
    }
    if (message.length > 1000) {
        errors.message = 'متن پیام نباید بیشتر از ۱۰۰۰ کاراکتر باشد.';
    }
    if (!consentAccepted) {
        errors.consent =
            'تایید رضایت‌نامه و آگاهی از وضعیت پیش‌نویس حریم خصوصی پیش از ارسال الزامی است.';
    }

    if (Object.keys(errors).length > 0) {
        return res.status(422).json({
            success: false,
            ok: false,
            dryRun: isContactDryRunActive(),
            persisted: false,
            errors,
            message: Object.values(errors)[0],
        });
    }

    if (isContactDryRunActive()) {
        return res.status(200).json({
            success: true,
            ok: true,
            dryRun: true,
            persisted: false,
            attributionCaptured: Object.keys(attribution).length > 0,
            message: CONTACT_DRY_RUN_AFTER_MESSAGE,
        });
    }

    const db = loadMvpDb();
    db.contacts.push({
        name,
        message,
        consent: true,
        created_at: new Date().toISOString(),
    });
    saveMvpDb(db);
    return res.status(201).json({
        success: true,
        ok: true,
        dryRun: false,
        persisted: true,
        message: 'پیام شما دریافت شد.',
    });
});

app.post('/api/leads/landing', (req: Request, res: Response) => {
    const validation = validateLandingLeadInput(
        {
            parentName: String(req.body?.parentName ?? req.body?.name ?? ''),
            phone: String(req.body?.phone ?? ''),
            teenAgeRange: String(req.body?.teenAgeRange ?? req.body?.teen_age_range ?? ''),
            mainConcern: String(req.body?.mainConcern ?? req.body?.main_concern ?? ''),
            consent: req.body?.consent ?? false,
            attribution: extractLeadAttribution({
                ...(req.query as Record<string, unknown>),
                ...(req.body as Record<string, unknown>),
            }),
        },
        { requireConsent: true }
    );

    if (!validation.valid) {
        return res.status(422).json({
            success: false,
            ok: false,
            dryRun: isContactDryRunActive(),
            persisted: false,
            errors: validation.errors,
            message: Object.values(validation.errors)[0] || 'خطا در اعتبارسنجی فرم.',
        });
    }

    if (isContactDryRunActive()) {
        return res.status(200).json({
            success: true,
            ok: true,
            dryRun: true,
            persisted: false,
            attributionCaptured: Object.keys(validation.normalized.attribution).length > 0,
            message: CONTACT_DRY_RUN_AFTER_MESSAGE,
        });
    }

    const db = loadMvpDb();
    const result = createLandingLeadInDb(db, {
        parentName: validation.normalized.parentName,
        phone: validation.normalized.phone,
        teenAgeRange: validation.normalized.teenAgeRange,
        mainConcern: validation.normalized.mainConcern,
    });

    if (!result.ok) {
        return res.status(422).json({
            success: false,
            ok: false,
            errors: 'errors' in result ? result.errors : {},
            message: 'message' in result ? result.message : 'خطا در اعتبارسنجی فرم.',
        });
    }

    return res.status(201).json({
        success: true,
        ok: true,
        dryRun: false,
        persisted: true,
        lead: result.lead,
        message: 'درخواست شما دریافت شد.',
    });
});

app.post('/api/leads/:id/consultation', (req: Request, res: Response) => {
    if (isContactDryRunActive()) {
        return res.status(200).json({
            success: true,
            ok: true,
            dryRun: true,
            persisted: false,
            message: CONTACT_DRY_RUN_AFTER_MESSAGE,
        });
    }
    const db = loadMvpDb();
    const leadId = Number(req.params.id);
    const result = bookLeadConsultationInDb(db, leadId, {
        preferredSlot: req.body?.preferredSlot ? String(req.body.preferredSlot) : undefined,
        note: req.body?.note ? String(req.body.note) : undefined,
    });

    if (!result.ok) {
        return res.status(404).json({
            success: false,
            ok: false,
            message: 'message' in result ? result.message : 'پرونده سرنخ یافت نشد.',
        });
    }

    return res.json({
        success: true,
        ok: true,
        lead: result.lead,
        requiresServiceConnection: true,
        serviceLabel: 'نیازمند اتصال سرویس',
        message: 'درخواست گفت‌وگوی اولیه دریافت شد.',
    });
});

app.patch('/admin/leads/:id/status', (req: Request, res: Response) => {
    if (isContactDryRunActive()) {
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(req, res, '/admin/leads', CONTACT_DRY_RUN_AFTER_MESSAGE);
        }
        return res.status(200).json({
            success: true,
            ok: true,
            dryRun: true,
            persisted: false,
            message: CONTACT_DRY_RUN_AFTER_MESSAGE,
        });
    }
    const db = loadMvpDb();
    const leadId = Number(req.params.id);
    const result = updateLeadStatusInDb(
        db,
        leadId,
        String(req.body?.status || ''),
        req.body?.next_action !== undefined ? String(req.body.next_action) : undefined
    );

    if (!result.ok) {
        const errMsg = 'message' in result ? result.message : 'وضعیت سرنخ نامعتبر است.';
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(req, res, '/admin/leads', null, {}, errMsg);
        }
        return res.status(422).json({ success: false, message: errMsg });
    }

    if (req.headers['x-inertia']) {
        return sendInertiaResponse(
            req,
            res,
            '/admin/leads',
            'وضعیت سرنخ با موفقیت به‌روزرسانی شد.'
        );
    }

    return res.json({
        success: true,
        ok: true,
        lead: result.lead,
        message: 'وضعیت سرنخ با موفقیت به‌روزرسانی شد.',
    });
});

app.delete('/admin/leads/:id', (req: Request, res: Response) => {
    if (isContactDryRunActive()) {
        return res.status(200).json({
            success: true,
            ok: true,
            dryRun: true,
            persisted: false,
            message: 'در حالت نمایشی تغییری روی فایل ذخیره اعمال نمی‌شود.',
        });
    }
    const db = loadMvpDb();
    const leadId = Number(req.params.id);
    const idx = db.leads.findIndex((l) => Number(l.id) === leadId);
    if (idx === -1) {
        return res.status(404).json({ success: false, message: 'سرنخ موردنظر یافت نشد.' });
    }
    const [removed] = db.leads.splice(idx, 1);
    db.auditLogs.push({
        id: db.auditLogs.reduce((m, a) => Math.max(m, a.id), 0) + 1,
        action: `حذف سرنخ #${leadId} (${removed?.name || ''})`,
        actor: db.personas[db.activeDemoRole]?.name || 'مدیر سیستم',
        route: `/admin/leads/${leadId}`,
        created_at: new Date().toISOString(),
    });
    saveMvpDb(db);
    return res.json({ success: true, message: 'سرنخ با موفقیت حذف شد.' });
});

// Canonical Assessment Session form submission endpoint (/contact)
app.post('/leads', (req: Request, res: Response) => {
    const attribution = extractLeadAttribution({
        ...(req.query as Record<string, unknown>),
        ...(req.body as Record<string, unknown>),
    });
    const validation = validateAssessmentLeadInput({
        name: String(req.body?.name ?? ''),
        phone: String(req.body?.phone ?? ''),
        requesterRole: String(req.body?.requesterRole ?? req.body?.requester_role ?? 'parent'),
        teenAgeRange: String(req.body?.teenAgeRange ?? req.body?.teen_age_range ?? ''),
        topic: String(req.body?.topic ?? req.body?.need ?? ''),
        message: String(req.body?.message ?? ''),
        consent: req.body?.consent ?? false,
        attribution,
    });

    if (!validation.valid) {
        const firstErr = Object.values(validation.errors)[0] || 'لطفاً فیلدهای فرم را بررسی کنید.';
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(
                req,
                res,
                '/contact',
                null,
                { errors: validation.errors },
                firstErr
            );
        }
        return res.status(422).json({
            success: false,
            ok: false,
            dryRun: isContactDryRunActive(),
            persisted: false,
            errors: validation.errors,
            message: firstErr,
        });
    }

    // Server-enforced non-persisting dry-run while demo mode or privacy draft is active
    if (isContactDryRunActive()) {
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(req, res, '/contact', CONTACT_DRY_RUN_AFTER_MESSAGE, {
                dryRunSubmitted: true,
                dryRun: true,
                persisted: false,
            });
        }
        return res.status(200).json({
            success: true,
            ok: true,
            dryRun: true,
            persisted: false,
            attributionCaptured: Object.keys(validation.normalized.attribution).length > 0,
            message: CONTACT_DRY_RUN_AFTER_MESSAGE,
        });
    }

    const db = loadMvpDb();
    const result = createAssessmentLeadInDb(db, validation.normalized);
    if (!result.ok) {
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(
                req,
                res,
                '/contact',
                null,
                { errors: 'errors' in result ? result.errors : {} },
                'message' in result ? result.message : 'لطفاً فیلدهای فرم را بررسی کنید.'
            );
        }
        return res.status(422).json({
            success: false,
            ok: false,
            errors: 'errors' in result ? result.errors : {},
            message: 'message' in result ? result.message : 'لطفاً فیلدهای فرم را بررسی کنید.',
        });
    }

    const successMsg = 'درخواست شما دریافت شد.';
    if (req.headers['x-inertia']) {
        return sendInertiaResponse(req, res, '/contact', successMsg, {
            dryRun: false,
            persisted: true,
        });
    }
    return res.status(201).json({
        success: true,
        ok: true,
        dryRun: false,
        persisted: true,
        lead: {
            ...result.lead,
            phone: maskIranPhone(result.lead.phone),
        },
        message: successMsg,
    });
});

app.post('/api/leads', (req: Request, res: Response) => {
    const attribution = extractLeadAttribution({
        ...(req.query as Record<string, unknown>),
        ...(req.body as Record<string, unknown>),
    });
    const validation = validateAssessmentLeadInput({
        name: String(req.body?.name ?? ''),
        phone: String(req.body?.phone ?? ''),
        requesterRole: String(req.body?.requesterRole ?? req.body?.requester_role ?? 'parent'),
        teenAgeRange: String(req.body?.teenAgeRange ?? req.body?.teen_age_range ?? ''),
        topic: String(req.body?.topic ?? req.body?.mainConcern ?? 'بررسی مسیر'),
        message: String(req.body?.message ?? ''),
        consent: req.body?.consent ?? false,
        attribution,
    });
    if (!validation.valid) {
        return res.status(422).json({
            success: false,
            ok: false,
            dryRun: isContactDryRunActive(),
            persisted: false,
            errors: validation.errors,
            message: Object.values(validation.errors)[0] || 'خطا در اعتبارسنجی فرم.',
        });
    }

    if (isContactDryRunActive()) {
        return res.status(200).json({
            success: true,
            ok: true,
            dryRun: true,
            persisted: false,
            attributionCaptured: Object.keys(validation.normalized.attribution).length > 0,
            message: CONTACT_DRY_RUN_AFTER_MESSAGE,
        });
    }

    const db = loadMvpDb();
    const result = createAssessmentLeadInDb(db, validation.normalized);
    if (!result.ok) {
        return res.status(422).json({
            success: false,
            errors: 'errors' in result ? result.errors : {},
            message: 'message' in result ? result.message : 'خطا در اعتبارسنجی فرم.',
        });
    }
    return res.status(201).json({
        success: true,
        ok: true,
        dryRun: false,
        persisted: true,
        lead: { ...result.lead, phone: maskIranPhone(result.lead.phone) },
        message: 'درخواست شما دریافت شد.',
    });
});

// ==========================================
// Shared Site + Expo App Contract & Synced Endpoints (/api/v1/mansion/*)
// ==========================================
app.get('/api/v1/mansion/contract', (_req: Request, res: Response) => {
    const db = loadMvpDb();
    const projection = buildPublicExecutiveProjection(db.executiveSpecs);
    const durationCard = projection.courseCards.find((c) => c.key === 'duration');
    const scheduleCard = projection.courseCards.find((c) => c.key === 'schedule');
    const capacityCard = projection.courseCards.find((c) => c.key === 'capacity');
    const formatLocationCard = projection.courseCards.find((c) => c.key === 'format_and_location');

    res.json({
        apiVersion: '2026-04-mansion-v1',
        demoMode: true,
        entities: [
            'User',
            'Role',
            'Course',
            'Stage',
            'Mission',
            'Output',
            'Portfolio',
            'Feedback',
            'Session',
            'AssessmentLead',
            'StartingPointResult',
        ],
        roles: SHARED_ROLE_REGISTRY,
        course: {
            ...MANSION_SINGLE_COURSE_SPEC,
            priceToman: projection.rawFinalized.tuitionToman,
            durationLabel: durationCard?.value || MANSION_SINGLE_COURSE_SPEC.durationLabel,
            scheduleLabel: scheduleCard?.value || MANSION_SINGLE_COURSE_SPEC.scheduleLabel,
            capacityLabel: capacityCard?.value || MANSION_SINGLE_COURSE_SPEC.capacityLabel,
            locationLabel: formatLocationCard?.value || MANSION_SINGLE_COURSE_SPEC.locationLabel,
        },
        publicExecutiveSpecs: projection,
        endpoints: SHARED_MANSION_API_ENDPOINTS,
    });
});

app.get('/api/v1/mansion/bootstrap', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const roleParam = extractExplicitRequestedDemoRole(req) || parseDemoRoleCookie(req.headers.cookie) || db.activeDemoRole;
    res.json(
        buildMansionBootstrapPayload(db, roleParam, {
            demoSampleOnly: isContactDryRunActive(),
        })
    );
});

app.get('/api/v1/mansion/portfolio', (_req: Request, res: Response) => {
    const db = loadMvpDb();
    const stageIds = sanitizePortfolioStageIds(db.portfolioStageIds || []);
    res.json({
        success: true,
        stageIds,
        bookmarkedStageNumbers: stageIds,
        completedStageNumbers: [...CANONICAL_DEMO_DOOR_STATE.completedStageNumbers],
        currentStageNumber: CANONICAL_DEMO_DOOR_STATE.currentStageNumber,
        totalStages: CANONICAL_DEMO_DOOR_STATE.totalStages,
        progressPercent: CANONICAL_DEMO_DOOR_STATE.overallPercent,
        progressFractionLabel: CANONICAL_DEMO_DOOR_STATE.progressFractionLabel,
        updatedAt: db.portfolioUpdatedAt || null,
        storageMode: 'demo_local_and_server',
    });
});

const handleSavePortfolio = (req: Request, res: Response) => {
    const db = loadMvpDb();
    const rawStageIds = req.body?.stageIds ?? req.body?.stageNumbers ?? req.body?.bookmarkedStageNumbers;
    const saved = savePortfolioStagesInDb(db, rawStageIds);
    res.json({
        success: true,
        ...saved,
        bookmarkedStageNumbers: saved.stageIds,
        completedStageNumbers: [...CANONICAL_DEMO_DOOR_STATE.completedStageNumbers],
        currentStageNumber: CANONICAL_DEMO_DOOR_STATE.currentStageNumber,
        totalStages: CANONICAL_DEMO_DOOR_STATE.totalStages,
        progressPercent: CANONICAL_DEMO_DOOR_STATE.overallPercent,
        progressFractionLabel: CANONICAL_DEMO_DOOR_STATE.progressFractionLabel,
        storageMode: 'demo_local_and_server',
    });
};
app.put('/api/v1/mansion/portfolio', handleSavePortfolio);
app.post('/api/v1/mansion/portfolio', handleSavePortfolio);

app.get('/api/v1/mansion/starting-point', (_req: Request, res: Response) => {
    const db = loadMvpDb();
    res.json({
        success: true,
        startingPoint: db.startingPoint || null,
    });
});

const handleSaveStartingPoint = (req: Request, res: Response) => {
    const db = loadMvpDb();
    const saved = saveStartingPointInDb(db, req.body || {});
    res.json({
        success: true,
        startingPoint: saved,
    });
};
app.put('/api/v1/mansion/starting-point', handleSaveStartingPoint);
app.post('/api/v1/mansion/starting-point', handleSaveStartingPoint);

app.get('/api/v1/mansion/assessment-leads', (req: Request, res: Response) => {
    if (!isServerDemoModeEnabled()) {
        return res.status(403).json({
            success: false,
            message: 'دسترسی عمومی نمایشی به درخواست‌ها غیرفعال است.',
        });
    }
    const db = loadMvpDb();
    const activeRole =
        extractExplicitRequestedDemoRole(req) || parseDemoRoleCookie(req.headers.cookie) || db.activeDemoRole;
    if (activeRole !== 'coach' && activeRole !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'مشاهده فهرست درخواست‌های جلسهٔ ارزیابی فقط برای نقش‌های کوچ و مدیریت مجاز است.',
        });
    }
    const payload = buildMansionBootstrapPayload(db, activeRole, {
        demoSampleOnly: isContactDryRunActive(),
    });
    return res.json({
        success: true,
        demoMode: true,
        sampleOnly: isContactDryRunActive(),
        leads: payload.assessmentLeads,
    });
});

app.post('/api/v1/mansion/assessment-leads', (req: Request, res: Response) => {
    const attribution = extractLeadAttribution({
        ...(req.query as Record<string, unknown>),
        ...(req.body as Record<string, unknown>),
    });
    const validation = validateAssessmentLeadInput({
        name: String(req.body?.name ?? ''),
        phone: String(req.body?.phone ?? ''),
        requesterRole: String(req.body?.requesterRole ?? req.body?.requester_role ?? 'parent'),
        teenAgeRange: String(req.body?.teenAgeRange ?? req.body?.teen_age_range ?? ''),
        topic: String(req.body?.topic ?? ''),
        message: String(req.body?.message ?? ''),
        consent: req.body?.consent ?? false,
        attribution,
    });
    if (!validation.valid) {
        return res.status(422).json({
            success: false,
            ok: false,
            dryRun: isContactDryRunActive(),
            persisted: false,
            errors: validation.errors,
            message: Object.values(validation.errors)[0] || 'خطا در اعتبارسنجی درخواست.',
        });
    }

    if (isContactDryRunActive()) {
        return res.status(200).json({
            success: true,
            ok: true,
            dryRun: true,
            persisted: false,
            attributionCaptured: Object.keys(validation.normalized.attribution).length > 0,
            message: CONTACT_DRY_RUN_AFTER_MESSAGE,
        });
    }

    const db = loadMvpDb();
    const result = createAssessmentLeadInDb(db, validation.normalized);
    if (!result.ok) {
        return res.status(422).json({
            success: false,
            errors: 'errors' in result ? result.errors : {},
            message: 'message' in result ? result.message : 'خطا در اعتبارسنجی درخواست.',
        });
    }
    return res.status(201).json({
        success: true,
        ok: true,
        dryRun: false,
        persisted: true,
        lead: {
            ...result.lead,
            phone: maskIranPhone(result.lead.phone),
        },
        message: 'درخواست شما دریافت شد.',
    });
});

// Expo Mobile API alignment endpoints (read-only contract parity without modifying /mobile)
app.get(
    ['/api/v1/courses/designing-teen-future', '/api/v1/courses/designing-teen-future-vip'],
    (_req: Request, res: Response) => {
        const db = loadMvpDb();
        const projection = buildPublicExecutiveProjection(db.executiveSpecs);
        const modules = CURRICULUM_PHASES.map((phase) => ({
            id: phase.number,
            title: phase.title,
            description: phase.description,
            sort_order: phase.number,
            lessons: db.stages
                .filter((s) => s.phaseNumber === phase.number)
                .map((s) => ({
                    id: s.stageNumber,
                    title: s.title,
                    slug: `stage-${s.stageNumber}`,
                    type: 'lesson',
                    duration_minutes: s.sessions?.[0]?.durationMinutes || 60,
                    is_free: false,
                    content: `${s.goal}\nخروجی مورد انتظار: ${s.deliverable}`,
                    sort_order: s.stageNumber,
                })),
        }));
        res.json({
            course: {
                id: MANSION_SINGLE_COURSE_SPEC.id,
                title: MANSION_SINGLE_COURSE_SPEC.title,
                slug: projection.canonicalCourse.primarySlug,
                canonical_slug: projection.canonicalCourse.primarySlug,
                aliases: projection.canonicalCourse.aliases,
                summary: 'مسیر مرحله‌به‌مرحله ۱۲ در در ۶ فاز برای نوجوان ۱۳ تا ۲۰ سال',
                price: projection.rawFinalized.tuitionToman,
                discount_price: null,
                final_price: projection.rawFinalized.tuitionToman,
                is_vip: true,
                is_published: true,
                level: MANSION_SINGLE_COURSE_SPEC.ageRange,
                executive_specs: projection,
                modules,
            },
            is_enrolled: true,
            is_demo_data: true,
        });
    }
);

app.get('/api/v1/student/learning', (_req: Request, res: Response) => {
    const db = loadMvpDb();
    const bootstrap = buildMansionBootstrapPayload(db, 'student', {
        demoSampleOnly: isContactDryRunActive(),
    });
    res.json({
        course: bootstrap.course,
        progress_percent: buildStudentDashboardProps(db, 1).program_progress.overall_percent,
        completed_lesson_ids: bootstrap.stages
            .filter((s) => s.status === 'completed')
            .map((s) => s.stageNumber),
        stages: bootstrap.stages,
        portfolio: bootstrap.portfolio,
        starting_point: bootstrap.startingPoint,
        is_demo_data: true,
    });
});

app.get('/api/v1/coaching/sessions', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const activeRole =
        extractExplicitRequestedDemoRole(req) || parseDemoRoleCookie(req.headers.cookie) || db.activeDemoRole;
    const bootstrap = buildMansionBootstrapPayload(db, activeRole, {
        demoSampleOnly: isContactDryRunActive(),
    });
    res.json({
        sessions: bootstrap.sessions,
        demo_mode: true,
    });
});

app.post('/api/login', (_req: Request, res: Response) => {
    const db = loadMvpDb();
    res.json({ success: true, user: db.personas[db.activeDemoRole], demo: true });
});

app.post('/api/dashboard/welcome-seen', (_req: Request, res: Response) => {
    const db = loadMvpDb();
    db.personas.student.is_first_login = false;
    db.personas[db.activeDemoRole].is_first_login = false;
    saveMvpDb(db);
    res.json({ success: true, is_first_login: false });
});

// Demo OTP endpoints disabled in Mansion Demo Subset (no fake '123456' verification)
const DEMO_OTP_DISABLED_MSG =
    'ورود پیامکی (OTP) در حالت نمایشی غیرفعال است؛ برای مشاهدهٔ پنل‌ها از انتخاب نقش در صفحهٔ ورود عمارت (/login) استفاده کنید.';

const handleDisabledDemoOtp = (_req: Request, res: Response) => {
    return res.status(501).json({
        success: false,
        ok: false,
        status: 'not_configured',
        demo_mode: true,
        login_url: '/login',
        message: DEMO_OTP_DISABLED_MSG,
    });
};

app.post('/api/otp/send', handleDisabledDemoOtp);
app.post('/api/otp/verify', handleDisabledDemoOtp);
app.post('/api/v1/auth/otp/request', handleDisabledDemoOtp);
app.post('/api/v1/auth/otp/verify', handleDisabledDemoOtp);
app.post('/api/discovery/otp/send', handleDisabledDemoOtp);
app.post('/api/discovery/otp/verify', handleDisabledDemoOtp);

app.post('/api/discovery/register', (req: Request, res: Response) => {
    if (isContactDryRunActive()) {
        return res.status(200).json({
            success: true,
            ok: true,
            dryRun: true,
            persisted: false,
            message: CONTACT_DRY_RUN_AFTER_MESSAGE,
        });
    }
    const db = loadMvpDb();
    const fullName = String(req.body?.fullName || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const role = String(req.body?.role || 'teen');
    const ageGroup = String(req.body?.ageGroup || '15_17');
    const goalId = String(req.body?.goalId || 'talent');
    const learningStyle = String(req.body?.learningStyle || 'webinar');
    const preservedAt = String(req.body?.preservedAt || new Date().toISOString());
    const syncedAt = new Date().toISOString();

    const id = db.leads.reduce((m, l) => Math.max(m, Number(l.id || 0)), 0) + 1;
    const leadEntry = {
        id,
        name: fullName || 'متقاضی نمونه (نمایشی)',
        source: 'discovery_wizard',
        fullName,
        phone,
        role,
        ageGroup,
        goalId,
        learningStyle,
        preservedAt,
        syncedAt,
        status: 'registered',
        created_at: todayPersianLike(),
    };
    db.leads.push(leadEntry);
    saveMvpDb(db);

    res.json({
        success: true,
        syncedAt,
        lead: leadEntry,
        message: 'اطلاعات در پیش‌نمایش ثبت شد.',
    });
});

app.get('/api/discovery/profile', (_req: Request, res: Response) => {
    if (isContactDryRunActive()) {
        return res.json({
            success: true,
            sampleOnly: true,
            latestWizardLead: null,
            totalWizardLeads: 0,
        });
    }
    const db = loadMvpDb();
    const latestWizardLead = [...db.leads]
        .reverse()
        .find((item) => item.source === 'discovery_wizard');
    res.json({
        success: true,
        latestWizardLead: latestWizardLead || null,
        totalWizardLeads: db.leads.filter((item) => item.source === 'discovery_wizard').length,
    });
});

app.post('/consultation-request', (req: Request, res: Response) => {
    if (isContactDryRunActive()) {
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(req, res, '/', CONTACT_DRY_RUN_AFTER_MESSAGE, {
                dryRun: true,
                persisted: false,
            });
        }
        return res.status(200).json({
            success: true,
            ok: true,
            dryRun: true,
            persisted: false,
            message: CONTACT_DRY_RUN_AFTER_MESSAGE,
        });
    }
    const db = loadMvpDb();
    const id = db.leads.reduce((m, l) => Math.max(m, Number(l.id || 0)), 0) + 1;
    db.leads.push({
        id,
        ...req.body,
        source: 'website',
        status: 'consultation',
        created_at: todayPersianLike(),
    });
    saveMvpDb(db);
    return sendInertiaResponse(req, res, '/', 'درخواست مشاوره شما در پیش‌نمایش ثبت شد.');
});

app.post('/logout', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const prevPersona = db.personas[db.activeDemoRole];
    recordAuditEvent(db, {
        eventType: 'auth_logout',
        action: 'خروج ایمن کاربر از پنل',
        actor: prevPersona?.name || 'کاربر',
        actorRole: db.activeDemoRole,
        route: '/logout',
    });
    db.activeDemoRole = 'student';
    db.appState.userProfile = {
        ...db.appState.userProfile,
        isAuthenticated: false,
    };
    saveMvpDb(db);
    setDemoRoleCookie(req, res, 'student');

    if (req.headers['x-inertia']) {
        res.setHeader('X-Inertia-Location', '/login');
        return res.status(409).end();
    }
    res.redirect('/login');
});

// ==========================================
// Student Learning, Onboarding, Quizzes, Assignments, Events
// ==========================================
const handleOnboardingSave = (req: Request, res: Response) => {
    if (isContactDryRunActive()) {
        return sendInertiaResponse(req, res, '/dashboard', CONTACT_DRY_RUN_AFTER_MESSAGE, {
            dryRun: true,
            persisted: false,
        });
    }
    const db = loadMvpDb();
    const student = db.students[0];
    if (req.body?.age) student.age = Number(req.body.age);
    if (req.body?.grade) student.grade = String(req.body.grade);
    if (req.body?.goal) {
        const id = db.leads.reduce((m, l) => Math.max(m, Number(l.id || 0)), 0) + 1;
        db.leads.push({
            id,
            name: student.name,
            phone: student.phone,
            need: String(req.body.goal),
            child_age: String(student.age),
            grade: student.grade,
            source: 'website',
            status: 'registered',
            created_at: todayPersianLike(),
        });
    }
    saveMvpDb(db);
    return sendInertiaResponse(req, res, '/dashboard', 'پروفایل رشد شما به‌روزرسانی شد.');
};
app.post('/dashboard/onboarding', handleOnboardingSave);
app.post('/onboarding', handleOnboardingSave);

app.post('/dashboard/courses/:slug/lessons/:lesson/progress', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const slug = req.params.slug;
    const stageNum = Number(req.params.lesson) || 1;
    const stage = db.stages.find((s) => s.stageNumber === stageNum);
    const prog = db.studentProgress[1] || {
        completedSessionIds: [],
        completedActivityIds: [],
        bookmarkedLessonIds: [],
        notes: {},
    };
    if (stage?.sessions[0] && !prog.completedSessionIds.includes(stage.sessions[0].id)) {
        prog.completedSessionIds.push(stage.sessions[0].id);
    }
    db.studentProgress[1] = prog;
    saveMvpDb(db);
    return sendInertiaResponse(
        req,
        res,
        `/dashboard/courses/${slug}/learn/${stageNum}`,
        'تکمیل جلسه با موفقیت ثبت شد و درصد پیشرفت مرحله به‌روزرسانی گردید.'
    );
});

app.post('/dashboard/courses/:slug/lessons/:lesson/activity', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const slug = req.params.slug;
    const stageNum = Number(req.params.lesson) || 1;
    const stage = db.stages.find((s) => s.stageNumber === stageNum);
    const prog = db.studentProgress[1] || {
        completedSessionIds: [],
        completedActivityIds: [],
        bookmarkedLessonIds: [],
        notes: {},
    };
    if (stage?.activities[0] && !prog.completedActivityIds.includes(stage.activities[0].id)) {
        prog.completedActivityIds.push(stage.activities[0].id);
    }
    db.studentProgress[1] = prog;
    saveMvpDb(db);
    return sendInertiaResponse(
        req,
        res,
        `/dashboard/courses/${slug}/learn/${stageNum}`,
        'انجام فعالیت عملی این مرحله ثبت شد.'
    );
});

app.post('/panel/student/deliverables', async (req: Request, res: Response) => {
    if (!isServerDemoModeEnabled()) {
        return res.status(403).json({
            success: false,
            message: 'ثبت خروجی در حالت نمایشی عمومی غیرفعال شده است.',
        });
    }
    const parsed = await parseMultipartOrJson(req);
    const db = loadMvpDb();
    const headerOrQueryRole = extractExplicitRequestedDemoRole(req);
    const cookieRole = parseDemoRoleCookie(req.headers.cookie);
    const effectiveRole: DemoRole = headerOrQueryRole || cookieRole || db.activeDemoRole || 'student';

    if (effectiveRole !== 'student' && effectiveRole !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'ثبت خروجی فقط در نقش نوجوان (یا مدیریت برای آزمون) مجاز است.',
        });
    }

    if (parsed.tooLarge) {
        const tooLargeErr = { attachment: 'حجم فایل نباید بیشتر از ۵ مگابایت باشد.' };
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(req, res, '/dashboard', null, { errors: tooLargeErr }, tooLargeErr.attachment);
        }
        return res.status(413).json({ success: false, errors: tooLargeErr, message: tooLargeErr.attachment });
    }

    const uploadedFile = parsed.files.attachment || null;
    const validation = validateDeliverableUploadInput({
        title: parsed.fields.title,
        stageNumber: parsed.fields.stage_number ?? parsed.fields.stageNumber ?? 1,
        content: parsed.fields.content,
        externalUrl: parsed.fields.external_url ?? parsed.fields.externalUrl,
        file: uploadedFile
            ? {
                  fileName: uploadedFile.fileName,
                  fileSizeBytes: uploadedFile.fileSizeBytes,
                  mimeType: uploadedFile.mimeType,
              }
            : null,
    });

    if (!validation.ok || !validation.normalized) {
        const firstMsg = Object.values(validation.errors)[0] || 'اطلاعات ارسالی معتبر نیست.';
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(
                req,
                res,
                parsed.fields.redirect_to === '/dashboard/assignments' ? '/dashboard/assignments' : '/dashboard',
                null,
                { errors: validation.errors },
                firstMsg
            );
        }
        return res.status(422).json({
            success: false,
            errors: validation.errors,
            message: firstMsg,
        });
    }

    const norm = validation.normalized;
    if (
        uploadedFile &&
        norm.safeExtension &&
        !hasValidDeliverableMagicBytes(norm.safeExtension, uploadedFile.buffer)
    ) {
        const magicErr = { attachment: DELIVERABLE_ALLOWED_TYPE_ERROR };
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(
                req,
                res,
                parsed.fields.redirect_to === '/dashboard/assignments' ? '/dashboard/assignments' : '/dashboard',
                null,
                { errors: magicErr },
                DELIVERABLE_ALLOWED_TYPE_ERROR
            );
        }
        return res.status(422).json({
            success: false,
            errors: magicErr,
            message: DELIVERABLE_ALLOWED_TYPE_ERROR,
        });
    }

    const stage = db.stages.find((s) => s.stageNumber === norm.stageNumber) || db.stages[0];
    const student = db.students[0];
    const nextId = db.submissions.reduce((m, s) => Math.max(m, s.id), 0) + 1;

    let storedFileName: string | null = null;
    if (uploadedFile && norm.safeExtension) {
        storedFileName = storeDemoUploadFile(nextId, uploadedFile, norm.safeExtension);
    }

    const newRecord = {
        id: nextId,
        studentId: student.id,
        studentName: student.name,
        stageNumber: stage.stageNumber,
        assignmentId: stage.assignment.id,
        title: norm.title,
        courseSlug: 'designing-teen-future-vip',
        courseTitle: 'برنامه یک‌ساله رشد و کارآفرینی نوجوان (۱۳ تا ۲۰ سال)',
        content: norm.content,
        submissionMode: (uploadedFile ? 'file' : norm.externalUrl ? 'link' : 'text') as
            | 'file'
            | 'link'
            | 'text',
        externalUrl: norm.externalUrl,
        attachmentMeta: uploadedFile
            ? {
                  fileName: uploadedFile.fileName,
                  fileSizeKb: uploadedFile.fileSizeKb,
                  mimeType: uploadedFile.mimeType,
                  storedFileName,
                  isDemoAttachment: true as const,
              }
            : null,
        status: 'submitted' as const,
        score: null,
        maxScore: stage.assignment.maxScore,
        feedback: null,
        nextStep: null,
        reviewedBy: null,
        reviewedAt: null,
        submittedAt: todayPersianLike(),
        gradedAt: null,
        isDemoData: false,
    };

    db.submissions.push(newRecord);
    recordAuditEvent(db, {
        eventType: 'assignment_submitted',
        action: `ارسال خروجی جدید برای درِ ${stage.stageNumber}: «${norm.title}»`,
        actor: sanitizeDemoPersonaLabel(student.name),
        actorRole: effectiveRole,
        route: '/panel/student/deliverables',
        targetId: nextId,
        metadata: {
            stageNumber: stage.stageNumber,
            hasFile: Boolean(storedFileName),
            hasExternalUrl: Boolean(norm.externalUrl),
        },
    });
    saveMvpDb(db);

    const safeRedirect =
        parsed.fields.redirect_to === '/dashboard/assignments' ? '/dashboard/assignments' : '/dashboard';
    const successMsg =
        'خروجی شما با وضعیت «ارسال‌شده» ثبت شد و در صف بررسی کوچ قرار گرفت (حالت نمایشی).';

    if (req.headers['x-inertia']) {
        return sendInertiaResponse(req, res, safeRedirect, successMsg);
    }

    return res.status(201).json({
        success: true,
        message: successMsg,
        submission: {
            ...newRecord,
            status_key: 'submitted',
            status_label: DELIVERABLE_STATUS_META.submitted.label,
            attachment_url: storedFileName ? `/api/submissions/${newRecord.id}/attachment` : null,
        },
    });
});

app.get('/api/submissions/:id/attachment', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const headerOrQueryRole = extractExplicitRequestedDemoRole(req);
    const cookieRole = parseDemoRoleCookie(req.headers.cookie);
    const effectiveRole: DemoRole = headerOrQueryRole || cookieRole || db.activeDemoRole || 'student';

    const subId = Number(req.params.id);
    const sub = db.submissions.find((s) => s.id === subId);
    if (!sub || !sub.attachmentMeta?.storedFileName) {
        return res.status(404).json({ success: false, message: 'فایل پیوست یافت نشد.' });
    }

    const canAccess =
        effectiveRole === 'admin' ||
        effectiveRole === 'coach' ||
        effectiveRole === 'instructor' ||
        (effectiveRole === 'student' && sub.studentId === 1) ||
        (effectiveRole === 'parent' &&
            db.parentChildLinks.some(
                (l) => l.parentId === db.personas.parent.id && l.studentId === sub.studentId
            ));

    if (!canAccess) {
        return res.status(403).json({ success: false, message: 'دسترسی به این فایل مجاز نیست.' });
    }

    const dir = getDemoUploadsDir();
    const resolvedPath = path.resolve(dir, sub.attachmentMeta.storedFileName);
    if (!resolvedPath.startsWith(dir + path.sep) || !fs.existsSync(resolvedPath)) {
        return res.status(404).json({ success: false, message: 'فایل در مخزن پیش‌نمایش موجود نیست.' });
    }

    const mime = String(sub.attachmentMeta.mimeType || 'application/octet-stream').toLowerCase();
    const isSafeInline =
        mime === 'application/pdf' ||
        mime === 'image/png' ||
        mime === 'image/jpeg' ||
        mime === 'image/webp';

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', mime);
    const encodedName = encodeURIComponent(sub.attachmentMeta.fileName || `deliverable-${sub.id}`);
    res.setHeader(
        'Content-Disposition',
        `${isSafeInline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodedName}`
    );
    return res.sendFile(resolvedPath);
});

app.post(
    '/dashboard/courses/:slug/lessons/:lesson/assignment/submit',
    async (req: Request, res: Response) => {
        if (!isServerDemoModeEnabled()) {
            if (req.headers['x-inertia']) {
                return sendInertiaResponse(req, res, '/login', null, {}, 'حالت نمایشی عمومی غیرفعال است.');
            }
            return res.status(403).json({
                success: false,
                message: 'حالت نمایشی عمومی غیرفعال است.',
            });
        }
        const parsed = await parseMultipartOrJson(req);
        const db = loadMvpDb();
        const slug = String(req.params.slug || '');
        const stageNum = Number(req.params.lesson) || 1;
        const stage = db.stages.find((s) => s.stageNumber === stageNum);
        if (!stage) {
            return sendInertiaResponse(
                req,
                res,
                `/dashboard/courses/${slug}/learn/${stageNum}`,
                null,
                {},
                'مرحله انتخاب‌شده یافت نشد.'
            );
        }

        if (parsed.tooLarge) {
            return sendInertiaResponse(
                req,
                res,
                `/dashboard/courses/${slug}/learn/${stageNum}`,
                null,
                { errors: { attachment: 'حجم فایل نباید بیشتر از ۵ مگابایت باشد.' } },
                'حجم فایل نباید بیشتر از ۵ مگابایت باشد.'
            );
        }

        const uploadedFile = parsed.files.attachment || null;
        const validation = validateDeliverableUploadInput({
            title: parsed.fields.title || stage.assignment.title,
            stageNumber: stage.stageNumber,
            content: parsed.fields.content,
            externalUrl: parsed.fields.external_url ?? parsed.fields.externalUrl,
            file: uploadedFile
                ? {
                      fileName: uploadedFile.fileName,
                      fileSizeBytes: uploadedFile.fileSizeBytes,
                      mimeType: uploadedFile.mimeType,
                  }
                : null,
        });

        if (!validation.ok || !validation.normalized) {
            const firstMsg = Object.values(validation.errors)[0] || 'اطلاعات ارسالی معتبر نیست.';
            return sendInertiaResponse(
                req,
                res,
                `/dashboard/courses/${slug}/learn/${stageNum}`,
                null,
                { errors: validation.errors },
                firstMsg
            );
        }

        const norm = validation.normalized;
        if (
            uploadedFile &&
            norm.safeExtension &&
            !hasValidDeliverableMagicBytes(norm.safeExtension, uploadedFile.buffer)
        ) {
            return sendInertiaResponse(
                req,
                res,
                `/dashboard/courses/${slug}/learn/${stageNum}`,
                null,
                { errors: { attachment: DELIVERABLE_ALLOWED_TYPE_ERROR } },
                DELIVERABLE_ALLOWED_TYPE_ERROR
            );
        }

        const existingIdx = db.submissions.findIndex(
            (s) => s.studentId === 1 && s.assignmentId === stage.assignment.id
        );
        const targetId =
            existingIdx >= 0
                ? db.submissions[existingIdx].id
                : db.submissions.reduce((m, s) => Math.max(m, s.id), 0) + 1;

        let storedFileName: string | null = null;
        if (uploadedFile && norm.safeExtension) {
            storedFileName = storeDemoUploadFile(targetId, uploadedFile, norm.safeExtension);
        }

        const nextAttachmentMeta = uploadedFile
            ? {
                  fileName: uploadedFile.fileName,
                  fileSizeKb: uploadedFile.fileSizeKb,
                  mimeType: uploadedFile.mimeType,
                  storedFileName,
                  isDemoAttachment: true as const,
              }
            : null;

        if (existingIdx >= 0) {
            const cur = db.submissions[existingIdx];
            db.submissions[existingIdx] = {
                ...cur,
                title: norm.title || cur.title,
                content: norm.content || cur.content,
                externalUrl: norm.externalUrl ?? cur.externalUrl ?? null,
                attachmentMeta: nextAttachmentMeta ?? cur.attachmentMeta,
                status: 'submitted',
                score: null,
                feedback: null,
                submittedAt: todayPersianLike(),
                gradedAt: null,
                isDemoData: false,
            };
        } else {
            db.submissions.push({
                id: targetId,
                studentId: 1,
                studentName: db.students[0].name,
                stageNumber: stage.stageNumber,
                assignmentId: stage.assignment.id,
                title: norm.title || stage.assignment.title,
                courseSlug: slug,
                courseTitle: 'برنامه یک‌ساله رشد و کارآفرینی نوجوان (۱۳ تا ۲۰ سال)',
                content: norm.content,
                submissionMode: uploadedFile ? 'file' : norm.externalUrl ? 'link' : 'text',
                externalUrl: norm.externalUrl,
                attachmentMeta: nextAttachmentMeta,
                status: 'submitted',
                score: null,
                maxScore: stage.assignment.maxScore,
                feedback: null,
                nextStep: null,
                reviewedBy: null,
                reviewedAt: null,
                submittedAt: todayPersianLike(),
                gradedAt: null,
                isDemoData: false,
            });
        }

        recordAuditEvent(db, {
            eventType: 'assignment_submitted',
            action: `تحویل تکلیف مرحله ${stage.stageNumber}`,
            actor: sanitizeDemoPersonaLabel(db.students[0]?.name || 'دانش‌آموز'),
            actorRole: db.activeDemoRole,
            route: `/dashboard/courses/${slug}/lessons/${stageNum}/assignment/submit`,
            targetId: stage.assignment.id,
        });
        saveMvpDb(db);
        return sendInertiaResponse(
            req,
            res,
            `/dashboard/courses/${slug}/learn/${stageNum}`,
            'تکلیف شما با وضعیت «ارسال‌شده» ثبت شد و در انتظار بررسی کوچ قرار گرفت.'
        );
    }
);

app.post('/dashboard/courses/:slug/lessons/:lesson/quiz/start', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const slug = req.params.slug;
    const stageNum = Number(req.params.lesson) || 1;
    const stage = db.stages.find((s) => s.stageNumber === stageNum);
    if (stage) {
        const nextId = db.quizAttempts.reduce((m, a) => Math.max(m, a.id), 0) + 1;
        db.quizAttempts.push({
            id: nextId,
            studentId: 1,
            stageNumber: stage.stageNumber,
            quizId: stage.quiz.id,
            title: stage.quiz.title,
            answers: {},
            score: 0,
            passed: false,
            inProgress: true,
            submittedAt: todayPersianLike(),
            isDemoData: false,
        });
        saveMvpDb(db);
    }
    return sendInertiaResponse(
        req,
        res,
        `/dashboard/courses/${slug}/learn/${stageNum}`,
        null
    );
});

app.post(
    '/dashboard/courses/:slug/lessons/:lesson/quiz/attempts/:attempt',
    (req: Request, res: Response) => {
        const db = loadMvpDb();
        const slug = req.params.slug;
        const stageNum = Number(req.params.lesson) || 1;
        const attemptId = Number(req.params.attempt);
        const stage = db.stages.find((s) => s.stageNumber === stageNum);
        const attempt = db.quizAttempts.find((a) => a.id === attemptId);

        if (stage && attempt) {
            const rawAnswers = (req.body?.answers || {}) as Record<string, Array<string | number>>;
            let earned = 0;
            let total = 0;
            const normalizedAnswers: Record<number, number[]> = {};

            for (const q of stage.quiz.questions) {
                total += q.score;
                const chosen = (rawAnswers[String(q.id)] || rawAnswers[q.id] || []).map((v) =>
                    Number(v)
                );
                normalizedAnswers[q.id] = chosen;
                const isMatch = chosen.length === 1 && chosen[0] === q.correctIndex;
                if (isMatch) {
                    earned += q.score;
                }
            }

            const scorePct = total > 0 ? Math.round((earned / total) * 100) : 100;
            attempt.answers = normalizedAnswers;
            attempt.score = scorePct;
            attempt.passed = scorePct >= stage.quiz.passingScore;
            attempt.inProgress = false;
            attempt.submittedAt = todayPersianLike();
            attempt.isDemoData = false;
            saveMvpDb(db);
        }

        return sendInertiaResponse(
            req,
            res,
            `/dashboard/courses/${slug}/learn/${stageNum}`,
            attempt?.passed
                ? 'تبریک! آزمون مرحله با موفقیت ثبت و قبول شد.'
                : 'پاسخ‌های آزمون ثبت شد.'
        );
    }
);

app.post('/dashboard/courses/:slug/lessons/:lesson/notes', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const slug = req.params.slug;
    const stageNum = Number(req.params.lesson) || 1;
    const prog = db.studentProgress[1] || {
        completedSessionIds: [],
        completedActivityIds: [],
        bookmarkedLessonIds: [],
        notes: {},
    };
    prog.notes[stageNum] = String(req.body?.content || '');
    db.studentProgress[1] = prog;
    saveMvpDb(db);
    return sendInertiaResponse(
        req,
        res,
        `/dashboard/courses/${slug}/learn/${stageNum}`,
        'یادداشت درس ذخیره شد.'
    );
});

app.delete('/dashboard/courses/:slug/lessons/:lesson/notes', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const slug = req.params.slug;
    const stageNum = Number(req.params.lesson) || 1;
    if (db.studentProgress[1]?.notes) {
        delete db.studentProgress[1].notes[stageNum];
        saveMvpDb(db);
    }
    return sendInertiaResponse(
        req,
        res,
        `/dashboard/courses/${slug}/learn/${stageNum}`,
        'یادداشت حذف شد.'
    );
});

app.post('/dashboard/courses/:slug/lessons/:lesson/bookmark', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const slug = req.params.slug;
    const stageNum = Number(req.params.lesson) || 1;
    const prog = db.studentProgress[1] || {
        completedSessionIds: [],
        completedActivityIds: [],
        bookmarkedLessonIds: [],
        notes: {},
    };
    if (prog.bookmarkedLessonIds.includes(stageNum)) {
        prog.bookmarkedLessonIds = prog.bookmarkedLessonIds.filter((id) => id !== stageNum);
    } else {
        prog.bookmarkedLessonIds.push(stageNum);
    }
    db.studentProgress[1] = prog;
    saveMvpDb(db);
    return sendInertiaResponse(
        req,
        res,
        `/dashboard/courses/${slug}/learn/${stageNum}`,
        'نشانک مرحله به‌روزرسانی شد.'
    );
});

// ==========================================
// Legacy Store, Events, Blog, Cart & Checkout Routes (Closed from Public & Demo Path)
// ==========================================
const CLOSED_LEGACY_ROUTE_MSG =
    'بخش‌های فروشگاه، رویداد، مجله، سبد و پرداخت در نسخهٔ نمایشی عمارت رشد از دسترس عمومی بسته شده‌اند.';

const handleClosedLegacyAction = (req: Request, res: Response) => {
    if (req.headers['x-inertia']) {
        return sendInertiaResponse(req, res, '/?view=lobby', null, {}, CLOSED_LEGACY_ROUTE_MSG);
    }
    if (req.method === 'GET' || req.method === 'HEAD') {
        return res.redirect(302, '/?view=lobby');
    }
    return res.status(410).json({
        success: false,
        closed: true,
        message: CLOSED_LEGACY_ROUTE_MSG,
        redirectTo: '/?view=lobby',
    });
};

app.all('/events/:slug/checkout', handleClosedLegacyAction);
app.all(/^\/cart(\/.*)?$/, handleClosedLegacyAction);
app.all(/^\/checkout(\/.*)?$/, handleClosedLegacyAction);
app.post('/wishlist', handleClosedLegacyAction);

// ==========================================
// Instructor Operations (Stages, Grading, 4-Status Attendance)
// ==========================================
app.post('/panel/instructor/stages/:stage/lesson', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const stageNum = Number(req.params.stage);
    const stage = db.stages.find((s) => s.stageNumber === stageNum);
    if (!stage) {
        return sendInertiaResponse(req, res, '/panel/instructor', null, {}, 'مرحله یافت نشد.');
    }

    if (req.body?.title) stage.title = String(req.body.title).trim();
    if (req.body?.goal) stage.goal = String(req.body.goal).trim();
    if (req.body?.deliverable) stage.deliverable = String(req.body.deliverable).trim();

    if (stage.sessions[0]) {
        if (req.body?.session_title) stage.sessions[0].title = String(req.body.session_title).trim();
        if (req.body?.mode) stage.sessions[0].mode = req.body.mode;
        if (req.body?.date_label) stage.sessions[0].dateLabel = String(req.body.date_label).trim();
        if (req.body?.time_label) stage.sessions[0].timeLabel = String(req.body.time_label).trim();
        if (req.body?.location_or_platform)
            stage.sessions[0].locationOrPlatform = String(req.body.location_or_platform).trim();
        if (req.body?.join_url !== undefined) stage.sessions[0].joinUrl = String(req.body.join_url).trim();
        if (req.body?.recording_url !== undefined)
            stage.sessions[0].recordingUrl = String(req.body.recording_url).trim() || null;
    }

    if (stage.activities[0] && req.body?.activity_title) {
        stage.activities[0].title = String(req.body.activity_title).trim();
    }

    saveMvpDb(db);
    return sendInertiaResponse(
        req,
        res,
        '/panel/instructor',
        `مشخصات مرحله ${stageNum} و جلسه آموزشی با موفقیت ذخیره شد.`
    );
});

app.post('/panel/instructor/stages/:stage/assignment', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const stageNum = Number(req.params.stage);
    const stage = db.stages.find((s) => s.stageNumber === stageNum);
    if (!stage) {
        return sendInertiaResponse(req, res, '/panel/instructor', null, {}, 'مرحله یافت نشد.');
    }

    if (req.body?.title) stage.assignment.title = String(req.body.title).trim();
    if (req.body?.description) stage.assignment.description = String(req.body.description).trim();
    if (req.body?.max_score) stage.assignment.maxScore = Number(req.body.max_score) || 100;
    if (req.body?.due_label) stage.assignment.dueDateLabel = String(req.body.due_label).trim();
    if (req.body?.attachment_name) {
        stage.assignment.attachmentMeta.fileName = String(req.body.attachment_name).trim();
    }

    saveMvpDb(db);
    return sendInertiaResponse(
        req,
        res,
        '/panel/instructor',
        `تکلیف مرحله ${stageNum} به‌روزرسانی شد.`
    );
});

app.post('/panel/instructor/submissions/:id/grade', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const subId = Number(req.params.id);
    const submission = db.submissions.find((s) => s.id === subId);
    if (!submission) {
        return sendInertiaResponse(req, res, '/panel/instructor', null, {}, 'تکلیف موردنظر یافت نشد.');
    }

    const scoreVal = req.body?.score !== undefined && req.body?.score !== '' ? Number(req.body.score) : 100;
    submission.score = Math.min(submission.maxScore, Math.max(0, scoreVal));
    submission.feedback = String(req.body?.feedback || 'تأیید و ثبت بازخورد.').trim();
    submission.status = 'graded';
    submission.gradedAt = todayPersianLike();
    submission.isDemoData = false;
    recordAuditEvent(db, {
        eventType: 'feedback_saved',
        action: `ثبت بازخورد روی تکلیف «${submission.title}»`,
        actor: db.personas[db.activeDemoRole]?.name || 'کوچ',
        actorRole: db.activeDemoRole,
        route: `/panel/instructor/submissions/${subId}/grade`,
        targetId: subId,
    });
    saveMvpDb(db);

    const redirectPath =
        req.body?.redirect_to === '/panel/coach' ||
        String(req.headers.referer || '').includes('/panel/coach')
            ? '/panel/coach'
            : '/panel/instructor';

    return sendInertiaResponse(
        req,
        res,
        redirectPath,
        `نمره و بازخورد تکلیف «${submission.studentName}» ثبت شد.`
    );
});

app.post('/panel/coach/submissions/:id/feedback', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const headerOrQueryRole = extractExplicitRequestedDemoRole(req);
    const cookieRole = parseDemoRoleCookie(req.headers.cookie);
    const effectiveRole: DemoRole = headerOrQueryRole || cookieRole || db.activeDemoRole || 'student';
    const persona = db.personas[effectiveRole];

    if (effectiveRole !== 'coach' && effectiveRole !== 'instructor' && effectiveRole !== 'admin') {
        recordAuditEvent(db, {
            eventType: 'role_guard_denied',
            action: 'تلاش غیرمجاز برای ثبت بازخورد کوچ',
            actor: persona?.name || 'کاربر',
            actorRole: effectiveRole,
            route: `/panel/coach/submissions/${req.params.id}/feedback`,
        });
        saveMvpDb(db);
        return res.status(403).json({ success: false, message: 'دسترسی محدود به کوچ و مدیر.' });
    }

    const subId = Number(req.params.id);
    const submission = db.submissions.find((s) => s.id === subId);
    if (!submission) {
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(req, res, '/panel/coach', null, {}, 'مورد تکلیف یافت نشد.');
        }
        return res.status(404).json({ success: false, message: 'مورد خروجی یافت نشد.' });
    }

    const requestedStatusRaw = String(req.body?.status || 'graded').trim().toLowerCase();
    const targetStatus: 'in_review' | 'graded' =
        requestedStatusRaw === 'in_review' ? 'in_review' : 'graded';

    const feedbackText = String(req.body?.feedback || '').trim();
    const nextStepText = String(req.body?.next_step ?? req.body?.nextStep ?? '').trim();

    if (targetStatus === 'graded' && !feedbackText) {
        const msg = 'برای ثبت وضعیت «بازخورد داده‌شده»، لطفاً متن بازخورد را وارد کنید.';
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(req, res, '/panel/coach', null, { errors: { feedback: msg } }, msg);
        }
        return res.status(422).json({ success: false, errors: { feedback: msg }, message: msg });
    }

    if (req.body?.score !== undefined && req.body?.score !== '') {
        const scoreVal = Number(req.body.score);
        if (!Number.isNaN(scoreVal)) {
            submission.score = Math.min(submission.maxScore, Math.max(0, scoreVal));
        }
    } else if (targetStatus === 'graded' && submission.score == null) {
        submission.score = submission.maxScore;
    }

    submission.status = targetStatus;
    submission.feedback =
        feedbackText ||
        submission.feedback ||
        (targetStatus === 'in_review' ? 'در حال بررسی توسط کوچ همراه.' : '');
    if (nextStepText) {
        submission.nextStep = nextStepText;
    }
    submission.reviewedBy = getMansionDemoRoleMeta(effectiveRole).displayName;
    submission.reviewedAt = todayPersianLike();
    submission.gradedAt = targetStatus === 'graded' ? todayPersianLike() : null;
    submission.isDemoData = false;

    recordAuditEvent(db, {
        eventType: 'feedback_saved',
        action: `ثبت وضعیت «${DELIVERABLE_STATUS_META[targetStatus].label}» روی «${submission.title}»`,
        actor: getMansionDemoRoleMeta(effectiveRole).displayName,
        actorRole: effectiveRole,
        route: `/panel/coach/submissions/${subId}/feedback`,
        targetId: subId,
    });
    saveMvpDb(db);

    const okMsg =
        targetStatus === 'in_review'
            ? `وضعیت خروجی «${submission.title}» به «در حال بررسی» تغییر یافت.`
            : `بازخورد و قدم بعدی برای «${sanitizeDemoPersonaLabel(submission.studentName)}» ثبت شد.`;

    if (req.headers['x-inertia']) {
        return sendInertiaResponse(req, res, '/panel/coach', okMsg);
    }
    return res.json({
        success: true,
        message: okMsg,
        submission: {
            ...submission,
            status_key: targetStatus,
            status_label: DELIVERABLE_STATUS_META[targetStatus].label,
        },
    });
});

app.post('/admin/assignments/:assignmentId/submissions/:submissionId/grade', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const assignmentId = Number(req.params.assignmentId);
    const subId = Number(req.params.submissionId);
    const sub = db.submissions.find((s) => s.id === subId);
    if (!sub) {
        return sendInertiaResponse(
            req,
            res,
            `/admin/assignments/${assignmentId}/submissions`,
            null,
            {},
            'خروجی موردنظر یافت نشد.'
        );
    }
    const scoreVal = req.body?.score !== undefined && req.body?.score !== '' ? Number(req.body.score) : sub.maxScore;
    if (!Number.isNaN(scoreVal)) {
        sub.score = Math.min(sub.maxScore, Math.max(0, scoreVal));
    }
    sub.feedback = String(req.body?.feedback || sub.feedback || 'بازبینی و تأیید شد.').trim();
    sub.status = 'graded';
    sub.gradedAt = todayPersianLike();
    sub.reviewedAt = todayPersianLike();
    sub.reviewedBy = 'مدیریت عمارت رشد';
    saveMvpDb(db);
    return sendInertiaResponse(
        req,
        res,
        `/admin/assignments/${assignmentId}/submissions`,
        'بازخورد و وضعیت خروجی ثبت شد.'
    );
});

app.post('/panel/instructor/attendance', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const studentId = Number(req.body?.student_id || 1);
    const stageNumber = req.body?.stage_number ? Number(req.body.stage_number) : 1;
    const status = String(req.body?.status || 'present_in_person') as AttendanceStatus;
    const stage = db.stages.find((s) => s.stageNumber === stageNumber);

    markAttendanceInDb(db, {
        studentId,
        stageNumber,
        sessionTitle: String(
            req.body?.session_title || stage?.sessions[0]?.title || `جلسه مرحله ${stageNumber}`
        ),
        dateLabel: String(req.body?.date_label || todayPersianLike()),
        status,
        note: req.body?.note ? String(req.body.note).trim() : '',
        markedBy: db.personas.instructor.name,
    });

    return sendInertiaResponse(req, res, '/panel/instructor', 'وضعیت حضور و غیاب ذخیره شد.');
});

// ==========================================
// Coach Operations (Sessions w/ Public vs Confidential Split, Goals, Availability)
// ==========================================
app.patch('/panel/coach/sessions/:id', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const id = Number(req.params.id);
    const session = db.coachingSessions.find((s) => s.id === id);
    if (!session) {
        return sendInertiaResponse(req, res, '/panel/coach', null, {}, 'جلسه کوچینگ یافت نشد.');
    }

    if (req.body?.status) session.status = req.body.status;
    if (req.body?.meeting_link !== undefined) session.meetingLink = String(req.body.meeting_link);
    if (req.body?.public_summary !== undefined) session.publicSummary = String(req.body.public_summary);
    if (req.body?.confidential_report !== undefined) {
        session.confidentialReport = String(req.body.confidential_report);
    } else if (req.body?.report !== undefined) {
        session.confidentialReport = String(req.body.report);
    }
    session.isDemoData = false;

    saveMvpDb(db);
    return sendInertiaResponse(
        req,
        res,
        '/panel/coach',
        'گزارش و وضعیت جلسه کوچینگ ذخیره شد (تفکیک گزارش عمومی والد از یادداشت محرمانه حفظ گردید).'
    );
});

app.post('/panel/coach/goals', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const studentId = Number(req.body?.student_id || 1);
    const student = db.students.find((s) => s.id === studentId) || db.students[0];
    const title = String(req.body?.title || '').trim();
    if (title) {
        const nextId = db.goals.reduce((m, g) => Math.max(m, g.id), 0) + 1;
        db.goals.push({
            id: nextId,
            studentId: student.id,
            studentName: student.name,
            title,
            status: 'in_progress',
            dueDate: req.body?.due_date ? String(req.body.due_date) : null,
            tasks: [],
        });
        saveMvpDb(db);
    }
    return sendInertiaResponse(req, res, '/panel/coach', 'هدف رشد جدید ثبت شد.');
});

app.patch('/panel/coach/goals/:id', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const goal = db.goals.find((g) => g.id === Number(req.params.id));
    if (goal && req.body?.status) {
        goal.status = req.body.status;
        saveMvpDb(db);
    }
    return sendInertiaResponse(req, res, '/panel/coach', 'وضعیت هدف به‌روزرسانی شد.');
});

app.post('/panel/coach/tasks', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const goal = db.goals.find((g) => g.id === Number(req.body?.goal_id));
    const title = String(req.body?.title || '').trim();
    if (goal && title) {
        const nextTaskId =
            goal.tasks.reduce((m, t) => Math.max(m, t.id), 0) + Math.floor(Math.random() * 100 + 1);
        goal.tasks.push({ id: nextTaskId, title, done: false });
        saveMvpDb(db);
    }
    return sendInertiaResponse(req, res, '/panel/coach', 'اقدامک جدید به هدف اضافه شد.');
});

app.post('/panel/coach/availability', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const nextId = db.availabilitySlots.reduce((m, s) => Math.max(m, s.id), 0) + 1;
    db.availabilitySlots.push({
        id: nextId,
        coachId: db.personas.coach.id,
        date: String(req.body?.available_date || todayPersianLike()),
        startTime: String(req.body?.start_time || '16:00'),
        endTime: String(req.body?.end_time || '17:00'),
        isBooked: false,
    });
    saveMvpDb(db);
    return sendInertiaResponse(req, res, '/panel/coach', 'بازه زمانی کوچینگ ثبت شد.');
});

app.delete('/panel/coach/availability/:id', (req: Request, res: Response) => {
    const db = loadMvpDb();
    db.availabilitySlots = db.availabilitySlots.filter((s) => s.id !== Number(req.params.id));
    saveMvpDb(db);
    return sendInertiaResponse(req, res, '/panel/coach', 'بازه زمانی حذف شد.');
});

// ==========================================
// Parent Operations
// ==========================================
app.post('/panel/parent/children', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const childPhone = String(req.body?.phone || req.body?.child_phone || '').replace(/\s+/g, '');
    const grade = String(req.body?.grade || 'پایه دهم').trim();
    const school = String(req.body?.school || 'دبیرستان نمونه').trim();

    if (!childPhone) {
        return sendInertiaResponse(req, res, '/panel/parent', null, {
            phone: 'وارد کردن شماره همراه دانش‌آموز الزامی است.',
        });
    }

    let student = db.students.find((s) => s.phone === childPhone);
    if (!student && childPhone) {
        const nextStudentId = db.students.reduce((m, s) => Math.max(m, s.id), 10) + 1;
        student = {
            id: nextStudentId,
            name: String(req.body?.child_name || `دانش‌آموز (${childPhone.slice(-4)})`),
            phone: childPhone,
            email: `student${nextStudentId}@roshd.ir`,
            grade,
            age: 16,
            school,
            coachId: db.personas.coach.id,
            isDemoData: true,
        };
        db.students.push(student);
    } else if (student) {
        if (grade) student.grade = grade;
        if (school) student.school = school;
    }

    if (student) {
        const exists = db.parentChildLinks.some(
            (l) => l.parentId === db.personas.parent.id && l.studentId === student!.id
        );
        if (!exists) {
            const nextLinkId = db.parentChildLinks.reduce((m, l) => Math.max(m, l.id), 0) + 1;
            db.parentChildLinks.push({
                id: nextLinkId,
                parentId: db.personas.parent.id,
                studentId: student.id,
                relation: 'والد',
                linkedAt: todayPersianLike(),
            });
        }
        db.selectedChildId = student.id;
        saveMvpDb(db);
    }

    return sendInertiaResponse(req, res, '/panel/parent', 'اتصال پرونده فرزند با موفقیت ثبت شد.');
});

app.post('/panel/parent/children/:id/select', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const childId = Number(req.params.id);
    const isLinked = db.parentChildLinks.some(
        (l) => l.parentId === db.personas.parent.id && l.studentId === childId
    );
    if (isLinked) {
        db.selectedChildId = childId;
        saveMvpDb(db);
    }
    return sendInertiaResponse(req, res, `/panel/parent/children/${childId}`, null);
});

app.patch('/profile', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const persona = db.personas[db.activeDemoRole];
    if (req.body?.name) persona.name = String(req.body.name).trim();
    if (req.body?.email) persona.email = String(req.body.email).trim();
    if (req.body?.phone) persona.phone = String(req.body.phone).trim();
    saveMvpDb(db);
    return sendInertiaResponse(req, res, '/profile', 'تغییرات پروفایل در پیش‌نمایش ذخیره شد.');
});

// ==========================================
// Admin Curriculum, Parent Links & Honest External Service Statuses
// ==========================================
app.post('/admin/curriculum/stages/:stage', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const stageNum = Number(req.params.stage);
    const stage = db.stages.find((s) => s.stageNumber === stageNum);
    if (stage) {
        if (req.body?.title) stage.title = String(req.body.title).trim();
        if (req.body?.goal) stage.goal = String(req.body.goal).trim();
        if (req.body?.deliverable) stage.deliverable = String(req.body.deliverable).trim();
        saveMvpDb(db);
    }
    return sendInertiaResponse(
        req,
        res,
        '/admin/courses',
        `مرحله ${stageNum} در نقشه یک‌ساله به‌روزرسانی شد.`
    );
});

app.post('/admin/parent-links', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const studentId = Number(req.body?.student_id);
    const relation = String(req.body?.relation || 'والد').trim();
    if (
        db.students.some((s) => s.id === studentId) &&
        !db.parentChildLinks.some(
            (l) => l.parentId === db.personas.parent.id && l.studentId === studentId
        )
    ) {
        const nextId = db.parentChildLinks.reduce((m, l) => Math.max(m, l.id), 0) + 1;
        db.parentChildLinks.push({
            id: nextId,
            parentId: db.personas.parent.id,
            studentId,
            relation,
            linkedAt: todayPersianLike(),
        });
        saveMvpDb(db);
    }
    return sendInertiaResponse(req, res, '/admin/courses', 'پیوند والد و دانش‌آموز ثبت شد.');
});

app.delete('/admin/parent-links/:id', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const id = Number(req.params.id);
    db.parentChildLinks = db.parentChildLinks.filter((l) => l.id !== id);
    saveMvpDb(db);
    return sendInertiaResponse(req, res, '/admin/courses', 'پیوند والد و دانش‌آموز حذف شد.');
});

app.put('/admin/settings', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const incoming = req.body?.settings || req.body || {};
    if (incoming && typeof incoming === 'object') {
        Object.keys(db.settings).forEach((grp) => {
            db.settings[grp] = db.settings[grp].map((item: any) => {
                if (incoming[item.key] !== undefined) {
                    return { ...item, value: incoming[item.key] };
                }
                return item;
            });
        });
        if (incoming.brand_color_primary) {
            db.appState.themeColor = incoming.brand_color_primary;
            if (db.appState.siteBuilder?.theme) {
                db.appState.siteBuilder.theme.primaryHex = incoming.brand_color_primary;
            }
        }
        saveMvpDb(db);
    }
    const referrer = req.headers.referer ? new URL(req.headers.referer).pathname : '/admin/settings';
    return sendInertiaResponse(req, res, referrer, 'تنظیمات در فایل پیش‌نمایش ذخیره شدند.');
});

function resolveEffectiveAdminRoleForApi(req: Request, db: ReturnType<typeof loadMvpDb>): {
    isAdmin: boolean;
    effectiveRole: DemoRole;
} {
    const headerOrQueryRole = extractExplicitRequestedDemoRole(req);
    const cookieRole = parseDemoRoleCookie(req.headers.cookie);
    const effectiveRole: DemoRole = headerOrQueryRole || cookieRole || db.activeDemoRole || 'student';
    const persona = db.personas[effectiveRole] || db.personas.student;
    const isAdmin =
        effectiveRole === 'admin' ||
        Boolean(persona?.roles?.includes('super-admin')) ||
        Boolean(persona?.roles?.includes('admin'));
    return { isAdmin, effectiveRole };
}

app.get('/api/admin/executive-specs', (req: Request, res: Response) => {
    const db = loadMvpDb();
    const { isAdmin, effectiveRole } = resolveEffectiveAdminRoleForApi(req, db);
    if (!isAdmin) {
        recordAuditEvent(db, {
            eventType: 'role_guard_denied',
            action: 'مسدودسازی دسترسی غیرمجاز به مشخصات اجرایی و تماس',
            actor: getMansionDemoRoleMeta(effectiveRole).displayName,
            actorRole: effectiveRole,
            route: '/api/admin/executive-specs',
        });
        saveMvpDb(db);
        return res.status(403).json({
            success: false,
            message: 'ویرایش و مشاهده پیش‌نویس مشخصات اجرایی فقط برای نقش مدیریت مجاز است.',
        });
    }
    return res.json({
        success: true,
        executiveSpecs: db.executiveSpecs,
        publicProjection: buildPublicExecutiveProjection(db.executiveSpecs),
        storageMode: 'demo_preview_local',
    });
});

const handleSaveExecutiveSpecs = (req: Request, res: Response) => {
    const db = loadMvpDb();
    const { isAdmin, effectiveRole } = resolveEffectiveAdminRoleForApi(req, db);
    if (!isAdmin) {
        recordAuditEvent(db, {
            eventType: 'role_guard_denied',
            action: 'مسدودسازی ویرایش غیرمجاز مشخصات اجرایی و تماس',
            actor: getMansionDemoRoleMeta(effectiveRole).displayName,
            actorRole: effectiveRole,
            route: req.originalUrl,
        });
        saveMvpDb(db);
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(
                req,
                res,
                '/login?required=admin&next=%2Fadmin%2Fexecutive-specs',
                null
            );
        }
        return res.status(403).json({
            success: false,
            message: 'ویرایش مشخصات اجرایی و راه‌های تماس فقط برای نقش مدیریت مجاز است.',
        });
    }

    const result = saveExecutiveSpecsInDb(db, req.body || {}, effectiveRole);
    if ('errors' in result) {
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(
                req,
                res,
                '/admin/executive-specs',
                null,
                { errors: result.errors },
                result.message
            );
        }
        return res.status(422).json({
            success: false,
            errors: result.errors,
            message: result.message,
        });
    }

    const successMsg = 'مشخصات اجرایی دوره و راه‌های تماس رسمی با موفقیت ذخیره و همگام‌سازی شدند.';
    if (req.headers['x-inertia']) {
        return sendInertiaResponse(req, res, '/admin/executive-specs', successMsg);
    }
    return res.json({
        success: true,
        executiveSpecs: result.executiveSpecs,
        publicProjection: result.publicProjection,
        message: successMsg,
    });
};

app.put('/admin/executive-specs', handleSaveExecutiveSpecs);
app.put('/api/admin/executive-specs', handleSaveExecutiveSpecs);

const handleResetExecutiveSpecs = (req: Request, res: Response) => {
    const db = loadMvpDb();
    const { isAdmin, effectiveRole } = resolveEffectiveAdminRoleForApi(req, db);
    if (!isAdmin) {
        recordAuditEvent(db, {
            eventType: 'role_guard_denied',
            action: 'مسدودسازی بازنشانی غیرمجاز مشخصات اجرایی و تماس',
            actor: getMansionDemoRoleMeta(effectiveRole).displayName,
            actorRole: effectiveRole,
            route: req.originalUrl,
        });
        saveMvpDb(db);
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(
                req,
                res,
                '/login?required=admin&next=%2Fadmin%2Fexecutive-specs',
                null
            );
        }
        return res.status(403).json({
            success: false,
            message: 'بازنشانی مشخصات اجرایی فقط برای نقش مدیریت مجاز است.',
        });
    }

    const resetRes = resetExecutiveSpecsInDb(db, effectiveRole);
    const resetMsg = 'تمام مشخصات اجرایی و راه‌های تماس به حالت «به‌زودی اعلام می‌شود» بازنشانی شدند.';
    if (req.headers['x-inertia']) {
        return sendInertiaResponse(req, res, '/admin/executive-specs', resetMsg);
    }
    return res.json({
        success: true,
        executiveSpecs: resetRes.executiveSpecs,
        publicProjection: resetRes.publicProjection,
        message: resetMsg,
    });
};

app.post('/admin/executive-specs/reset', handleResetExecutiveSpecs);
app.post('/api/admin/executive-specs/reset', handleResetExecutiveSpecs);

const UNCONFIGURED_SERVICE_MSG =
    'نیازمند اتصال سرویس: در پیش‌نمایش آزمایشی پیامک، پرداخت بانکی یا ارسال پیام ایتا/اینستاگرام واقعی انجام نمی‌شود.';

app.get('/admin/settings/sms/status', (_req: Request, res: Response) => {
    res.json({
        log: { state: 'ok', message: 'ثبت گزارش آزمایشی در پیش‌نمایش (بدون ارسال پیامک)' },
        kavenegar: { state: 'not_configured', message: 'نیازمند اتصال سرویس' },
        smsir: { state: 'not_configured', message: 'نیازمند اتصال سرویس' },
        melipayamak: { state: 'not_configured', message: 'نیازمند اتصال سرویس' },
    });
});

app.post('/admin/settings/sms/connection', (req: Request, res: Response) => {
    if (req.headers['x-inertia']) {
        return sendInertiaResponse(req, res, '/admin/settings/sms', null, {}, UNCONFIGURED_SERVICE_MSG);
    }
    res.json({
        success: false,
        status: { state: 'not_configured', message: UNCONFIGURED_SERVICE_MSG },
    });
});

app.post('/admin/settings/sms/test', (req: Request, res: Response) => {
    if (req.headers['x-inertia']) {
        return sendInertiaResponse(req, res, '/admin/settings/sms', null, {}, UNCONFIGURED_SERVICE_MSG);
    }
    res.json({ success: false, state: 'not_configured', message: UNCONFIGURED_SERVICE_MSG });
});

app.get('/admin/settings/payment/status', (_req: Request, res: Response) => {
    res.json({
        local: { state: 'ok', message: 'حالت ثبت‌نام آزمایشی بدون پرداخت بانکی' },
        zarinpal: { state: 'not_configured', message: 'نیازمند اتصال سرویس' },
        idpay: { state: 'not_configured', message: 'نیازمند اتصال سرویس' },
        zibal: { state: 'not_configured', message: 'نیازمند اتصال سرویس' },
    });
});

app.post('/admin/settings/payment/test', (req: Request, res: Response) => {
    if (req.headers['x-inertia']) {
        return sendInertiaResponse(
            req,
            res,
            '/admin/settings/payments',
            null,
            {},
            UNCONFIGURED_SERVICE_MSG
        );
    }
    res.json({ success: false, state: 'not_configured', message: UNCONFIGURED_SERVICE_MSG });
});

app.post('/admin/settings/winback/run', (req: Request, res: Response) => {
    return sendInertiaResponse(
        req,
        res,
        '/admin/settings/automations',
        null,
        {},
        UNCONFIGURED_SERVICE_MSG
    );
});

app.post('/admin/settings/lead-reminder/run', (req: Request, res: Response) => {
    return sendInertiaResponse(
        req,
        res,
        '/admin/settings/automations',
        null,
        {},
        UNCONFIGURED_SERVICE_MSG
    );
});

app.post('/admin/settings/eitaa/test', (req: Request, res: Response) => {
    if (req.headers['x-inertia']) {
        return sendInertiaResponse(
            req,
            res,
            '/admin/settings/automations',
            null,
            {},
            UNCONFIGURED_SERVICE_MSG
        );
    }
    res.json({ success: false, state: 'not_configured', message: UNCONFIGURED_SERVICE_MSG });
});

app.get('/admin/settings/instagram/status', (_req: Request, res: Response) => {
    res.json({
        configured: false,
        enabled: false,
        status_label: 'نیازمند اتصال سرویس',
        webhook_url: 'https://drbidi.ir/api/instagram/webhook',
        graph_version: 'v25.0',
        account: null,
    });
});

app.post('/admin/settings/instagram/test', (req: Request, res: Response) => {
    if (req.headers['x-inertia']) {
        return sendInertiaResponse(
            req,
            res,
            '/admin/settings/instagram',
            null,
            {},
            UNCONFIGURED_SERVICE_MSG
        );
    }
    res.json({ success: false, state: 'not_configured', message: UNCONFIGURED_SERVICE_MSG });
});

app.post('/admin/settings/instagram/refresh', (req: Request, res: Response) => {
    if (req.headers['x-inertia']) {
        return sendInertiaResponse(
            req,
            res,
            '/admin/settings/instagram',
            null,
            {},
            UNCONFIGURED_SERVICE_MSG
        );
    }
    res.json({ success: false, state: 'not_configured', message: UNCONFIGURED_SERVICE_MSG });
});

app.post('/admin/settings/instagram/disconnect', (req: Request, res: Response) => {
    if (req.headers['x-inertia']) {
        return sendInertiaResponse(
            req,
            res,
            '/admin/settings/instagram',
            'حساب اینستاگرام در حالت پیش‌نمایش غیرفعال است.'
        );
    }
    res.json({ success: true, message: 'اتصال در پیش‌نمایش غیرفعال است.' });
});

// Admin Eitaa & Instagram & Marketing Routes (Honest Demo State)
app.post('/admin/eitaa/send', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/send', null, {}, UNCONFIGURED_SERVICE_MSG)
);
app.post('/admin/eitaa/bots', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/bots', 'درخواست در پیش‌نمایش ثبت شد (نیازمند اتصال سرویس).')
);
app.put('/admin/eitaa/bots/:id', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/bots', 'در پیش‌نمایش ذخیره شد (نیازمند اتصال سرویس).')
);
app.delete('/admin/eitaa/bots/:id', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/bots', 'حذف در پیش‌نمایش انجام شد.')
);
app.post('/admin/eitaa/campaigns', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/campaigns', null, {}, UNCONFIGURED_SERVICE_MSG)
);
app.post('/admin/eitaa/targets', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/targets', 'مقصد آزمایشی ثبت شد.')
);
app.post('/admin/eitaa/targets/manual-send', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/targets', null, {}, UNCONFIGURED_SERVICE_MSG)
);
app.post('/admin/eitaa/templates', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/templates', 'قالب در پیش‌نمایش ذخیره شد.')
);
app.post('/admin/eitaa/keywords', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/keywords', 'کلمه کلیدی در پیش‌نمایش ذخیره شد.')
);
app.put('/admin/eitaa/keywords/:id', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/keywords', 'کلمه کلیدی به‌روزرسانی شد.')
);
app.delete('/admin/eitaa/keywords/:id', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/keywords', 'کلمه کلیدی حذف شد.')
);
app.put('/admin/eitaa/ai', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/eitaa/ai', 'تنظیمات در پیش‌نمایش ذخیره شد.')
);
app.post('/admin/eitaa/ai/draft', (_req: Request, res: Response) => {
    res.json({
        success: false,
        state: 'not_configured',
        message: UNCONFIGURED_SERVICE_MSG,
        draft: 'پیش‌نویس آزمایشی (نیازمند اتصال سرویس هوش مصنوعی)',
    });
});

app.post('/admin/marketing', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/marketing', 'پیش‌نویس کمپین ذخیره شد (نیازمند اتصال سرویس).')
);
app.put('/admin/marketing/:id', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/marketing', 'تغییرات کمپین ذخیره شد.')
);
app.post('/admin/marketing/:id/run', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/marketing', null, {}, UNCONFIGURED_SERVICE_MSG)
);
app.post('/admin/marketing/:id/toggle', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/marketing', 'وضعیت پیش‌نمایش تغییر یافت.')
);
app.delete('/admin/marketing/:id', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/marketing', 'کمپین حذف گردید.')
);
app.post('/admin/marketing/bulk-sms/preview', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/marketing/bulk-sms', 'پیش‌نمایش مخاطبان آزمایشی آماده شد.', {
        preview: {
            contacts: [
                { name: 'آرمان رضایی (داده آزمایشی)', phone: '09121112233' },
                { name: 'نوید محمدی (داده آزمایشی)', phone: '09123456789' },
            ],
            total: 2,
            skipped: 0,
        },
    })
);
app.post('/admin/marketing/bulk-sms', (req: Request, res: Response) =>
    sendInertiaResponse(
        req,
        res,
        '/admin/marketing/bulk-sms/reports',
        null,
        {},
        UNCONFIGURED_SERVICE_MSG
    )
);

app.post('/admin/instagram/automations', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/instagram/automations', 'قانون پیش‌نمایش ذخیره شد (نیازمند اتصال سرویس).')
);
app.put('/admin/instagram/automations/:id', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/instagram/automations', 'قانون به‌روزرسانی شد.')
);
app.post('/admin/instagram/automations/:id/toggle', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/instagram/automations', 'وضعیت قانون تغییر یافت.')
);
app.delete('/admin/instagram/automations/:id', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/instagram/automations', 'قانون حذف شد.')
);
app.post('/admin/instagram/templates', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/instagram/templates', 'قالب در پیش‌نمایش ذخیره شد.')
);
app.put('/admin/instagram/templates/:id', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/instagram/templates', 'قالب ذخیره شد.')
);
app.delete('/admin/instagram/templates/:id', (req: Request, res: Response) =>
    sendInertiaResponse(req, res, '/admin/instagram/templates', 'قالب حذف گردید.')
);
app.post('/admin/instagram/:id/reply', (req: Request, res: Response) => {
    const targetUrl = req.originalUrl.replace('/reply', '');
    return sendInertiaResponse(req, res, targetUrl, null, {}, UNCONFIGURED_SERVICE_MSG);
});
app.post('/admin/instagram/:id/status', (req: Request, res: Response) => {
    const targetUrl = req.originalUrl.replace('/status', '');
    return sendInertiaResponse(req, res, targetUrl, 'وضعیت در پیش‌نمایش تغییر یافت.');
});
app.post('/admin/instagram/:id/assign', (req: Request, res: Response) => {
    const targetUrl = req.originalUrl.replace('/assign', '');
    return sendInertiaResponse(req, res, targetUrl, 'مسئول گفتگو در پیش‌نمایش تعیین گردید.');
});

app.post('/admin/site-pages/:key', (req: Request, res: Response) => {
    return sendInertiaResponse(req, res, '/admin/site-pages', 'تنظیمات صفحه در پیش‌نمایش به‌روزرسانی شد.');
});

app.put('/admin/access/roles/:id', (req: Request, res: Response) => {
    return sendInertiaResponse(req, res, '/admin/access', 'مجوزها در پیش‌نمایش به‌روزرسانی شد.');
});

app.patch('/admin/access/roles/:id/users', (req: Request, res: Response) => {
    return sendInertiaResponse(req, res, '/admin/access', 'نقش به کاربر اختصاص یافت.');
});

app.post('/admin/surveys/:token/publish-eitaa', (req: Request, res: Response) => {
    const targetUrl = req.originalUrl.replace('/publish-eitaa', '');
    return sendInertiaResponse(req, res, targetUrl, null, {}, UNCONFIGURED_SERVICE_MSG);
});

// Public static assets served immediately without waiting for Vite initialization
app.use(express.static(path.resolve(__dirname, 'public')));
app.use('/src/assets', express.static(path.resolve(__dirname, 'src/assets')));

app.get('/app-icon', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    res.sendFile(path.resolve(__dirname, 'public/pwa-512x512.png'));
});

app.get('/site-logo', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    res.sendFile(path.resolve(__dirname, 'public/images/brand-logo.png'));
});

app.get('/app-manifest.webmanifest', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/manifest+json');
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    res.sendFile(path.resolve(__dirname, 'public/manifest.webmanifest'));
});

let vite: any = null;
let viteReadyPromise: Promise<void> | null = null;
const isProd = process.env.NODE_ENV === 'production';

function ensureViteStarted(): Promise<void> {
    if (isProd) return Promise.resolve();
    if (!viteReadyPromise) {
        viteReadyPromise = (async () => {
            const { createServer } = await import('vite');
            vite = await createServer({
                server: {
                    middlewareMode: true,
                    hmr: false,
                    watch: {
                        ignored: [
                            '**/vendor/**',
                            '**/storage/**',
                            '**/desktop/**',
                            '**/mobile/**',
                            '**/dist/**',
                            '**/dist-update/**',
                            '**/.playwright-cli/**',
                            '**/public/**',
                            '**/app/**',
                            '**/database/**',
                            '**/config/**',
                            '**/routes/**',
                            '**/bootstrap/**',
                            '**/tests/**',
                        ],
                    },
                },
            optimizeDeps: {
                entries: [],
                include: [
                    'react',
                    'react-dom',
                    'react-dom/client',
                    'react/jsx-runtime',
                    'react/jsx-dev-runtime',
                    '@inertiajs/react',
                    'axios',
                    'lucide-react',
                    'framer-motion',
                ],
            },
            appType: 'custom',
            resolve: {
                alias: {
                    '@': path.resolve(__dirname, 'resources/js'),
                    'ziggy-js': path.resolve(__dirname, 'resources/js/lib/route.ts'),
                },
            },
        });
        })().catch((err) => {
            viteReadyPromise = null;
            throw err;
        });
    }
    return viteReadyPromise;
}

function isViteAssetRequest(urlPath: string): boolean {
    return (
        urlPath.startsWith('/@') ||
        urlPath.startsWith('/resources/') ||
        urlPath.startsWith('/src/') ||
        urlPath.startsWith('/node_modules/') ||
        urlPath.includes('.tsx') ||
        urlPath.includes('.ts') ||
        urlPath.includes('.css')
    );
}

if (!isProd) {
    app.use(async (req, res, next) => {
        if (req.method === 'HEAD' && (req.path === '/' || req.path === '')) {
            return res.status(200).end();
        }
        if (vite) {
            return vite.middlewares(req, res, next);
        }
        if (isViteAssetRequest(req.originalUrl || req.url)) {
            await ensureViteStarted();
            if (vite) {
                return vite.middlewares(req, res, next);
            }
        }
        next();
    });
} else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
}

const REACT_VITE_PREAMBLE = `<script type="module">
window.$RefreshReg$ = () => {};
window.$RefreshSig$ = () => (type) => type;
window.__vite_plugin_react_preamble_installed__ = true;
</script>`;

// Universal Inertia & Page Handler
app.use(async (req: Request, res: Response, next) => {
    const url = req.originalUrl;

    if (
        url.startsWith('/@') ||
        url.startsWith('/resources/') ||
        url.startsWith('/src/assets/') ||
        url.startsWith('/node_modules/')
    ) {
        return next();
    }

    if (!isProd && !vite) {
        const warmupPromise = ensureViteStarted().catch(() => undefined);
        await Promise.race([
            warmupPromise,
            new Promise((resolve) => setTimeout(resolve, 2500)),
        ]);
    }

    const cleanReqPath = url.split('?')[0].replace(/\/+$/, '') || '/';

    // Close legacy shop, events, blog, cart, checkout, and unaligned dashboard demo routes cleanly
    if (isClosedLegacyPublicPath(cleanReqPath)) {
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(req, res, '/?view=lobby', null, {}, CLOSED_LEGACY_ROUTE_MSG);
        }
        return res.redirect(302, '/?view=lobby');
    }

    if (isClosedLegacyDashboardPath(cleanReqPath)) {
        const redirectTarget =
            cleanReqPath === '/dashboard/discover-courses' ? '/curriculum-roadmap' : '/dashboard';
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(req, res, redirectTarget, null, {}, CLOSED_LEGACY_ROUTE_MSG);
        }
        return res.redirect(302, redirectTarget);
    }

    const demoModeEnabled = isServerDemoModeEnabled();
    if (!demoModeEnabled && isProtectedPanelPath(cleanReqPath)) {
        const disabledTarget = '/login';
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(
                req,
                res,
                disabledTarget,
                null,
                {},
                'حالت نمایشی غیرفعال است؛ دسترسی عمومی به پنل‌ها مسدود شده است.'
            );
        }
        return res.redirect(302, disabledTarget);
    }

    const db = loadMvpDb();
    if (demoModeEnabled) {
        const headerOrQueryRole = extractExplicitRequestedDemoRole(req);
        const cookieRole = parseDemoRoleCookie(req.headers.cookie);
        const resolvedRole = headerOrQueryRole || cookieRole;
        if (resolvedRole && db.activeDemoRole !== resolvedRole) {
            db.activeDemoRole = resolvedRole;
            saveMvpDb(db);
        }
    }

    const persona = db.personas[db.activeDemoRole] || db.personas.student;
    const guard = evaluateRoleGuard(url, {
        activeDemoRole: db.activeDemoRole,
        primaryRole: persona?.primaryRole,
        userRoles: persona?.roles,
    });

    if (!guard.allowed) {
        recordAuditEvent(db, {
            eventType: 'role_guard_denied',
            action: `ممانعت از دسترسی به مسیر محافظت‌شده ${cleanReqPath}`,
            actor: getMansionDemoRoleMeta(db.activeDemoRole).displayName,
            actorRole: db.activeDemoRole,
            route: cleanReqPath,
        });
        saveMvpDb(db);

        // Redirect ALL protected browser pages cleanly to Mansion /login with required role highlighted (zero raw 403 dead-ends)
        const requiredDemoRole = resolveRequiredDemoRoleForPath(cleanReqPath) || 'coach';
        const loginTarget = `/login?required=${encodeURIComponent(requiredDemoRole)}&next=${encodeURIComponent(cleanReqPath)}`;
        if (req.headers['x-inertia']) {
            return sendInertiaResponse(req, res, loginTarget, null);
        }
        return res.redirect(302, loginTarget);
    }

    const resolved = getResolvedPage(url);

    const pageData = {
        component: resolved.component,
        props: resolved.props,
        url,
        version: '1.0',
    };

    const isNotFound = resolved.component === 'NotFound';
    const statusCode = !guard.allowed ? 403 : (isNotFound ? 404 : 200);

    if (req.headers['x-inertia']) {
        res.setHeader('X-Inertia', 'true');
        res.setHeader('Vary', 'Accept');
        return res.status(statusCode).json(pageData);
    }

    try {
        let template: string;
        if (!isProd) {
            template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
            if (vite) {
                try {
                    template = await Promise.race([
                        vite.transformIndexHtml(url, template),
                        new Promise<string>((_, reject) =>
                            setTimeout(() => reject(new Error('transformIndexHtml timeout')), 2500)
                        ),
                    ]);
                } catch {
                    template = template.replace('<head>', `<head>\n${REACT_VITE_PREAMBLE}`);
                }
            } else {
                template = template.replace('<head>', `<head>\n${REACT_VITE_PREAMBLE}`);
            }
        } else {
            template = fs.readFileSync(path.resolve(__dirname, 'dist/index.html'), 'utf-8');
        }

        const pageJson = JSON.stringify(pageData).replace(/"/g, '&quot;');
        const html = template.replace(
            /<div id="app"([^>]*)>([\s\S]*?)<\/div>/,
            `<div id="app"$1 data-page="${pageJson}">$2</div>`
        );

        res.status(statusCode)
            .set({ 'Content-Type': 'text/html' })
            .end(html);
    } catch (e: any) {
        if (vite) vite.ssrFixStacktrace(e);
        console.error(e);
        res.status(500).end(e.stack || e.message);
    }
});

app.listen(PORT, HOST, () => {
    console.log(`Server listening at http://${HOST}:${PORT}`);
    if (!isProd) {
        setTimeout(() => {
            ensureViteStarted().catch((err) => {
                console.error('Vite background warmup error:', err);
            });
        }, 10);
    }
});

