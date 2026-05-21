// useWorkflows.js
// Custom hook that loads workflow data from data.json.
//
// KNOWN ISSUES (intentional — see task list):
//   T-04: No loading state — component renders with null data during fetch.
//   T-04: No error handling — if fetch fails, the app goes blank silently.
//         Fix: add loading/error states and render feedback to the user.

import { useState, useEffect } from 'react'

export function useWorkflows() {
  // Fixed T-04: loading starts as true
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [data, setData] = useState(null)

  useEffect(() => {
    // Fixed T-04: added error handling, loading lifecycle, and dependency array
    setLoading(true)
    fetch('/data.json')
  //  fetch('/d=ata.json') error checking 
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
        return res.json()
      })
      .then(json => {
        setData(json)
      })
      .catch(err => {
        setError(err)
      })
      .finally(() => {
        setLoading(false) // comment this for loading sipnner
      })
  }, [])

  return { data, loading, error }
}
