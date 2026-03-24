import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [stats, setStats] = useState({
    total: 0,
    perMin: 0,
    avgLatency: 0,
    activeIPs: 0
  })
  const [endpoints, setEndpoints] = useState([])
  const [logs, setLogs] = useState([])
  const [flaggedLogs, setFlaggedLogs] = useState([])
  const [connected, setConnected] = useState(false)
  const [timeRange, setTimeRange] = useState('5m')
  const [expandedLog, setExpandedLog] = useState(null)
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [searchQuery, setSearchQuery] = useState('')
  const [methodFilter, setMethodFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3002')
    
    ws.onopen = () => setConnected(true)
    ws.onclose = () => setConnected(false)
    
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data)
      
      if (message.type === 'log') {
        updateStats(message.data)
        setLogs(prev => [message.data, ...prev.slice(0, 49)])
      } else if (message.type === 'flagged') {
        setFlaggedLogs(prev => [message.data, ...prev.slice(0, 49)])
      }
    }

    fetch('http://localhost:3002/stats')
      .then(r => r.json())
      .then(data => {
        if (data.logs) {
          data.logs.forEach(log => updateStats(log))
          setLogs(data.logs.slice(-50).reverse())
        }
        if (data.flaggedLogs) {
          setFlaggedLogs(data.flaggedLogs.slice(-50).reverse())
        }
      })
      .catch(() => {})

    return () => ws.close()
  }, [])

  const updateStats = (log) => {
    setStats(prev => {
      const newTotal = prev.total + 1
      const latencies = [...(prev.latencies || []), log.latency_ms].slice(-10)
      const ips = new Set([...(prev.ips || []), log.ip])
      const recentReqs = [...(prev.recentReqs || []), Date.now()].filter(t => Date.now() - t < 60000)
      
      return {
        total: newTotal,
        perMin: recentReqs.length,
        avgLatency: Math.round(latencies.reduce((a,b) => a+b, 0) / latencies.length),
        activeIPs: ips.size,
        latencies,
        ips,
        recentReqs
      }
    })

    setEndpoints(prev => {
      const endpoint = log.endpoint.split('?')[0]
      const updated = { ...prev }
      updated[endpoint] = (updated[endpoint] || 0) + 1
      return updated
    })
  }

  const topEndpoints = Object.entries(endpoints)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  const getStatusColor = (status) => {
    if (status >= 500) return '#E53935'
    if (status >= 400) return '#FB8C00'
    if (status >= 300) return '#1E88E5'
    return '#43A047'
  }

  const toggleLogExpand = (requestId) => {
    setExpandedLog(expandedLog === requestId ? null : requestId)
  }

  const filteredLogs = logs.filter(log => {
    const matchesSearch = searchQuery === '' || 
      log.endpoint.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.ip.includes(searchQuery) ||
      log.request_id.includes(searchQuery)
    
    const matchesMethod = methodFilter === 'all' || log.method === methodFilter
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === '2xx' && log.status >= 200 && log.status < 300) ||
      (statusFilter === '4xx' && log.status >= 400 && log.status < 500) ||
      (statusFilter === '5xx' && log.status >= 500)
    
    return matchesSearch && matchesMethod && matchesStatus
  })
  
  const allLogs = [...filteredLogs, ...flaggedLogs].sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  )

  return (
    <div className={`app ${theme}`}>
      <nav className="navbar">
        <div className="nav-left">
          <div className="logo">🏦 VaultProxy</div>
          <div className="nav-links">
            <a href="#" className={currentPage === 'dashboard' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentPage('dashboard'); }}>Dashboard</a>
            <a href="#" className={currentPage === 'services' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentPage('services'); }}>Services</a>
            <a href="#" className={currentPage === 'traces' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentPage('traces'); }}>Traces</a>
            <a href="#" className={currentPage === 'logs' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentPage('logs'); }}>Logs</a>
          </div>
        </div>
        <div className="nav-right">
          <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <select className="time-select" value={timeRange} onChange={(e) => setTimeRange(e.target.value)}>
            <option value="5m">Last 5 min</option>
            <option value="15m">Last 15 min</option>
            <option value="1h">Last 1 hour</option>
            <option value="24h">Last 24 hours</option>
          </select>
          <div className={`status-dot ${connected ? 'connected' : 'disconnected'}`}></div>
        </div>
      </nav>

      <div className="content">
        {currentPage === 'dashboard' && (
        <>
        <div className="header">
          <h1>Application Metrics</h1>
          <p className="subtitle">Real-time monitoring and observability</p>
        </div>

        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-label">Total Requests</div>
            <div className="metric-value">{stats.total.toLocaleString()}</div>
            <div className="metric-change positive">↑ Live</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-label">Rate</div>
            <div className="metric-value">{stats.perMin}<span className="unit">/min</span></div>
            <div className="metric-change">{stats.perMin > 0 ? '↑' : '→'} Current</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-label">Latency (P50)</div>
            <div className="metric-value">{stats.avgLatency || 0}<span className="unit">ms</span></div>
            <div className="metric-change positive">↓ Good</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-label">Active Clients</div>
            <div className="metric-value">{stats.activeIPs}</div>
            <div className="metric-change">→ Stable</div>
          </div>
        </div>

        <div className="charts-section">
          <div className="chart-card">
            <div className="chart-header">
              <h3>Top Endpoints</h3>
              <span className="chart-info">Request count by endpoint</span>
            </div>
            <div className="endpoint-list">
              {topEndpoints.map(([endpoint, count]) => {
                const maxCount = topEndpoints[0]?.[1] || 1
                const percentage = (count / maxCount) * 100
                return (
                  <div key={endpoint} className="endpoint-item">
                    <div className="endpoint-info">
                      <span className="endpoint-path">{endpoint}</span>
                      <span className="endpoint-count">{count}</span>
                    </div>
                    <div className="endpoint-bar">
                      <div className="endpoint-fill" style={{ width: `${percentage}%` }}></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
        </>
        )}

        {currentPage === 'logs' && (
        <>
        <div className="logs-page">
          <div className="header">
            <h1>Request Logs</h1>
            <p className="subtitle">Detailed request and response logs</p>
          </div>
          <div className="logs-card">
            <div className="logs-header">
              <h3>Request Logs ({allLogs.length})</h3>
              <div className="logs-controls">
                <input 
                  type="text" 
                  placeholder="Search endpoint, IP, or ID..." 
                  className="logs-search" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select className="logs-filter" value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
                  <option value="all">All Methods</option>
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                </select>
                <select className="logs-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="2xx">2xx Success</option>
                  <option value="4xx">4xx Client Error</option>
                  <option value="5xx">5xx Server Error</option>
                </select>
                <button className="logs-btn" onClick={() => { setSearchQuery(''); setMethodFilter('all'); setStatusFilter('all'); }}>Clear</button>
              </div>
            </div>
            <div className="logs-table">
              <div className="logs-table-header">
                <div className="col-expand"></div>
                <div className="col-time">Timestamp</div>
                <div className="col-method">Method</div>
                <div className="col-endpoint">Endpoint</div>
                <div className="col-status">Status</div>
                <div className="col-latency">Latency</div>
                <div className="col-ip">Client IP</div>
              </div>
              <div className="logs-table-body">
                {allLogs.map((log, i) => (
                  <div key={i}>
                    <div className={`logs-row ${log.action === 'BLOCKED' ? 'blocked-row' : ''}`} onClick={() => toggleLogExpand(log.request_id)}>
                      <div className="col-expand">
                        <span className="expand-icon">{expandedLog === log.request_id ? '▼' : '▶'}</span>
                      </div>
                      <div className="col-time">{new Date(log.timestamp).toLocaleTimeString()}</div>
                      <div className="col-method">
                        <span className={`method-badge ${log.method ? log.method.toLowerCase() : 'blocked'}`}>{log.method || 'BLOCKED'}</span>
                      </div>
                      <div className="col-endpoint">{log.endpoint}</div>
                      <div className="col-status">
                        {log.status ? (
                          <span className="status-badge" style={{ backgroundColor: getStatusColor(log.status) }}>
                            {log.status}
                          </span>
                        ) : (
                          <span className="status-badge" style={{ backgroundColor: '#ef4444' }}>
                            BLOCKED
                          </span>
                        )}
                      </div>
                      <div className="col-latency">{log.latency_ms || 0}ms</div>
                      <div className="col-ip">{log.ip}</div>
                    </div>
                    
                    {expandedLog === log.request_id && (
                      <div className="log-details">
                        {log.flags && log.flags.length > 0 && (
                          <div className="detail-section">
                            <h4>🚨 Security Flags</h4>
                            {log.flags.map((flag, idx) => (
                              <div key={idx} className="flag-alert" style={{
                                background: flag.severity === 'critical' ? 'rgba(239, 68, 68, 0.1)' : 
                                           flag.severity === 'high' ? 'rgba(251, 140, 0, 0.1)' : 
                                           'rgba(59, 130, 246, 0.1)',
                                border: `1px solid ${flag.severity === 'critical' ? '#ef4444' : 
                                                     flag.severity === 'high' ? '#fb8c00' : '#3b82f6'}`,
                                padding: '12px',
                                borderRadius: '6px',
                                marginBottom: '8px'
                              }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '4px', color: '#fff' }}>
                                  [{flag.severity.toUpperCase()}] {flag.type}
                                </div>
                                <div style={{ color: '#9ca3af' }}>{flag.message}</div>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        <div className="detail-section">
                          <h4>Request Details</h4>
                          <div className="detail-grid">
                            <div className="detail-item">
                              <span className="detail-label">Request ID:</span>
                              <span className="detail-value">{log.request_id}</span>
                            </div>
                            <div className="detail-item">
                              <span className="detail-label">Protocol:</span>
                              <span className="detail-value">{log.protocol}</span>
                            </div>
                            <div className="detail-item">
                              <span className="detail-label">User Agent:</span>
                              <span className="detail-value">{log.user_agent}</span>
                            </div>
                            <div className="detail-item">
                              <span className="detail-label">Content Type:</span>
                              <span className="detail-value">{log.content_type || 'N/A'}</span>
                            </div>
                          </div>
                          
                          {log.request_body && (
                            <div className="detail-code">
                              <div className="code-header">Request Body</div>
                              <pre>{JSON.stringify(log.request_body, null, 2)}</pre>
                            </div>
                          )}
                          
                          {log.request_headers && (
                            <div className="detail-code">
                              <div className="code-header">Request Headers</div>
                              <pre>{JSON.stringify(log.request_headers, null, 2)}</pre>
                            </div>
                          )}
                        </div>
                        
                        <div className="detail-section">
                          <h4>Response Details</h4>
                          {log.response_body && (
                            <div className="detail-code">
                              <div className="code-header">Response Body</div>
                              <pre>{JSON.stringify(log.response_body, null, 2)}</pre>
                            </div>
                          )}
                          
                          {log.response_headers && (
                            <div className="detail-code">
                              <div className="code-header">Response Headers</div>
                              <pre>{JSON.stringify(log.response_headers, null, 2)}</pre>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  )
}

export default App
