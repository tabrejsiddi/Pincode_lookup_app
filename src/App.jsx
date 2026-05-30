import { useState } from 'react'
import './App.css'

function App() {
  const [pincode, setPincode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [postalData, setPostalData] = useState(null)
  const [filterText, setFilterText] = useState('')

  const handleLookup = async (e) => {
    e.preventDefault()
    setError('')
    setFilterText('')
    
    const trimmedPin = pincode.trim()
    const pincodeRegex = /^\d{6}$/
    
    if (!pincodeRegex.test(trimmedPin)) {
      setError('Pincode must be exactly 6 digits!')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${trimmedPin}`)
      
      if (!response.ok) {
        throw new Error('Network response was not ok. Please try again.')
      }

      const data = await response.json()
      
      if (data && data[0]) {
        const result = data[0]
        
        if (result.Status === 'Success' && result.PostOffice && result.PostOffice.length > 0) {
          setPostalData({
            pincode: trimmedPin,
            message: result.Message,
            list: result.PostOffice
          })
        } else {
          setError(result.Message || 'No records found for the entered pincode.')
        }
      } else {
        setError('Invalid response received from the server.')
      }
    } catch (err) {
      if (err.message === 'Failed to fetch' || err.name === 'TypeError') {
        setError(
          <span>
            API Fetch Failed. <strong>The Indian Postal Pincode API's SSL certificate has expired.</strong> To fix this:
            <br />
            1. Click <a href="https://api.postalpincode.in/pincode/110048" target="_blank" rel="noopener noreferrer" style={{ color: '#818cf8', textDecoration: 'underline', fontWeight: 'bold' }}>this API Link</a>.
            <br />
            2. Click <strong>"Advanced"</strong> and select <strong>"Proceed to api.postalpincode.in (unsafe)"</strong>.
            <br />
            3. Return here and click "Lookup Details" again!
          </span>
        )
      } else {
        setError(err.message || 'An error occurred while fetching the postal details.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setPostalData(null)
    setPincode('')
    setError('')
    setFilterText('')
  }

  const filteredPostOffices = postalData 
    ? postalData.list.filter(item => 
        item.Name.toLowerCase().includes(filterText.toLowerCase())
      )
    : []

  return (
    <div className="app-container">
      <div className="ambient-glow-1"></div>
      <div className="ambient-glow-2"></div>

      <header className="app-header">
        <h1 className="app-title">India Post Locator</h1>
        <p className="app-subtitle">Instantly lookup district, division, state and post offices using 6-digit PIN codes</p>
      </header>

      {!postalData && !loading && (
        <div className="glass-card">
          <h2 className="form-title">Enter Pincode</h2>
          
          {error && (
            <div className="error-alert">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLookup}>
            <div className="input-group">
              <input
                type="text"
                className="pincode-input"
                placeholder="6-Digit PIN Code (e.g. 110048)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                maxLength={6}
                autoFocus
              />
            </div>
            
            <button type="submit" className="lookup-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              Lookup Details
            </button>
          </form>
        </div>
      )}

      {loading && (
        <div className="loader-container">
          <div className="custom-loader"></div>
          <span className="loader-text">Retrieving postal records...</span>
        </div>
      )}

      {postalData && !loading && (
        <div className="results-container">
          <div className="back-btn-container">
            <button onClick={handleReset} className="back-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              Lookup Another Code
            </button>
          </div>

          <div className="meta-info-card">
            <h2 className="meta-pincode">
              Pincode: {postalData.pincode}
              <span>{postalData.list[0]?.State || 'India'}</span>
            </h2>
            <div className="meta-message">{postalData.message}</div>
          </div>

          <div className="filter-box-container">
            <div className="filter-input-wrapper">
              <div className="search-icon-wrapper">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </div>
              <input
                type="text"
                className="filter-input"
                placeholder="Filter by Post Office Name..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
              />
            </div>
          </div>

          <div className="cards-grid">
            {filteredPostOffices.length > 0 ? (
              filteredPostOffices.map((po, index) => (
                <div key={index} className="post-office-card">
                  <h3 className="po-name">{po.Name}</h3>
                  <div className="po-details-list">
                    <div className="po-detail-item">
                      <span className="po-detail-label">Branch Type</span>
                      <span className="po-detail-value">{po.BranchType}</span>
                    </div>
                    <div className="po-detail-item">
                      <span className="po-detail-label">Delivery Status</span>
                      <span className={`po-badge ${po.DeliveryStatus.toLowerCase() === 'delivery' ? 'delivery' : 'non-delivery'}`}>
                        {po.DeliveryStatus}
                      </span>
                    </div>
                    <div className="po-detail-item">
                      <span className="po-detail-label">District</span>
                      <span className="po-detail-value">{po.District}</span>
                    </div>
                    <div className="po-detail-item">
                      <span className="po-detail-label">Division</span>
                      <span className="po-detail-value">{po.Division}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-warning-card">
                <span className="empty-warning-icon">🔍</span>
                <span>Couldn’t find the postal data you’re looking for…</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
