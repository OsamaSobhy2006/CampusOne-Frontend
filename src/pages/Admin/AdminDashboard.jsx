import { useCallback, useEffect, useState } from "react";
import {
  Shield,
  Users,
  UserPlus,
  Trash2,
  Search,
  PackageSearch,
  Siren,
  BookOpenCheck,
  X,
  CheckCircle2,
} from "lucide-react";
import {
  createAdminUser,
  deleteAdminUser,
  fetchAdminOverview,
  fetchAdminUsers,
  updateAdminUserRole,
} from "../../services/adminService";
import "./AdminDashboard.css";

const ROLES = ["Student", "Professor", "Staff", "Admin"];

const COPY = {
  en: {
    title: "Admin Control Center",
    subtitle:
      "Manage campus users, assign roles, and monitor active modules across CampusOne.",
    totalUsers: "Total Users",
    activeLostFound: "Active Lost & Found",
    activeEmergencies: "Open SOS Alerts",
    studyGroups: "Study Groups",
    usersSection: "Users Management",
    addUserBtn: "Add New User",
    searchPlaceholder: "Search by name, email, or department...",
    allRoles: "All Roles",
    colName: "Full Name",
    colEmail: "Email",
    colDepartment: "Department / Year",
    colRole: "Role",
    colActions: "Actions",
    loading: "Loading users...",
    noUsers: "No users found matching your filters.",
    deleteUser: "Delete user",
    confirmDelete: "Are you sure you want to permanently delete this user?",
    userDeleted: "User deleted successfully.",
    roleUpdated: "User role updated successfully.",
    userCreated: "New user account created successfully.",
    modalTitle: "Create New User Account",
    firstName: "First Name *",
    lastName: "Last Name *",
    email: "University Email *",
    password: "Initial Password (min 6 chars) *",
    roleLabel: "Assign Role *",
    department: "Department (optional, e.g. Computer Science)",
    academicYear: "Academic Year (optional, e.g. 3rd Year)",
    creating: "Creating User...",
    createSubmit: "Create User",
    close: "Close",
    roleNames: {
      Student: "Student",
      Professor: "Professor",
      Staff: "Staff",
      Admin: "Admin",
    },
  },
  ar: {
    title: "لوحة تحكم الإدارة",
    subtitle:
      "إدارة مستخدمي الجامعة، وتحديد الصلاحيات والأدوار، ومتابعة حالة أقسام CampusOne.",
    totalUsers: "إجمالي المستخدمين",
    activeLostFound: "بلاغات المفقودات النشطة",
    activeEmergencies: "بلاغات الطوارئ المفتوحة",
    studyGroups: "مجموعات الدراسة",
    usersSection: "إدارة المستخدمين",
    addUserBtn: "إضافة مستخدم جديد",
    searchPlaceholder: "ابحث بالاسم أو البريد الإلكتروني أو القسم...",
    allRoles: "كل الأدوار",
    colName: "الاسم الكامل",
    colEmail: "البريد الإلكتروني",
    colDepartment: "القسم / السنة الدراسية",
    colRole: "الدور",
    colActions: "الإجراءات",
    loading: "جاري تحميل المستخدمين...",
    noUsers: "لا يوجد مستخدمون مطابقون للبحث.",
    deleteUser: "حذف المستخدم",
    confirmDelete: "هل أنت متأكد من حذف هذا المستخدم نهائياً؟",
    userDeleted: "تم حذف المستخدم بنجاح.",
    roleUpdated: "تم تحديث دور المستخدم بنجاح.",
    userCreated: "تم إنشاء حساب المستخدم الجديد بنجاح.",
    modalTitle: "إنشاء حساب مستخدم جديد",
    firstName: "الاسم الأول *",
    lastName: "الاسم الأخير *",
    email: "البريد الإلكتروني الجامعي *",
    password: "كلمة المرور الأولية (6 أحرف على الأقل) *",
    roleLabel: "تحديد الدور *",
    department: "القسم (اختياري، مثل: علوم الحاسب)",
    academicYear: "السنة الدراسية (اختياري، مثل: الفرقة الثالثة)",
    creating: "جاري الإنشاء...",
    createSubmit: "إنشاء الحساب",
    close: "إغلاق",
    roleNames: {
      Student: "طالب",
      Professor: "أستاذ جامعي",
      Staff: "موظف",
      Admin: "مدير النظام",
    },
  },
};

const detectLanguage = () => {
  const htmlLang = (document.documentElement.lang || "").toLowerCase();
  const htmlDir = (document.documentElement.dir || "").toLowerCase();
  if (htmlLang.startsWith("ar") || htmlDir === "rtl") return "ar";
  const stored = (
    localStorage.getItem("lang") ||
    localStorage.getItem("language") ||
    ""
  ).toLowerCase();
  return stored.startsWith("ar") ? "ar" : "en";
};

