
import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate, useParams } from 'react-router';
import toast, { Toaster } from 'react-hot-toast';

import {
    ArrowRight,
    ChevronRight,
    HelpCircle,
    Lock,
    Shield,
    User,
} from 'lucide-react';

import {
    getCurrentUser,
    changePassword,
    uploadProfilePicture,
    getProfilePictureUrl,
} from '../../services/authService';

import { useLanguage } from '../../context/LanguageContext';

import './Settings.css';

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
        supportDescription: 'Get help from the CampusOne support team.',
        helpCenter: 'Help Center',
        helpCenterDescription: 'Learn more about using CampusOne features.',

        invalidImageType: 'Only JPG and PNG images are allowed.',
        imageTooLarge: 'Image size must not exceed 2MB.',
        uploadSuccess: 'Profile picture updated successfully.',
        uploadError: 'Unable to upload profile picture.',
        passwordFieldsRequired: 'Please fill in all password fields.',
        passwordsMismatch: 'New passwords do not match.',
        passwordSuccess: 'Password changed successfully.',
        passwordError: 'Unable to change password.',
        faqSoon: 'FAQ section will be available soon.',
        supportOpened: 'Support request opened.',
        helpSoon: 'CampusOne Help Center is coming soon.',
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
        supportDescription: 'احصل على المساعدة من فريق دعم CampusOne.',
        helpCenter: 'مركز المساعدة',
        helpCenterDescription: 'تعرف على المزيد حول استخدام مميزات CampusOne.',

        invalidImageType: 'يُسمح فقط بصور JPG و PNG.',
        imageTooLarge: 'يجب ألا يتجاوز حجم الصورة 2MB.',
        uploadSuccess: 'تم تحديث الصورة الشخصية بنجاح.',
        uploadError: 'تعذر رفع الصورة الشخصية.',
        passwordFieldsRequired: 'من فضلك أدخل جميع حقول كلمة المرور.',
        passwordsMismatch: 'كلمتا المرور الجديدتان غير متطابقتين.',
        passwordSuccess: 'تم تغيير كلمة المرور بنجاح.',
        passwordError: 'تعذر تغيير كلمة المرور.',
        faqSoon: 'قسم الأسئلة الشائعة سيكون متاحًا قريبًا.',
        supportOpened: 'تم فتح طلب الدعم.',
        helpSoon: 'مركز مساعدة CampusOne سيكون متاحًا قريبًا.',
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

    const renderHelp = () => (
        <div className="settings-panel">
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
                    onClick={() => toast(t.faqSoon)}
                >
                    <div>
                        <strong>{t.faq}</strong>
                        <span>{t.faqDescription}</span>
                    </div>
                    <ChevronRight size={19} strokeWidth={1.8} />
                </button>

                <button
                    type="button"
                    className="help-card"
                    onClick={() => toast.success(t.supportOpened)}
                >
                    <div>
                        <strong>{t.contactSupport}</strong>
                        <span>{t.supportDescription}</span>
                    </div>
                    <ChevronRight size={19} strokeWidth={1.8} />
                </button>

                <button
                    type="button"
                    className="help-card"
                    onClick={() => toast(t.helpSoon)}
                >
                    <div>
                        <strong>{t.helpCenter}</strong>
                        <span>{t.helpCenterDescription}</span>
                    </div>
                    <ChevronRight size={19} strokeWidth={1.8} />
                </button>
            </div>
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

                    <div className="settings-side-card support-card">
                        <div className="settings-side-card-header">
                            <span>{t.helpSupport}</span>
                            <ArrowRight size={15} strokeWidth={1.8} />
                        </div>

                        <button
                            type="button"
                            className="side-action-button"
                            onClick={() => navigate('/settings/help')}
                        >
                            <HelpCircle size={17} strokeWidth={1.8} />
                            <span>{t.contactSupport}</span>
                            <ArrowRight size={16} strokeWidth={1.8} />
                        </button>
                    </div>
                </aside>
            </div>
        </div>
    );
}

export default Settings;
