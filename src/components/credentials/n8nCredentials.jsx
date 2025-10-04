import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Server, Key, Plus, CheckCircle, AlertCircle, Loader2, ExternalLink, Trash2 } from 'lucide-react'
import { credentialsAPI } from '../../api'

function N8nCredentials() {
    const [credentials, setCredentials] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [deletingId, setDeletingId] = useState(null)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null)
    
    // Form state
    const [formData, setFormData] = useState({
        credential_name: '',
        n8n_url: '',
        n8n_api_key: ''
    })

    // Load credentials on component mount
    useEffect(() => {
        loadCredentials()
    }, [])

    const loadCredentials = async () => {
        try {
            setLoading(true)
            setError('')
            const data = await credentialsAPI.list()
            setCredentials(Array.isArray(data) ? data : data.results || [])
        } catch (err) {
            console.error('Failed to load credentials:', err)
            if (err.message && err.message.includes('403')) {
                setError('Your session is expired please login again')
            } else {
                setError('Failed to load n8n credentials')
            }
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        if (!formData.credential_name.trim() || !formData.n8n_url.trim() || !formData.n8n_api_key.trim()) {
            setError('All fields are required')
            return
        }

        try {
            setSubmitting(true)
            setError('')
            
            await credentialsAPI.create(
                formData.n8n_url.trim(),
                formData.n8n_api_key.trim(),
                formData.credential_name.trim()
            )
            
            // Reset form and reload credentials
            setFormData({ credential_name: '', n8n_url: '', n8n_api_key: '' })
            setShowForm(false)
            await loadCredentials()
            
        } catch (err) {
            console.error('Failed to create credentials:', err)
            if (err.message && err.message.includes('403')) {
                setError('Your session is expired please login again')
            } else {
                setError(err.message || 'Failed to save credentials')
            }
        } finally {
            setSubmitting(false)
        }
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleDelete = async (credentialId) => {
        try {
            setDeletingId(credentialId)
            setError('')
            
            await credentialsAPI.delete(credentialId)
            
            // Remove from local state
            setCredentials(prev => prev.filter(cred => cred.id !== credentialId))
            setShowDeleteConfirm(null)
            
        } catch (err) {
            console.error('Failed to delete credential:', err)
            if (err.message && err.message.includes('403')) {
                setError('Your session is expired please login again')
            } else {
                setError(err.message || 'Failed to delete credential')
            }
        } finally {
            setDeletingId(null)
        }
    }

    const fadeInUp = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5 }
    }

    if (loading) {
        return (
            <motion.div 
                className="flex flex-col items-center justify-center py-12"
                {...fadeInUp}
            >
                <Loader2 className="w-8 h-8 animate-spin text-blue-400 mb-4" />
                <p className="text-gray-300">Loading n8n credentials...</p>
            </motion.div>
        )
    }

    // Show credentials if they exist
    if (credentials.length > 0) {
        return (
            <motion.div 
                className="space-y-4 bg-gray-900/80 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl"
                {...fadeInUp}
            >
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Server className="w-5 h-5 text-blue-400" />
                        n8n Credentials
                    </h3>
                    
                </div>

                <div className="grid gap-4">
                    {credentials.map((credential) => (
                        <motion.div
                            key={credential.id}
                            className="bg-gray-800/80 border border-white/10 rounded-xl p-4 hover:bg-gray-800/90 hover:border-white/20 transition-all shadow"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <CheckCircle className="w-4 h-4 text-green-400" />
                                        <h4 className="font-medium text-white">
                                            {credential.credential_name}
                                        </h4>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 text-sm text-gray-300">
                                        <ExternalLink className="w-4 h-4" />
                                        <span className="font-mono">
                                            {credential.n8n_url}
                                        </span>
                                    </div>
                                    
                                    <div className="mt-2 text-xs text-gray-400">
                                        Created: {new Date(credential.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                                
                                <div className="ml-4">
                                    <button
                                        onClick={() => setShowDeleteConfirm(credential.id)}
                                        disabled={deletingId === credential.id}
                                        className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50"
                                        title="Delete credential"
                                    >
                                        {deletingId === credential.id ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Trash2 className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Add form modal */}
                {showForm && (
                    <motion.div
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="bg-gray-900/95 backdrop-blur-xl rounded-xl p-6 w-full max-w-md border border-white/20 shadow-2xl"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                        >
                            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                <Key className="w-5 h-5 text-blue-400" />
                                Add n8n Credentials
                            </h3>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">
                                        Credential Name
                                    </label>
                                    <input
                                        type="text"
                                        name="credential_name"
                                        value={formData.credential_name}
                                        onChange={handleInputChange}
                                        className="w-full p-3 bg-gray-800/80 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-gray-400"
                                        placeholder="My n8n Instance"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">
                                        n8n URL
                                    </label>
                                    <input
                                        type="url"
                                        name="n8n_url"
                                        value={formData.n8n_url}
                                        onChange={handleInputChange}
                                        className="w-full p-3 bg-gray-800/80 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-gray-400"
                                        placeholder="https://your-n8n-instance.com"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">
                                        API Key
                                    </label>
                                    <input
                                        type="password"
                                        name="n8n_api_key"
                                        value={formData.n8n_api_key}
                                        onChange={handleInputChange}
                                        className="w-full p-3 bg-gray-800/80 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-gray-400"
                                        placeholder="Your n8n API key"
                                        required
                                    />
                                </div>

                                {error && (
                                    <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/20 p-3 rounded-lg border border-red-500/30">
                                        <AlertCircle className="w-4 h-4" />
                                        {error}
                                    </div>
                                )}

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowForm(false)
                                            setError('')
                                            setFormData({ credential_name: '', n8n_url: '', n8n_api_key: '' })
                                        }}
                                        className="flex-1 px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors border border-white/20"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:from-blue-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Saving...
                                            </>
                                        ) : (
                                            'Save Credentials'
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}

                {/* Delete confirmation modal */}
                {showDeleteConfirm && (
                    <motion.div
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="bg-gray-900/95 backdrop-blur-xl rounded-xl p-6 w-full max-w-md border border-white/20 shadow-2xl"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center border border-red-500/30">
                                    <Trash2 className="w-5 h-5 text-red-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-white">
                                        Delete Credential
                                    </h3>
                                    <p className="text-sm text-gray-400">
                                        This action cannot be undone
                                    </p>
                                </div>
                            </div>

                            <p className="text-gray-300 mb-6">
                                Are you sure you want to delete this n8n credential? 
                                You'll need to add it again to continue using this n8n instance.
                            </p>

                            {error && (
                                <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/20 p-3 rounded-lg mb-4 border border-red-500/30">
                                    <AlertCircle className="w-4 h-4" />
                                    {error}
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowDeleteConfirm(null)
                                        setError('')
                                    }}
                                    className="flex-1 px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors border border-white/20"
                                    disabled={deletingId === showDeleteConfirm}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleDelete(showDeleteConfirm)}
                                    disabled={deletingId === showDeleteConfirm}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                                >
                                    {deletingId === showDeleteConfirm ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Deleting...
                                        </>
                                    ) : (
                                        <>
                                            <Trash2 className="w-4 h-4" />
                                            Delete
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </motion.div>
        )
    }

    // Show form if no credentials exist
    return (
        <motion.div 
            className="max-w-md mx-auto bg-gray-900/80 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl"
            {...fadeInUp}
        >
            <div className="text-center mb-6">
                <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-400/30">
                    <Server className="w-8 h-8 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                    Setup n8n Credentials
                </h3>
                <p className="text-gray-300 text-sm">
                    Connect your n8n instance to start generating workflows
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                        Credential Name
                    </label>
                    <input
                        type="text"
                        name="credential_name"
                        value={formData.credential_name}
                        onChange={handleInputChange}
                        className="w-full p-3 bg-gray-800/80 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-gray-400"
                        placeholder="My n8n Instance"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                        n8n URL
                    </label>
                    <input
                        type="url"
                        name="n8n_url"
                        value={formData.n8n_url}
                        onChange={handleInputChange}
                        className="w-full p-3 bg-gray-800/80 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-gray-400"
                        placeholder="https://your-n8n-instance.com"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                        API Key
                    </label>
                    <input
                        type="password"
                        name="n8n_api_key"
                        value={formData.n8n_api_key}
                        onChange={handleInputChange}
                        className="w-full p-3 bg-gray-800/80 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-gray-400"
                        placeholder="Your n8n API key"
                        required
                    />
                </div>

                {error && (
                    <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/20 p-3 rounded-lg border border-red-500/30">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:from-blue-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium transition-all hover:scale-105 active:scale-95"
                >
                    {submitting ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Saving Credentials...
                        </>
                    ) : (
                        <>
                            <Key className="w-4 h-4" />
                            Save n8n Credentials
                        </>
                    )}
                </button>
            </form>
        </motion.div>
    )
}

export default N8nCredentials
