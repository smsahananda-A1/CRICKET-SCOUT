import React, { useState } from "react";
import axios from "axios";

import ReelsPage from "./ReelsPage";
import ProfilePage from "./ProfilePage";
import PublicHomePage from "./PublicHomePage";
import UploadReelPage from "./UploadReelPage";

const API_URL = "http://127.0.0.1:8000";

function App() {
  // =========================================================
  // PAGE
  // =========================================================
  const [page, setPage] = useState("home");

  // =========================================================
  // PLAYER LOGIN
  // =========================================================
  const [playerLoginData, setPlayerLoginData] = useState({
    email: "",
    password: "",
  });

  // =========================================================
  // COACH LOGIN
  // =========================================================
  const [coachLoginData, setCoachLoginData] = useState({
    email: "",
    password: "",
  });

  // =========================================================
  // PLAYER REGISTER
  // =========================================================
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    age: "",
    location: "",
    playing_role: "",
    batting_style: "",
    bowling_style: "",
    bio: "",
  });

  // =========================================================
  // COACH REGISTER
  // =========================================================
  const [coachRegisterData, setCoachRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    academy: "",
    experience: "",
  });

  // =========================================================
  // LOGGED-IN USER DATA
  // =========================================================
  const [player, setPlayer] = useState(
    JSON.parse(localStorage.getItem("player") || "null")
  );

  const [coach, setCoach] = useState(
    JSON.parse(localStorage.getItem("coach") || "null")
  );
  // =========================================================
