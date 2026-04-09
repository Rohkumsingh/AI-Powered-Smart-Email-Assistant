import { useState } from "react";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

function App() {
  const [emailContent, setEmailContent] = useState("");
  const [tone, setTone] = useState("professional");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateReply = async () => {
    setLoading(true);
    setError("");
    setReply("");

    try {
      const res = await fetch(`${API_BASE_URL}/api/email/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailContent, tone })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to generate reply.");
      }

      const data = await res.json();
      setReply(data.reply || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!reply) return;
    await navigator.clipboard.writeText(reply);
  };

  return (
    <div className="page">
      <div className="card">
        <h1>Smart Email Assistant</h1>
        <p className="subtitle">Paste an email and generate a smart reply.</p>

        <label className="label">Email Content</label>
        <textarea
          className="textarea"
          rows={8}
          placeholder="Paste the email here..."
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
        />

        <label className="label">Tone</label>
        <select className="select" value={tone} onChange={(e) => setTone(e.target.value)}>
          <option value="professional">Professional</option>
          <option value="casual">Casual</option>
          <option value="friendly">Friendly</option>
        </select>

        <button
          className="button"
          onClick={generateReply}
          disabled={loading || !emailContent.trim()}
        >
          {loading ? "Generating..." : "Generate Reply"}
        </button>

        {error && <div className="error">{error}</div>}

        <label className="label">AI Reply</label>
        <textarea className="textarea" rows={6} value={reply} readOnly />

        <button className="button secondary" onClick={copyToClipboard} disabled={!reply}>
          Copy to Clipboard
        </button>
      </div>
    </div>
  );
}

export default App;
