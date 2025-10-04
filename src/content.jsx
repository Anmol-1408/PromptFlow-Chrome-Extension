import './index.css'

import { createRoot } from 'react-dom/client'
import React, { StrictMode, useState, useEffect, useCallback } from 'react'
import ContentPage from './content/ContentPage'

const root = document.createElement('div')
root.id = '__promptflow'
document.body.appendChild(root)

const Show = () => {
  const [isVisible, setIsVisible] = useState(false)

  // Update visibility based on storage
  const updateVisibility = useCallback(() => {
    const status = localStorage.getItem('promptflow_content_active')
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.get(['promptflow_content_active'], (result) => {
        const newValue = !!result.promptflow_content_active
        setIsVisible(newValue)
        if (localStorage.getItem('promptflow_content_active') !== String(newValue)) {
          localStorage.setItem('promptflow_content_active', newValue)
        }
      })
    } else {
      setIsVisible(status === 'true')
    }
  }, [])

  useEffect(() => {
    updateVisibility()

    const onStorageChange = () => updateVisibility()
    window.addEventListener('storage', onStorageChange)

    let chromeListener
    if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
      chromeListener = (changes, area) => {
        if (area === 'local' && changes.promptflow_content_active) {
          const newValue = !!changes.promptflow_content_active.newValue
          setIsVisible(newValue)
          localStorage.setItem('promptflow_content_active', newValue)
        }
      }
      chrome.storage.onChanged.addListener(chromeListener)
    }

    return () => {
      window.removeEventListener('storage', onStorageChange)
      if (chromeListener) chrome.storage.onChanged.removeListener(chromeListener)
    }
  }, [updateVisibility])

  // Inject extension script into page context
  useEffect(() => {
    const script = document.createElement('script')
    script.src = chrome.runtime.getURL('injection.js')
    script.onload = () => script.remove()
    (document.head || document.documentElement).appendChild(script)
  }, [])

  return isVisible ? <ContentPage /> : null
}

createRoot(root).render(
  <StrictMode>
    <Show />
  </StrictMode>
)