// REELS / PROFILE
// =========================================================
const [selectedPlayer, setSelectedPlayer] = useState(null);

  // =========================================================
  // COMMON STATE
  // =========================================================
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // =========================================================
  // PLAYER LOGIN
  // =========================================================
  const handlePlayerLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await axios.post(
        `${API_URL}/api/players/login`,
        playerLoginData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = response.data;

      localStorage.setItem("player_token", data.token);
      localStorage.setItem("player", JSON.stringify(data.player));

      // Remove coach session if any
      localStorage.removeItem("coach_token");
      localStorage.removeItem("coach");

      setPlayer(data.player);
      setCoach(null);

      setMessage("Player login successful!");

      setPage("reels");
    } catch (error) {
      console.error(error);

      if (error.response?.data?.detail) {
        setMessage(error.response.data.detail);
      } else {
        setMessage("Player login failed. Please check the backend.");
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // COACH LOGIN
  // =========================================================
  const handleCoachLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await axios.post(
        `${API_URL}/api/coach-portal/login`,
        coachLoginData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = response.data;

      // Coach backend returns "token"
      localStorage.setItem("coach_token", data.token);
      localStorage.setItem("coach", JSON.stringify(data.coach));

      // Remove player session if any
      localStorage.removeItem("player_token");
      localStorage.removeItem("player");

      setCoach(data.coach);
      setPlayer(null);

      setMessage("Coach login successful!");

      setPage("coach-dashboard");
    } catch (error) {
      console.error(error);

      if (error.response?.data?.detail) {
        setMessage(error.response.data.detail);
      } else {
        setMessage("Coach login failed. Please check the backend.");
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // PLAYER REGISTER
  // =========================================================
  const handleRegister = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();

      Object.entries(registerData).forEach(([key, value]) => {
        if (value !== "") {
          formData.append(key, value);
        }
      });

      const response = await axios.post(
        `${API_URL}/api/players/register`,
        formData
      );

      console.log("Player registration response:", response.data);

      setMessage("Player registration successful! Please login.");

      setPlayerLoginData({
        email: registerData.email,
        password: registerData.password,
      });

      setPage("player-login");
    } catch (error) {
      console.error(error);

      if (error.response?.data?.detail) {
        setMessage(error.response.data.detail);
      } else {
        setMessage("Player registration failed. Please check the backend.");
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // COACH REGISTER
  // =========================================================
  const handleCoachRegister = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await axios.post(
        `${API_URL}/api/coaches/register`,
        coachRegisterData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Coach registration response:", response.data);

      setMessage("Coach registration successful! Please login.");

      setCoachLoginData({
        email: coachRegisterData.email,
        password: coachRegisterData.password,
      });

      setPage("coach-login");
    } catch (error) {
      console.error(error);

      if (error.response?.data?.detail) {
        setMessage(error.response.data.detail);
      } else {
        setMessage("Coach registration failed. Please check the backend.");
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // PLAYER LOGOUT
  // =========================================================
  const handlePlayerLogout = () => {
    localStorage.removeItem("player_token");
    localStorage.removeItem("player");

    setPlayer(null);
    setPage("home");
    setMessage("");
  };

  // =========================================================
  // COACH LOGOUT
  // =========================================================
  const handleCoachLogout = () => {
    localStorage.removeItem("coach_token");
    localStorage.removeItem("coach");

    setCoach(null);
    setPage("home");
    setMessage("");
  };

  // =========================================================
  // NAVIGATION
  // =========================================================
  const goHome = () => {
    setMessage("");
    setPage("home");
  };

  const goLogin = () => {
    setMessage("");
    setPage("login-choice");
  };

  const goPlayerLogin = () => {
    setMessage("");
    setPage("player-login");
  };

  const goCoachLogin = () => {
    setMessage("");
    setPage("coach-login");
  };

  const goRegister = () => {
    setMessage("");
    setPage("register");
  };

  const goCoachRegister = () => {
    setMessage("");
    setPage("coach-register");
  };
  const goReels = () => {
  setMessage("");
  setPage("reels");
};

const goProfile = (selected = null) => {
  setMessage("");
  setSelectedPlayer(selected || player);
  setPage("profile");
};

  // =========================================================
  // HOME PAGE
  // =========================================================
  const HomePage = () => {
    return (
      <div className="app">
        <nav className="navbar">
          <div className="logo" onClick={goHome}>
            Cricket<span>Talent</span>
          </div>

          <div className="nav-links">
            <button onClick={goHome}>Home</button>

            <button onClick={() => setPage("explore")}>
              Explore
            </button>

            <button onClick={() => setPage("players")}>
              Players
            </button>

            <button onClick={() => setPage("coaches")}>
              Coaches
            </button>

            {!player && !coach && (
              <button onClick={goLogin}>
                Login
              </button>
            )}

            {player && (
              <button onClick={() => setPage("player-dashboard")}>
                Dashboard
              </button>
            )}

            {coach && (
              <button onClick={() => setPage("coach-dashboard")}>
                Dashboard
              </button>
            )}
          </div>
        </nav>

        <main className="hero">
          <div className="hero-content">
            <p className="badge">
              AI-POWERED CRICKET PLATFORM
            </p>

            <h1>
              Discover Cricket
              <br />
              <span>Talent.</span>
            </h1>

            <p className="description">
              Upload cricket performance videos, get AI-powered
              analysis, track your skills and connect with coaches
              and scouts.
            </p>

            <div className="hero-buttons">
              <button
                className="primary-btn"
                onClick={goRegister}
              >
                Get Started
              </button>

              <button
                className="secondary-btn"
                onClick={() => setPage("players")}
              >
                Explore Players
              </button>
            </div>
          </div>

          <div className="hero-card">
            <div className="card-header">
              <span>AI PERFORMANCE</span>
              <span className="live">● LIVE</span>
            </div>

            <div className="score">
              87<span>/100</span>
            </div>

            <p>Overall Performance Score</p>

            <div className="metrics">
              <div>
                <strong>91</strong>
                <span>Batting</span>
              </div>

              <div>
                <strong>84</strong>
                <span>Technique</span>
              </div>

              <div>
                <strong>86</strong>
                <span>Balance</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  };

  // =========================================================
  // LOGIN CHOICE PAGE
  // =========================================================
  const LoginChoicePage = () => {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Welcome Back</h1>

          <p className="auth-subtitle">
            Choose your account type to continue
          </p>

          {message && (
            <div className="auth-message">
              {message}
            </div>
          )}

          <button
            className="auth-btn"
            onClick={goPlayerLogin}
          >
            👤 Player Login
          </button>

          <button
            className="auth-btn"
            onClick={goCoachLogin}
            style={{ marginTop: "12px" }}
          >
            🧑‍🏫 Coach Login
          </button>

          <button
            className="back-btn"
            onClick={goHome}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    );
  };

  // =========================================================
  // PLAYER LOGIN PAGE
  // =========================================================
  const PlayerLoginPage = () => {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Player Login</h1>

          <p className="auth-subtitle">
            Login to your Cricket Talent player account
          </p>

          {message && (
            <div className="auth-message">
              {message}
            </div>
          )}

          <form onSubmit={handlePlayerLogin}>
            <label>Email</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={playerLoginData.email}
              onChange={(e) =>
                setPlayerLoginData({
                  ...playerLoginData,
                  email: e.target.value,
                })
              }
              required
            />

            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={playerLoginData.password}
              onChange={(e) =>
                setPlayerLoginData({
                  ...playerLoginData,
                  password: e.target.value,
                })
              }
              required
            />

            <button
              className="auth-btn"
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login as Player"}
            </button>
          </form>

          <p className="auth-switch">
            Don't have a player account?{" "}
            <button onClick={goRegister}>
              Create Player Account
            </button>
          </p>

          <p className="auth-switch">
            Are you a coach?{" "}
            <button onClick={goCoachLogin}>
              Coach Login
            </button>
          </p>

          <button
            className="back-btn"
            onClick={goLogin}
          >
            ← Choose Account Type
          </button>
        </div>
      </div>
    );
  };

  // =========================================================
  // COACH LOGIN PAGE
  // =========================================================
  const CoachLoginPage = () => {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Coach Login</h1>

          <p className="auth-subtitle">
            Login to your Cricket Talent coach account
          </p>

          {message && (
            <div className="auth-message">
              {message}
            </div>
          )}

          <form onSubmit={handleCoachLogin}>
            <label>Email</label>

            <input
              type="email"
              placeholder="Enter your coach email"
              value={coachLoginData.email}
              onChange={(e) =>
                setCoachLoginData({
                  ...coachLoginData,
                  email: e.target.value,
                })
              }
              required
            />

            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={coachLoginData.password}
              onChange={(e) =>
                setCoachLoginData({
                  ...coachLoginData,
                  password: e.target.value,
                })
              }
              required
            />

            <button
              className="auth-btn"
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login as Coach"}
            </button>
          </form>

          <p className="auth-switch">
            Don't have a coach account?{" "}
            <button onClick={goCoachRegister}>
              Register as Coach
            </button>
          </p>

          <p className="auth-switch">
            Are you a player?{" "}
            <button onClick={goPlayerLogin}>
              Player Login
            </button>
          </p>

          <button
            className="back-btn"
            onClick={goLogin}
          >
            ← Choose Account Type
          </button>
        </div>
      </div>
    );
  };

  // =========================================================
  // PLAYER REGISTER PAGE
  // =========================================================
  const RegisterPage = () => {
    return (
      <div className="auth-page">
        <div className="auth-card register-card">
          <h1>Create Player Account</h1>

          <p className="auth-subtitle">
            Join Cricket Talent and showcase your skills
          </p>

          {message && (
            <div className="auth-message">
              {message}
            </div>
          )}

          <form onSubmit={handleRegister}>
            <label>Full Name *</label>

            <input
              type="text"
              placeholder="Enter your full name"
              value={registerData.name}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  name: e.target.value,
                })
              }
              required
            />

            <label>Email *</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={registerData.email}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  email: e.target.value,
                })
              }
              required
            />

            <label>Password *</label>

            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={registerData.password}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  password: e.target.value,
                })
              }
              minLength={6}
              required
            />

            <label>Phone</label>

            <input
              type="text"
              placeholder="Phone number"
              value={registerData.phone}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  phone: e.target.value,
                })
              }
            />

            <label>Age</label>

            <input
              type="number"
              placeholder="Age"
              value={registerData.age}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  age: e.target.value,
                })
              }
            />

            <label>Location</label>

            <input
              type="text"
              placeholder="City"
              value={registerData.location}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  location: e.target.value,
                })
              }
            />

            <label>Playing Role</label>

            <select
              value={registerData.playing_role}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  playing_role: e.target.value,
                })
              }
            >
              <option value="">Select role</option>
              <option value="Batsman">Batsman</option>
              <option value="Bowler">Bowler</option>
              <option value="All-Rounder">All-Rounder</option>
              <option value="Wicket-Keeper">
                Wicket-Keeper
              </option>
            </select>

            <label>Batting Style</label>

            <select
              value={registerData.batting_style}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  batting_style: e.target.value,
                })
              }
            >
              <option value="">
                Select batting style
              </option>
              <option value="Right Handed">
                Right Handed
              </option>
              <option value="Left Handed">
                Left Handed
              </option>
            </select>

            <label>Bowling Style</label>

            <input
              type="text"
              placeholder="Example: Right-arm fast"
              value={registerData.bowling_style}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  bowling_style: e.target.value,
                })
              }
            />

            <label>Bio</label>

            <textarea
              placeholder="Tell us about your cricket experience"
              value={registerData.bio}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  bio: e.target.value,
                })
              }
            />

            <button
              className="auth-btn"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Creating Account..."
                : "Create Player Account"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <button onClick={goPlayerLogin}>
              Player Login
            </button>
          </p>

          <button
            className="back-btn"
            onClick={goHome}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    );
  };

  // =========================================================
  // COACH REGISTER PAGE
  // =========================================================
  const CoachRegisterPage = () => {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Register as Coach</h1>

          <p className="auth-subtitle">
            Create your Cricket Talent coach account
          </p>

          {message && (
            <div className="auth-message">
              {message}
            </div>
          )}

          <form onSubmit={handleCoachRegister}>
            <label>Full Name *</label>

            <input
              type="text"
              placeholder="Enter your full name"
              value={coachRegisterData.name}
              onChange={(e) =>
                setCoachRegisterData({
                  ...coachRegisterData,
                  name: e.target.value,
                })
              }
              required
            />

            <label>Email *</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={coachRegisterData.email}
              onChange={(e) =>
                setCoachRegisterData({
                  ...coachRegisterData,
                  email: e.target.value,
                })
              }
              required
            />

            <label>Password *</label>

            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={coachRegisterData.password}
              onChange={(e) =>
                setCoachRegisterData({
                  ...coachRegisterData,
                  password: e.target.value,
                })
              }
              minLength={6}
              required
            />

            <label>Phone</label>

            <input
              type="text"
              placeholder="Phone number"
              value={coachRegisterData.phone}
              onChange={(e) =>
                setCoachRegisterData({
                  ...coachRegisterData,
                  phone: e.target.value,
                })
              }
            />

            <label>Academy</label>

            <input
              type="text"
              placeholder="Academy / Club name"
              value={coachRegisterData.academy}
              onChange={(e) =>
                setCoachRegisterData({
                  ...coachRegisterData,
                  academy: e.target.value,
                })
              }
            />

            <label>Experience</label>

            <input
              type="text"
              placeholder="Example: 8 years"
              value={coachRegisterData.experience}
              onChange={(e) =>
                setCoachRegisterData({
                  ...coachRegisterData,
                  experience: e.target.value,
                })
              }
            />

            <button
              className="auth-btn"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Creating Account..."
                : "Register as Coach"}
            </button>
          </form>

          <p className="auth-switch">
            Already have a coach account?{" "}
            <button onClick={goCoachLogin}>
              Coach Login
            </button>
          </p>

          <button
            className="back-btn"
            onClick={goHome}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    );
  };

  // =========================================================
  // SIMPLE PAGES
  // =========================================================
  const SimplePage = ({ title, description }) => {
    return (
      <div className="simple-page">
        <nav className="navbar">
          <div className="logo" onClick={goHome}>
            Cricket<span>Talent</span>
          </div>

          <div className="nav-links">
            <button onClick={goHome}>Home</button>

            <button onClick={() => setPage("explore")}>
              Explore
            </button>

            <button onClick={() => setPage("players")}>
              Players
            </button>

            <button onClick={() => setPage("coaches")}>
              Coaches
            </button>

            <button onClick={goLogin}>
              Login
            </button>
          </div>
        </nav>

        <div className="simple-content">
          <h1>{title}</h1>

          <p>{description}</p>

          <button
            className="primary-btn"
            onClick={goHome}
          >
            ← Back Home
          </button>
        </div>
      </div>
    );
  };

  // =========================================================
  // PLAYER DASHBOARD
  // =========================================================
  const PlayerDashboard = () => {
    return (
      <div className="simple-page">
        <nav className="navbar">
          <div className="logo" onClick={goHome}>
            Cricket<span>Talent</span>
          </div>

          <div className="nav-links">
            <button onClick={goHome}>
              Home
            </button>

            <button onClick={handlePlayerLogout}>
              Logout
            </button>
          </div>
        </nav>

        <div className="simple-content">
          <p className="badge">
            PLAYER DASHBOARD
          </p>

          <h1>
            Welcome,{" "}
            <span>
              {player?.name || "Player"}
            </span>
          </h1>

          <p>
            Your player account is connected to
            the Cricket Talent backend.
          </p>

          <div className="dashboard-card">
            <h2>Player Profile</h2>

            <p>
              <strong>Player ID:</strong>{" "}
              {player?.player_id || "Loading..."}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {player?.email || "Loading..."}
            </p>

            <p>
              <strong>Role:</strong>{" "}
              {player?.playing_role ||
                "Not specified"}
            </p>

            <p>
              <strong>Location:</strong>{" "}
              {player?.location ||
                "Not specified"}
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={handlePlayerLogout}
          >
            Logout
          </button>
        </div>
      </div>
    );
  };

  // =========================================================
  // COACH DASHBOARD
  // =========================================================
  const CoachDashboard = () => {
    return (
      <div className="simple-page">
        <nav className="navbar">
          <div className="logo" onClick={goHome}>
            Cricket<span>Talent</span>
          </div>

          <div className="nav-links">
            <button onClick={goHome}>
              Home
            </button>

            <button onClick={handleCoachLogout}>
              Logout
            </button>
          </div>
        </nav>

        <div className="simple-content">
          <p className="badge">
            COACH DASHBOARD
          </p>

          <h1>
            Welcome,{" "}
            <span>
              {coach?.name || "Coach"}
            </span>
          </h1>

          <p>
            Your coach account is connected to
            the Cricket Talent backend.
          </p>

          <div className="dashboard-card">
            <h2>Coach Profile</h2>

            <p>
              <strong>Coach ID:</strong>{" "}
              {coach?.coach_id || "Loading..."}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {coach?.email || "Loading..."}
            </p>

            <p>
              <strong>Academy:</strong>{" "}
              {coach?.academy ||
                "Not specified"}
            </p>

            <p>
              <strong>Name:</strong>{" "}
              {coach?.name ||
                "Not specified"}
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={handleCoachLogout}
          >
            Logout
          </button>
        </div>
      </div>
    );
  };


