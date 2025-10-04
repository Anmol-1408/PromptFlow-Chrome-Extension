import React, { useState, useEffect, useRef } from 'react'
import {
  Sparkles,
  Rocket,
  X,
  ChevronRight,
  Wand2,
  Loader2,
  CheckCircle,
  XCircle,
  GripVertical,
  Circle
} from 'lucide-react'

import { workflowAPI, chatAPI } from '../api'

const STORAGE_CHAT_ID_KEY = '__promptflow_chat_id'

const ContentPage = () => {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState('')
  const [chatId, setChatId] = useState(() => localStorage.getItem(STORAGE_CHAT_ID_KEY) || null)
  const [collapsed, setCollapsed] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const boxRef = useRef(null)
  const dragHandleRef = useRef(null)
  const toastTimeoutRef = useRef(null)
  const pos = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0, dragging: false })

  // Initialize chat
  useEffect(() => {
    const initializeChat = async () => {
      if (!isInitialized) {
        if (!chatId) {
          try {
            const newChat = await chatAPI.create("n8n Workflow Chat")
            const newChatId = String(newChat.id)
            setChatId(newChatId)
            localStorage.setItem(STORAGE_CHAT_ID_KEY, newChatId)
          } catch (error) {
            console.warn('Failed to create chat:', error)
          }
        }
        setIsInitialized(true)
      }
    }
    initializeChat()
  }, [isInitialized, chatId])

  // Drag handling
  useEffect(() => {
    const box = boxRef.current
    const handle = dragHandleRef.current
    if (!box || !handle) return

    const onMouseDown = (e) => {
      pos.current.dragging = true
      pos.current.offsetX = e.clientX - pos.current.x
      pos.current.offsetY = e.clientY - pos.current.y
      box.style.transition = 'none'
      document.body.style.userSelect = 'none'
      document.body.style.cursor = 'grabbing'
      document.addEventListener('mousemove', onMouseMove)
      document.addEventListener('mouseup', onMouseUp)
      e.preventDefault()
    }

    const onMouseMove = (e) => {
      if (!pos.current.dragging) return
      requestAnimationFrame(() => {
        pos.current.x = e.clientX - pos.current.offsetX
        pos.current.y = e.clientY - pos.current.offsetY
        const rect = boxRef.current.getBoundingClientRect()
        pos.current.x = Math.max(0, Math.min(pos.current.x, window.innerWidth - rect.width))
        pos.current.y = Math.max(0, Math.min(pos.current.y, window.innerHeight - rect.height))
        boxRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`
      })
    }

    const onMouseUp = () => {
      pos.current.dragging = false
      box.style.transition = 'all 0.3s ease'
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }

    handle.addEventListener('mousedown', onMouseDown)
    handle.style.cursor = 'grab'
    return () => {
      handle.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }
  }, [])

  // Cleanup toast
  useEffect(() => () => toastTimeoutRef.current && clearTimeout(toastTimeoutRef.current), [])

  // Prefill prompt from n8n selection
  useEffect(() => {
    const nuxt = window.$nuxt
    const store = nuxt?.$store
    if (!store) return
    const selectedNode = store.state.workflow?.nodes?.find((node) =>
      store.state.workflow.selection?.nodes?.includes(node.name)
    )
    if (selectedNode) setPrompt(`Create workflow based on node: ${selectedNode.name}`)
  }, [])

  const showToast = (message, duration = 8000) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current)
    if (collapsed && (message.includes('✅') || message.includes('❌'))) setCollapsed(false)
    setToast(message)
    toastTimeoutRef.current = setTimeout(() => {
      setToast('')
      toastTimeoutRef.current = null
    }, duration)
  }

  const injectWorkflow = (workflowJson) => {
    if (!workflowJson || typeof workflowJson !== 'object') {
      showToast('❌ Invalid workflow data')
      return
    }
    // Send workflow to page context via postMessage
    window.postMessage({ type: 'PROMPTFLOW_INJECT_WORKFLOW', workflow: workflowJson }, '*')
    showToast('⚡ Sending workflow to n8n...')
  }

  const handleSubmit = async () => {
    if (!prompt.trim()) return
    setLoading(true)
    try {
      const result = await workflowAPI.create(prompt, chatId)
      if (!result?.workflow_json || typeof result.workflow_json !== 'object') throw new Error('Invalid workflow returned')
      injectWorkflow(result.workflow_json)
      if (result.chat_id && result.chat_id !== chatId) {
        setChatId(String(result.chat_id))
        localStorage.setItem(STORAGE_CHAT_ID_KEY, String(result.chat_id))
      }
    } catch (err) {
      console.error('Workflow generation error:', err)
      let errorMessage = 'Failed to generate workflow.'
      if (err.message?.includes('401')) errorMessage = 'Authentication required. Please login first.'
      if (err.message?.includes('403')) errorMessage = 'Session expired. Please login again.'
      if (err.message?.includes('429')) errorMessage = 'Too many requests. Please try later.'
      if (err.message?.includes('500')) errorMessage = 'Server error. Please try later.'
      showToast('❌ ' + errorMessage)
    } finally {
      setLoading(false)
      setPrompt('')
    }
  }

  return (
    <>
      <div
        ref={boxRef}
        className={`fixed top-4 left-4 bg-white/95 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl z-[99999] transition-all duration-300 hover-lift ${
          collapsed ? 'max-w-[180px]' : 'max-w-[480px] w-[480px]'
        } ${isHovered ? 'shadow-4xl scale-105' : 'shadow-3xl'}`}
        style={{ transform: 'translate(0, 0)', background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.95) 100%)' }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div
          ref={dragHandleRef}
          className="cursor-grab active:cursor-grabbing bg-gradient-to-r from-blue-500 to-purple-600 px-5 py-3 rounded-t-2xl text-sm font-bold text-white select-none flex items-center gap-2"
        >
          <GripVertical className="w-4 h-4 text-white/70" />
          <Sparkles className="w-4 h-4 text-white/90" />
          <span className="font-semibold tracking-wide">PromptFlow AI Assistant</span>
          <div className="ml-auto flex gap-1">
            <Circle className="w-2 h-2 text-white/60 fill-current" />
            <Circle className="w-2 h-2 text-white/60 fill-current" />
            <Circle className="w-2 h-2 text-white/60 fill-current" />
          </div>
        </div>

        {!collapsed && (
          <div className="p-6 space-y-4">
            <div className="relative group">
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full p-4 pr-12 border-2 border-gray-200 rounded-xl text-sm focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all duration-200 placeholder-gray-400 bg-gray-50/50"
                placeholder="Describe your workflow idea..."
                onKeyDown={(e) => e.key === 'Enter' && !loading && prompt.trim() && handleSubmit()}
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                {prompt.trim() ? <Sparkles className="w-5 h-5" /> : <Wand2 className="w-5 h-5" />}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleSubmit}
                disabled={loading || !prompt.trim()}
                className={`flex-1 px-6 py-3 text-sm font-semibold rounded-xl text-white transition-all duration-200 flex items-center justify-center gap-2 ${
                  loading || !prompt.trim()
                    ? 'bg-gray-300 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700'
                }`}
              >
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Creating...</> : <><Rocket className="w-4 h-4" />Create Workflow</>}
              </button>

              <button onClick={() => setCollapsed(true)} className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            {chatId && (
              <div className="text-xs text-gray-500 flex items-center gap-2 mt-2">
                <CheckCircle className="w-3 h-3 text-green-400" />
                Connected to chat session
              </div>
            )}
          </div>
        )}

        {collapsed && (
          <div className="p-3 flex justify-center items-center">
            <button
              onClick={() => setCollapsed(false)}
              className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-xl flex items-center gap-2"
            >
              <ChevronRight className="w-5 h-5" />
              <span className="text-sm font-medium">Expand</span>
            </button>
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-sm px-6 py-3 rounded-2xl shadow-2xl z-[99999]">
          <div className="flex items-center gap-2">
            {toast.includes('❌') ? <XCircle className="w-4 h-4 text-red-400" /> : <CheckCircle className="w-4 h-4 text-green-400" />}
            {toast.replace('❌ ', '').replace('✅ ', '')}
          </div>
        </div>
      )}
    </>
  )
}

export default ContentPage
