import { useState } from 'react';
import { NavLink, useNavigate, useParams } from 'react-router';
import toast, { Toaster } from 'react-hot-toast';
import {
  ArrowRight,
  Check,
  ChevronRight,
  HelpCircle,
  Lock,
  Shield,
  User,
} from 'lucide-react';
import './Settings.css';

const settingsItems = [
  {
    key: 'profile',
    label: 'Profile',
    icon: User,
  },
  {
    key: 'account',
    label: 'Account',
    icon: Shield,
  },
  {
    key: 'help',
    label: 'Help & Support',
    icon: HelpCircle,
  },
];

function Settings() {
  const { section = 'profile' } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    fullName: 'Eman Bendary',
    email: 'eman.bendary@zu.edu.eg',
    phone: '+20 112 345 6789',
    university: 'Zagazig University',
    faculty: 'Faculty of Computers and Information',
    academicYear: '3rd Year',
    department: 'Computer Science',
    year: '3rd Year',
    section: 'Not specified',
    about:
      "I'm a Computer Science student at Zagazig University. Passionate about web development, problem solving and building useful digital solutions.",
  });

  const [password, setPassword] = useState({
    current: '',
    newPassword: '',
    confirm: '',
  });

  const handleProfileChange = (
    field,
    value
  ) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSaveProfile = () => {
    toast.success(
      'Profile changes saved successfully.'
    );
  };

  const handleChangePassword = () => {
    if (
      !password.current ||
      !password.newPassword ||
      !password.confirm
    ) {
      toast.error(
        'Please fill in all password fields.'
      );

      return;
    }

    if (
      password.newPassword !==
      password.confirm
    ) {
      toast.error(
        'New passwords do not match.'
      );

      return;
    }

    setPassword({
      current: '',
      newPassword: '',
      confirm: '',
    });

    toast.success(
      'Password changed successfully.'
    );
  };

  const renderProfile = () => (
    <div className="settings-panel">
      <div className="settings-panel-header">
        <div>
          <span>
            Profile Information
          </span>

          <p>
            Manage your personal and academic information.
          </p>
        </div>

        <button
          type="button"
          className="settings-edit-button"
          onClick={() =>
            toast(
              'You can edit your editable information below.'
            )
          }
        >
          Edit

          <ArrowRight
            size={15}
            strokeWidth={1.8}
          />
        </button>
      </div>

      <div className="profile-summary">
        <div className="profile-avatar">
          EB
        </div>

        <div className="profile-summary-info">
          <h2>
            {profile.fullName}
          </h2>

          <span>
            Student
          </span>

          <small>
            Computer Science · 3rd Year
          </small>
        </div>
      </div>

      <div className="profile-fields">
        <div className="settings-field readonly-field">
          <label>
            Full Name
          </label>

          <input
            value={profile.fullName}
            readOnly
          />
        </div>

        <div className="settings-field readonly-field">
          <label>
            University
          </label>

          <input
            value={profile.university}
            readOnly
          />
        </div>

        <div className="settings-field readonly-field">
          <label>
            University Email
          </label>

          <input
            value={profile.email}
            readOnly
          />
        </div>

        <div className="settings-field readonly-field">
          <label>
            Faculty
          </label>

          <input
            value={profile.faculty}
            readOnly
          />
        </div>

        <div className="settings-field">
          <label>
            Phone Number
          </label>

          <input
            value={profile.phone}
            onChange={(event) =>
              handleProfileChange(
                'phone',
                event.target.value
              )
            }
          />
        </div>

        <div className="settings-field readonly-field">
          <label>
            Academic Year
          </label>

          <input
            value={profile.academicYear}
            readOnly
          />
        </div>
      </div>

      <div className="study-information">
        <h3>
          Study Information
        </h3>

        <div className="study-grid">
          <div className="settings-field readonly-field">
            <label>
              Department
            </label>

            <input
              value={profile.department}
              readOnly
            />
          </div>

          <div className="settings-field readonly-field">
            <label>
              Year
            </label>

            <input
              value={profile.year}
              readOnly
            />
          </div>

          <div className="settings-field readonly-field">
            <label>
              Section
            </label>

            <input
              value={profile.section}
              readOnly
            />
          </div>
        </div>

        <div className="settings-field about-field">
          <label>
            About Me
          </label>

          <textarea
            value={profile.about}
            onChange={(event) =>
              handleProfileChange(
                'about',
                event.target.value
              )
            }
          />
        </div>
      </div>

      <button
        type="button"
        className="save-settings-button"
        onClick={handleSaveProfile}
      >
        <Check
          size={16}
          strokeWidth={2}
        />

        Save Changes
      </button>
    </div>
  );

  const renderAccount = () => (
    <div className="settings-panel">
      <div className="settings-panel-header">
        <div>
          <span>
            Account Settings
          </span>

          <p>
            Manage your account credentials and security.
          </p>
        </div>
      </div>

      <div className="account-section">
        <h3>
          Account Information
        </h3>

        <div className="account-info-row">
          <span>
            Account Email
          </span>

          <strong>
            {profile.email}
          </strong>
        </div>

        <div className="account-info-row">
          <span>
            Account Type
          </span>

          <strong>
            Student
          </strong>
        </div>

        <div className="account-info-row">
          <span>
            Student ID
          </span>

          <strong>
            CS-2025-001
          </strong>
        </div>
      </div>

      <div className="password-section">
        <h3>
          Change Password
        </h3>

        <div className="password-fields">
          <div className="settings-field">
            <label>
              Current Password
            </label>

            <input
              type="password"
              value={password.current}
              onChange={(event) =>
                setPassword({
                  ...password,
                  current:
                    event.target.value,
                })
              }
              placeholder="Enter current password"
            />
          </div>

          <div className="settings-field">
            <label>
              New Password
            </label>

            <input
              type="password"
              value={password.newPassword}
              onChange={(event) =>
                setPassword({
                  ...password,
                  newPassword:
                    event.target.value,
                })
              }
              placeholder="Enter new password"
            />
          </div>

          <div className="settings-field">
            <label>
              Confirm New Password
            </label>

            <input
              type="password"
              value={password.confirm}
              onChange={(event) =>
                setPassword({
                  ...password,
                  confirm:
                    event.target.value,
                })
              }
              placeholder="Confirm new password"
            />
          </div>
        </div>

        <button
          type="button"
          className="save-settings-button"
          onClick={handleChangePassword}
        >
          <Lock
            size={16}
            strokeWidth={1.8}
          />

          Change Password
        </button>
      </div>
    </div>
  );

  const renderHelp = () => (
    <div className="settings-panel">
      <div className="settings-panel-header">
        <div>
          <span>
            Help & Support
          </span>

          <p>
            Find answers or contact the CampusOne support team.
          </p>
        </div>
      </div>

      <div className="help-options">
        <button
          type="button"
          className="help-card"
          onClick={() =>
            toast(
              'FAQ section will be available soon.'
            )
          }
        >
          <div>
            <strong>
              Frequently Asked Questions
            </strong>

            <span>
              Find answers to common questions about CampusOne.
            </span>
          </div>

          <ChevronRight
            size={19}
            strokeWidth={1.8}
          />
        </button>

        <button
          type="button"
          className="help-card"
          onClick={() =>
            toast.success(
              'Support request opened.'
            )
          }
        >
          <div>
            <strong>
              Contact Support
            </strong>

            <span>
              Get help from the CampusOne support team.
            </span>
          </div>

          <ChevronRight
            size={19}
            strokeWidth={1.8}
          />
        </button>

        <button
          type="button"
          className="help-card"
          onClick={() =>
            toast(
              'CampusOne Help Center is coming soon.'
            )
          }
        >
          <div>
            <strong>
              Help Center
            </strong>

            <span>
              Learn more about using CampusOne features.
            </span>
          </div>

          <ChevronRight
            size={19}
            strokeWidth={1.8}
          />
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
    <div className="settings-page">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 2500,
        }}
      />

      <div className="settings-page-header">
        <div className="settings-title-icon">
          <User
            size={29}
            strokeWidth={1.8}
          />
        </div>

        <div>
          <h1>
            Settings
          </h1>

          <p>
            Manage your account settings and preferences.
          </p>
        </div>
      </div>

      <div className="settings-layout">
        <aside className="settings-navigation">
          {settingsItems.map(
            (item) => {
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
                  <Icon
                    size={19}
                    strokeWidth={1.8}
                  />

                  <span>
                    {item.label}
                  </span>
                </NavLink>
              );
            }
          )}
        </aside>

        <main className="settings-main">
          {renderSection()}
        </main>

        <aside className="settings-right">
          <div className="settings-side-card">
            <div className="settings-side-card-header">
              <span>
                Change Profile Picture
              </span>

              <ArrowRight
                size={15}
                strokeWidth={1.8}
              />
            </div>

            <button
              type="button"
              className="profile-upload"
              onClick={() =>
                toast(
                  'Profile picture upload will be connected to the backend later.'
                )
              }
            >
              <User
                size={29}
                strokeWidth={1.6}
              />

              <strong>
                Upload Photo
              </strong>

              <small>
                JPG, PNG (Max 2MB)
              </small>
            </button>
          </div>

          <div className="settings-side-card">
            <div className="settings-side-card-header">
              <span>
                Password
              </span>

              <ArrowRight
                size={15}
                strokeWidth={1.8}
              />
            </div>

            <button
              type="button"
              className="side-action-button"
              onClick={() =>
                navigate(
                  '/settings/account'
                )
              }
            >
              <Lock
                size={17}
                strokeWidth={1.8}
              />

              <span>
                Change Password
              </span>

              <ArrowRight
                size={16}
                strokeWidth={1.8}
              />
            </button>
          </div>

          <div className="settings-side-card support-card">
            <div className="settings-side-card-header">
              <span>
                Help & Support
              </span>

              <ArrowRight
                size={15}
                strokeWidth={1.8}
              />
            </div>

            <button
              type="button"
              className="side-action-button"
              onClick={() =>
                navigate(
                  '/settings/help'
                )
              }
            >
              <HelpCircle
                size={17}
                strokeWidth={1.8}
              />

              <span>
                Contact Support
              </span>

              <ArrowRight
                size={16}
                strokeWidth={1.8}
              />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Settings;