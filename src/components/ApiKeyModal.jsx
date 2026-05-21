import React, { useState } from 'react';

export default function ApiKeyModal({ onSubmit, onCancel }) {
  const [key, setKey] = useState('');

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{
        background: 'var(--bg-surface)', padding: '24px', borderRadius: '8px',
        width: '400px', maxWidth: '90%', border: '1px solid var(--border)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>Enter Gemini API Key</h3>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
          To generate an AI summary, please provide your Google Gemini API key. It will be stored locally in your browser.
        </p>
        <input 
          type="password"
          value={key}
          onChange={e => setKey(e.target.value)}
          placeholder="AIzaSy..."
          style={{
            width: '100%', padding: '8px 12px', border: '1px solid var(--border)',
            borderRadius: '4px', background: 'var(--bg-elevated)', color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)', fontSize: '13px', marginBottom: '16px', boxSizing: 'border-box'
          }}
          autoFocus
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button 
            onClick={onCancel}
            style={{ padding: '6px 12px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-primary)', borderRadius: '4px', cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button 
            onClick={() => onSubmit(key)}
            disabled={!key}
            style={{ padding: '6px 12px', background: 'var(--text-primary)', border: 'none', color: 'var(--bg-base)', borderRadius: '4px', cursor: 'pointer', opacity: key ? 1 : 0.5 }}
          >
            Save & Summarise
          </button>
        </div>
      </div>
    </div>
  );
}
