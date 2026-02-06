import { useState } from 'react'
import './App.css'

function App() {
  const [apiData, setApiData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchApiData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/proxy/pokemon/ditto`)
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`)
      }
      const data = await response.json()
      setApiData(data)
    } catch (err) {
      setError(err.message)
      console.error('Fetch error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="App">
      <h1>API Proxy Frontend</h1>
      <div className="card">
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button
            onClick={fetchApiData}
            disabled={isLoading}
          >
            {isLoading ? 'Cargando...' : 'Solicitar Info API'}
          </button>

          <button
            onClick={() => {
              setIsLoading(true)
              setError(null)
              setApiData(null)
              fetch(`${import.meta.env.VITE_API_URL}/proxy/this-resource-does-not-exist`)
                .then(res => {
                  if (!res.ok) throw new Error(`Error: ${res.status}`)
                  return res.json()
                })
                .then(data => setApiData(data))
                .catch(err => {
                  setError(err.message)
                  console.error('Expected 404 error:', err)
                })
                .finally(() => setIsLoading(false))
            }}
            style={{ backgroundColor: '#646cff' }}
            disabled={isLoading}
          >
            Generar Error 404
          </button>
        </div>

        {error && <p style={{ color: '#ff4444', fontWeight: 'bold' }}>Error: {error}</p>}
        {apiData && (
          <div style={{ marginTop: '20px', textAlign: 'left', background: '#242424', padding: '15px', borderRadius: '8px', border: '1px solid #444' }}>
            <h3 style={{ marginTop: 0 }}>Respuesta de la API:</h3>
            <pre style={{ fontSize: '13px', overflowX: 'auto', color: '#e0e0e0' }}>
              {JSON.stringify(apiData, null, 2)}
            </pre>
          </div>
        )}
      </div>
      <p className="read-the-docs">
        <a href={`${import.meta.env.VITE_API_URL}/proxy/pokemon/ditto`}>Backend URL</a>
      </p>
    </div>
  )
}

export default App
