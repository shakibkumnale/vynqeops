// ActivityFeed.jsx
//
// T-06: Activity feed component.
//
// This is a SHELL. The container renders and the header shows,
// but nothing is displayed inside it.
//
// Candidate's job:
//   - Receive `activityLog` and `users` as props
//   - Sort entries newest first
//   - For each entry render: timestamp, user name (look up from users),
//     action text, and the workflow ID it belongs to
//   - Handle edge cases in the data:
//       - user: null (anonymous entries)
//       - action: "" (empty action string — wf_039)
//       - duplicate entries (act_022 and act_023 are identical)
//       - act_040 references wf_999 which doesn't exist in workflows
//
// The CSS for .activity-feed and .activity-feed-header is in global.css.
//
// Inline status colour — T-07: 4th copy of this logic. Extract to StatusBadge.

import React, { useState } from 'react'

export default function ActivityFeed({ activityLog, users, workflows }) {
  const [visibleCount, setVisibleCount] = useState(6);

  // Deduplicate and filter data
  const validWorkflows = new Set((workflows || []).map(w => w.id));
  const seen = new Set();
  
  const sortedAndFiltered = [...(activityLog ?? [])]
    .filter(entry => {
      // 1. Filter out orphaned entries (workflow doesn't exist)
      if (!validWorkflows.has(entry.workflow_id)) return false;
      
      // 2. Deduplicate exact same actions
      const sig = `${entry.timestamp}-${entry.workflow_id}-${entry.user}-${entry.action}`;
      if (seen.has(sig)) return false;
      seen.add(sig);
      
      return true;
    })
    .sort((a, b) => {
      const timeA = typeof a.timestamp === 'number' ? a.timestamp * 1000 : new Date(a.timestamp).getTime();
      const timeB = typeof b.timestamp === 'number' ? b.timestamp * 1000 : new Date(b.timestamp).getTime();
      return timeB - timeA;
    });

  return (
    <div className="activity-feed">
      <div className="activity-feed-header">Activity</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {sortedAndFiltered.slice(0, visibleCount).map(entry => {
          const userName = entry.user && users?.[entry.user] ? users[entry.user].name : 'System';
          const actionText = entry.action || 'performed an unknown action';
          const time = typeof entry.timestamp === 'number' ? entry.timestamp * 1000 : entry.timestamp;
          const formattedTime = new Date(time).toLocaleString();

          return (
            <div key={entry.id} style={{ fontSize: '11px', display: 'flex', gap: '8px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--status-active)', marginTop: '4px', flexShrink: 0 }} />
              <div>
                <div>
                  <strong>{userName}</strong> {actionText} <span style={{ color: 'var(--text-muted)' }}>({entry.workflow_id})</span>
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '9px', marginTop: '2px' }}>
                  {formattedTime}
                </div>
              </div>
            </div>
          );
        })}
        {sortedAndFiltered.length === 0 && (
          <div style={{ color: 'var(--text-muted)', fontSize: '11px', fontStyle: 'italic' }}>
            No activity found.
          </div>
        )}
        {visibleCount < sortedAndFiltered.length && (
          <div style={{ textAlign: 'center', marginTop: '4px' }}>
            <button 
              onClick={() => setVisibleCount(c => c + 6)}
              className="filter-btn"
              style={{ width: '100%', padding: '6px' }}
            >
              Load More Activity
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
