import React from 'react'
import ReactDOM from 'react-dom/client'
import WellboreCalculator from './components/WellboreCalculator'

// PrimeReact Core
import 'primereact/resources/primereact.min.css'
import 'primereact/resources/themes/lara-light-blue/theme.css'
import 'primeicons/primeicons.css'

// Custom VIDA Theme
import './theme/vida-theme.css'

// Tailwind CSS (for utilities)
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <WellboreCalculator />
  </React.StrictMode>,
)
