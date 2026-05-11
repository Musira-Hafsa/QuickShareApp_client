import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = "https://quick-share-app-server.vercel.app";

function App() {
  const [tab, setTab] = useState('text');

  const [text, setText] = useState("");
  const [textLoading, setTextLoading] = useState(false);
  const [textMsg, setTextMsg] = useState("");

  const [file, setFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  useEffect(() => { fetchText(); fetchFiles(); }, []);

  const fetchText = async () => {
    try {
      const res = await axios.get(API_URL);
      setText(res.data.text || "");
    } catch (err) { console.error(err); }
  };

  const handleSaveText = async () => {
    setTextLoading(true);
    try {
      await axios.post(`${API_URL}/save`, { text });
      setTextMsg("✅ Saved!");
      setTimeout(() => setTextMsg(""), 3000);
    } catch (err) { setTextMsg("❌ Error saving"); }
    setTextLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setTextMsg("📋 Copied!");
    setTimeout(() => setTextMsg(""), 2000);
  };

  const fetchFiles = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/files`);
      setFiles(res.data);
    } catch (err) { console.error(err); }
  };

  const handleUpload = async (selectedFile) => {
    const f = selectedFile || file;
    if (!f) return;
    setUploading(true);
    setUploadMsg("");
    const formData = new FormData();
    formData.append('file', f);
    try {
      await axios.post(`${API_URL}/api/upload`, formData);
      setUploadMsg("✅ Uploaded!");
      setFile(null);
      fetchFiles();
      setTimeout(() => setUploadMsg(""), 3000);
    } catch (err) { setUploadMsg("❌ Upload failed"); }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/files/${id}`);
      fetchFiles();
    } catch (err) { console.error(err); }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) { setFile(dropped); handleUpload(dropped); }
  };

  const isImage = (url) => /\.(jpg|jpeg|png|gif|webp|svg)(\?|$)/i.test(url);

  return (
    <div className="app">
      <div className="header">
        <div className="logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">QuickShare</span>
        </div>
        <span className="tagline">Share anything across devices — instantly</span>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'text' ? 'active' : ''}`} onClick={() => setTab('text')}>
          📝 Text
        </button>
        <button className={`tab ${tab === 'files' ? 'active' : ''}`} onClick={() => setTab('files')}>
          📁 Files
        </button>
      </div>

      {tab === 'text' && (
        <div className="card">
          <p className="card-desc">Type or paste text — open this page on any device to see it</p>
          <textarea
            className="textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste links, notes, code, anything..."
          />
          <div className="btn-row">
            <button className="btn btn-outline" onClick={handleCopy} disabled={!text}>📋 Copy</button>
            <button className="btn btn-primary" onClick={handleSaveText} disabled={textLoading}>
              {textLoading ? "Saving..." : "💾 Save & Sync"}
            </button>
          </div>
          {textMsg && <p className="msg">{textMsg}</p>}
          <p className="footer-note">⏱ Auto-expires in 30 minutes</p>
        </div>
      )}

      {tab === 'files' && (
        <div className="card">
          <p className="card-desc">Upload files — anyone with this page can download them</p>

          <div
            className={`dropzone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current.click()}
          >
            <input
              ref={fileRef}
              type="file"
              style={{ display: 'none' }}
              onChange={(e) => setFile(e.target.files[0])}
            />
            <span className="drop-icon">📂</span>
            <p className="drop-text">{file ? file.name : "Drop file here or click to browse"}</p>
            <p className="drop-sub">Any file type supported</p>
          </div>

          {file && (
            <button
              className="btn btn-primary"
              onClick={() => handleUpload()}
              disabled={uploading}
              style={{ width: '100%', marginTop: '12px' }}
            >
              {uploading ? "Uploading..." : "⬆️ Upload File"}
            </button>
          )}

          {uploadMsg && <p className="msg">{uploadMsg}</p>}

          {files.length > 0 && (
            <div className="files-list">
              <p className="files-title">Shared Files</p>
              {files.map(f => (
                <div key={f._id} className="file-item">
                  {isImage(f.url) && (
                    <img src={f.url} alt={f.name} className="file-preview" />
                  )}
                  <div className="file-info">
                    <p className="file-name">{f.name}</p>
                    <div className="file-actions">
                      <a href={f.url} target="_blank" rel="noreferrer" className="btn-link">
                        ⬇️ Download
                      </a>
                      <button className="btn-delete" onClick={() => handleDelete(f._id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="footer-note">⏱ Files auto-expire in 30 minutes</p>
        </div>
      )}
    </div>
  );
}

export default App;
