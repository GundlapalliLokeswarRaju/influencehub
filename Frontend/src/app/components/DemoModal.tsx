import { X, Play, Maximize2 } from "lucide-react";
import { useState } from "react";

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DemoModal({ isOpen, onClose }: DemoModalProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.7)",
          backdropFilter: "blur(4px)",
          zIndex: 999,
          animation: "fadeIn 0.3s ease-out",
        }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 1000,
          width: isFullscreen ? "100%" : "90%",
          height: isFullscreen ? "100%" : "auto",
          maxWidth: isFullscreen ? "100%" : "1000px",
          maxHeight: isFullscreen ? "100%" : "80vh",
          backgroundColor: "#000",
          borderRadius: isFullscreen ? 0 : "20px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          animation: "slideUp 0.4s ease-out",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 20px",
            background: "linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(217, 70, 239, 0.1))",
            borderBottom: "1px solid rgba(99, 102, 241, 0.2)",
          }}
        >
          <h2
            style={{
              color: "#fff",
              fontFamily: "'Poppins', sans-serif",
              fontWeight: 700,
              fontSize: "1.2rem",
              margin: 0,
            }}
          >
            InfluenceHub Demo
          </h2>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "none",
                borderRadius: 8,
                color: "#fff",
                cursor: "pointer",
                padding: "8px 12px",
                display: "flex",
                alignItems: "center",
                gap: 6,
                transition: "all 0.2s ease",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.2)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.1)";
              }}
            >
              <Maximize2 size={18} />
            </button>
            <button
              onClick={onClose}
              style={{
                background: "rgba(255,107,107,0.2)",
                border: "none",
                borderRadius: 8,
                color: "#ff6b6b",
                cursor: "pointer",
                padding: "8px 12px",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,107,107,0.4)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,107,107,0.2)";
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Video Container */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#000",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <video
            controls
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
            controlsList="nodownload"
            poster="/demo-video.gif"
          >
            <source src="/demo-video.mp4" type="video/mp4" />
            <source src="/demo-video.webm" type="video/webm" />
            <img src="/demo-video.gif" alt="Demo" style={{ width: "100%", height: "100%" }} />
          </video>
        </div>

        {/* Footer with Info */}
        <div
          style={{
            padding: "16px 20px",
            background: "rgba(99, 102, 241, 0.05)",
            borderTop: "1px solid rgba(99, 102, 241, 0.2)",
            color: "rgba(255,255,255,0.7)",
            fontSize: "0.9rem",
            textAlign: "center",
          }}
        >
          Learn how to find influencers, send campaigns, and track performance in real-time
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            transform: translate(-50%, calc(-50% + 30px));
            opacity: 0;
          }
          to {
            transform: translate(-50%, -50%);
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
}
