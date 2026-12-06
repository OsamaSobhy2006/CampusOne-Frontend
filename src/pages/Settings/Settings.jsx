import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate, useParams } from 'react-router';
import toast, { Toaster } from 'react-hot-toast';

import {
    ArrowRight,
    ChevronDown,
    ChevronRight,
    HelpCircle,
    Lock,
    Send,
    Shield,
    User,
    X,
} from 'lucide-react';

import {
    getCurrentUser,
    changePassword,
    uploadProfilePicture,
    getProfilePictureUrl,
} from '../../services/authService';

import {
    sendSupportMessage,
    getMySupportMessages,
} from '../../services/supportService';

import { useLanguage } from '../../context/LanguageContext';
import { hasAnyRole } from '../../utils/authRoles';

import './Settings.css';

const FAQ_DATA = {
    en: [
        {
            q: 'How do I register for campus events or join clubs?',
            a: 'Go to Events or Clubs from the sidebar, open the item you are interested in, and use the register or join action available for your account.',
        },
        {
            q: 'How can I check book availability and borrow books from the library?',
            a: 'Open Library from the sidebar to browse books, check availability status, and submit a borrow request.',
        },
        {
            q: 'How does the CampusOne AI Assistant answer questions?',
            a: 'The AI Assistant uses official university regulations/documents along with live campus data like events, announcements, clubs, study groups, library books, and marketplace items.',
        },
        {
            q: 'Why are some of my profile details read-only?',
            a: 'Core academic and identity fields such as university email, faculty, department, and academic year are managed by the university.',
        },
    ],
    ar: [
        {
            q: 'ازاي أسجل في الفعاليات أو أنضم للأندية الطلابية؟',
            a: 'افتح قسم Events أو Clubs من القائمة الجانبية، واختر العنصر المطلوب واستخدم زر التسجيل أو الانضمام المتاح لحسابك.',
        },
        {
            q: 'ازاي أعرف الكتب المتاحة وأطلب استعارة من المكتبة؟',
            a: 'افتح قسم Library من القائمة الجانبية لتصفح الكتب ومعرفة حالتها وتقديم طلب استعارة.',
        },
        {
            q: 'مساعد CampusOne الذكي بيجيب معلوماته منين؟',
            a: 'المساعد الذكي يعتمد على اللوائح والوثائق الجامعية بالإضافة إلى البيانات الحية من المنصة مثل الفعاليات، الإعلانات، الأندية، مجموعات الدراسة، المكتبة، والماركت بليس.',
        },
        {
            q: 'ليه بعض بيانات الملف الشخصي للقراءة فقط؟',
            a: 'البيانات الأكاديمية والأساسية مثل البريد الجامعي والكلية والقسم والسنة الدراسية تتم إدارتها بواسطة الجامعة.',
        },
    ],
};

const HELP_CENTER_SECTIONS = {
    en: [
        { title: 'Events', desc: 'Browse upcoming campus events and manage registrations.', to: '/events' },
        { title: 'Announcements', desc: 'Read official notices and important university updates.', to: '/announcements' },
        { title: 'Clubs', desc: 'Explore active student clubs and meeting details.', to: '/clubs' },
        { title: 'Study Groups', desc: 'Find or create study groups with classmates.', to: '/study-groups' },
        { title: 'Library', desc: 'Search books and manage borrowing requests.', to: '/library' },
        { title: 'Marketplace', desc: 'Buy, sell, or browse student listings.', to: '/sales' },
        { title: 'Lost & Found', desc: 'Report or check lost and found items on campus.', to: '/lost-found' },
        { title: 'AI Assistant', desc: 'Ask questions about regulations and campus info.', to: '/ai-assistant' },
    ],
    ar: [
        { title: 'الفعاليات (Events)', desc: 'تصفح الفعاليات الجامعية القادمة وتابع التسجيل.', to: '/events' },
        { title: 'الإعلانات (Announcements)', desc: 'اطلع على الإعلانات والتنبيهات الرسمية.', to: '/announcements' },
        { title: 'الأندية (Clubs)', desc: 'استعرض الأندية الطلابية النشطة ومواعيدها.', to: '/clubs' },
        { title: 'مجموعات الدراسة (Study Groups)', desc: 'ابحث عن مجموعات دراسة أو أنشئ مجموعة جديدة.', to: '/study-groups' },
        { title: 'المكتبة (Library)', desc: 'ابحث عن الكتب وتابع طلبات الاستعارة.', to: '/library' },
        { title: 'الماركت بليس (Marketplace)', desc: 'تصفح أو اعرض منتجات للبيع بين الطلاب.', to: '/sales' },
        { title: 'المفقودات (Lost & Found)', desc: 'أبلغ عن مفقود أو موجود أو راجع البلاغات.', to: '/lost-found' },
        { title: 'المساعد الذكي (AI Assistant)', desc: 'اسأل عن اللوائح الجامعية وخدمات المنصة.', to: '/ai-assistant' },
    ],
};

