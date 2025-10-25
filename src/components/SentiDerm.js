import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

function SentiDerm() {
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const [log, setLog] = useState([]); // Stores log entries {timestamp, note, skin_description}
  const [analysis, setAnalysis] = useState(''); // Stores AI analysis result
  const [logLoading, setLogLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [logError, setLogError] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);

  // Fetch the current log when the component mounts
  useEffect(() => {
    fetchLog();
  }, []);

  const fetchLog = async () => {
    setLogLoading(true);
    setLogError(null);
    try {
      const response = await fetch('http://localhost:8001/get_log'); // Adjust port if needed
      if (!response.ok) {
        throw new Error('Failed to fetch log');
      }
      const data = await response.json();
      setLog(data.log || []); // Ensure log is always an array
    } catch (err) {
      setLogError(err.message);
    } finally {
      setLogLoading(false);
    }
  };

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    if (!file || !note.trim()) {
      setLogError('Please provide both a photo and a note.');
      return;
    }
    setLogLoading(true);
    setLogError(null);
    setAnalysis(''); // Clear previous analysis
    setAnalysisError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('note', note.trim());

    try {
      const response = await fetch('http://localhost:8001/log_entry', { // Adjust port if needed
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Failed to log entry');
      }
      // Successfully logged, refetch the log to update UI
      setNote(''); // Clear inputs
      setFile(null);
      // Clear file input visually (requires accessing the DOM element)
      const fileInput = document.getElementById('file-skin');
      if (fileInput) fileInput.value = '';

      await fetchLog(); // Refresh the log display

    } catch (err) {
      setLogError(err.message);
    } finally {
      setLogLoading(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalysisLoading(true);
    setAnalysisError(null);
    setAnalysis('');
    try {
      const response = await fetch('http://localhost:8001/analyze_triggers'); // Adjust port if needed
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Failed to analyze triggers');
      }
      const data = await response.json();
      setAnalysis(data.analysis);
    } catch (err) {
      setAnalysisError(err.message);
    } finally {
      setAnalysisLoading(false);
    }
  };

  return (
    <motion.div
      className="feature-container"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
    >
      {/* Column 1: Text */}
      <div className="feature-text">
        <h2>Senti-Derm: Skin & Mood Tracker</h2>
        <p>
          Log photos of your skin during flare-ups along with notes about your
          mood, food, or activities. Our AI detective analyzes your log to find
          potential triggers.
        </p>
        {/* Display Log */}
        <div className="result-box" style={{ marginTop: '2rem', maxHeight: '400px', overflowY: 'auto' }}>
            <h3>Your Log</h3>
            {logLoading && <p className='loading'>Loading log...</p>}
            {logError && !logLoading && <p className='error'>{logError}</p>}
            {!logLoading && log.length === 0 && <p>No entries yet.</p>}
            {log.length > 0 && log.slice().reverse().map((entry, index) => ( // Show newest first
              <div key={index} style={{ marginBottom: '1rem', borderBottom: index < log.length - 1 ? '1px solid #eee' : 'none', paddingBottom: '0.5rem' }}>
                <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.8rem', color: '#666' }}>{entry.timestamp}</p>
                <p style={{ margin: '0 0 0.25rem 0' }}><strong>Note:</strong> {entry.note}</p>
                <p style={{ margin: 0 }}><strong>AI Skin Desc:</strong> {entry.skin_description}</p>
              </div>
            ))}
        </div>
         {/* Analyze Button */}
         <button onClick={handleAnalyze} disabled={analysisLoading || log.length < 2} style={{ marginTop: '1rem' }}>
            {analysisLoading ? 'Analyzing...' : 'Analyze Triggers'}
          </button>
          {log.length < 2 && !analysisLoading && <p style={{fontSize: '0.8rem', color: '#888'}}>Need at least 2 entries to analyze.</p>}

         {/* Display Analysis */}
         {analysis && (
            <div className="result-box" style={{ marginTop: '1rem' }}>
                <h3>Potential Trigger Analysis</h3>
                <p style={{whiteSpace: 'pre-wrap'}}>{analysis}</p>
            </div>
         )}
         {analysisError && <p className="error" style={{marginTop: '1rem'}}>{analysisError}</p>}

      </div>

      {/* Column 2: The Form */}
      <div className="feature-form-area">
        <h3>Add New Log Entry</h3>
        <form onSubmit={handleLogSubmit}>
          <div className="form-group">
            <label htmlFor="file-skin">Upload Skin Photo:</label>
            <input
              type="file"
              id="file-skin" // ID added for clearing
              accept="image/png,image/jpeg"
              onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="note">Note (Mood, Food, Activity):</label>
            <input
              type="text"
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Ate pizza, felt stressed"
            />
          </div>
          {logError && <p className="error">{logError}</p>}
          <button type="submit" disabled={logLoading}>
            {logLoading ? 'Logging...' : 'Add Log Entry'}
          </button>
        </form>
      </div>
    </motion.div>
  );
}

export default SentiDerm;