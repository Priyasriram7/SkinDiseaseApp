import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Detection from "./Detection";
import Profile from "./Profile";
import Settings from "./Settings";

export default function Home() {
  const [activeTab, setActiveTab] = useState("home");
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [stats, setStats] = useState({ daily: [], total: 0, points: 0 });
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    
    if (!token) {
      navigate("/");
      return;
    }
    
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, [navigate]);

  const token = localStorage.getItem("token");

  const fetchStats = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/ai/weekly-stats", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setStats(data);
    } catch {}
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/ai/history", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setHistory(data.analyses || []);
    } catch {}
  };

  const runSearch = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/ai/diseases?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch {
      setSearchResults([]);
    }
  };

  // Refresh Stats when analysis events occur
  useEffect(() => {
    const handler = () => {
      fetchStats();
      fetchHistory();
    };
    window.addEventListener('analysis:updated', handler);
    return () => window.removeEventListener('analysis:updated', handler);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const renderContent = () => {
    switch (activeTab) {
      case "detection":
        return <Detection />;
      case "profile":
        return <Profile user={user} setUser={setUser} />;
      case "settings":
        return <Settings />;
      case "search":
        return (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Search Diseases</h2>
            <div className="flex space-x-3 mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for acne, skin cancer..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={runSearch}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Search
              </button>
            </div>
            <div className="space-y-4">
              {searchResults.map((d) => (
                <div key={d.key} className="bg-white p-4 rounded-lg shadow border">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">{d.name}</h3>
                  <p className="text-sm text-blue-700 mb-2"><span className="font-medium">Care:</span> {d.care}</p>
                  <p className="text-sm text-orange-700"><span className="font-medium">Warning:</span> {d.warning}</p>
                </div>
              ))}
              {searchResults.length === 0 && (
                <p className="text-gray-500">Try searching for "acne" or "skin cancer".</p>
              )}
            </div>
          </div>
        );
      case "stats":
        return (
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-800">Weekly Stats</h2>
              <button onClick={() => { fetchStats(); fetchHistory(); }} className="px-3 py-2 bg-gray-100 rounded hover:bg-gray-200 text-sm">Refresh</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg shadow border">
                <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                <div className="text-sm text-blue-700">Uploads in last 7 days</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow border">
                <div className="text-2xl font-bold text-emerald-600">{stats.points}</div>
                <div className="text-sm text-emerald-700">Healing Points</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow border">
                <div className="text-2xl font-bold text-purple-600">{history.length}</div>
                <div className="text-sm text-purple-700">Total Analyses</div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow border mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">Daily Uploads</h3>
              <div className="grid grid-cols-7 gap-2">
                {stats.daily.map((d) => (
                  <div key={d.date} className="text-center">
                    <div className="text-xs text-gray-500 mb-1">{d.date.slice(5)}</div>
                    <div className="mx-auto h-16 w-6 bg-blue-100 rounded flex items-end">
                      <div style={{ height: `${Math.min(d.count * 25, 64)}px` }} className="w-full bg-blue-500 rounded-b"></div>
                    </div>
                    <div className="text-xs text-gray-700 mt-1">{d.count}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow border">
              <h3 className="font-semibold text-gray-800 mb-3">Recent Analyses</h3>
              <div className="divide-y">
                {history.slice(0, 10).map((a, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-gray-800">{a.condition}</div>
                      <div className="text-xs text-gray-500">{new Date(a.createdAt).toLocaleString()} • {a.confidence}% • {a.severity}</div>
                    </div>
                    <div className="text-xs px-2 py-1 rounded border" title={a.care}>Info</div>
                  </div>
                ))}
                {history.length === 0 && <div className="text-gray-500 text-sm py-2">No analyses yet.</div>}
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="text-center py-12">
            <div className="max-w-4xl mx-auto mb-8 overflow-hidden rounded-2xl shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=1600&auto=format&fit=crop"
                alt="AI Skin Analysis"
                className="w-full h-64 object-cover transform transition-transform duration-500 hover:scale-[1.02]"
              />
            </div>
            <h1 className="text-4xl font-bold text-gray-800 mb-3">Welcome to Skin Health AI</h1>
            <p className="text-xl text-gray-600 mb-6">Your intelligent skin analysis companion</p>
            <blockquote className="max-w-3xl mx-auto italic text-gray-600 mb-10">
              “Healthy skin is a reflection of overall wellness.” – Dr. Murad
            </blockquote>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 ease-out">
                <div className="text-4xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold mb-2">Skin Detection</h3>
                <p className="text-gray-600">Upload an image to get AI-powered skin analysis and health insights.</p>
                <button
                  onClick={() => setActiveTab("detection")}
                  className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-transform duration-200 active:scale-[0.98]"
                >
                  Start Detection
                </button>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 ease-out">
                <div className="text-4xl mb-4">👤</div>
                <h3 className="text-xl font-semibold mb-2">Profile</h3>
                <p className="text-gray-600">Manage your account information and view your analysis history.</p>
                <button
                  onClick={() => setActiveTab("profile")}
                  className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-transform duration-200 active:scale-[0.98]"
                >
                  View Profile
                </button>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 ease-out">
                <div className="text-4xl mb-4">⚙️</div>
                <h3 className="text-xl font-semibold mb-2">Settings</h3>
                <p className="text-gray-600">Customize your experience with dark mode and language preferences.</p>
                <button
                  onClick={() => setActiveTab("settings")}
                  className="mt-4 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-transform duration-200 active:scale-[0.98]"
                >
                  Open Settings
                </button>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 ease-out">
                <div className="text-4xl mb-4">🔎</div>
                <h3 className="text-xl font-semibold mb-2">Disease Search</h3>
                <p className="text-gray-600">Look up care guidance and warnings.</p>
                <button
                  onClick={() => setActiveTab("search")}
                  className="mt-4 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-transform duration-200 active:scale-[0.98]"
                >
                  Open Search
                </button>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 ease-out">
                <div className="text-4xl mb-4">📊</div>
                <h3 className="text-xl font-semibold mb-2">Weekly Stats</h3>
                <p className="text-gray-600">Track your uploads and healing points.</p>
                <button
                  onClick={() => { setActiveTab("stats"); fetchStats(); fetchHistory(); }}
                  className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-transform duration-200 active:scale-[0.98]"
                >
                  View Stats
                </button>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white shadow-lg border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left side - Logo */}
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">Skin Health AI</h1>
            </div>
            
            {/* Center - Navigation Links */}
            <div className="hidden md:flex space-x-8">
              <button
                onClick={() => setActiveTab("home")}
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                  activeTab === "home"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Home
              </button>
              <button
                onClick={() => setActiveTab("detection")}
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                  activeTab === "detection"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Detection
              </button>
              <button
                onClick={() => setActiveTab("profile")}
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                  activeTab === "profile"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Profile
              </button>
              <button
                onClick={() => setActiveTab("settings")}
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                  activeTab === "settings"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Settings
              </button>
              <button
                onClick={() => setActiveTab("search")}
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                  activeTab === "search"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Search
              </button>
              <button
                onClick={() => { setActiveTab("stats"); fetchStats(); fetchHistory(); }}
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                  activeTab === "stats"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Stats
              </button>
            </div>
            
            {/* Right side - User Avatar + Logout */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:block">
                  {user?.name || "User"}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-3 py-1 rounded-md text-sm hover:bg-red-600 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
        
        {/* Mobile Navigation */}
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-50">
            <button
              onClick={() => setActiveTab("home")}
              className={`block px-3 py-2 rounded-md text-base font-medium w-full text-left ${
                activeTab === "home"
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setActiveTab("detection")}
              className={`block px-3 py-2 rounded-md text-base font-medium w-full text-left ${
                activeTab === "detection"
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Detection
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`block px-3 py-2 rounded-md text-base font-medium w-full text-left ${
                activeTab === "profile"
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Profile
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`block px-3 py-2 rounded-md text-base font-medium w-full text-left ${
                activeTab === "settings"
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Settings
            </button>
          </div>
        </div>
      </nav>
      
      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {renderContent()}
      </main>
    </div>
  );
}
