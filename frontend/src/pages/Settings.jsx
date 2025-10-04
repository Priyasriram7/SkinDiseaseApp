import { useState, useEffect } from "react";

export default function Settings() {
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState("en");
  const [notifications, setNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Load saved settings from localStorage
    const savedDarkMode = localStorage.getItem("darkMode") === "true";
    const savedLanguage = localStorage.getItem("language") || "en";
    const savedNotifications = localStorage.getItem("notifications") !== "false";
    const savedEmailUpdates = localStorage.getItem("emailUpdates") === "true";

    setDarkMode(savedDarkMode);
    setLanguage(savedLanguage);
    setNotifications(savedNotifications);
    setEmailUpdates(savedEmailUpdates);

    // Apply dark mode to document
    if (savedDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const handleDarkModeToggle = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem("darkMode", newDarkMode.toString());
    
    if (newDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    
    setMessage("Theme updated successfully!");
    setTimeout(() => setMessage(""), 3000);
  };

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    localStorage.setItem("language", newLanguage);
    setMessage("Language updated successfully!");
    setTimeout(() => setMessage(""), 3000);
  };

  const handleNotificationToggle = () => {
    const newNotifications = !notifications;
    setNotifications(newNotifications);
    localStorage.setItem("notifications", newNotifications.toString());
    setMessage("Notification settings updated!");
    setTimeout(() => setMessage(""), 3000);
  };

  const handleEmailUpdatesToggle = () => {
    const newEmailUpdates = !emailUpdates;
    setEmailUpdates(newEmailUpdates);
    localStorage.setItem("emailUpdates", newEmailUpdates.toString());
    setMessage("Email preferences updated!");
    setTimeout(() => setMessage(""), 3000);
  };

  const languages = [
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "ta", name: "Tamil", flag: "🇮🇳" },
    { code: "hi", name: "Hindi", flag: "🇮🇳" },
    { code: "es", name: "Spanish", flag: "🇪🇸" },
    { code: "fr", name: "French", flag: "🇫🇷" },
    { code: "de", name: "German", flag: "🇩🇪" },
    { code: "zh", name: "Chinese", flag: "🇨🇳" },
    { code: "ja", name: "Japanese", flag: "🇯🇵" },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Settings</h1>
        <p className="text-gray-600">Customize your experience</p>
      </div>

      {message && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 border border-green-200 rounded-lg">
          {message}
        </div>
      )}

      <div className="space-y-6">
        {/* Appearance Settings */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <span className="text-2xl mr-3">🎨</span>
            Appearance
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <span className="text-2xl mr-3">{darkMode ? "🌙" : "☀️"}</span>
                <div>
                  <h3 className="font-medium text-gray-800">Dark Mode</h3>
                  <p className="text-sm text-gray-600">
                    Switch between light and dark themes
                  </p>
                </div>
              </div>
              <button
                onClick={handleDarkModeToggle}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  darkMode ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    darkMode ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Language Settings */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <span className="text-2xl mr-3">🌍</span>
            Language & Region
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Language
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      language === lang.code
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 hover:border-gray-300 text-gray-700"
                    }`}
                  >
                    <div className="text-lg mb-1">{lang.flag}</div>
                    <div className="text-sm font-medium">{lang.name}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <span className="text-2xl mr-3">🔔</span>
            Notifications
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <span className="text-2xl mr-3">📱</span>
                <div>
                  <h3 className="font-medium text-gray-800">Push Notifications</h3>
                  <p className="text-sm text-gray-600">
                    Receive notifications for analysis results
                  </p>
                </div>
              </div>
              <button
                onClick={handleNotificationToggle}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  notifications ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    notifications ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <span className="text-2xl mr-3">📧</span>
                <div>
                  <h3 className="font-medium text-gray-800">Email Updates</h3>
                  <p className="text-sm text-gray-600">
                    Receive email notifications and updates
                  </p>
                </div>
              </div>
              <button
                onClick={handleEmailUpdatesToggle}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  emailUpdates ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    emailUpdates ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Privacy Settings */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <span className="text-2xl mr-3">🔒</span>
            Privacy & Security
          </h2>
          
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-800 mb-2">Data Usage</h3>
              <p className="text-sm text-gray-600 mb-3">
                Your uploaded images are processed securely and are not stored permanently.
                Analysis results are kept for your reference only.
              </p>
              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                Learn more about data privacy →
              </button>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-800 mb-2">Account Security</h3>
              <p className="text-sm text-gray-600 mb-3">
                Keep your account secure with strong passwords and regular updates.
              </p>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm">
                Change Password
              </button>
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <span className="text-2xl mr-3">ℹ️</span>
            About
          </h2>
          
          <div className="space-y-3 text-sm text-gray-600">
            <p><strong>Skin Health AI</strong> - Version 1.0.0</p>
            <p>Powered by advanced machine learning algorithms for accurate skin analysis.</p>
            <p>Built with React, Node.js, and TensorFlow.</p>
            <div className="pt-3">
              <button className="text-blue-600 hover:text-blue-800 font-medium">
                Privacy Policy
              </button>
              <span className="mx-2">•</span>
              <button className="text-blue-600 hover:text-blue-800 font-medium">
                Terms of Service
              </button>
              <span className="mx-2">•</span>
              <button className="text-blue-600 hover:text-blue-800 font-medium">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
