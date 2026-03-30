import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { connectInstagram } from "../../services/api";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

export function InstagramCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const code = searchParams.get("code");
    const userId = searchParams.get("state");

    if (!code || !userId) {
      setStatus("error");
      setErrorMsg("Missing required parameters from Instagram.");
      return;
    }

    // Call our backend
    connectInstagram(code, userId)
      .then(() => {
        setStatus("success");
        setTimeout(() => {
          navigate("/dashboard/influencer");
        }, 2000);
      })
      .catch((err: any) => {
        setStatus("error");
        setErrorMsg(err.message || "Failed to connect to Instagram.");
      });
  }, [searchParams, navigate]);

  return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8f8ff", fontFamily: "'Inter', sans-serif" }}>
      <div style={{ background: "#fff", padding: "40px", borderRadius: 20, boxShadow: "0 10px 40px rgba(0,0,0,0.05)", textAlign: "center", maxWidth: 400, width: "100%" }}>
        
        {status === "loading" && (
          <>
            <Loader2 size={48} color="#6C63FF" style={{ animation: "spin 1s linear infinite", margin: "0 auto 20px" }} />
            <h2 style={{ margin: "0 0 10px", color: "#333", fontFamily: "'Poppins', sans-serif" }}>Connecting Instagram...</h2>
            <p style={{ margin: 0, color: "#888", fontSize: "0.9rem" }}>Please wait while we verify your account.</p>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle size={48} color="#10b981" style={{ margin: "0 auto 20px" }} />
            <h2 style={{ margin: "0 0 10px", color: "#333", fontFamily: "'Poppins', sans-serif" }}>Connected Successfully!</h2>
            <p style={{ margin: 0, color: "#888", fontSize: "0.9rem" }}>Your Instagram profile is now linked. Redirecting...</p>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle size={48} color="#ef4444" style={{ margin: "0 auto 20px" }} />
            <h2 style={{ margin: "0 0 10px", color: "#333", fontFamily: "'Poppins', sans-serif" }}>Connection Failed</h2>
            <p style={{ margin: "0 0 20px", color: "#888", fontSize: "0.9rem" }}>{errorMsg}</p>
            <button
              onClick={() => navigate("/dashboard/influencer")}
              style={{ padding: "10px 20px", background: "#6C63FF", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}
            >
              Return to Dashboard
            </button>
          </>
        )}

        <style>{`
          @keyframes spin { 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    </div>
  );
}
