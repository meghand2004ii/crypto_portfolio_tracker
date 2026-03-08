import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateUserProfile } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCurrency } from "../context/CurrencyContext";
import { useTheme } from "../context/ThemeContext";

const PREF_KEYS = {
  timezone: "pref_timezone",
  defaultTab: "pref_default_tab",
  autoRefresh: "pref_auto_refresh"
};

const SettingsPage = () => {
  const { token, user, updateUser, logout } = useAuth();
  const { currency, setCurrency } = useCurrency();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [username, setUsername] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState(currency);
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [defaultTab, setDefaultTab] = useState("home");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [prefsMessage, setPrefsMessage] = useState("");
  const [error, setError] = useState("");

  const themeToggleLabel = useMemo(
    () => (theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme"),
    [theme]
  );

  useEffect(() => {
    setUsername(user?.name || "");
  }, [user?.name]);

  useEffect(() => {
    setTimezone(localStorage.getItem(PREF_KEYS.timezone) || "Asia/Kolkata");
    setDefaultTab(localStorage.getItem(PREF_KEYS.defaultTab) || "home");
    setAutoRefresh((localStorage.getItem(PREF_KEYS.autoRefresh) || "true") === "true");
  }, []);

  useEffect(() => {
    setSelectedCurrency(currency);
  }, [currency]);

  const handleSaveProfile = async () => {
    setError("");
    setProfileMessage("");

    const nextUsername = username.trim();
    if (!nextUsername) {
      setError("Username cannot be empty.");
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    const payload = { name: nextUsername };
    if (newPassword) {
      payload.currentPassword = currentPassword;
      payload.newPassword = newPassword;
    }

    try {
      setSavingProfile(true);
      const data = await updateUserProfile(token, payload);
      if (data.user) {
        updateUser(data.user);
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setProfileMessage("Profile updated successfully.");
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/login");
        return;
      }
      setError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePreferences = () => {
    setPrefsMessage("");
    setSavingPrefs(true);
    setCurrency(selectedCurrency);
    localStorage.setItem(PREF_KEYS.timezone, timezone);
    localStorage.setItem(PREF_KEYS.defaultTab, defaultTab);
    localStorage.setItem(PREF_KEYS.autoRefresh, String(autoRefresh));
    setPrefsMessage("Preferences saved.");
    setSavingPrefs(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="page settings-page">
      <section className="card settings-hero">
        <p className="eyebrow">Settings</p>
        <h2 className="section-title">Account Settings</h2>
        <p className="hero-subtitle">Manage your account details and preferences.</p>
      </section>

      {error && <p className="error-banner">{error}</p>}

      <section className="settings-grid">
        <article className="card settings-card">
          <h3 className="settings-title">Profile</h3>
          <div className="settings-form">
            <label>
              Username
              <input value={username} onChange={(event) => setUsername(event.target.value)} />
            </label>
            <label>
              Email
              <input value={user?.email || ""} disabled />
            </label>
            <label>
              Current Password
              <input
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="Required only to change password"
              />
            </label>
            <label>
              New Password
              <input
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Leave empty to keep current password"
              />
            </label>
            <label>
              Confirm New Password
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm new password"
              />
            </label>
            <div className="settings-actions">
              <button type="button" className="btn btn-primary" onClick={handleSaveProfile} disabled={savingProfile}>
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
              <button type="button" className="btn btn-danger" onClick={handleLogout}>
                Logout
              </button>
            </div>
            {profileMessage && <p className="success-copy">{profileMessage}</p>}
          </div>
        </article>

        <article className="card settings-card">
          <h3 className="settings-title">Preferences</h3>
          <div className="settings-form">
            <label>
              Currency
              <select
                value={selectedCurrency}
                onChange={(event) => {
                  const nextCurrency = event.target.value;
                  setSelectedCurrency(nextCurrency);
                  setCurrency(nextCurrency);
                }}
              >
                <option value="USD">USD ($)</option>
                <option value="INR">INR (Rs)</option>
                <option value="EUR">EUR (Euro)</option>
              </select>
            </label>
            <label>
              Timezone
              <select value={timezone} onChange={(event) => setTimezone(event.target.value)}>
                <option value="Asia/Kolkata">Asia/Kolkata</option>
                <option value="America/New_York">America/New_York</option>
                <option value="UTC">UTC</option>
              </select>
            </label>
            <label>
              Default Tab After Login
              <select value={defaultTab} onChange={(event) => setDefaultTab(event.target.value)}>
                <option value="home">Home</option>
                <option value="dashboard">Dashboard</option>
              </select>
            </label>
            <label className="switch-row">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(event) => setAutoRefresh(event.target.checked)}
              />
              <span>Enable automatic market refresh on Home tab</span>
            </label>
            <div className="settings-actions">
              <button type="button" className="btn btn-secondary" onClick={toggleTheme}>
                {themeToggleLabel}
              </button>
              <button type="button" className="btn btn-primary" onClick={handleSavePreferences} disabled={savingPrefs}>
                {savingPrefs ? "Saving..." : "Save Preferences"}
              </button>
            </div>
            {prefsMessage && <p className="success-copy">{prefsMessage}</p>}
          </div>
        </article>
      </section>
    </div>
  );
};

export default SettingsPage;
