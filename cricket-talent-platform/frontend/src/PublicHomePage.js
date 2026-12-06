
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

function getList(response) {
  const data = response?.data?.data ?? response?.data;
  return Array.isArray(data) ? data : [];
}

function PublicHomePage({
  player,
  coach,
  onLogin,
  onRegister,
  onUpload,
  onMyProfile,
  onCoachDashboard,
  onViewPlayer,
  onViewCoach,
}) {
  const [videos, setVideos] = useState([]);
  const [players, setPlayers] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadHomepageData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadHomepageData = async () => {
    setRefreshing(true);
    setError("");

    const results = await Promise.allSettled([
      axios.get(`${API_URL}/api/videos`),
      axios.get(`${API_URL}/api/players`),
      axios.get(`${API_URL}/api/coaches`),
    ]);

    if (results[0].status === "fulfilled") {
      setVideos(getList(results[0].value));
    } else {
      console.error("Could not load reels:", results[0].reason);
      setError(
        "Could not load cricket reels. Please check that the backend is running."
      );
    }

    if (results[1].status === "fulfilled") {
      setPlayers(getList(results[1].value));
    } else {
      console.error("Could not load players:", results[1].reason);
    }

    if (results[2].status === "fulfilled") {
      setCoaches(getList(results[2].value));
    } else {
      console.error("Could not load coaches:", results[2].reason);
    }

    setLoading(false);
    setRefreshing(false);
  };

  const playerMap = useMemo(() => {
    const map = {};

    players.forEach((item) => {
      map[String(item.id)] = item;
    });

    return map;
  }, [players]);

  const topPlayers = useMemo(() => {
    return [...players]
      .sort(
        (a, b) =>
          Number(b.overall_score || 0) -
          Number(a.overall_score || 0)
      )
      .slice(0, 6);
  }, [players]);

  const featuredCoaches = useMemo(() => {
    return [...coaches]
      .sort(
        (a, b) =>
          Number(b.experience || 0) -
          Number(a.experience || 0)
      )
      .slice(0, 6);
  }, [coaches]);

  const searchTerm = search.trim().toLowerCase();

  const filteredPlayers = useMemo(() => {
    if (!searchTerm) return [];

    return players.filter((item) =>
      [
        item.name,
        item.player_id,
        item.location,
        item.playing_role,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(searchTerm)
        )
    );
  }, [players, searchTerm]);

  const filteredCoaches = useMemo(() => {
    if (!searchTerm) return [];

    return coaches.filter((item) =>
      [
        item.name,
        item.coach_id,
        item.academy,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(searchTerm)
        )
    );
  }, [coaches, searchTerm]);

  const getVideoUrl = (video) => {
    if (video.video_url) {
      if (video.video_url.startsWith("http")) {
        return video.video_url;
      }

      return `${API_URL}${video.video_url}`;
    }

    if (video.filename) {
      return `${API_URL}/api/videos/${encodeURIComponent(
        video.filename
      )}/stream`;
    }

    return "";
  };

  const getVideoPlayer = (video) => {
    return (
      video.player ||
      playerMap[String(video.player_id)] ||
      null
    );
  };

  const getVideoPlayerName = (video) => {
    return (
      video.player?.name ||
      video.player_name ||
      playerMap[String(video.player_id)]?.name ||
      "Cricket Player"
    );
  };

  const handleUpload = () => {
    if (player) {
      onUpload?.();
    } else {
      onLogin?.();
    }
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="public-home">

      <style>{`
        .public-home {
          min-height: 100vh;
          color: #ffffff;
          background:
            radial-gradient(
              circle at 80% 30%,
              rgba(0, 255, 140, 0.08),
              transparent 32%
            ),
            radial-gradient(
              circle at 20% 80%,
              rgba(0, 100, 255, 0.05),
              transparent 30%
            ),
            #050505;
          font-family:
            Inter,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        .public-home * {
          box-sizing: border-box;
        }

        .public-home button,
        .public-home input {
          font-family: inherit;
        }

        .public-home button {
          cursor: pointer;
        }

        /* NAVBAR */

        .public-navbar {
          min-height: 82px;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 14px 7%;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(5, 5, 5, 0.88);
          backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 20;
        }

        .public-logo {
          color: #ffffff;
          font-size: 25px;
          font-weight: 800;
          letter-spacing: -1px;
          white-space: nowrap;
          cursor: pointer;
        }

        .public-logo span {
          color: #12dc7d;
        }

        .public-nav-links {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 25px;
          flex-wrap: wrap;
        }

        .public-nav-links button {
          padding: 8px 0;
          border: none;
          background: transparent;
          color: #a8a8a8;
          font-size: 14px;
          font-weight: 500;
          transition:
            color 0.2s ease,
            transform 0.2s ease;
        }

        .public-nav-links button:hover {
          color: #12dc7d;
          transform: translateY(-1px);
        }

        .public-nav-links .public-nav-cta {
          padding: 11px 17px;
          border: 1px solid #12dc7d;
          border-radius: 8px;
          background: #12dc7d;
          color: #03150c;
          font-weight: 800;
        }

        .public-nav-links .public-nav-cta:hover {
          color: #03150c;
          box-shadow: 0 10px 30px rgba(18, 220, 125, 0.18);
          transform: translateY(-2px);
        }

        /* HERO */

        .public-hero {
          min-height: 590px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 65px;
          padding: 70px 7% 85px;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(
              circle at 80% 30%,
              rgba(0, 255, 140, 0.08),
              transparent 32%
            ),
            radial-gradient(
              circle at 20% 80%,
              rgba(0, 100, 255, 0.05),
              transparent 30%
            ),
            #050505;
        }

        .public-hero::before {
          content: "";
          position: absolute;
          width: 550px;
          height: 550px;
          left: -250px;
          bottom: -300px;
          background: rgba(0, 90, 255, 0.08);
          filter: blur(100px);
          border-radius: 50%;
          pointer-events: none;
        }

        .public-hero-content {
          max-width: 680px;
          position: relative;
          z-index: 2;
        }

        .public-tag {
          display: inline-flex;
          padding: 8px 15px;
          border-radius: 30px;
          border: 1px solid rgba(18, 220, 125, 0.5);
          background: rgba(18, 220, 125, 0.04);
          color: #12dc7d;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          margin-bottom: 28px;
        }

        .public-hero h1 {
          margin: 0 0 30px;
          color: #ffffff;
          font-size: clamp(58px, 7.5vw, 100px);
          line-height: 0.96;
          letter-spacing: -5px;
          font-weight: 800;
        }

        .public-hero h1 span {
          color: #12dc7d;
        }

        .public-hero-description {
          max-width: 620px;
          margin: 0 0 34px;
          color: #9b9b9b;
          font-size: 17px;
          line-height: 1.7;
        }

        .public-hero-actions {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
        }

        .public-primary-btn,
        .public-secondary-btn {
          padding: 15px 25px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 700;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease,
            background 0.2s ease;
        }

        .public-primary-btn {
          border: 1px solid #12dc7d;
          background: #12dc7d;
          color: #03150c;
        }

        .public-primary-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 35px rgba(18, 220, 125, 0.2);
        }

        .public-secondary-btn {
          border: 1px solid #26303a;
          background: transparent;
          color: #ffffff;
        }

        .public-secondary-btn:hover {
          border-color: #12dc7d;
          color: #12dc7d;
          transform: translateY(-2px);
        }

        /* HERO CARD */

        .public-hero-card {
          width: 340px;
          min-width: 340px;
          padding: 30px;
          border-radius: 22px;
          background: linear-gradient(
            145deg,
            rgba(28, 28, 28, 0.96),
            rgba(15, 15, 15, 0.96)
          );
          border: 1px solid rgba(255, 255, 255, 0.09);
          box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
          position: relative;
          z-index: 2;
        }

        .public-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #8d8d8d;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          margin-bottom: 35px;
        }

        .public-live-dot {
          color: #12dc7d;
        }

        .public-hero-card h2 {
          color: #ffffff;
          font-size: 21px;
          margin: 0 0 12px;
        }

        .public-hero-card > p {
          color: #888888;
          font-size: 14px;
          line-height: 1.65;
          margin: 0 0 28px;
        }

        .public-hero-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }

        .public-hero-stat {
          padding: 15px 7px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.025);
          text-align: center;
        }

        .public-hero-stat strong {
          display: block;
          color: #12dc7d;
          font-size: 21px;
          margin-bottom: 5px;
        }

        .public-hero-stat span {
          display: block;
          color: #777777;
          font-size: 11px;
        }

        /* SECTION LAYOUT */

        .public-section {
          max-width: 1280px;
          margin: 0 auto;
          padding: 58px 7%;
          scroll-margin-top: 95px;
        }

        .public-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 25px;
        }

        .public-section-heading h2,
        .public-search-box h2 {
          margin: 0 0 8px;
          color: #ffffff;
          font-size: 27px;
          letter-spacing: -0.7px;
        }

        .public-section-description {
          margin: 0;
          color: #858585;
          font-size: 14px;
          line-height: 1.6;
        }

        .public-small-btn {
          padding: 10px 15px;
          border: 1px solid #26303a;
          border-radius: 8px;
          background: transparent;
          color: #c2c2c2;
          font-size: 13px;
          font-weight: 600;
        }

        .public-small-btn:hover {
          border-color: #12dc7d;
          color: #12dc7d;
        }

        /* REELS */

        .public-reel-grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fill,
            minmax(220px, 1fr)
          );
          gap: 20px;
        }

        .public-reel-card,
        .public-person-card {
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 15px;
          background: linear-gradient(145deg, #151515, #0d0d0d);
          transition:
            transform 0.2s ease,
            border-color 0.2s ease;
        }

        .public-reel-card:hover,
        .public-person-card:hover {
          transform: translateY(-3px);
          border-color: rgba(18, 220, 125, 0.35);
        }

        .public-reel-video {
          display: block;
          width: 100%;
          height: 330px;
          object-fit: cover;
          background: #000000;
        }

        .public-reel-info {
          padding: 16px;
        }

        .public-reel-player {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 10px;
        }

        .public-mini-avatar {
          width: 34px;
          height: 34px;
          flex: 0 0 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(18, 220, 125, 0.35);
          border-radius: 50%;
          background: rgba(18, 220, 125, 0.08);
          color: #12dc7d;
          font-weight: 800;
        }

        .public-reel-info strong {
          color: #eeeeee;
          font-size: 14px;
        }

        .public-reel-type {
          margin: 5px 0 0;
          color: #858585;
          font-size: 12px;
        }

        .public-reel-view-btn {
          width: 100%;
          margin-top: 13px;
          padding: 9px 12px;
          border: 1px solid #26303a;
          border-radius: 7px;
          background: transparent;
          color: #bcbcbc;
          font-size: 12px;
          font-weight: 600;
        }

        .public-reel-view-btn:hover {
          border-color: #12dc7d;
          color: #12dc7d;
        }

        /* PLAYER AND COACH CARDS */

        .public-person-grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fill,
            minmax(190px, 1fr)
          );
          gap: 17px;
        }

        .public-person-card {
          padding: 21px;
        }

        .public-person-avatar {
          width: 58px;
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 15px;
          border: 1px solid rgba(18, 220, 125, 0.35);
          border-radius: 50%;
          background: rgba(18, 220, 125, 0.08);
          color: #12dc7d;
          font-size: 23px;
          font-weight: 800;
        }

        .public-person-card h3 {
          margin: 0 0 8px;
          color: #ffffff;
          font-size: 17px;
        }

        .public-person-card p {
          min-height: 20px;
          margin: 5px 0;
          color: #858585;
          font-size: 12px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .public-person-card .public-score-text {
          color: #12dc7d;
        }

        .public-person-card button {
          width: 100%;
          margin-top: 13px;
          padding: 10px;
          border: 1px solid rgba(18, 220, 125, 0.55);
          border-radius: 7px;
          background: rgba(18, 220, 125, 0.04);
          color: #12dc7d;
          font-size: 12px;
          font-weight: 700;
          transition:
            background 0.2s ease,
            color 0.2s ease;
        }

        .public-person-card button:hover {
          background: #12dc7d;
          color: #03150c;
        }

        /* SEARCH */

        .public-search-box {
          padding: 30px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 18px;
          background: linear-gradient(
            145deg,
            rgba(24, 24, 24, 0.96),
            rgba(12, 12, 12, 0.96)
          );
          box-shadow: 0 25px 70px rgba(0, 0, 0, 0.25);
        }

        .public-search-input {
          width: 100%;
          margin: 18px 0 22px;
          padding: 15px 17px;
          border: 1px solid #292929;
          border-radius: 8px;
          outline: none;
          background: #090909;
          color: #ffffff;
          font-size: 14px;
          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .public-search-input::placeholder {
          color: #555555;
        }

        .public-search-input:focus {
          border-color: #12dc7d;
          box-shadow: 0 0 0 3px rgba(18, 220, 125, 0.08);
        }

        .public-search-results h3 {
          margin: 23px 0 13px;
          color: #eeeeee;
          font-size: 17px;
        }

        /* EMPTY MESSAGE */

        .public-empty-message {
          padding: 28px;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.025);
          color: #858585;
          text-align: center;
          font-size: 14px;
        }

        /* FOOTER */

        .public-footer {
          padding: 28px 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(5, 5, 5, 0.9);
          color: #777777;
          text-align: center;
          font-size: 13px;
        }

        /* RESPONSIVE */

        @media (max-width: 900px) {
          .public-navbar {
            padding: 15px 5%;
          }

          .public-nav-links {
            gap: 15px;
          }

          .public-hero {
            flex-direction: column;
            align-items: flex-start;
            padding: 60px 7%;
          }

          .public-hero-card {
            width: 100%;
            max-width: 400px;
            min-width: 0;
            align-self: center;
          }
        }

        @media (max-width: 650px) {
          .public-navbar {
            align-items: center;
            flex-direction: column;
            gap: 14px;
          }

          .public-nav-links {
            width: 100%;
            justify-content: center;
            gap: 13px;
          }

          .public-nav-links button {
            font-size: 12px;
          }

          .public-hero {
            padding: 48px 6%;
          }

          .public-hero h1 {
            font-size: 55px;
            letter-spacing: -3px;
          }

          .public-hero-description {
            font-size: 15px;
          }

          .public-hero-actions {
            flex-direction: column;
          }

          .public-primary-btn,
          .public-secondary-btn {
            width: 100%;
            text-align: center;
          }

          .public-section {
            padding: 42px 6%;
          }

          .public-section-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .public-search-box {
            padding: 22px 17px;
          }

          .public-reel-grid {
            grid-template-columns: repeat(
              auto-fill,
              minmax(160px, 1fr)
            );
          }

          .public-reel-video {
            height: 270px;
          }
        }
      `}</style>

      {/* NAVIGATION */}
      <nav className="public-navbar">
        <div
          className="public-logo"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            })
          }
        >
          Cricket<span>Talent</span>
        </div>

        <div className="public-nav-links">
          <button onClick={() => scrollToSection("public-reels")}>
            Reels
          </button>

          <button onClick={() => scrollToSection("public-players")}>
            Players
          </button>

          <button onClick={() => scrollToSection("public-coaches")}>
            Coaches
          </button>

          <button onClick={() => scrollToSection("public-search")}>
            ⌕ Search
          </button>

          {player ? (
            <button onClick={onMyProfile}>
              My Profile
            </button>
          ) : coach ? (
            <button onClick={onCoachDashboard}>
              Coach Dashboard
            </button>
          ) : (
            <>
              <button onClick={onLogin}>
                Login
              </button>

              <button
                className="public-nav-cta"
                onClick={onRegister}
              >
                Join Now
              </button>
            </>
          )}

          <button
            className="public-nav-cta"
            onClick={handleUpload}
          >
            + Upload Reel
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="public-hero">
        <div className="public-hero-content">
          <span className="public-tag">
            AI-POWERED CRICKET PLATFORM
          </span>

          <h1>
            Discover Cricket
            <br />
            <span>Talent.</span>
          </h1>

          <p className="public-hero-description">
            Watch cricket performances, discover talented players,
            connect with coaches and showcase your cricket skills
            to the world.
          </p>

          <div className="public-hero-actions">
            <button
              className="public-primary-btn"
              onClick={() => scrollToSection("public-reels")}
            >
              Explore Reels
            </button>

            <button
              className="public-secondary-btn"
              onClick={onRegister}
            >
              Create Player Account
            </button>
          </div>
        </div>

        <div className="public-hero-card">
          <div className="public-card-header">
            <span>CRICKET TALENT COMMUNITY</span>
            <span className="public-live-dot">● LIVE</span>
          </div>

          <h2>Welcome to Cricket Talent</h2>

          <p>
            Share your cricket journey, discover new talent and
            connect with cricket coaches. Explore public reels
            without creating an account.
          </p>

          <div className="public-hero-stats">
            <div className="public-hero-stat">
              <strong>{videos.length}</strong>
              <span>Reels</span>
            </div>

            <div className="public-hero-stat">
              <strong>{players.length}</strong>
              <span>Players</span>
            </div>

            <div className="public-hero-stat">
              <strong>{coaches.length}</strong>
              <span>Coaches</span>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST REELS */}
      <section
        className="public-section"
        id="public-reels"
      >
        <div className="public-section-heading">
          <div>
            <h2>Latest Cricket Reels</h2>

            <p className="public-section-description">
              Watch performances uploaded by cricket players.
            </p>
          </div>

          <button
            className="public-small-btn"
            onClick={loadHomepageData}
            disabled={refreshing}
          >
            {refreshing ? "Refreshing..." : "↻ Refresh"}
          </button>
        </div>

        {loading && (
          <div className="public-empty-message">
            Loading cricket reels...
          </div>
        )}

        {!loading && error && (
          <div className="public-empty-message">
            {error}
          </div>
        )}

        {!loading && !error && videos.length === 0 && (
          <div className="public-empty-message">
            No cricket reels have been uploaded yet.
          </div>
        )}

        {!loading && videos.length > 0 && (
          <div className="public-reel-grid">
            {videos.map((video) => {
              const videoPlayer = getVideoPlayer(video);
              const videoUrl = getVideoUrl(video);

              return (
                <article
                  className="public-reel-card"
                  key={video.id}
                >
                  {videoUrl ? (
                    <video
                      className="public-reel-video"
                      src={videoUrl}
                      controls
                      preload="metadata"
                    />
                  ) : (
                    <div className="public-empty-message">
                      Video unavailable
                    </div>
                  )}

                  <div className="public-reel-info">
                    <div className="public-reel-player">
                      <div className="public-mini-avatar">
                        {getVideoPlayerName(video)
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <strong>
                          {getVideoPlayerName(video)}
                        </strong>

                        <p className="public-reel-type">
                          {video.video_type ||
                            "Cricket Performance"}
                        </p>
                      </div>
                    </div>

                    {videoPlayer && (
                      <button
                        className="public-reel-view-btn"
                        onClick={() =>
                          onViewPlayer?.(videoPlayer)
                        }
                      >
                        View Player Profile
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* FEATURED PLAYERS */}
      <section
        className="public-section"
        id="public-players"
      >
        <div className="public-section-heading">
          <div>
            <h2>Top Cricket Players</h2>

            <p className="public-section-description">
              Featured using the performance scores currently available.
            </p>
          </div>
        </div>

        {topPlayers.length === 0 ? (
          <div className="public-empty-message">
            No registered players found yet.
          </div>
        ) : (
          <div className="public-person-grid">
            {topPlayers.map((item) => (
              <article
                className="public-person-card"
                key={item.id}
              >
                <div className="public-person-avatar">
                  {(item.name || "P")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <h3>
                  {item.name || "Cricket Player"}
                </h3>

                <p>
                  {item.playing_role || "Player"}
                </p>

                <p>
                  {item.location || "Location not specified"}
                </p>

                <p>
                  Player ID: {item.player_id || "Not assigned"}
                </p>

                <p className="public-score-text">
                  Overall Score: {item.overall_score ?? 0}
                </p>

                <button
                  onClick={() => onViewPlayer?.(item)}
                >
                  View Profile
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* FEATURED COACHES */}
      <section
        className="public-section"
        id="public-coaches"
      >
        <div className="public-section-heading">
          <div>
            <h2>Featured Cricket Coaches</h2>

            <p className="public-section-description">
              Featured by coaching experience for now.
            </p>
          </div>
        </div>

        {featuredCoaches.length === 0 ? (
          <div className="public-empty-message">
            No registered coaches found yet.
          </div>
        ) : (
          <div className="public-person-grid">
            {featuredCoaches.map((item) => (
              <article
                className="public-person-card"
                key={item.id}
              >
                <div className="public-person-avatar">
                  {(item.name || "C")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <h3>
                  {item.name || "Cricket Coach"}
                </h3>

                <p>
                  {item.academy || "Independent Coach"}
                </p>

                <p>
                  Experience: {item.experience ?? 0} years
                </p>

                <button
                  onClick={() => onViewCoach?.(item)}
                >
                  View Coach
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* PLAYER AND COACH SEARCH */}
      <section
        className="public-section"
        id="public-search"
      >
        <div className="public-search-box">
          <h2>Find Players and Coaches</h2>

          <p className="public-section-description">
            Search by player name, Player ID, location, playing role,
            coach name or academy.
          </p>

          <input
            className="public-search-input"
            type="search"
            placeholder="Search players or coaches..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          {searchTerm && (
            <div className="public-search-results">
              <h3>Players</h3>

              {filteredPlayers.length === 0 ? (
                <p className="public-section-description">
                  No matching players found.
                </p>
              ) : (
                <div className="public-person-grid">
                  {filteredPlayers.map((item) => (
                    <article
                      className="public-person-card"
                      key={item.id}
                    >
                      <h3>
                        {item.name || "Cricket Player"}
                      </h3>

                      <p>
                        {item.playing_role || "Player"}
                      </p>

                      <p>
                        {item.location || "Location not specified"}
                      </p>

                      <p>
                        Player ID: {item.player_id || "Not assigned"}
                      </p>

                      <button
                        onClick={() => onViewPlayer?.(item)}
                      >
                        View Profile
                      </button>
                    </article>
                  ))}
                </div>
              )}

              <h3>Coaches</h3>

              {filteredCoaches.length === 0 ? (
                <p className="public-section-description">
                  No matching coaches found.
                </p>
              ) : (
                <div className="public-person-grid">
                  {filteredCoaches.map((item) => (
                    <article
                      className="public-person-card"
                      key={item.id}
                    >
                      <h3>
                        {item.name || "Cricket Coach"}
                      </h3>

                      <p>
                        {item.academy || "Independent Coach"}
                      </p>

                      <p>
                        Experience: {item.experience ?? 0} years
                      </p>

                      <button
                        onClick={() => onViewCoach?.(item)}
                      >
                        View Coach
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {!searchTerm && (
            <p className="public-section-description">
              Start typing to find registered players and coaches.
            </p>
          )}    
        </div>
      </section>

      {/* FOOTER */}
      <footer className="public-footer">
        Cricket Talent — Discover, Share and Grow Cricket Talent.
      </footer>
    </div>
  );
}

export default PublicHomePage;