const translations = {
    en: {
        settings: 'Settings',
        subtitle: 'Manage your account settings and preferences.',
        profile: 'Profile',
        account: 'Account',
        helpSupport: 'Help & Support',

        profileInformation: 'Profile Information',
        profileDescription: 'Manage your personal and academic information.',
        loadingProfile: 'Loading profile information...',
        unableLoadProfile: 'Unable to load profile information.',
        user: 'User',
        departmentNotSpecified: 'Department not specified',
        academicYearNotSpecified: 'Academic year not specified',

        fullName: 'Full Name',
        university: 'University',
        universityEmail: 'University Email',
        faculty: 'Faculty',
        academicYear: 'Academic Year',
        studyInformation: 'Study Information',
        department: 'Department',
        year: 'Year',
        section: 'Section',
        notSpecified: 'Not specified',
        managedByUniversity: 'Managed by university',

        changeProfilePicture: 'Change Profile Picture',
        uploadPhoto: 'Upload Photo',
        uploading: 'Uploading...',
        imageRequirements: 'JPG, PNG (Max 2MB)',

        password: 'Password',
        changePassword: 'Change Password',
        accountSettings: 'Account Settings',
        accountDescription: 'Manage your account credentials and security.',
        accountInformation: 'Account Information',
        loadingAccount: 'Loading account information...',
        accountEmail: 'Account Email',
        studentId: 'Student ID',
        currentPassword: 'Current Password',
        newPassword: 'New Password',
        confirmNewPassword: 'Confirm New Password',
        enterCurrentPassword: 'Enter current password',
        enterNewPassword: 'Enter new password',
        confirmPasswordPlaceholder: 'Confirm new password',

        faq: 'Frequently Asked Questions',
        faqDescription: 'Find answers to common questions about CampusOne.',
        contactSupport: 'Contact Support',
        supportDescription: 'Send a message directly to the admin and view their reply.',
        manageSupportTitle: 'Support Tickets Management',
        manageSupportDescription: 'View and reply to user support messages from the Admin Dashboard.',
        openAdminDashboard: 'Open Admin Dashboard',
        helpCenter: 'Help Center',
        helpCenterDescription: 'Learn more about using CampusOne features.',

        back: 'Back',
        close: 'Close',
        cancel: 'Cancel',
        subjectLabel: 'Subject',
        subjectPlaceholder: 'Enter message subject',
        messageLabel: 'Message',
        messagePlaceholder: 'Write your message to the admin...',
        sendMessage: 'Send Message',
        sendingMessage: 'Sending...',
        yourMessages: 'Your Support Messages',
        loadingMessages: 'Loading your messages...',
        noMessages: 'No support messages sent yet.',
        statusOpen: 'Open',
        statusReplied: 'Replied',
        adminReplyLabel: 'Admin Reply',
        pendingReply: 'Waiting for admin reply...',
        supportFieldsRequired: 'Please enter both subject and message.',
        supportSentSuccess: 'Your message has been sent to the admin.',
        supportSentError: 'Unable to send your message.',

        invalidImageType: 'Only JPG and PNG images are allowed.',
        imageTooLarge: 'Image size must not exceed 2MB.',
        uploadSuccess: 'Profile picture updated successfully.',
        uploadError: 'Unable to upload profile picture.',
        passwordFieldsRequired: 'Please fill in all password fields.',
        passwordsMismatch: 'New passwords do not match.',
        passwordSuccess: 'Password changed successfully.',
        passwordError: 'Unable to change password.',
        profileManaged: 'Your profile information is managed by the university.',
    },

    ar: {
        settings: 'الإعدادات',
        subtitle: 'إدارة إعدادات حسابك وتفضيلاتك.',
        profile: 'الملف الشخصي',
        account: 'الحساب',
        helpSupport: 'المساعدة والدعم',

        profileInformation: 'معلومات الملف الشخصي',
        profileDescription: 'إدارة معلوماتك الشخصية والأكاديمية.',
        loadingProfile: 'جاري تحميل بيانات الملف الشخصي...',
        unableLoadProfile: 'تعذر تحميل بيانات الملف الشخصي.',
        user: 'مستخدم',
        departmentNotSpecified: 'القسم غير محدد',
        academicYearNotSpecified: 'السنة الدراسية غير محددة',

        fullName: 'الاسم بالكامل',
        university: 'الجامعة',
        universityEmail: 'البريد الإلكتروني الجامعي',
        faculty: 'الكلية',
        academicYear: 'السنة الدراسية',
        studyInformation: 'المعلومات الدراسية',
        department: 'القسم',
        year: 'الفرقة',
        section: 'الشعبة',
        notSpecified: 'غير محدد',
        managedByUniversity: 'تتم إدارته بواسطة الجامعة',

        changeProfilePicture: 'تغيير الصورة الشخصية',
        uploadPhoto: 'رفع صورة',
        uploading: 'جاري الرفع...',
        imageRequirements: 'JPG, PNG (بحد أقصى 2MB)',

        password: 'كلمة المرور',
        changePassword: 'تغيير كلمة المرور',
        accountSettings: 'إعدادات الحساب',
        accountDescription: 'إدارة بيانات اعتماد حسابك وأمانه.',
        accountInformation: 'معلومات الحساب',
        loadingAccount: 'جاري تحميل بيانات الحساب...',
        accountEmail: 'البريد الإلكتروني للحساب',
        studentId: 'الرقم التعريفي',
        currentPassword: 'كلمة المرور الحالية',
        newPassword: 'كلمة المرور الجديدة',
        confirmNewPassword: 'تأكيد كلمة المرور الجديدة',
        enterCurrentPassword: 'أدخل كلمة المرور الحالية',
        enterNewPassword: 'أدخل كلمة المرور الجديدة',
        confirmPasswordPlaceholder: 'أكد كلمة المرور الجديدة',

        faq: 'الأسئلة الشائعة',
        faqDescription: 'اعثر على إجابات للأسئلة الشائعة حول CampusOne.',
        contactSupport: 'تواصل مع الدعم',
        supportDescription: 'أرسل رسالة مباشرة للإدارة واطلع على رد الأدمن.',
        manageSupportTitle: 'إدارة رسائل الدعم',
        manageSupportDescription: 'استعرض رسائل الدعم الواردة من المستخدمين ورد عليها من لوحة الإدارة.',
        openAdminDashboard: 'فتح لوحة الإدارة',
        helpCenter: 'مركز المساعدة',
        helpCenterDescription: 'تعرف على المزيد حول استخدام مميزات CampusOne.',

        back: 'رجوع',
        close: 'إغلاق',
        cancel: 'إلغاء',
        subjectLabel: 'الموضوع',
        subjectPlaceholder: 'اكتب عنوان الرسالة',
        messageLabel: 'الرسالة',
        messagePlaceholder: 'اكتب رسالتك للأدمن...',
        sendMessage: 'إرسال الرسالة',
        sendingMessage: 'جاري الإرسال...',
        yourMessages: 'رسائلك المرسلة للدعم',
        loadingMessages: 'جاري تحميل رسائلك...',
        noMessages: 'لم ترسل أي رسائل دعم بعد.',
        statusOpen: 'قيد الانتظار',
        statusReplied: 'تم الرد',
        adminReplyLabel: 'رد الأدمن',
        pendingReply: 'في انتظار رد الأدمن...',
        supportFieldsRequired: 'من فضلك اكتب الموضوع ونص الرسالة.',
        supportSentSuccess: 'تم إرسال رسالتك إلى الأدمن بنجاح.',
        supportSentError: 'تعذر إرسال الرسالة.',

        invalidImageType: 'يُسمح فقط بصور JPG و PNG.',
        imageTooLarge: 'يجب ألا يتجاوز حجم الصورة 2MB.',
        uploadSuccess: 'تم تحديث الصورة الشخصية بنجاح.',
        uploadError: 'تعذر رفع الصورة الشخصية.',
        passwordFieldsRequired: 'من فضلك أدخل جميع حقول كلمة المرور.',
        passwordsMismatch: 'كلمتا المرور الجديدتان غير متطابقتين.',
        passwordSuccess: 'تم تغيير كلمة المرور بنجاح.',
        passwordError: 'تعذر تغيير كلمة المرور.',
        profileManaged: 'تتم إدارة بيانات ملفك الشخصي بواسطة الجامعة.',
    },
};

