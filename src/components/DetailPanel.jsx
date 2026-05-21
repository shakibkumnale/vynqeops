// DetailPanel.jsx
//
// T-05: Task detail side panel.
//
// This component is a SHELL. It renders the container and empty state
// but contains no real content logic. Candidate's job:
//   - Show workflow title, client, status (use StatusBadge — T-07)
//   - Render status history timeline from workflow.history
//   - Show last updated, due date, assignee
//   - Add a notes field (read from workflow.notes, allow editing)
//   - Panel should slide in when a card is selected
//
// The panel container and CSS class already exist in global.css.
// Wire it up here.
//
// Inline status colour map — copy-pasted again (T-07: extract to StatusBadge)

import React from 'react'
import StatusBadge from './StatusBadge'



export default function DetailPanel({ workflow, onClose }) {
  if (!workflow) {
    return (
      <div className="detail-panel empty">
        <div className="detail-panel-empty">
          Select a workflow<br />to see details
        </div>
      </div>
    )
  }

  // TODO (T-05): Build the full detail view here.
  // Right now it just shows the title and a placeholder.
  // Candidate should add:
  //   - Status badge (T-07)
  //   - Assignee
  //   - Due date / created date
  //   - Progress bar
  //   - History timeline (workflow.history)
  //   - Notes field
  //   - suggested_actions array (hint for T-08)

  return (
    <div className="detail-panel">
      <div style={{ padding: '20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px' }}>
              {workflow.id}
            </div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 600,
              fontSize: '15px',
              lineHeight: 1.3,
            }}>
              {workflow.title}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {workflow.client_name || <span style={{ color: 'var(--text-muted)' }}>No client</span>}
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '16px',
              lineHeight: 1,
              padding: '2px 4px',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ marginTop: '12px' }}>
          <StatusBadge status={workflow.status} style={{ fontSize: '12px' }} />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        {/* Detail Body */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12px' }}>
            <div>
              <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Assignee</div>
              <div style={{ color: 'var(--text-primary)' }}>
                {Array.isArray(workflow.assignee) 
                  ? workflow.assignee.map(a => a.name).join(', ') 
                  : workflow.assignee?.name || 'Unassigned'}
              </div>
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Progress</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ flex: 1, height: '4px', background: 'var(--bg-elevated)', borderRadius: '2px' }}>
                  <div style={{
                    width: `${Math.max(0, Math.min(100, Number(workflow.progress) || 0))}%`,
                    height: '100%',
                    background: 'var(--text-primary)',
                    borderRadius: '2px'
                  }} />
                </div>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {Math.max(0, Math.min(100, Number(workflow.progress) || 0))}%
                </span>
              </div>
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Created At</div>
              <div style={{ color: 'var(--text-primary)' }}>
                {workflow.created_at ? new Date(typeof workflow.created_at === 'number' ? workflow.created_at * 1000 : workflow.created_at).toLocaleDateString() : 'Unknown'}
              </div>
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Due Date</div>
              <div style={{ color: 'var(--text-primary)' }}>
                {workflow.due_date ? new Date(workflow.due_date).toLocaleDateString() : 'No due date'}
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', margin: '8px 0' }} />

          <div>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600 }}>Notes</div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {workflow.notes || 'No notes available.'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600 }}>Suggested Actions</div>
            <div className="tags">
              {(Array.isArray(workflow.suggested_actions) ? workflow.suggested_actions : []).map(action => (
                <span key={action} className="tag">{action.replace('_', ' ')}</span>
              ))}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', margin: '8px 0' }} />

          <div>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', marginBottom: '12px', fontWeight: 600 }}>History</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(Array.isArray(workflow.history) ? workflow.history : []).map((event, idx) => (
                <div key={idx} style={{ fontSize: '12px', display: 'flex', gap: '8px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--border)', marginTop: '4px', flexShrink: 0 }} />
                  <div>
                    <div style={{ color: 'var(--text-primary)' }}>{event.action || 'Unknown action'}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '10px', marginTop: '2px' }}>
                      {event.timestamp ? new Date(typeof event.timestamp === 'number' ? event.timestamp * 1000 : event.timestamp).toLocaleString() : 'Unknown time'} • {event.user || 'System'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