export default function AdminDashboard() {
  const [lang, setLang] = useState(detectLanguage);
  const t = COPY[lang];

  useEffect(() => {
    const syncLang = () => {
      const next = detectLanguage();
      setLang((prev) => (prev === next ? prev : next));
    };
    const observer = new MutationObserver(syncLang);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang", "dir"],
    });
    const interval = window.setInterval(syncLang, 300);
    return () => {
      observer.disconnect();
      window.clearInterval(interval);
    };
  }, []);

  const [overview, setOverview] = useState({
    totalUsers: 0,
    roleCounts: { Student: 0, Professor: 0, Staff: 0, Admin: 0 },
    activeLostAndFound: 0,
    activeEmergencies: 0,
    totalStudyGroups: 0,
  });

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Student");
  const [department, setDepartment] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [creating, setCreating] = useState(false);

  const [updatingRoleId, setUpdatingRoleId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [ov, list] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminUsers({ search, role: roleFilter }),
      ]);
      if (ov) setOverview(ov);
      setUsers(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");
    try {
      setCreating(true);
      await createAdminUser({
        firstName,
        lastName,
        email,
        password,
        role,
        department,
        academicYear,
      });
      setFeedback(t.userCreated);
      setModalOpen(false);
      setFirstName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setRole("Student");
      setDepartment("");
      setAcademicYear("");
      await loadAll();
    } catch (err) {
      setError(err.message || "Failed to create user.");
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setError("");
    setFeedback("");
    try {
      setUpdatingRoleId(userId);
      await updateAdminUserRole(userId, newRole);
      setFeedback(t.roleUpdated);
      await loadAll();
    } catch (err) {
      setError(err.message || "Failed to update role.");
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm(t.confirmDelete)) return;
    setError("");
    setFeedback("");
    try {
      await deleteAdminUser(userId);
      setFeedback(t.userDeleted);
      await loadAll();
    } catch (err) {
      setError(err.message || "Failed to delete user.");
    }
  };

  const dir = lang === "ar" ? "rtl" : "ltr";

  return (
    <div className="adm-root" dir={dir} lang={lang}>
      <section className="adm-hero">
        <div className="adm-hero__badge">
          <Shield size={30} />
        </div>
        <div>
          <h1 className="adm-hero__title">{t.title}</h1>
          <p className="adm-hero__sub">{t.subtitle}</p>
        </div>
      </section>

      <section className="adm-kpis">
        <div className="adm-kpi">
          <Users size={22} className="adm-kpi__icon adm-kpi__icon--blue" />
          <div>
            <span className="adm-kpi__label">{t.totalUsers}</span>
            <strong className="adm-kpi__value">{overview.totalUsers}</strong>
            <small className="adm-kpi__meta">
              {overview.roleCounts?.Student || 0} {t.roleNames.Student} ·{" "}
              {overview.roleCounts?.Professor || 0} {t.roleNames.Professor} ·{" "}
              {overview.roleCounts?.Staff || 0} {t.roleNames.Staff}
            </small>
          </div>
        </div>

        <div className="adm-kpi">
          <PackageSearch
            size={22}
            className="adm-kpi__icon adm-kpi__icon--amber"
          />
          <div>
            <span className="adm-kpi__label">{t.activeLostFound}</span>
            <strong className="adm-kpi__value">
              {overview.activeLostAndFound}
            </strong>
          </div>
        </div>

        <div className="adm-kpi">
          <Siren size={22} className="adm-kpi__icon adm-kpi__icon--red" />
          <div>
            <span className="adm-kpi__label">{t.activeEmergencies}</span>
            <strong className="adm-kpi__value">
              {overview.activeEmergencies}
            </strong>
          </div>
        </div>

        <div className="adm-kpi">
          <BookOpenCheck
            size={22}
            className="adm-kpi__icon adm-kpi__icon--teal"
          />
          <div>
            <span className="adm-kpi__label">{t.studyGroups}</span>
            <strong className="adm-kpi__value">
              {overview.totalStudyGroups}
            </strong>
          </div>
        </div>
      </section>

      {error && <div className="adm-alert adm-alert--error">{error}</div>}
      {feedback && (
        <div className="adm-alert adm-alert--success">
          <CheckCircle2 size={16} />
          <span>{feedback}</span>
        </div>
      )}

      <section className="adm-card">
        <div className="adm-card__header">
          <h2 className="adm-card__title">{t.usersSection}</h2>
          <button
            type="button"
            className="adm-btn-primary"
            onClick={() => {
              setError("");
              setModalOpen(true);
            }}
          >
            <UserPlus size={16} />
            <span>{t.addUserBtn}</span>
          </button>
        </div>

        <div className="adm-toolbar">
          <div className="adm-search">
            <Search size={16} />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="adm-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">{t.allRoles}</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {t.roleNames[r]}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="adm-empty">{t.loading}</p>
        ) : users.length === 0 ? (
          <p className="adm-empty">{t.noUsers}</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>{t.colName}</th>
                  <th>{t.colEmail}</th>
                  <th>{t.colDepartment}</th>
                  <th>{t.colRole}</th>
                  <th>{t.colActions}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="adm-user-name">{u.fullName || u.email}</td>
                    <td>{u.email}</td>
                    <td>
                      {[u.department, u.academicYear].filter(Boolean).join(" · ") ||
                        "—"}
                    </td>
                    <td>
                      <select
                        className={`adm-role-select adm-role--${u.role.toLowerCase()}`}
                        value={u.role}
                        disabled={updatingRoleId === u.id}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {t.roleNames[r]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="adm-btn-danger"
                        title={t.deleteUser}
                        onClick={() => handleDeleteUser(u.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true">
          <div className="adm-modal">
            <div className="adm-modal__header">
              <h2>{t.modalTitle}</h2>
              <button
                type="button"
                className="adm-modal__close"
                onClick={() => setModalOpen(false)}
                aria-label={t.close}
              >
                <X size={18} />
              </button>
            </div>

            <form className="adm-form" onSubmit={handleCreateUser}>
              <div className="adm-form__row">
                <input
                  type="text"
                  placeholder={t.firstName}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder={t.lastName}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>

              <input
                type="email"
                placeholder={t.email}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder={t.password}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />

              <label className="adm-field-label">
                <span>{t.roleLabel}</span>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {t.roleNames[r]}
                    </option>
                  ))}
                </select>
              </label>

              <input
                type="text"
                placeholder={t.department}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />

              <input
                type="text"
                placeholder={t.academicYear}
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
              />

              <button
                type="submit"
                className="adm-btn-primary adm-btn-primary--full"
                disabled={creating}
              >
                {creating ? t.creating : t.createSubmit}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}