import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { StockDetailPage } from './pages/StockDetailPage'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="stock/:symbol" element={<StockDetailPage />} />
      </Route>
    </Routes>
  )
}

export default App