const settingsItems = [
    { key: 'profile', label: 'profile', icon: User },
    { key: 'account', label: 'account', icon: Shield },
    { key: 'help', label: 'helpSupport', icon: HelpCircle },
];

function getInitials(firstName, lastName) {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase() || 'U';
}

function Settings() {
    const { section = 'profile' } = useParams();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const { language } = useLanguage();
    const isArabic = language === 'ar';
    const t = translations[isArabic ? 'ar' : 'en'];

    const isAdmin = hasAnyRole(['Admin']);

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [imageVersion, setImageVersion] = useState(Date.now());
    const [previewImage, setPreviewImage] = useState(null);

    const [password, setPassword] = useState({
        current: '',
        newPassword: '',
        confirm: '',
    });

    const [helpView, setHelpView] = useState('menu'); // 'menu' | 'faq' | 'center'
    const [openFaqIdx, setOpenFaqIdx] = useState(0);

    const [supportModalOpen, setSupportModalOpen] = useState(false);
    const [supportSubject, setSupportSubject] = useState('');
    const [supportMessage, setSupportMessage] = useState('');
    const [sendingSupport, setSendingSupport] = useState(false);
    const [myMessages, setMyMessages] = useState([]);
    const [loadingMessages, setLoadingMessages] = useState(false);

    useEffect(() => {
        if (isAdmin && supportModalOpen) {
            setSupportModalOpen(false);
        }
    }, [isAdmin, supportModalOpen]);

    useEffect(() => {
        let active = true;

        const loadProfile = async () => {
            try {
                setLoading(true);

                const data = await getCurrentUser();

                if (active) {
                    setUser(data);
                }
            } catch (error) {
                if (active) {
                    toast.error(error.message || t.unableLoadProfile);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadProfile();

        return () => {
            active = false;
        };
    }, []);

    const loadMySupport = async () => {
        if (isAdmin) {
            setMyMessages([]);
            return;
        }

        try {
            setLoadingMessages(true);
            const list = await getMySupportMessages();
            setMyMessages(Array.isArray(list) ? list : []);
        } catch (error) {
            toast.error(error.message || t.supportSentError);
        } finally {
            setLoadingMessages(false);
        }
    };

    useEffect(() => {
        if (section === 'help' && !isAdmin) {
            loadMySupport();
        }
    }, [section, isAdmin]);

    const handleSendSupport = async (e) => {
        e.preventDefault();
        if (isAdmin) return;

        if (!supportSubject.trim() || !supportMessage.trim()) {
            toast.error(t.supportFieldsRequired);
            return;
        }

        try {
            setSendingSupport(true);
            await sendSupportMessage(supportSubject.trim(), supportMessage.trim());
            setSupportSubject('');
            setSupportMessage('');
            setSupportModalOpen(false);
            toast.success(t.supportSentSuccess);
            await loadMySupport();
        } catch (error) {
            toast.error(error.message || t.supportSentError);
        } finally {
            setSendingSupport(false);
        }
    };

    const profileImageUrl = user?.id
        ? getProfilePictureUrl(user.id, imageVersion)
        : null;

    const displayImage = previewImage ||
        (user?.profilePictureUrl ? profileImageUrl : null);

    const handleProfilePictureUpload = async (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            toast.error(t.invalidImageType);
            event.target.value = '';
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error(t.imageTooLarge);
            event.target.value = '';
            return;
        }

        const previewUrl = URL.createObjectURL(file);
        setPreviewImage(previewUrl);

        try {
            setUploading(true);

            const result = await uploadProfilePicture(file);

            setUser((current) => ({
                ...current,
                profilePictureUrl: result.profilePictureUrl,
            }));

            setImageVersion(Date.now());
            toast.success(t.uploadSuccess);
        } catch (error) {
            toast.error(error.message || t.uploadError);
        } finally {
            URL.revokeObjectURL(previewUrl);
            setPreviewImage(null);
            setUploading(false);
            event.target.value = '';
        }
    };

    const handleChangePassword = async () => {
        if (!password.current || !password.newPassword || !password.confirm) {
            toast.error(t.passwordFieldsRequired);
            return;
        }

        if (password.newPassword !== password.confirm) {
            toast.error(t.passwordsMismatch);
            return;
        }

        try {
            await changePassword(
                password.current,
                password.newPassword,
                password.confirm
            );

            setPassword({
                current: '',
                newPassword: '',
                confirm: '',
            });

            toast.success(t.passwordSuccess);
        } catch (error) {
            toast.error(error.message || t.passwordError);
        }
    };

    const renderProfile = () => (
        <div className="settings-panel">
            <div className="settings-panel-header">
                <div>
                    <span>{t.profileInformation}</span>
                    <p>{t.profileDescription}</p>
                </div>
            </div>

            {loading ? (
                <div className="settings-loading">
                    {t.loadingProfile}
                </div>
            ) : !user ? (
                <div className="settings-error">
                    {t.unableLoadProfile}
                </div>
            ) : (
                <>
                    <div className="profile-summary">
                        <div className="profile-avatar">
                            {displayImage ? (
                                <img src={displayImage} alt="Profile" />
                            ) : (
                                getInitials(user.firstName, user.lastName)
                            )}
                        </div>

                        <div className="profile-summary-info">
                            <h2>{user.fullName}</h2>

                            <span>
                                {user.roles?.join(', ') || t.user}
                            </span>

                            <small>
                                {user.department || t.departmentNotSpecified}
                                {' · '}
                                {user.academicYear || t.academicYearNotSpecified}
                            </small>
                        </div>
                    </div>

                    <div className="profile-fields">
                        <div className="settings-field readonly-field">
                            <label>{t.fullName}</label>
                            <input value={user.fullName || ''} readOnly />
                        </div>

                        <div className="settings-field readonly-field">
                            <label>{t.university}</label>
                            <input value="Zagazig University" readOnly />
                        </div>

                        <div className="settings-field readonly-field">
                            <label>{t.universityEmail}</label>
                            <input value={user.email || ''} readOnly />
                        </div>

                        <div className="settings-field readonly-field">
                            <label>{t.faculty}</label>
                            <input
                                value="Faculty of computer and informatics"
                                readOnly
                            />
                        </div>

                        <div className="settings-field readonly-field">
                            <label>{t.academicYear}</label>
                            <input
                                value={user.academicYear || t.notSpecified}
                                readOnly
                            />
                        </div>
                    </div>

                    <div className="study-information">
                        <h3>{t.studyInformation}</h3>

                        <div className="study-grid">
                            <div className="settings-field readonly-field">
                                <label>{t.department}</label>
                                <input
                                    value={user.department || t.notSpecified}
                                    readOnly
                                />
                            </div>

                            <div className="settings-field readonly-field">
                                <label>{t.year}</label>
                                <input
                                    value={user.academicYear || t.notSpecified}
                                    readOnly
                                />
                            </div>

                            <div className="settings-field readonly-field">
                                <label>{t.section}</label>
                                <input
                                    value={user.section || t.notSpecified}
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );

    const renderAccount = () => (
        <div className="settings-panel">
            <div className="settings-panel-header">
                <div>
                    <span>{t.accountSettings}</span>
                    <p>{t.accountDescription}</p>
                </div>
            </div>

            <div className="account-section">
                <h3>{t.accountInformation}</h3>

                {loading ? (
                    <div className="settings-loading">
                        {t.loadingAccount}
                    </div>
                ) : (
                    <>
                        <div className="account-info-row">
                            <span>{t.accountEmail}</span>
                            <strong>{user?.email || 'Not available'}</strong>
                        </div>

                        <div className="account-info-row">
                            <span>{t.studentId}</span>
                            <strong>{user?.id || 'Not available'}</strong>
                        </div>
                    </>
                )}
            </div>

            <div className="password-section">
                <h3>{t.changePassword}</h3>

                <div className="password-fields">
                    <div className="settings-field">
                        <label>{t.currentPassword}</label>
                        <input
                            type="password"
                            value={password.current}
                            onChange={(event) =>
                                setPassword({
                                    ...password,
                                    current: event.target.value,
                                })
                            }
                            placeholder={t.enterCurrentPassword}
                        />
                    </div>

                    <div className="settings-field">
                        <label>{t.newPassword}</label>
                        <input
                            type="password"
                            value={password.newPassword}
                            onChange={(event) =>
                                setPassword({
                                    ...password,
                                    newPassword: event.target.value,
                                })
                            }
                            placeholder={t.enterNewPassword}
                        />
                    </div>

                    <div className="settings-field">
                        <label>{t.confirmNewPassword}</label>
                        <input
                            type="password"
                            value={password.confirm}
                            onChange={(event) =>
                                setPassword({
                                    ...password,
                                    confirm: event.target.value,
                                })
                            }
                            placeholder={t.confirmPasswordPlaceholder}
                        />
                    </div>
                </div>

                <button
                    type="button"
                    className="save-settings-button"
                    onClick={handleChangePassword}
                >
                    <Lock size={16} strokeWidth={1.8} />
                    {t.changePassword}
                </button>
            </div>
        </div>
    );

    const renderFaqView = () => {
        const faqs = FAQ_DATA[isArabic ? 'ar' : 'en'];
        return (
            <div>
                <div className="settings-panel-header">
                    <div>
                        <span>{t.faq}</span>
                        <p>{t.faqDescription}</p>
                    </div>
                    <button
                        type="button"
                        className="help-back-btn"
                        onClick={() => setHelpView('menu')}
                    >
                        {t.back}
                    </button>
                </div>

                <div className="faq-list">
                    {faqs.map((item, idx) => {
                        const isOpen = openFaqIdx === idx;
                        return (
                            <div key={item.q} className="faq-item">
                                <button
                                    type="button"
                                    className="faq-question"
                                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                                >
                                    <span>{item.q}</span>
                                    <ChevronDown
                                        size={16}
                                        style={{
                                            transform: isOpen ? 'rotate(180deg)' : 'none',
                                            transition: 'transform 0.2s ease',
                                        }}
                                    />
                                </button>
                                {isOpen && <div className="faq-answer">{item.a}</div>}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    const renderHelpCenterView = () => {
        const sections = HELP_CENTER_SECTIONS[isArabic ? 'ar' : 'en'];
        return (
            <div>
                <div className="settings-panel-header">
                    <div>
                        <span>{t.helpCenter}</span>
                        <p>{t.helpCenterDescription}</p>
                    </div>
                    <button
                        type="button"
                        className="help-back-btn"
                        onClick={() => setHelpView('menu')}
                    >
                        {t.back}
                    </button>
                </div>

                <div className="help-center-grid">
                    {sections.map((sec) => (
                        <button
                            key={sec.to}
                            type="button"
                            className="help-center-card"
                            onClick={() => navigate(sec.to)}
                        >
                            <strong>{sec.title}</strong>
                            <span>{sec.desc}</span>
                        </button>
                    ))}
                </div>
            </div>
        );
    };

    const renderHelp = () => (
        <div className="settings-panel">
            {helpView === 'faq' ? (
                renderFaqView()
            ) : helpView === 'center' ? (
                renderHelpCenterView()
            ) : (
                <>
                    <div className="settings-panel-header">
                        <div>
                            <span>{t.helpSupport}</span>
                            <p>{t.helpCenterDescription}</p>
                        </div>
                    </div>

                    <div className="help-options">
                        <button
                            type="button"
                            className="help-card"
                            onClick={() => setHelpView('faq')}
                        >
                            <div>
                                <strong>{t.faq}</strong>
                                <span>{t.faqDescription}</span>
                            </div>
                            <ChevronRight size={19} strokeWidth={1.8} />
                        </button>

                        {!isAdmin && (
                            <button
                                type="button"
                                className="help-card"
                                onClick={() => setSupportModalOpen(true)}
                            >
                                <div>
                                    <strong>{t.contactSupport}</strong>
                                    <span>{t.supportDescription}</span>
                                </div>
                                <ChevronRight size={19} strokeWidth={1.8} />
                            </button>
                        )}

                        {isAdmin && (
                            <button
                                type="button"
                                className="help-card"
                                onClick={() => navigate('/admin')}
                            >
                                <div>
                                    <strong>{t.manageSupportTitle}</strong>
                                    <span>{t.manageSupportDescription}</span>
                                </div>
                                <ChevronRight size={19} strokeWidth={1.8} />
                            </button>
                        )}

                        <button
                            type="button"
                            className="help-card"
                            onClick={() => setHelpView('center')}
                        >
                            <div>
                                <strong>{t.helpCenter}</strong>
                                <span>{t.helpCenterDescription}</span>
                            </div>
                            <ChevronRight size={19} strokeWidth={1.8} />
                        </button>
                    </div>

                    {!isAdmin && (
                        <div className="support-history">
                            <h4>{t.yourMessages}</h4>
                            {loadingMessages ? (
                                <p className="settings-loading">{t.loadingMessages}</p>
                            ) : myMessages.length === 0 ? (
                                <p className="settings-loading">{t.noMessages}</p>
                            ) : (
                                <div className="support-list">
                                    {myMessages.map((msg) => (
                                        <div key={msg.id} className="support-item-card">
                                            <div className="support-item-head">
                                                <strong>{msg.subject}</strong>
                                                <span
                                                    className={`support-badge ${
                                                        msg.status === 'Replied'
                                                            ? 'is-replied'
                                                            : 'is-open'
                                                    }`}
                                                >
                                                    {msg.status === 'Replied'
                                                        ? t.statusReplied
                                                        : t.statusOpen}
                                                </span>
                                            </div>

                                            <p className="support-item-body">{msg.message}</p>

                                            {msg.adminReply ? (
                                                <div className="support-reply-box">
                                                    <strong>{t.adminReplyLabel}:</strong>
                                                    <p>{msg.adminReply}</p>
                                                </div>
                                            ) : (
                                                <small className="support-pending">
                                                    {t.pendingReply}
                                                </small>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );

    const renderSection = () => {
        switch (section) {
            case 'account':
                return renderAccount();

            case 'help':
                return renderHelp();

            case 'profile':
            default:
                return renderProfile();
        }
    };

    return (
        <div
            className={`settings-page ${isArabic ? 'settings-rtl' : 'settings-ltr'}`}
            dir={isArabic ? 'rtl' : 'ltr'}
            lang={language}
        >
            <Toaster
                position={isArabic ? 'top-left' : 'top-right'}
                toastOptions={{ duration: 2500 }}
            />

            <div className="settings-page-header">
                <div className="settings-title-icon">
                    <User size={29} strokeWidth={1.8} />
                </div>

                <div>
                    <h1>{t.settings}</h1>
                    <p>{t.subtitle}</p>
                </div>
            </div>

            <div className="settings-layout">
                <aside className="settings-navigation">
                    {settingsItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.key}
                                to={`/settings/${item.key}`}
                                onClick={() => {
                                    if (item.key === 'help') setHelpView('menu');
                                }}
                                className={({ isActive }) =>
                                    `settings-nav-item ${
                                        isActive ||
                                        (item.key === 'profile' &&
                                            section === 'profile')
                                            ? 'active'
                                            : ''
                                    }`
                                }
                            >
                                <Icon size={19} strokeWidth={1.8} />
                                <span>{t[item.label]}</span>
                            </NavLink>
                        );
                    })}
                </aside>

                <main className="settings-main">
                    {renderSection()}
                </main>

                <aside className="settings-right">
                    <div className="settings-side-card">
                        <div className="settings-side-card-header">
                            <span>{t.changeProfilePicture}</span>
                            <ArrowRight size={15} strokeWidth={1.8} />
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png"
                            hidden
                            onChange={handleProfilePictureUpload}
                        />

                        <button
                            type="button"
                            className="profile-upload"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                        >
                            {displayImage ? (
                                <img
                                    className="profile-upload-preview"
                                    src={displayImage}
                                    alt="Profile preview"
                                />
                            ) : (
                                <User size={29} strokeWidth={1.6} />
                            )}

                            <strong>
                                {uploading ? t.uploading : t.uploadPhoto}
                            </strong>

                            <small>{t.imageRequirements}</small>
                        </button>
                    </div>

                    <div className="settings-side-card">
                        <div className="settings-side-card-header">
                            <span>{t.password}</span>
                            <ArrowRight size={15} strokeWidth={1.8} />
                        </div>

                        <button
                            type="button"
                            className="side-action-button"
                            onClick={() => navigate('/settings/account')}
                        >
                            <Lock size={17} strokeWidth={1.8} />
                            <span>{t.changePassword}</span>
                            <ArrowRight size={16} strokeWidth={1.8} />
                        </button>
                    </div>

                    {!isAdmin && (
                        <div className="settings-side-card support-card">
                            <div className="settings-side-card-header">
                                <span>{t.helpSupport}</span>
                                <ArrowRight size={15} strokeWidth={1.8} />
                            </div>

                            <button
                                type="button"
                                className="side-action-button"
                                onClick={() => {
                                    setHelpView('menu');
                                    navigate('/settings/help');
                                    setSupportModalOpen(true);
                                }}
                            >
                                <HelpCircle size={17} strokeWidth={1.8} />
                                <span>{t.contactSupport}</span>
                                <ArrowRight size={16} strokeWidth={1.8} />
                            </button>
                        </div>
                    )}
                </aside>
            </div>

            {!isAdmin && supportModalOpen && (
                <div
                    className="support-modal-backdrop"
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="support-modal">
                        <div className="support-modal-header">
                            <h3>{t.contactSupport}</h3>
                            <button
                                type="button"
                                className="support-modal-close"
                                onClick={() => setSupportModalOpen(false)}
                                aria-label={t.close}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form className="support-modal-form" onSubmit={handleSendSupport}>
                            <div className="settings-field">
                                <label>{t.subjectLabel}</label>
                                <input
                                    type="text"
                                    value={supportSubject}
                                    onChange={(e) => setSupportSubject(e.target.value)}
                                    placeholder={t.subjectPlaceholder}
                                    required
                                />
                            </div>

                            <div className="settings-field">
                                <label>{t.messageLabel}</label>
                                <textarea
                                    rows={4}
                                    value={supportMessage}
                                    onChange={(e) => setSupportMessage(e.target.value)}
                                    placeholder={t.messagePlaceholder}
                                    required
                                />
                            </div>

                            <div className="support-modal-actions">
                                <button
                                    type="button"
                                    className="help-back-btn"
                                    onClick={() => setSupportModalOpen(false)}
                                >
                                    {t.cancel}
                                </button>
                                <button
                                    type="submit"
                                    className="save-settings-button"
                                    style={{ marginTop: 0 }}
                                    disabled={sendingSupport}
                                >
                                    <Send size={15} strokeWidth={1.8} />
                                    {sendingSupport ? t.sendingMessage : t.sendMessage}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Settings;