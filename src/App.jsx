// App.jsx
//
// Root component. Wires the layout together.
//
// KNOWN ISSUES (intentional bugs for the challenge):
//
//   T-02: Workflow cards below are HARDCODED. data.json is loaded via
//         useWorkflows() but `data` is not used to render the grid.
//         The grid renders 3 static placeholder cards instead.
//         Fix: replace hardcoded HARDCODED_CARDS with data?.workflows
//         and pass each workflow to <WorkflowCard>.
//
//   T-03: FilterBar's onFilterChange and onSearchChange are wired here
//         but FilterBar never calls them (see FilterBar.jsx).
//         Fix: fix the bug in FilterBar.jsx first, then filtering works.
//
//   T-04: useWorkflows has no loading/error state. Even if you fix the
//         hook, you need to render loading/error UI here too.
//
//   T-08: ActionBar is imported but commented out. The suggested_actions
//         field in data.json hints at what this could do.
//         // import ActionBar from './components/ActionBar'
//         // TODO: T-08 — <ActionBar workflow={selectedWorkflow} />

import React, { useState, useEffect } from 'react'
import { useWorkflows } from './hooks/useWorkflows'
import FilterBar from './components/FilterBar'
import WorkflowCard from './components/WorkflowCard'
import DetailPanel from './components/DetailPanel'
import SummaryPanel from './components/SummaryPanel'
import ApiKeyModal from './components/ApiKeyModal'
import ActivityFeed from './components/ActivityFeed'
import StatusBadge from './components/StatusBadge'

// TODO: T-08
// import ActionBar from './components/ActionBar'


export default function App() {
  const { data, loading, error } = useWorkflows()

  const [activeFilter, setActiveFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedWorkflow, setSelectedWorkflow] = useState(null)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  // T-09: AI Summary State
  const [showApiKeyPrompt, setShowApiKeyPrompt] = useState(false)
  const [showSummaryPanel, setShowSummaryPanel] = useState(false)
  const [isSummarising, setIsSummarising] = useState(false)
  const [aiSummary, setAiSummary] = useState('')

  // Pagination State
  const [visibleCount, setVisibleCount] = useState(6)

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(6)
  }, [activeFilter, searchQuery])

  // Fixed T-04: Added loading and error UI
  if (loading) return (
    <div className="state-fullscreen">
      <div className="loading-spinner"></div>
      <p>Loading workflows...</p>
    </div>
  )
  if (error) return (
    <div className="state-fullscreen">
      <div className="error-icon">⚠️</div>
      <p>Error: {error.message}</p>
    </div>
  )

  // T-02: `data` is loaded but not used — grid uses HARDCODED_CARDS.
  // Fix: replace HARDCODED_CARDS with filtered data?.workflows
  //
  // Fixed T-03: Filter logic implemented
  const displayedWorkflows = (data?.workflows || []).filter(w => {
    const matchesFilter = activeFilter === 'all' || w.status?.toLowerCase() === activeFilter.toLowerCase();
    const matchesSearch = !searchQuery || 
      w.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      w.client_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const visibleWorkflows = displayedWorkflows.slice(0, visibleCount);

  const handleSummarise = () => {
    const apiKey = localStorage.getItem('gemini_api_key')
    if (!apiKey) {
      setShowApiKeyPrompt(true)
      return
    }
    generateSummary(apiKey)
  }

  const handleApiKeySubmit = (key) => {
    localStorage.setItem('gemini_api_key', key)
    generateSummary(key)
  }

  const generateSummary = async (apiKey) => {
    setShowApiKeyPrompt(false)
    setSelectedWorkflow(null) // Close detail panel if open
    setShowSummaryPanel(true)
    setIsSummarising(true)
    setAiSummary('')

    try {
      const prompt = `You are an operations manager assistant. Please provide a brief 2-paragraph summary of today's active workflows and recent activity.
      
Workflows: ${JSON.stringify(displayedWorkflows.map(w => ({ id: w.id, title: w.title, status: w.status })))}

Recent Activity: ${JSON.stringify(data?.activity_log?.slice(0, 5))}`

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      })

      if (!response.ok) {
        throw new Error('Failed to generate summary. Please check your API key.')
      }

      const result = await response.json()
      setAiSummary(result.candidates[0].content.parts[0].text)
    } catch (err) {
      setAiSummary(`**Error:** ${err.message}`)
    } finally {
      setIsSummarising(false)
    }
  }

  return (
    <div className="app-shell">
      {showApiKeyPrompt && (
        <ApiKeyModal
          onSubmit={handleApiKeySubmit}
          onCancel={() => setShowApiKeyPrompt(false)}
        />
      )}

      {/* Top bar */}
      <header className="topbar">
        <div className="topbar-logo">
          vynqe<span>ops</span>
        </div>

        <button 
          className="mobile-nav-toggle"
          onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
        >
          {isMobileNavOpen ? '✕' : '☰'}
        </button>

        <div className={`topbar-content ${isMobileNavOpen ? 'open' : ''}`}>
          {/* Status count — T-07: replaced inline logic with StatusBadge */}
          <div className="topbar-statuses">
            {['active', 'blocked', 'review'].map(s => {
              const count = displayedWorkflows.filter(
                w => w.status?.toLowerCase() === s
              ).length
              return (
                <StatusBadge 
                  key={s}
                  status={s}
                  label={`${count} ${s}`}
                  style={{ fontSize: '11px' }}
                />
              )
            })}
          </div>

          <div className="topbar-meta">
            {data ? `${data.workflows.length} workflows loaded` : 'loading data...'}
          </div>
        </div>
      </header>

      {/* Filter bar */}
      <FilterBar
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSummarise={handleSummarise}
      />

      {/* Main body */}
      <div className="main-body">
        <div className="content-area">

          {/* Workflow grid */}
          <div className="workflow-grid-container">
            <div className="workflow-grid">
              {visibleWorkflows.map(workflow => (
                <WorkflowCard
                  key={workflow.id}
                  workflow={workflow}
                  isSelected={selectedWorkflow?.id === workflow.id}
                  onClick={(wf) => {
                    setShowSummaryPanel(false);
                    setSelectedWorkflow(wf);
                  }}
                />
              ))}
            </div>
            {visibleCount < displayedWorkflows.length && (
              <div style={{ textAlign: 'center', marginTop: '24px' }}>
                <button 
                  onClick={() => setVisibleCount(c => c + 6)}
                  className="filter-btn" 
                  style={{ padding: '8px 24px', fontSize: '13px' }}
                >
                  Load More Workflows
                </button>
              </div>
            )}
          </div>

          {/* Activity feed — T-06: shell only */}
          <ActivityFeed
            activityLog={data?.activity_log}
            users={data?.users}
            workflows={data?.workflows}
          />
        </div>

        {/* Detail or Summary panel */}
        {showSummaryPanel ? (
          <SummaryPanel
            summary={aiSummary}
            loading={isSummarising}
            onClose={() => setShowSummaryPanel(false)}
          />
        ) : (
          <DetailPanel
            workflow={selectedWorkflow}
            onClose={() => setSelectedWorkflow(null)}
          />
        )}
      </div>

      {/* TODO: T-08 */}
      {/* <ActionBar workflow={selectedWorkflow} /> */}
    </div>
  )
}
