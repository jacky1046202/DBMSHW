import { useState } from 'react'
import EmployeeManager from './components/EmployeeManager'
import ProductManager from './components/ProductManager'
import SalesManager from './components/SalesManager'
import StatsManager from './components/StatsManager'

function App() {
  // 控制目前顯示哪個分頁
  const [activeTab, setActiveTab] = useState('employees')

  const renderContent = () => {
    switch (activeTab) {
      case 'employees': return <EmployeeManager />
      case 'products': return <ProductManager />
      case 'sales': return <SalesManager />
      case 'stats': return <StatsManager />
      default: return <EmployeeManager />
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* 頂部導覽列 */}
      <nav className="bg-white shadow-sm border-b px-6 py-4">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800 tracking-wide">進銷存系統</h1>
          <div className="space-x-1">
            {['employees', 'products', 'sales', 'stats'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors
                  ${activeTab === tab
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-gray-600 hover:bg-gray-100'
                  }`}
              >
                {tab === 'employees' && '員工管理'}
                {tab === 'products' && '產品管理'}
                {tab === 'sales' && '銷售結帳'}
                {tab === 'stats' && '報表查詢'}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* 主要內容區 */}
      <main className="max-w-4xl mx-auto py-8 px-4">
        {renderContent()}
      </main>
    </div>
  )
}

export default App