import { useState, useRef, useCallback } from 'react'
import Editor from '@monaco-editor/react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import {
  Send, Copy, Download, Trash2, Sparkles, Code2, Play, Bot, User, Loader2,
  ChevronRight, PanelBottom, Files, Search, GitGraph, Settings, Plus, X,
  ChevronDown, ChevronLeft, Folder, File, FileCode, Terminal, LogOut, Zap,
  Code
} from 'lucide-react'

const filesInitial = {
  'src': {
    type: 'folder',
    children: ['index.js', 'App.js', 'utils.js']
  },
  'index.js': {
    type: 'file',
    language: 'javascript',
    content: `// Welcome to DevFlow AI
// Start coding with intelligent assistance

function solveProblem() {
  const greeting = "Hello, DevFlow AI!";
  console.log(greeting);
  return greeting;
}

solveProblem();`
  },
  'App.js': {
    type: 'file',
    language: 'javascript',
    content: `// React Component
import { useState, useEffect } from 'react';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="App">
      <h1>Counter: {count}</h1>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}

export default App;`
  },
  'utils.js': {
    type: 'file',
    language: 'javascript',
    content: `// Utility functions
export const formatDate = (date) => {
  return new Intl.DateTimeFormat('en-US').format(date);
};

export const capitalize = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};`
  },
  'styles.css': {
    type: 'file',
    language: 'css',
    content: `/* Main Styles */
:root {
  --primary: #8b5cf6;
  --background: #1e1e1e;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: var(--background);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}`
  },
  'package.json': {
    type: 'file',
    language: 'json',
    content: `{
  "name": "my-app",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  }
}`
  }
}

