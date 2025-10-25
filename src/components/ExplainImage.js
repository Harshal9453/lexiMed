import React, { useState } from 'react';
import { motion } from 'framer-motion';

function ExplainImage() {
  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState('');
  // --- STATE CHANGE: Store structured data ---
  const [result, setResult] = useState(null); // Will hold the explanation_data object
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !question) {
      setError('Please upload an image and ask a question.');
      return;
    }
    setLoading(true);
    setResult(null); // Reset result
    setError(null);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('question', question);
    try {
      const response = await fetch('http://localhost:8001/explain_image', { // Adjust port
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Something went wrong');
      }
      const data = await response.json();
      setResult(data.explanation_data); // Store the structured data object
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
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
        <h2>Explain Medical Images</h2>
        <p>
          Upload an X-Ray, MRI, or CT scan and ask a general question. Get an
          educational explanation of what you're looking at (e.g., "What is a
          femur?"). **Not for diagnosis.**
        </p>
      </div>

      {/* Column 2: The Form & Results */}
      <div className="feature-form-area">
        {/* --- Form remains the same --- */}
        <form onSubmit={handleSubmit}>
          {/* ... (form inputs remain the same) ... */}
           <div className="form-group">
            <label htmlFor="question">Your Question:</label>
            <input
              type="text"
              id="question"
              placeholder="e.g., What part of the body is this X-ray showing?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="file-image">Upload Image:</label>
            <input
              type="file"
              id="file-image"
              accept="image/png,image/jpeg"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? 'Analyzing...' : 'Get Explanation'}
          </button>
        </form>

        {loading && (
          <p className="loading">Generating educational content...</p>
        )}
        {error && <p className="error">{error}</p>}

        {/* --- NEW: Rendering the structured explanation --- */}
        {result && (
          <div className="result-box" style={{ marginTop: '1.5rem', fontFamily: '-apple-system, sans-serif' }}>
            {result.title && <h3 style={{ marginTop: 0 }}>{result.title}</h3>}
            {result.general_explanation && (
              <p style={{ color: '#555', fontStyle: 'italic', fontSize: '0.9rem' }}>
                {result.general_explanation}
              </p>
            )}
            {result.specific_answer && (
              <p style={{ marginTop: '1rem' }}>{result.specific_answer}</p>
            )}
             {/* Always show the disclaimer */}
            <p style={{
                marginTop: '1.5rem',
                color: '#D9534F', // Use error color for emphasis
                background: '#FDF2F2',
                border: '1px solid #F0CCCC',
                padding: '0.75rem',
                borderRadius: '8px',
                fontSize: '0.9rem',
                fontWeight: '500' // Make it slightly bolder
              }}>
               <strong>Disclaimer:</strong> {result.disclaimer || "This explanation is for general educational purposes only and is not medical advice. Consult a healthcare professional for image interpretation or diagnosis."}
             </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default ExplainImage;