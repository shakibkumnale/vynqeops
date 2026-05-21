import React from 'react';
import Markdown from 'react-markdown';

export default function SummaryPanel({ summary, loading, onClose }) {
  return (
    <div className="detail-panel">
      <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '15px' }}>
          ✨ Daily Summary
        </div>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '16px', padding: '2px 4px' }}
        >
          ×
        </button>
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
            <div className="loading-spinner" />
            <p>Generating summary...</p>
          </div>
        ) : summary ? (
          <div className="markdown-body">
            <Markdown>{summary}</Markdown>
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '40px' }}>
            No summary generated yet.
          </div>
        )}
      </div>
    </div>
  );
}
