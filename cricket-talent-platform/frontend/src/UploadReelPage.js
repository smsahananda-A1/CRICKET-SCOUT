
import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

// Get the saved player account safely
function getSavedPlayer() {
  try {
    return JSON.parse(
      localStorage.getItem("player") || "null"
    );
  } catch (error) {
    console.error("Could not read saved player:", error);
    return null;
  }
}

function UploadReelPage({
  player,
  onBack,
  onUploadSuccess,
}) {
  // Use the player from App.js or recover the saved player
  const currentPlayer = player || getSavedPlayer();

  const [videoFile, setVideoFile] = useState(null);
  const [videoType, setVideoType] = useState("Batting");
  const [previewUrl, setPreviewUrl] = useState("");

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploadedVideo, setUploadedVideo] = useState(null);

  const allowedExtensions = [
    ".mp4",
    ".mov",
    ".avi",
    ".webm",
  ];

  // =====================================================
  // VIDEO PREVIEW
  // =====================================================

  useEffect(() => {
    if (!videoFile) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(videoFile);

    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [videoFile]);

  // =====================================================
  // SELECT VIDEO
  // =====================================================

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setMessage("");
    setUploadedVideo(null);

    if (!file) {
      setVideoFile(null);
      return;
    }

    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setError(
        "Please select MP4, MOV, AVI or WEBM video."
      );

      setVideoFile(null);
      event.target.value = "";
      return;
    }

    setVideoFile(file);
  };

  // =====================================================
  // FILE SIZE FORMAT
  // =====================================================

  const formatSize = (bytes) => {
    if (!bytes) return "0 MB";

    return (
      bytes / (1024 * 1024)
    ).toFixed(2) + " MB";
  };

  // =====================================================
  // UPLOAD VIDEO
  // =====================================================

  const handleUpload = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");
    setProgress(0);
    setUploadedVideo(null);

    // Check player
    if (
      !currentPlayer ||
      !currentPlayer.player_id
    ) {
      setError(
        "Player information missing. Please login again."
      );
      return;
    }

    // Get authentication token
    const token = localStorage.getItem("player_token");

    if (!token) {
      setError(
        "Login session is missing or expired. Please login again."
      );
      return;
    }

    // Validate video file
    if (!videoFile) {
      setError("Please select a cricket video.");
      return;
    }

    if (!videoType) {
      setError("Please select a video category.");
      return;
    }

    // Prepare multipart form data
    const formData = new FormData();

    // Player identity is obtained from the JWT token.
    // Do not send player_uid from the browser.
    formData.append("video_type", videoType);
    formData.append("file", videoFile);

    try {
      setUploading(true);

      const response = await axios.post(
        `${API_URL}/api/videos/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },

          onUploadProgress: (event) => {
            if (event.total) {
              const percentage = Math.round(
                (event.loaded / event.total) * 100
              );

              setProgress(percentage);
            }
          },
        }
      );

      if (response.data?.status === "success") {
        setMessage(
          "Your cricket reel was uploaded successfully!"
        );

        setUploadedVideo(response.data.data);

        setVideoFile(null);
        setProgress(100);
      } else {
        setError("Upload could not be completed.");
      }
    } catch (err) {
      console.error("Video upload error:", err);

      if (err.response?.status === 401) {
        setError(
          "Your login session is invalid or expired. Please logout and login again."
        );
      } else {
        setError(
          err.response?.data?.detail ||
          "Video upload failed. Please try again."
        );
      }
    } finally {
      setUploading(false);
    }
  };

  // =====================================================
  // PLAYER ACCOUNT PROTECTION
  // =====================================================

  if (!currentPlayer) {
    return (
      <div className="upload-page">
        <div className="upload-container">
          <div className="upload-card">
            <h2>Player Account Not Found</h2>

            <p>
              Please login with your player account
              before uploading a cricket video.
            </p>

            <button
              className="upload-submit"
              onClick={onBack}
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =====================================================
  // MAIN UPLOAD PAGE
  // =====================================================

  return (
    <div className="upload-page">

      <style>{`
        .upload-page {
          min-height: 100vh;
          padding: 35px 20px 60px;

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

          color: #ffffff;
          font-family: Inter, Arial, sans-serif;
        }

        .upload-container {
          width: 100%;
          max-width: 700px;
          margin: auto;
        }

        .upload-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 30px;
        }

        .upload-logo {
          font-size: 24px;
          font-weight: 800;
        }

        .upload-logo span {
          color: #12dc7d;
        }

        .upload-back {
          background: transparent;
          border: 1px solid #292929;
          border-radius: 8px;
          padding: 10px 15px;
          color: #aaaaaa;
          cursor: pointer;
        }

        .upload-back:hover {
          border-color: #12dc7d;
          color: #12dc7d;
        }

        .upload-card {
          padding: 35px;
          background: #111111;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 18px;
          box-shadow: 0 25px 70px rgba(0,0,0,0.4);
        }

        .upload-heading {
          margin-bottom: 28px;
        }

        .upload-heading .tag {
          color: #12dc7d;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .upload-heading h1 {
          font-size: 32px;
          margin: 12px 0;
        }

        .upload-heading p {
          color: #888888;
          font-size: 14px;
          line-height: 1.6;
        }

        .upload-player {
          padding: 14px;
          margin-bottom: 25px;
          background: #090909;
          border: 1px solid #292929;
          border-radius: 10px;
          color: #aaaaaa;
          font-size: 13px;
        }

        .upload-player strong {
          color: #12dc7d;
        }

        .upload-label {
          display: block;
          color: #cccccc;
          font-size: 13px;
          font-weight: 600;
          margin: 20px 0 9px;
        }

        .upload-select {
          width: 100%;
          padding: 14px;
          background: #090909;
          color: #ffffff;
          border: 1px solid #292929;
          border-radius: 8px;
          outline: none;
        }

        .upload-select:focus {
          border-color: #12dc7d;
        }

        .upload-dropzone {
          display: flex;
          min-height: 190px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 25px;
          margin-top: 10px;
          border: 1px dashed rgba(18,220,125,0.55);
          border-radius: 12px;
          background: rgba(18,220,125,0.025);
          text-align: center;
          cursor: pointer;
        }

        .upload-dropzone:hover {
          background: rgba(18,220,125,0.07);
          border-color: #12dc7d;
        }

        .upload-icon {
          font-size: 42px;
        }

        .upload-dropzone strong {
          color: #eeeeee;
          font-size: 15px;
        }

        .upload-dropzone span {
          color: #777777;
          font-size: 12px;
        }

        .upload-file-input {
          display: none;
        }

        .upload-preview {
          width: 100%;
          max-height: 380px;
          margin-top: 20px;
          border-radius: 10px;
          background: #000000;
        }

        .upload-file-details {
          padding: 13px;
          margin-top: 12px;
          background: #090909;
          border-radius: 8px;
          color: #aaaaaa;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .upload-submit {
          width: 100%;
          padding: 15px;
          margin-top: 25px;
          background: #12dc7d;
          color: #03150c;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: 0.2s;
        }

        .upload-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(18,220,125,0.2);
        }

        .upload-submit:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .upload-progress {
          width: 100%;
          height: 7px;
          margin-top: 20px;
          background: #292929;
          border-radius: 10px;
          overflow: hidden;
        }

        .upload-progress-bar {
          height: 100%;
          background: #12dc7d;
          transition: width 0.2s;
        }

        .upload-progress-text {
          display: block;
          margin-top: 8px;
          color: #12dc7d;
          font-size: 12px;
          text-align: right;
        }

        .upload-error,
        .upload-success {
          padding: 13px 15px;
          border-radius: 8px;
          margin-top: 20px;
          font-size: 13px;
          line-height: 1.5;
        }

        .upload-error {
          background: rgba(255,60,60,0.08);
          border: 1px solid rgba(255,60,60,0.2);
          color: #ff7c7c;
        }

        .upload-success {
          background: rgba(18,220,125,0.08);
          border: 1px solid rgba(18,220,125,0.2);
          color: #12dc7d;
        }

        .upload-success-details {
          margin-top: 12px;
          color: #cccccc;
          line-height: 1.8;
        }

        .upload-footer {
          margin-top: 25px;
          color: #666666;
          font-size: 12px;
          text-align: center;
        }

        @media(max-width:600px) {
          .upload-page {
            padding: 20px 12px 40px;
          }

          .upload-card {
            padding: 24px 17px;
          }

          .upload-heading h1 {
            font-size: 26px;
          }
        }
      `}</style>

      <div className="upload-container">

        {/* TOP NAVIGATION */}

        <div className="upload-topbar">
          <div className="upload-logo">
            Cricket<span>Talent</span>
          </div>

          <button
            className="upload-back"
            onClick={onBack}
            disabled={uploading}
          >
            ← Back
          </button>
        </div>

        {/* UPLOAD FORM */}

        <div className="upload-card">

          <div className="upload-heading">
            <span className="tag">
              PLAYER CONTENT
            </span>

            <h1>Upload Cricket Reel</h1>

            <p>
              Share your batting, bowling, fielding or match
              performance with the Cricket Talent community.
            </p>
          </div>

          {/* PLAYER DETAILS */}

          <div className="upload-player">
            Uploading as:{" "}
            <strong>
              {currentPlayer.name || "Player"}
            </strong>

            <br />

            Player ID:{" "}
            {currentPlayer.player_id || "Unavailable"}
          </div>

          <form onSubmit={handleUpload}>

            {/* VIDEO CATEGORY */}

            <label className="upload-label">
              Select Cricket Video Type
            </label>

            <select
              className="upload-select"
              value={videoType}
              onChange={(event) =>
                setVideoType(event.target.value)
              }
              disabled={uploading}
              required
            >
              <option value="Batting">Batting</option>
              <option value="Bowling">Bowling</option>
              <option value="Fielding">Fielding</option>
              <option value="Wicket Keeping">Wicket Keeping</option>
              <option value="Practice Session">Practice Session</option>
              <option value="Match Performance">Match Performance</option>
              <option value="Other">Other</option>
            </select>

            {/* VIDEO FILE */}

            <label className="upload-label">
              Select Your Video
            </label>

            <label className="upload-dropzone">

              <input
                className="upload-file-input"
                type="file"
                accept=".mp4,.mov,.avi,.webm,video/mp4,video/quicktime,video/x-msvideo,video/webm"
                onChange={handleFileChange}
                disabled={uploading}
              />

              <div className="upload-icon">
                🎥
              </div>

              <strong>
                {videoFile
                  ? "Choose another video"
                  : "Click here to select your cricket video"}
              </strong>

              <span>
                Supported formats: MP4, MOV, AVI and WEBM
              </span>

            </label>

            {/* VIDEO PREVIEW */}

            {previewUrl && videoFile && (
              <>
                <video
                  className="upload-preview"
                  src={previewUrl}
                  controls
                  preload="metadata"
                />

                <div className="upload-file-details">
                  <strong>{videoFile.name}</strong>
                  <br />
                  Size: {formatSize(videoFile.size)}
                </div>
              </>
            )}

            {/* ERROR MESSAGE */}

            {error && (
              <div className="upload-error">
                {error}
              </div>
            )}

            {/* SUCCESS MESSAGE */}

            {message && (
              <div className="upload-success">
                <strong>{message}</strong>

                {uploadedVideo && (
                  <div className="upload-success-details">
                    Video ID: {uploadedVideo.video_id}
                    <br />
                    Video Type: {uploadedVideo.video_type}
                    <br />
                    Status: {uploadedVideo.status}
                  </div>
                )}

                <button
                  type="button"
                  className="upload-submit"
                  onClick={() =>
                    onUploadSuccess
                      ? onUploadSuccess()
                      : onBack?.()
                  }
                  style={{ marginTop: "18px" }}
                >
                  Return to Homepage
                </button>
              </div>
            )}

            {/* UPLOAD PROGRESS */}

            {!message && (
              <>
                {uploading && (
                  <>
                    <div className="upload-progress">
                      <div
                        className="upload-progress-bar"
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>

                    <span className="upload-progress-text">
                      Uploading... {progress}%
                    </span>
                  </>
                )}

                <button
                  type="submit"
                  className="upload-submit"
                  disabled={uploading || !videoFile}
                >
                  {uploading
                    ? "Uploading Video..."
                    : "↑ Upload Cricket Reel"}
                </button>
              </>
            )}

          </form>

          <p className="upload-footer">
            Cricket Talent — Discover, Share and Grow Cricket Talent.
          </p>

        </div>
      </div>
    </div>
  );
}

export default UploadReelPage;
