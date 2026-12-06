import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

function ProfilePage({
  player,
  coach,
  selectedPlayer,
  onBack,
  onReels,
  onLogout,
}) {
  const profile = selectedPlayer || player;

  const [videos, setVideos] = useState([]);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [deletingVideoId, setDeletingVideoId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  // =========================================================
  // EDIT PROFILE STATE
  // =========================================================

  const [isEditing, setIsEditing] = useState(false);

  const [bio, setBio] = useState(profile?.bio || "");

  const [profileImage, setProfileImage] = useState(
    profile?.profile_picture || ""
  );

  const [selectedImage, setSelectedImage] = useState(null);

  // =========================================================
  // UPDATE LOCAL PROFILE DATA WHEN PROFILE CHANGES
  // =========================================================

  useEffect(() => {
    if (profile) {
      setBio(profile.bio || "");
      setProfileImage(profile.profile_picture || "");
      setSelectedImage(null);
    }
  }, [profile?.id]);

  // =========================================================
  // LOAD PLAYER VIDEOS
  // =========================================================

  useEffect(() => {
    if (profile?.id) {
      loadPlayerVideos();
    }
  }, [profile?.id]);

  const loadPlayerVideos = async () => {
    try {
      setLoadingVideos(true);

      const response = await axios.get(
        `${API_URL}/api/videos`
      );

      const allVideos = response.data?.data || [];

      const playerVideos = allVideos.filter(
        (video) =>
          Number(video.player_id) === Number(profile.id)
      );

      setVideos(playerVideos);
    } catch (error) {
      console.error(
        "Failed to load player videos:",
        error
      );
    } finally {
      setLoadingVideos(false);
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

    return `${API_URL}/api/videos/${encodeURIComponent(
      video.filename
    )}/stream`;
  };

const isOwnProfile = Boolean(
  player?.id &&
  profile?.id &&
  Number(player.id) === Number(profile.id)
);


const handleDeleteVideo = async (video) => {
  if (!isOwnProfile) return;

  const token = localStorage.getItem("player_token");

  if (!token) {
    setDeleteError("Please login again to delete your reel.");
    return;
  }

  const confirmed = window.confirm(
    "Are you sure you want to permanently delete this cricket reel?"
  );

  if (!confirmed) return;

  try {
    setDeletingVideoId(video.id);
    setDeleteError("");

    await axios.delete(
      `${API_URL}/api/videos/${video.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setVideos((previousVideos) =>
      previousVideos.filter(
        (item) => item.id !== video.id
      )
    );

    alert("Cricket reel deleted successfully!");

  } catch (error) {
    console.error("Video deletion failed:", error);

    const status = error.response?.status || "Network Error";

    const detail =
      error.response?.data?.detail ||
      error.message ||
      "Unknown error";

    setDeleteError(
      `Delete failed (${status}): ${detail}`
    );

    alert(`Delete failed (${status}): ${detail}`);

  } finally {
    setDeletingVideoId(null);
  }
};



  // =========================================================
  // PROFILE IMAGE
  // =========================================================

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setSelectedImage(file);

    const imageUrl = URL.createObjectURL(file);

    setProfileImage(imageUrl);
  };

  // =========================================================
  // SAVE PROFILE
  // =========================================================

  const handleSaveProfile = async () => {
    try {
      /*
       * For now we save the profile information locally.
       *
       * Backend image/bio API will be connected in the
       * next step.
       */

      const updatedPlayer = {
        ...profile,
        bio: bio,
        profile_picture: profileImage,
      };

      localStorage.setItem(
        "player",
        JSON.stringify(updatedPlayer)
      );

      setIsEditing(false);

      alert("Profile updated successfully!");
    } catch (error) {
      console.error(
        "Failed to save profile:",
        error
      );

      alert("Failed to update profile.");
    }
  };

  // =========================================================
  // CANCEL EDIT
  // =========================================================

  const handleCancelEdit = () => {
    setBio(profile?.bio || "");
    setProfileImage(profile?.profile_picture || "");
    setSelectedImage(null);
    setIsEditing(false);
  };

  // =========================================================
  // PROFILE NOT FOUND
  // =========================================================

  if (!profile) {
    return (
      <div style={styles.page}>
        <div style={styles.empty}>
          <h2>Profile not found</h2>

          <button
            style={styles.primaryButton}
            onClick={onBack}
          >
            ← Go Back
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // PROFILE IMAGE URL
  // =========================================================

  const getProfileImageUrl = () => {
    if (!profileImage) {
      return "";
    }

    if (
      profileImage.startsWith("blob:") ||
      profileImage.startsWith("data:") ||
      profileImage.startsWith("http")
    ) {
      return profileImage;
    }

    return `${API_URL}${profileImage}`;
  };

  // =========================================================
  // MAIN PROFILE PAGE
  // =========================================================

  return (
    <div style={styles.page}>

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header style={styles.header}>

        <button
          style={styles.backButton}
          onClick={onBack}
        >
          ← Back
        </button>

        <h2 style={styles.headerTitle}>
          Profile
        </h2>

        <div style={{ width: "70px" }} />

      </header>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main style={styles.container}>

        {/* ===================================================
            INSTAGRAM STYLE PROFILE HEADER
        =================================================== */}

        <section style={styles.profileCard}>

          <div style={styles.instagramProfile}>

            {/* PROFILE IMAGE */}

            <div style={styles.profileImageContainer}>

              {getProfileImageUrl() ? (
                <img
                  src={getProfileImageUrl()}
                  alt="Profile"
                  style={styles.profileImage}
                />
              ) : (
                <div style={styles.profileAvatar}>
                  {(profile.name || "P")
                    .charAt(0)
                    .toUpperCase()}
                </div>
              )}

              {/* CAMERA BUTTON */}

              {isEditing && (
                <label
                  htmlFor="profile-image-input"
                  style={styles.cameraButton}
                >
                  📷
                </label>
              )}

              <input
                id="profile-image-input"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={{
                  display: "none",
                }}
              />

            </div>

            
            {/* PROFILE INFORMATION */}

            <div style={styles.profileInfo}>

              <h1 style={styles.name}>
                {profile.name || "Cricket Player"}
              </h1>

              <p style={styles.playerId}>
                {profile.player_id
                  ? `@${profile.player_id}`
                  : "@cricketplayer"}
              </p>

              {/* EDIT AND LOGOUT BUTTONS */}

              {isOwnProfile && !isEditing && (
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap",
                    marginTop: "12px",
                  }}
                >

                  <button
                    style={styles.editButton}
                    onClick={() => setIsEditing(true)}
                  >
                    ✏️ Edit Profile
                  </button>

                  <button
                    onClick={() => {
                      const confirmed = window.confirm(
                        "Are you sure you want to logout?"
                      );

                      if (confirmed) {
                        onLogout?.();
                      }
                    }}
                    style={{
                      background: "#222222",
                      color: "#ff5555",
                      border: "1px solid #ff5555",
                      padding: "10px 18px",
                      borderRadius: "9px",
                      cursor: "pointer",
                      fontWeight: "600",
                    }}
                  >
                    ↪ Logout
                  </button>

                </div>
              )}

            </div>
            {/* END PROFILE INFORMATION */}

          </div>
          {/* END INSTAGRAM PROFILE */}

          {/* BIO */}

          {!isEditing && (
            <div style={styles.bioContainer}>

              {bio ? (
                <p style={styles.bio}>
                  {bio}
                </p>
              ) : (
                <p style={styles.emptyBio}>
                  No bio added yet.
                </p>
              )}

            </div>
          )}


          {/* =================================================
              EDIT PROFILE FORM
          ================================================= */}

          {isEditing && (
            <div style={styles.editSection}>

              <h3 style={styles.editTitle}>
                Edit Profile
              </h3>

              <label style={styles.inputLabel}>
                Bio
              </label>

              <textarea
                value={bio}
                onChange={(e) =>
                  setBio(e.target.value)
                }
                placeholder="Write something about yourself..."
                maxLength={150}
                style={styles.bioInput}
              />

              <div style={styles.characterCount}>
                {bio.length}/150
              </div>

              <div style={styles.imageHint}>
                📷 Click the camera icon to
                change your profile picture.
              </div>

              <div style={styles.editActions}>

                <button
                  style={styles.cancelButton}
                  onClick={handleCancelEdit}
                >
                  Cancel
                </button>

                <button
                  style={styles.saveButton}
                  onClick={handleSaveProfile}
                >
                  💾 Save Changes
                </button>

              </div>

            </div>
          )}

          {/* =================================================
              PLAYER STATS
          ================================================= */}

          <div style={styles.statsGrid}>

            <div style={styles.stat}>
              <strong>
                {profile.playing_role || "—"}
              </strong>
              <span>Role</span>
            </div>

            <div style={styles.stat}>
              <strong>
                {profile.batting_style || "—"}
              </strong>
              <span>Batting</span>
            </div>

            <div style={styles.stat}>
              <strong>
                {profile.bowling_style || "—"}
              </strong>
              <span>Bowling</span>
            </div>

            <div style={styles.stat}>
              <strong>
                {profile.age || "—"}
              </strong>
              <span>Age</span>
            </div>

          </div>

        </section>

        {/* ===================================================
            PLAYER DETAILS
        =================================================== */}

        <section style={styles.detailsCard}>

          <h2>Player Details</h2>

          <div style={styles.detailRow}>
            <span>Email</span>

            <strong>
              {profile.email ||
                "Not specified"}
            </strong>
          </div>
          +

          <div style={styles.detailRow}>
            <span>Phone</span>

            <strong>
              {profile.phone ||
                "Not specified"}
            </strong>
          </div>

          <div style={styles.detailRow}>
            <span>Location</span>

            <strong>
              {profile.location ||
                "Not specified"}
            </strong>
          </div>

          <div style={styles.detailRow}>
            <span>Playing Role</span>

            <strong>
              {profile.playing_role ||
                "Not specified"}
            </strong>
          </div>

        </section>

        {/* ===================================================
            MY REELS
        =================================================== */}

        <section style={styles.reelsSection}>

          <div style={styles.sectionHeader}>

            <div>

              <h2>My Reels</h2>

              <p>
                {videos.length} cricket video
                {videos.length === 1
                  ? ""
                  : "s"}
              </p>

            </div>

            
            <button
              style={styles.reelsButton}
              onClick={onReels}
            >
              View All Reels
            </button>

          </div>

          {/* DELETE ERROR MESSAGE */}
          {deleteError && (
            <p style={{
              color: "#ff5555",
              marginBottom: "15px"
            }}>
              {deleteError}
            </p>
          )}

          {/* LOADING */}


          {loadingVideos && (
            <p style={styles.muted}>
              Loading videos...
            </p>
          )}

          {/* EMPTY */}

          {!loadingVideos &&
            videos.length === 0 && (
              <div
                style={styles.emptyReels}
              >

                <div
                  style={styles.emptyIcon}
                >
                  🏏
                </div>

                <h3>
                  No cricket reels yet
                </h3>

                <p>
                  Upload your first cricket
                  performance video.
                </p>

              </div>
            )}

         
{/* VIDEOS */}

{!loadingVideos && videos.length > 0 && (
  <div style={styles.videoGrid}>

    {videos.map((video) => (
      <div
        key={video.id}
        style={styles.videoCard}
      >

        <video
          src={getVideoUrl(video)}
          controls
          preload="metadata"
          style={styles.thumbnail}
        />

        <div style={styles.videoInfo}>

          <strong>
            {video.video_type || "Cricket Performance"}
          </strong>

          <span>
            {video.status || "Uploaded"}
          </span>

          {/* DELETE BUTTON - OWN PROFILE ONLY */}

          {isOwnProfile && (
            <button
              type="button"
              disabled={deletingVideoId === video.id}
              onClick={() => handleDeleteVideo(video)}
              style={{
                width: "100%",
                marginTop: "12px",
                padding: "10px",
                background: "transparent",
                color: "#ff5555",
                border: "1px solid #ff5555",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600",
                opacity:
                  deletingVideoId === video.id ? 0.5 : 1,
              }}
            >
              {deletingVideoId === video.id
                ? "Deleting..."
                : "🗑 Delete Reel"}
            </button>
          )}

        </div>

      </div>
    ))}

  </div>
)}

        </section>

      </main>

    </div>
  );
}


// ===========================================================
// STYLES
// ===========================================================

const styles = {

  page: {
    minHeight: "100vh",
    background: "#070707",
    color: "#ffffff",
  },

  header: {
    height: "70px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 24px",
    borderBottom: "1px solid #222",
    position: "sticky",
    top: 0,
    zIndex: 10,
    background: "#070707",
  },

  headerTitle: {
    margin: 0,
    fontSize: "20px",
  },

  backButton: {
    background: "transparent",
    border: "1px solid #333",
    color: "#ffffff",
    padding: "9px 15px",
    borderRadius: "10px",
    cursor: "pointer",
  },

  container: {
    maxWidth: "1000px",
    margin: "0 auto",
    padding: "30px 20px 60px",
  },

  profileCard: {
    background: "#111111",
    border: "1px solid #252525",
    borderRadius: "20px",
    padding: "30px",
    marginBottom: "20px",
  },

  instagramProfile: {
    display: "flex",
    alignItems: "center",
    gap: "30px",
  },

  profileImageContainer: {
    position: "relative",
    flexShrink: 0,
  },

  profileImage: {
    width: "130px",
    height: "130px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "3px solid #ffffff",
  },

  profileAvatar: {
    width: "130px",
    height: "130px",
    borderRadius: "50%",
    background: "#ffffff",
    color: "#000000",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "55px",
    fontWeight: "bold",
    border: "3px solid #ffffff",
  },

  cameraButton: {
    position: "absolute",
    right: "3px",
    bottom: "5px",
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    background: "#ffffff",
    color: "#000000",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    fontSize: "18px",
    border: "3px solid #111111",
  },

  profileInfo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "5px",
  },

  name: {
    margin: 0,
    fontSize: "32px",
  },

  playerId: {
    color: "#999999",
    margin: 0,
    fontSize: "15px",
  },

  editButton: {
    marginTop: "12px",
    background: "#ffffff",
    color: "#000000",
    border: "none",
    padding: "10px 18px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "600",
  },

  bioContainer: {
    marginTop: "25px",
  },

  bio: {
    color: "#dddddd",
    lineHeight: 1.6,
    margin: 0,
    whiteSpace: "pre-wrap",
  },

  emptyBio: {
    color: "#777777",
    fontStyle: "italic",
    margin: 0,
  },

  editSection: {
    marginTop: "25px",
    paddingTop: "25px",
    borderTop: "1px solid #252525",
  },

  editTitle: {
    marginTop: 0,
    marginBottom: "18px",
  },

  inputLabel: {
    display: "block",
    marginBottom: "8px",
    color: "#cccccc",
    fontWeight: "600",
  },

  bioInput: {
    width: "100%",
    minHeight: "100px",
    boxSizing: "border-box",
    background: "#191919",
    color: "#ffffff",
    border: "1px solid #333",
    borderRadius: "10px",
    padding: "14px",
    fontSize: "15px",
    resize: "vertical",
    outline: "none",
  },

  characterCount: {
    textAlign: "right",
    color: "#777777",
    fontSize: "12px",
    marginTop: "5px",
  },

  imageHint: {
    color: "#888888",
    fontSize: "13px",
    marginTop: "15px",
  },

  editActions: {
    display: "flex",
    gap: "10px",
    marginTop: "20px",
  },

  cancelButton: {
    background: "#222222",
    color: "#ffffff",
    border: "1px solid #444",
    padding: "10px 18px",
    borderRadius: "9px",
    cursor: "pointer",
  },

  saveButton: {
    background: "#ffffff",
    color: "#000000",
    border: "none",
    padding: "10px 18px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "600",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(150px,1fr))",
    gap: "12px",
    marginTop: "25px",
  },

  stat: {
    background: "#191919",
    borderRadius: "12px",
    padding: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  detailsCard: {
    background: "#111111",
    border: "1px solid #252525",
    borderRadius: "20px",
    padding: "25px",
    marginBottom: "20px",
  },

  detailRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    padding: "14px 0",
    borderBottom: "1px solid #222",
    color: "#aaaaaa",
  },

  reelsSection: {
    background: "#111111",
    border: "1px solid #252525",
    borderRadius: "20px",
    padding: "25px",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "20px",
  },

  reelsButton: {
    background: "#ffffff",
    color: "#000000",
    border: "none",
    padding: "10px 16px",
    borderRadius: "10px",
    fontWeight: "600",
    cursor: "pointer",
  },

  videoGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(220px,1fr))",
    gap: "16px",
  },

  videoCard: {
    background: "#181818",
    borderRadius: "14px",
    overflow: "hidden",
  },

  thumbnail: {
    width: "100%",
    aspectRatio: "9/14",
    objectFit: "cover",
    background: "#000000",
  },

  videoInfo: {
    padding: "12px",
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },

  emptyReels: {
    textAlign: "center",
    padding: "50px 20px",
    color: "#999999",
  },

  emptyIcon: {
    fontSize: "50px",
  },

  muted: {
    color: "#888888",
  },

  empty: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "20px",
  },

  primaryButton: {
    background: "#ffffff",
    color: "#000000",
    border: "none",
    padding: "12px 20px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600",
  },
};

export default ProfilePage;