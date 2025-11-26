import { useState, useEffect } from 'react'

const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/api`

type Employee = { id: number; name: string; is_active: number } // 多加 is_active
type Product = { id: number; name: string; price: number; stock: number }

// 根據後端 JOIN 的結果定義型別
type SaleRecord = {
    id: number
    employee_name: string
    product_name: string
    quantity: number
    total_price: number
    status: 'valid' | 'refunded'
    sale_at: string
}

export default function SalesManager() {
    const [employees, setEmployees] = useState<Employee[]>([])
    const [products, setProducts] = useState<Product[]>([])
    const [salesHistory, setSalesHistory] = useState<SaleRecord[]>([])

    const [selectedEmp, setSelectedEmp] = useState<string>('')
    const [selectedProd, setSelectedProd] = useState<string>('')
    const [quantity, setQuantity] = useState<number>(1)
    const [loading, setLoading] = useState(false)

    // 載入所有資料 (員工、產品、銷售紀錄)
    const fetchData = async () => {
        try {
            const [empRes, prodRes, historyRes] = await Promise.all([
                fetch(`${API_BASE}/employees`),
                fetch(`${API_BASE}/products`),
                fetch(`${API_BASE}/sales`) // 呼叫剛剛新加的 API
            ])

            setEmployees(await empRes.json())
            setProducts(await prodRes.json())
            setSalesHistory(await historyRes.json())
        } catch (err) {
            console.error('資料載入失敗', err)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    // 計算預覽金額
    const currentProduct = products.find(p => p.id === Number(selectedProd))
    const totalPrice = currentProduct ? currentProduct.price * quantity : 0

    // 1. 結帳功能
    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedEmp || !selectedProd) return alert('請選擇員工與產品')
        if (currentProduct && currentProduct.stock < quantity) return alert('庫存不足！')

        setLoading(true)
        try {
            const res = await fetch(`${API_BASE}/sales`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employee_id: Number(selectedEmp),
                    product_id: Number(selectedProd),
                    quantity: Number(quantity)
                }),
            })

            const result = await res.json()
            if (!res.ok) throw new Error(result.error)

            // 成功後：清空表單、重抓資料(更新庫存和列表)
            setQuantity(1)
            setSelectedProd('')
            fetchData()
            alert(`結帳成功！總額 $${result.total_price}`)
        } catch (err: any) {
            alert('結帳失敗: ' + err.message)
        } finally {
            setLoading(false)
        }
    }

    // 2. 退貨功能
    const handleRefund = async (saleId: number) => {
        if (!confirm('確定要退貨這筆訂單嗎？庫存將會補回。')) return

        try {
            const res = await fetch(`${API_BASE}/sales/refund/${saleId}`, {
                method: 'POST'
            })
            const result = await res.json()

            if (!res.ok) throw new Error(result.error)

            alert('退貨成功')
            fetchData() // 重抓資料更新狀態
        } catch (err: any) {
            alert('退貨失敗: ' + err.message)
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 左邊 (1/3)：POS 結帳櫃檯 */}
            <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md h-fit border-t-4 border-blue-600">
                <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center">
                    銷售管理系統
                </h2>

                <form onSubmit={handleCheckout} className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-gray-700">員工</label>
                        <select
                            className="w-full border p-2 rounded mt-1"
                            value={selectedEmp}
                            onChange={(e) => setSelectedEmp(e.target.value)}
                        >
                            <option value="">-- 選擇員工 --</option>
                            {employees
                                .filter(e => e.is_active === 1) // <--- 加入這行！只顯示在職的
                                .map(e => (
                                    <option key={e.id} value={e.id}>{e.name}</option>
                                ))}
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-700">產品</label>
                        <select
                            className="w-full border p-2 rounded mt-1"
                            value={selectedProd}
                            onChange={(e) => setSelectedProd(e.target.value)}
                        >
                            <option value="">-- 選擇產品 --</option>
                            {products.map(p => (
                                <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                                    {p.name} (${p.price}) {p.stock <= 0 ? '(缺貨)' : ''}
                                </option>
                            ))}
                        </select>
                        {currentProduct && (
                            <p className="text-xs text-right mt-1 text-gray-500">
                                庫存: {currentProduct.stock}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-700">數量</label>
                        <input
                            type="number" min="1"
                            className="w-full border p-2 rounded mt-1"
                            value={quantity}
                            onChange={(e) => setQuantity(Number(e.target.value))}
                        />
                    </div>

                    <div className="bg-gray-50 p-3 rounded flex justify-between items-center">
                        <span className="text-gray-600">總金額</span>
                        <span className="text-2xl font-bold text-blue-600">${totalPrice}</span>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !selectedEmp || !selectedProd}
                        className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 disabled:bg-gray-400"
                    >
                        {loading ? '處理中...' : '確認結帳'}
                    </button>
                </form>
            </div>

            {/* 右邊 (2/3)：銷售紀錄列表 */}
            <div className="lg:col-span-2 bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <h2 className="font-bold text-gray-800">最近銷售紀錄</h2>
                    <button onClick={fetchData} className="text-sm text-blue-600 hover:underline">
                        ↻ 重新整理
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm text-left">
                        <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                            <tr>
                                <th className="px-4 py-3">ID</th>
                                <th className="px-4 py-3">時間</th>
                                <th className="px-4 py-3">員工</th>
                                <th className="px-4 py-3">產品</th>
                                <th className="px-4 py-3">數量</th>
                                <th className="px-4 py-3">金額</th>
                                <th className="px-4 py-3 text-center">狀態</th>
                                <th className="px-4 py-3 text-right">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {salesHistory.map((sale) => (
                                <tr key={sale.id} className={sale.status === 'refunded' ? 'bg-red-50' : 'hover:bg-gray-50'}>
                                    <td className="px-4 py-3 text-gray-500">#{sale.id}</td>

                                    {/* 時間：如果不希望時間斷行，也可以加 whitespace-nowrap */}
                                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                                        {new Date(sale.sale_at).toLocaleString()}
                                    </td>

                                    {/* 員工名字：加上 whitespace-nowrap 防止斷行 */}
                                    <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-700">
                                        {sale.employee_name}
                                    </td>

                                    {/* 產品名稱：加上 whitespace-nowrap */}
                                    <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                                        {sale.product_name}
                                    </td>

                                    <td className="px-4 py-3">x{sale.quantity}</td>
                                    <td className="px-4 py-3 font-medium">${sale.total_price}</td>

                                    {/* 狀態標籤：加上 whitespace-nowrap 讓標籤保持橢圓形 */}
                                    <td className="px-4 py-3 text-center whitespace-nowrap">
                                        {sale.status === 'valid' ? (
                                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs inline-block">
                                                成功
                                            </span>
                                        ) : (
                                            <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs inline-block">
                                                已退貨
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-4 py-3 text-right whitespace-nowrap">
                                        {sale.status === 'valid' && (
                                            <button
                                                onClick={() => handleRefund(sale.id)}
                                                className="text-red-600 hover:text-red-800 border border-red-200 px-2 py-1 rounded text-xs hover:bg-red-50 transition"
                                            >
                                                退貨
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {salesHistory.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="text-center py-8 text-gray-400">目前尚無銷售資料</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}