const AIEditor = () => {
  const [files, setFiles] = useState(filesInitial)
  const [activeFile, setActiveFile] = useState('index.js')
  const [openFiles, setOpenFiles] = useState(['index.js'])
  const [conversation, setConversation] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [activityBarItem, setActivityBarItem] = useState('explorer')
  const [sidebarVisible, setSidebarVisible] = useState(true)
  const [bottomPanelVisible, setBottomPanelVisible] = useState(true)
  const [bottomPanelTab, setBottomPanelTab] = useState('terminal')
  const [expandedFolders, setExpandedFolders] = useState(['src'])
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const messagesEndRef = useRef(null)
  const editorRef = useRef(null)

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor
  }

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const getCurrentFileContent = () => {
    return files[activeFile]?.content || ''
  }

  const handleFileSelect = (filename) => {
    setActiveFile(filename)
    if (!openFiles.includes(filename)) {
      setOpenFiles([...openFiles, filename])
    }
  }

  const closeFile = (filename) => {
    const newOpenFiles = openFiles.filter(f => f !== filename)
    setOpenFiles(newOpenFiles)
    if (activeFile === filename) {
      setActiveFile(newOpenFiles[newOpenFiles.length - 1] || '')
    }
  }

  const toggleFolder = (folder) => {
    setExpandedFolders(prev => 
      prev.includes(folder) 
        ? prev.filter(f => f !== folder)
        : [...prev, folder]
    )
  }

  const updateFileContent = (content) => {
    setFiles(prev => ({
      ...prev,
      [activeFile]: { ...prev[activeFile], content }
    }))
  }

  const scrollToBottomCallback = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return

    const userMessage = inputMessage
    setInputMessage('')
    setIsLoading(true)

    const newConversation = [...conversation, { role: 'user', content: userMessage }]
    setConversation(newConversation)

    try {
      const { data } = await axios.post('/api/ai/chat', {
        message: userMessage,
        conversation: newConversation,
      })

      setConversation([...newConversation, { role: 'assistant', content: data.response }])
    } catch (error) {
      toast.error('Failed to get AI response')
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const applyToEditor = (responseCode) => {
    updateFileContent(responseCode)
    toast.success('Code applied to editor!')
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text || getCurrentFileContent())
    toast.success('Copied to clipboard!')
  }

  const getFileExtension = (filename) => {
    const ext = filename.split('.').pop()
    const langMap = {
      js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript',
      py: 'python', java: 'java', cs: 'csharp', cpp: 'cpp', c: 'c',
      go: 'go', rs: 'rust', rb: 'ruby', php: 'php', html: 'html',
      css: 'css', scss: 'scss', json: 'json', xml: 'xml', yaml: 'yaml',
      md: 'markdown', sql: 'sql', r: 'r', scala: 'scala', kt: 'kotlin',
      swift: 'swift', m: 'objective-c', dart: 'dart', ex: 'elixir',
      erl: 'erlang', hs: 'haskell', clj: 'clojure', dockerfile: 'dockerfile',
      ini: 'ini', toml: 'toml', graphql: 'graphql', pl: 'perl', lua: 'lua',
      sh: 'shell', ps1: 'powershell'
    }
    return langMap[ext] || 'plaintext'
  }

  const getLanguageFromFile = (filename) => {
    return files[filename]?.language || getFileExtension(filename)
  }

  const downloadCode = () => {
    const content = getCurrentFileContent()
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = activeFile
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Code downloaded!')
  }

  const clearEditor = () => {
    updateFileContent('')
    toast.success('Editor cleared!')
  }

  const runCode = () => {
    console.log(getCurrentFileContent())
    toast.success('Code executed in console!')
  }

  const activityBarItems = [
    { id: 'explorer', icon: Files, label: 'Explorer' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'git', icon: GitGraph, label: 'Source Control' },
    { id: 'settings', icon: Settings, label: 'Settings' }
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const fileTree = Object.keys(files).filter(key => files[key].type === 'folder' || !files[files[key]?.parent])

  return (
    <div className="h-screen flex flex-col bg-[#1e1e1e] text-gray-300">
      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Activity Bar */}
        <div className="w-12 bg-[#333333] flex flex-col items-center py-2 border-r border-black">
          {/* DevFlow AI Logo at top */}
          <div className="flex flex-col items-center gap-1 py-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
              <Code className="w-5 h-5 text-white" />
            </div>
            <span className="text-[8px] text-violet-400 font-bold">DevFlow</span>
          </div>
          
          {activityBarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivityBarItem(item.id)}
              className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${
                activityBarItem === item.id 
                  ? 'text-white bg-[#37373d]' 
                  : 'text-gray-400 hover:text-white'
              }`}
              title={item.label}
            >
              <item.icon className="w-5 h-5" />
            </button>
          ))}
          <div className="flex-1" />
          
          {/* User Info in Activity Bar */}
          {user && (
            <>
              <div className="flex flex-col items-center gap-1 py-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <span className="text-[10px] text-gray-400">{user.name}</span>
              </div>
              <div className="flex flex-col items-center gap-1 py-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span className="text-[10px] text-amber-400">{user.usageCount || 0}</span>
              </div>
              <button
                onClick={handleLogout}
                className="w-10 h-10 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-400"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Sidebar */}
        {sidebarVisible && (
          <div className="w-64 bg-[#252526] flex flex-col border-r border-black">
            {/* Sidebar Header */}
            <div className="h-9 flex items-center px-4 text-sm font-medium text-gray-300 border-b border-[#3c3c3c]">
              <span>EXPLORER</span>
            </div>
            
            {/* Project Name */}
            <div className="py-2 px-2">
              <div 
                className="flex items-center px-2 py-1 text-sm cursor-pointer hover:bg-[#2a2d2e]"
                onClick={() => toggleFolder('project')}
              >
                <ChevronDown className="w-4 h-4 mr-1" />
                <span>MY-PROJECT</span>
              </div>
              
              {/* File Tree */}
              <div className="pl-4">
                {/* src folder */}
                <div 
                  className="flex items-center px-2 py-1 text-sm cursor-pointer hover:bg-[#2a2d2e]"
                  onClick={() => toggleFolder('src')}
                >
                  <ChevronDown className={`w-4 h-4 mr-1 ${!expandedFolders.includes('src') ? '-rotate-90' : ''}`} />
                  <Folder className="w-4 h-4 text-yellow-400 mr-1" />
                  <span>src</span>
                </div>
                
                {expandedFolders.includes('src') && (
                  <div className="pl-4">
                    {['index.js', 'App.js', 'utils.js'].map(filename => (
                      <div
                        key={filename}
                        onClick={() => handleFileSelect(filename)}
                        className={`flex items-center px-2 py-1 text-sm cursor-pointer hover:bg-[#2a2d2e] ${
                          activeFile === filename ? 'bg-[#37373d] text-white' : ''
                        }`}
                      >
                        <FileCode className="w-4 h-4 text-yellow-400 mr-1" />
                        <span>{filename}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Other files */}
                {['styles.css', 'package.json'].map(filename => (
                  <div
                    key={filename}
                    onClick={() => handleFileSelect(filename)}
                    className={`flex items-center px-2 py-1 text-sm cursor-pointer hover:bg-[#2a2d2e] ${
                      activeFile === filename ? 'bg-[#37373d] text-white' : ''
                    }`}
                  >
                    <FileCode className="w-4 h-4 text-yellow-400 mr-1" />
                    <span>{filename}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Editor Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Tabs */}
          <div className="flex bg-[#1e1e1e] border-b border-[#2d2d2d] overflow-x-auto">
            {openFiles.map(filename => (
              <div
                key={filename}
                className={`flex items-center px-3 py-2.5 text-sm border-r border-[#252526] cursor-pointer min-w-0 ${
                  activeFile === filename 
                    ? 'bg-[#1e1e1e] text-white border-t-2 border-t-[#8b5cf6]' 
                    : 'bg-[#2d2d2d] text-gray-400 hover:text-white'
                }`}
                onClick={() => setActiveFile(filename)}
              >
                <FileCode className="w-4 h-4 mr-2 flex-shrink-0" />
                <span className="truncate">{filename}</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); closeFile(filename); }}
                  className="ml-2 p-0.5 rounded hover:bg-[#444] flex-shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Editor + Bottom Panel */}
          <div className="flex-1 flex flex-col min-h-0">
            {/* Editor */}
            <div className="flex-1 min-h-0">
              <Editor
                height="100%"
                language={getLanguageFromFile(activeFile)}
                theme="vs-dark"
                value={getCurrentFileContent()}
                onChange={(value) => updateFileContent(value || '')}
                onMount={handleEditorDidMount}
                options={{
                  fontSize: 14,
                  fontFamily: "'Fira Code', monospace",
                  minimap: { enabled: true },
                  wordWrap: 'on',
                  lineNumbers: 'on',
                  roundedSelection: true,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 16, bottom: 16 },
                  tabSize: 2,
                }}
              />
            </div>

            {/* Bottom Panel */}
            {bottomPanelVisible && (
              <div className="h-64 border-t border-[#2d2d2d] flex flex-col bg-[#1e1e1e]">
                {/* Panel Tabs */}
                <div className="flex items-center justify-between px-2 border-b border-[#2d2d2d]">
                  <div className="flex">
                    <button
                      onClick={() => setBottomPanelTab('terminal')}
                      className={`px-3 py-2 text-sm flex items-center gap-2 ${
                        bottomPanelTab === 'terminal' 
                          ? 'text-white border-b-2 border-b-[#8b5cf6]' 
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Terminal className="w-4 h-4" />
                      Terminal
                    </button>
                    <button
                      onClick={() => setBottomPanelTab('chat')}
                      className={`px-3 py-2 text-sm flex items-center gap-2 ${
                        bottomPanelTab === 'chat' 
                          ? 'text-white border-b-2 border-b-[#8b5cf6]' 
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Bot className="w-4 h-4" />
                      AI Chat
                    </button>
                  </div>
                  <button 
                    onClick={() => setBottomPanelVisible(false)}
                    className="p-1 text-gray-400 hover:text-white"
                  >
                    <PanelBottom className="w-4 h-4" />
                  </button>
                </div>

                {/* Panel Content */}
                <div className="flex-1 overflow-hidden">
                  {bottomPanelTab === 'terminal' ? (
                    <div className="h-full p-4 font-mono text-sm">
                      <div className="text-green-400">DevFlow AI Terminal</div>
                      <div className="text-gray-500 mt-2">
                        $ npm run dev<br />
                        <span className="text-gray-400">Server running at http://localhost:5173</span>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col">
                      <div className="flex-1 overflow-y-auto p-3 space-y-2">
                        {conversation.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-center">
                            <Bot className="w-8 h-8 text-gray-500 mb-2" />
                            <p className="text-gray-500 text-sm">Ask AI to help with your code</p>
                          </div>
                        ) : (
                          conversation.map((msg, index) => (
                            <div
                              key={index}
                              className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                              {msg.role === 'assistant' && (
                                <Bot className="w-5 h-5 text-purple-400 flex-shrink-0" />
                              )}
                              <div
                                className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${
                                  msg.role === 'user' 
                                    ? 'bg-[#8b5cf6] text-white' 
                                    : 'bg-[#2d2d2d] text-gray-300'
                                }`}
                              >
                                {msg.content}
                              </div>
                              {msg.role === 'user' && (
                                <User className="w-5 h-5 text-gray-400 flex-shrink-0" />
                              )}
                            </div>
                          ))
                        )}
                        <div ref={messagesEndRef} />
                      </div>

                      {/* Chat Input */}
                      <div className="p-2 border-t border-[#2d2d2d] flex gap-2">
                        <input
                          type="text"
                          value={inputMessage}
                          onChange={(e) => setInputMessage(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder="Ask AI..."
                          className="flex-1 px-3 py-2 bg-[#2d2d2d] rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#8b5cf6]"
                          disabled={isLoading}
                        />
                        <button
                          onClick={handleSendMessage}
                          disabled={!inputMessage.trim() || isLoading}
                          className="px-3 py-2 bg-[#8b5cf6] rounded text-white hover:bg-[#7c3aed] disabled:opacity-50"
                        >
                          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="h-6 bg-[#007acc] flex items-center px-4 text-xs text-white justify-between">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <GitGraph className="w-3 h-3" />
            main
          </span>
          <span>0 errors, 0 warnings</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Ln 1, Col 1</span>
          <span>UTF-8</span>
          <span>{getLanguageFromFile(activeFile).toUpperCase()}</span>
          <button
            onClick={() => setBottomPanelVisible(!bottomPanelVisible)}
            className="flex items-center gap-1 hover:bg-white/10 px-1 rounded"
          >
            <PanelBottom className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default AIEditor
