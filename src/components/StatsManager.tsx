import { useState, useEffect } from 'react'

const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/api`

// 定義各種資料的型別
type EmpStat = {
    name: string
    total_orders: number
    total_items: number
    total_revenue: number
    avg_items: number
}

type ProdStat = {
    name: string
    total_sold: number
    total_revenue: number
    avg_per_order: number
}

type TopProduct = {
    name: string
    total_sold: number
}

type SaleRecord = {
    id: number
    employee_name: string
    product_name: string
    quantity: number
    total_price: number
    status: 'valid' | 'refunded'
    sale_at: string
}

// 定義 6 種功能選項
const REPORT_TYPES = [
    { id: 1, name: '1. 查詢各位員工銷售數量' },
    { id: 2, name: '2. 查詢每種產品銷售數' },
    { id: 3, name: '3. 查詢每位員工銷售平均數量' },
    { id: 4, name: '4. 查詢每種產品平均銷售數' },
    { id: 5, name: '5. 查詢員工銷售紀錄資料' },
    { id: 6, name: '6. 查詢必推銷品 (Top 3)' },
]

export default function StatsManager() {
    const [currentReport, setCurrentReport] = useState(1) // 預設顯示第 1 個

    // 資料狀態
    const [empStats, setEmpStats] = useState<EmpStat[]>([])
    const [prodStats, setProdStats] = useState<ProdStat[]>([])
    const [topProducts, setTopProducts] = useState<TopProduct[]>([])
    const [salesHistory, setSalesHistory] = useState<SaleRecord[]>([])

    // 一次載入所有資料 (這樣切換時不用一直轉圈圈)
    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [empRes, prodRes, topRes, historyRes] = await Promise.all([
                    fetch(`${API_BASE}/stats/employee-sales`),
                    fetch(`${API_BASE}/stats/product-sales`),
                    fetch(`${API_BASE}/stats/top-products`),
                    fetch(`${API_BASE}/sales`)
                ])
                setEmpStats(await empRes.json())
                setProdStats(await prodRes.json())
                setTopProducts(await topRes.json())
                setSalesHistory(await historyRes.json())
            } catch (err) {
                console.error('報表載入失敗', err)
            }
        }
        fetchAllData()
    }, [])

    // 根據選擇的功能，渲染不同的表格
    const renderTable = () => {
        switch (currentReport) {
            // 功能 1: 員工銷售數量
            case 1:
                return (
                    <Table headers={['員工姓名', '成交訂單數', '總銷售數量 (個)']}>
                        {empStats.map(row => (
                            <tr key={row.name} className="hover:bg-gray-50 border-b">
                                <td className="p-3 font-medium">{row.name}</td>
                                <td className="p-3">{row.total_orders}</td>
                                <td className="p-3 font-bold text-blue-600">{row.total_items}</td>
                            </tr>
                        ))}
                    </Table>
                )

            // 功能 2: 產品銷售數
            case 2:
                return (
                    <Table headers={['產品名稱', '總銷售數量 (個)']}>
                        {prodStats.map(row => (
                            <tr key={row.name} className="hover:bg-gray-50 border-b">
                                <td className="p-3 font-medium">{row.name}</td>
                                <td className="p-3 font-bold text-green-600">{row.total_sold}</td>
                            </tr>
                        ))}
                    </Table>
                )

            // 功能 3: 員工平均銷售
            case 3:
                return (
                    <Table headers={['員工姓名', '平均每單銷售量 (個)']}>
                        {empStats.map(row => (
                            <tr key={row.name} className="hover:bg-gray-50 border-b">
                                <td className="p-3 font-medium">{row.name}</td>
                                <td className="p-3 font-bold text-purple-600">{Number(row.avg_items).toFixed(2)}</td>
                            </tr>
                        ))}
                    </Table>
                )

            // 功能 4: 產品平均銷售
            case 4:
                return (
                    <Table headers={['產品名稱', '平均每單銷售量 (個)']}>
                        {prodStats.map(row => (
                            <tr key={row.name} className="hover:bg-gray-50 border-b">
                                <td className="p-3 font-medium">{row.name}</td>
                                <td className="p-3 font-bold text-orange-600">{Number(row.avg_per_order).toFixed(2)}</td>
                            </tr>
                        ))}
                    </Table>
                )

            // 功能 5: 詳細紀錄
            case 5:
                return (
                    <Table headers={['ID', '時間', '員工', '產品', '數量', '狀態']}>
                        {salesHistory.map(row => (
                            <tr key={row.id} className="hover:bg-gray-50 border-b">
                                <td className="p-3 text-gray-500">#{row.id}</td>
                                <td className="p-3 whitespace-nowrap text-sm">{new Date(row.sale_at).toLocaleString()}</td>
                                <td className="p-3">{row.employee_name}</td>
                                <td className="p-3">{row.product_name}</td>
                                <td className="p-3">x{row.quantity}</td>
                                <td className="p-3">
                                    {row.status === 'valid'
                                        ? <span className="text-green-600 bg-green-100 px-2 py-1 rounded text-xs">成功</span>
                                        : <span className="text-red-600 bg-red-100 px-2 py-1 rounded text-xs">退貨</span>
                                    }
                                </td>
                            </tr>
                        ))}
                    </Table>
                )

            // 功能 6: 必推銷品 (滯銷榜 Top 3)
            case 6:
                return (
                    <div className="space-y-4">
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 text-red-700">
                            <p className="font-bold">📢 系統提示：以下產品銷售狀況不佳，請列為優先推銷項目！</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                            {topProducts.map((p, index) => (
                                <div key={p.name} className={`p-6 rounded-lg shadow-lg text-white transform transition hover:-translate-y-1 relative overflow-hidden ${index === 0 ? 'bg-gradient-to-br from-red-500 to-red-700' :  // 第一名 (賣最差) 用深紅色警告
                                    index === 1 ? 'bg-gradient-to-br from-orange-400 to-orange-600' :
                                        'bg-gradient-to-br from-yellow-400 to-yellow-600'
                                    }`}>
                                    {/* 加上一個急售標籤 */}
                                    <div className="absolute top-0 right-0 bg-white/20 px-3 py-1 rounded-bl-lg text-xs font-bold tracking-wider">
                                        需加強推廣
                                    </div>

                                    <div className="text-xl font-bold opacity-80 mb-2">
                                        急需推廣 NO.{index + 1}
                                    </div>
                                    <div className="text-3xl font-extrabold">{p.name}</div>
                                    <div className="mt-4 text-sm font-medium bg-white/20 inline-block px-3 py-1 rounded-full">
                                        {/* 這裡改成顯示滯銷狀況 */}
                                        {p.total_sold === 0 ? '目前尚未售出！' : `僅售出 ${p.total_sold} 件`}
                                    </div>
                                </div>
                            ))}
                            {topProducts.length === 0 && <p className="text-gray-500 col-span-3 text-center">目前沒有產品資料</p>}
                        </div>
                    </div>
                )

            default: return null
        }
    }

    return (
        <div className="bg-white p-8 rounded-lg shadow-md min-h-[500px]">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 border-b pb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">銷售數據報表中心</h2>
                    <p className="text-gray-500 text-sm mt-1">請選擇您要查詢的報表類型</p>
                </div>

                {/* 功能選擇下拉選單 */}
                <select
                    className="mt-4 md:mt-0 w-full md:w-auto p-3 border border-blue-200 rounded-lg bg-blue-50 text-blue-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                    value={currentReport}
                    onChange={(e) => setCurrentReport(Number(e.target.value))}
                >
                    {REPORT_TYPES.map(type => (
                        <option key={type.id} value={type.id}>{type.name}</option>
                    ))}
                </select>
            </div>

            <div className="animate-fade-in">
                {renderTable()}
            </div>
        </div>
    )
}

// 簡單的表格元件，讓上面的程式碼乾淨一點
function Table({ headers, children }: { headers: string[], children: React.ReactNode }) {
    return (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-700 uppercase font-semibold">
                    <tr>
                        {headers.map(h => <th key={h} className="p-3 whitespace-nowrap">{h}</th>)}
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                    {children}
                </tbody>
            </table>
        </div>
    )
}