// =========================================================
// PAGE ROUTING
// =========================================================

// Login choice
if (page === "login-choice") {
  return LoginChoicePage();
}

// Player login
if (page === "player-login") {
  return PlayerLoginPage();
}

// Coach login
if (page === "coach-login") {
  return CoachLoginPage();
}

// Player registration
if (page === "register") {
  return RegisterPage();
}

// Coach registration
if (page === "coach-register") {
  return CoachRegisterPage();
}

// Player dashboard
if (page === "player-dashboard") {
  return player
    ? PlayerDashboard()
    : PlayerLoginPage();
}
// Cricket Reels Feed
if (page === "reels") {
  return (
    <ReelsPage
      player={player}
      coach={coach}
      onBack={() => setPage("player-dashboard")}
      onProfile={goProfile}
    />
  );
}
/// Player profile
if (page === "profile") {
  return (selectedPlayer || player) ? (
    <ProfilePage
      player={player}
      coach={coach}
      selectedPlayer={selectedPlayer || player}
      onBack={() => setPage("home")}
      onReels={goReels}
      onLogout={handlePlayerLogout}
    />
  ) : (
    PlayerLoginPage()
  );
}
// Coach dashboard
if (page === "coach-dashboard") {
  return coach
    ? CoachDashboard()
    : CoachLoginPage();
}

// Explore page
if (page === "explore") {
  return (
    <SimplePage
      title="Explore Cricket"
      description="The cricket video and talent discovery feed will appear here."
    />
  );
}

// Players page
if (page === "players") {
  return (
    <SimplePage
      title="Discover Players"
      description="Player discovery and AI performance profiles will appear here."
    />
  );
}

// Coaches page
if (page === "coaches") {
  return (
    <SimplePage
      title="Find Coaches"
      description="Coach and scout discovery will appear here."
    />
  );
}

// Public Homepage
if (page === "home") {
  return (
    <PublicHomePage
      player={player}
      coach={coach}
      onLogin={goLogin}
      onRegister={goRegister}
      onUpload={() => setPage("upload")}
      onMyProfile={() => goProfile(player)}
      onCoachDashboard={() => setPage("coach-dashboard")}
      onViewPlayer={goProfile}
      onViewCoach={() => setPage("coaches")}
    />
  );
}

// Upload Cricket Reel
if (page === "upload") {
  return player ? (
    <UploadReelPage
      player={player}
      onBack={() => setPage("home")}
      onUploadSuccess={() => setPage("home")}
    />
  ) : (
    PlayerLoginPage()
  );
}

return HomePage();
}

export default App;