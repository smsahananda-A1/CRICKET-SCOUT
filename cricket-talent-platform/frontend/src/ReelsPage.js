
import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

function ReelsPage({ player, coach, onBack, onProfile }) {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================================
  // LOAD ALL VIDEOS
  // =========================================================

  useEffect(() => {
    loadVideos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadVideos = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/api/videos`
      );

      const data = response.data?.data || [];

      setVideos(data);

    } catch (err) {
      console.error("Failed to load reels:", err);

      setError(
        "Unable to load reels. Please check the backend."
      );

    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // VIDEO URL
  // =========================================================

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

  // =========================================================
  // GET PLAYER NAME
  // =========================================================

  const getPlayerName = (video) => {
    if (video.player?.name) {
      return video.player.name;
    }

    if (video.player_name) {
      return video.player_name;
    }

    if (
      player &&
      Number(video.player_id) === Number(player.id)
    ) {
      return player.name;
    }

    return "Cricket Player";
  };

  // =========================================================
  // OPEN ACTUAL VIDEO UPLOADER PROFILE
  // =========================================================

  const openPlayerProfile = async (video) => {
    try {
      setError("");

      // If a complete player object is already available
      if (video.player?.id && video.player?.player_id) {
        onProfile?.(video.player);
        return;
      }

      // The videos API supplies the player's database ID
      const playerDatabaseId = video.player_id;

      if (!playerDatabaseId) {
        setError(
          "Player information is unavailable for this reel."
        );
        return;
      }

      // Fetch the actual uploader's profile
      const response = await axios.get(
        `${API_URL}/api/players/${playerDatabaseId}`
      );

      const playerProfile = response.data?.data;

      if (!playerProfile || !playerProfile.id) {
        setError(
          "Could not find the player account for this reel."
        );
        return;
      }

      // Open that player's account
      onProfile?.(playerProfile);

    } catch (err) {
      console.error(
        "Failed to open player profile:",
        err
      );

      setError(
        err.response?.data?.detail ||
        "Could not load the player's profile."
      );
    }
  };

  // =========================================================
  // LOADING PAGE
  // =========================================================

  if (loading) {
    return (
      <div style={styles.page}>

        <div style={styles.topBar}>

          <button
            style={styles.backButton}
            onClick={onBack}
          >
            ← Back
          </button>

          <h2 style={styles.title}>
            Cricket Reels
          </h2>

          <div style={{ width: "38px" }} />

        </div>

        <div style={styles.centerMessage}>
          Loading cricket reels...
        </div>

      </div>
    );
  }

  // =========================================================
  // MAIN REELS PAGE
  // =========================================================

  return (
    <div style={styles.page}>

      {/* TOP NAVIGATION */}

      <div style={styles.topBar}>

        <button
          style={styles.backButton}
          onClick={onBack}
        >
          ← Back
        </button>

        <h2 style={styles.title}>
          Cricket Reels
        </h2>

        <button
          style={styles.refreshButton}
          onClick={loadVideos}
        >
          ↻
        </button>

      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div style={styles.errorBox}>
          {error}
        </div>
      )}

      {/* EMPTY STATE */}

      {videos.length === 0 && !error && (
        <div style={styles.centerMessage}>

          <div style={styles.emptyIcon}>
            🏏
          </div>

          <h2>No reels yet</h2>

          <p>
            Cricket performance videos uploaded by players
            will appear here.
          </p>

        </div>
      )}

      {/* ALL CRICKET REELS */}

      <div style={styles.feed}>

        {videos.map((video) => {
          const videoUrl = getVideoUrl(video);
          const playerName = getPlayerName(video);

          return (
            <div
              className="cricket-reel"
              key={video.id}
              style={styles.reel}
            >

              {/* CRICKET VIDEO */}

              {videoUrl && (
                <video
                  src={videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  style={styles.video}
                />
              )}

              {/* VIDEO OVERLAY */}

              <div style={styles.overlay}>

                {/* CLICKABLE UPLOADER PROFILE */}

                <button
                  type="button"
                  style={styles.playerInfoButton}
                  onClick={() => openPlayerProfile(video)}
                  aria-label={`Open ${playerName}'s profile`}
                >

                  <div style={styles.playerInfo}>

                    <div style={styles.avatar}>
                      {playerName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <strong>
                        {playerName}
                      </strong>

                      <p>
                        {video.video_type ||
                          "Cricket Performance"}
                      </p>
                    </div>

                  </div>

                </button>

                {/* REEL INFORMATION */}

                <div style={styles.reelInfo}>

                  <span>
                    🏏 {video.video_type || "Performance"}
                  </span>

                  {video.status && (
                    <span>
                      • {video.status}
                    </span>
                  )}

                </div>

                {/* VIEW PROFILE BUTTON */}

                <button
                  type="button"
                  style={styles.profileButton}
                  onClick={() => openPlayerProfile(video)}
                >
                  👤 View Player Profile
                </button>

              </div>

            </div>
          );
        })}

      </div>

    </div>
  );
}

// ===========================================================
// STYLES
// ===========================================================

const styles = {

  page: {
    minHeight: "100vh",
    background: "#050505",
    color: "#ffffff",
  },

  topBar: {
    height: "70px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 24px",
    position: "sticky",
    top: 0,
    zIndex: 20,
    background: "rgba(5,5,5,0.95)",
    borderBottom: "1px solid #222",
  },

  title: {
    margin: 0,
    fontSize: "22px",
  },

  backButton: {
    background: "transparent",
    color: "#ffffff",
    border: "1px solid #333",
    borderRadius: "10px",
    padding: "9px 15px",
    cursor: "pointer",
  },

  refreshButton: {
    background: "transparent",
    color: "#12dc7d",
    border: "1px solid #333",
    borderRadius: "50%",
    width: "38px",
    height: "38px",
    fontSize: "20px",
    cursor: "pointer",
  },

  feed: {
    width: "100%",
    maxWidth: "520px",
    margin: "0 auto",
  },

  reel: {
    position: "relative",
    height: "calc(100vh - 70px)",
    minHeight: "600px",
    background: "#000000",
    borderBottom: "1px solid #222",
    overflow: "hidden",
  },

  video: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    background: "#000000",
  },

  overlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: "30px 20px 25px",
    background:
      "linear-gradient(transparent, rgba(0,0,0,0.9))",
  },

  playerInfoButton: {
    display: "block",
    width: "100%",
    padding: 0,
    margin: 0,
    border: "none",
    background: "transparent",
    color: "#ffffff",
    textAlign: "left",
    cursor: "pointer",
  },

  playerInfo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "12px",
  },

  avatar: {
    width: "42px",
    height: "42px",
    flexShrink: 0,
    borderRadius: "50%",
    background: "#12dc7d",
    color: "#03150c",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: "18px",
  },

  reelInfo: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    fontSize: "14px",
    color: "#dddddd",
    marginBottom: "15px",
  },

  profileButton: {
    background: "#12dc7d",
    color: "#03150c",
    border: "none",
    borderRadius: "10px",
    padding: "10px 16px",
    fontWeight: "700",
    cursor: "pointer",
  },

  centerMessage: {
    minHeight: "70vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    padding: "30px",
    color: "#bbbbbb",
  },

  emptyIcon: {
    fontSize: "60px",
    marginBottom: "10px",
  },

  errorBox: {
    margin: "20px auto",
    maxWidth: "700px",
    padding: "14px 18px",
    borderRadius: "10px",
    background: "#351414",
    color: "#ffb0b0",
    border: "1px solid #633333",
  },
};

export default ReelsPage;
