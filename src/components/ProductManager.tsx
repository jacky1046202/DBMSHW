import { useState, useEffect } from 'react'

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/api`

type Product = {
    id: number
    name: string
    price: number
    stock: number
}

export default function ProductManager() {
    const [products, setProducts] = useState<Product[]>([])
    const [newName, setNewName] = useState('')
    const [newPrice, setNewPrice] = useState(0)
    const [newStock, setNewStock] = useState(0)
    const [loading, setLoading] = useState(false)

    // 修改模式狀態
    const [editingId, setEditingId] = useState<number | null>(null)

    const fetchProducts = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/products`)
            const data = await res.json()
            setProducts(data)
        } catch (err) {
            console.error('讀取失敗', err)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newName) return alert('請輸入產品名稱')

        setLoading(true)
        const payload = {
            name: newName,
            price: Number(newPrice),
            stock: Number(newStock)
        }

        try {
            if (editingId) {
                // --- 修改 (PUT) ---
                await fetch(`${API_BASE_URL}/products/${editingId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                })
                alert('修改成功')
            } else {
                // --- 新增 (POST) ---
                await fetch(`${API_BASE_URL}/products`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                })
            }

            setNewName('')
            setNewPrice(0)
            setNewStock(0)
            setEditingId(null)
            fetchProducts()
        } catch (err) {
            alert('操作失敗')
        } finally {
            setLoading(false)
        }
    }

    // 進入修改模式
    const startEdit = (p: Product) => {
        setEditingId(p.id)
        setNewName(p.name)
        setNewPrice(p.price)
        setNewStock(p.stock)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    // 取消修改
    const cancelEdit = () => {
        setEditingId(null)
        setNewName('')
        setNewPrice(0)
        setNewStock(0)
    }

    const handleDelete = async (id: number) => {
        if (!confirm('確定要刪除這個產品嗎？')) return
        try {
            const res = await fetch(`${API_BASE_URL}/products/${id}`, { method: 'DELETE' })
            if (!res.ok) {
                const data = await res.json()
                alert(data.error || '刪除失敗')
                return
            }
            fetchProducts()
        } catch (err) {
            alert('刪除失敗')
        }
    }

    useEffect(() => {
        fetchProducts()
    }, [])

    return (
        <div className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">產品庫存管理</h2>

            {/* 表單區塊 */}
            <div className={`p-4 rounded mb-6 transition-colors ${editingId ? 'bg-yellow-50 border border-yellow-200' : 'bg-gray-50'}`}>
                <h3 className="text-sm font-bold text-gray-500 mb-2">
                    {editingId ? `正在修改：${newName} (ID: ${editingId})` : '➕ 新增產品'}
                </h3>

                <form onSubmit={handleSubmit} className="flex flex-wrap gap-2 items-end">
                    <div className="flex-1 min-w-[200px]">
                        <label className="text-xs text-gray-500 block mb-1">產品名稱</label>
                        <input
                            type="text"
                            placeholder="例如：珍珠奶茶"
                            className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                        />
                    </div>

                    <div className="w-24">
                        <label className="text-xs text-gray-500 block mb-1">單價 ($)</label>
                        <input
                            type="number"
                            min="0"
                            className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none"
                            value={newPrice}
                            onChange={(e) => setNewPrice(Number(e.target.value))}
                        />
                    </div>

                    <div className="w-24">
                        <label className="text-xs text-gray-500 block mb-1">庫存 (個)</label>
                        <input
                            type="number"
                            min="0"
                            className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none"
                            value={newStock}
                            onChange={(e) => setNewStock(Number(e.target.value))}
                        />
                    </div>

                    <div className="flex gap-2 h-[42px]">
                        <button
                            type="submit"
                            disabled={loading}
                            className={`px-6 rounded text-white font-medium ${editingId ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'}`}
                        >
                            {loading ? '...' : (editingId ? '更新' : '新增')}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={cancelEdit}
                                className="px-4 rounded bg-gray-300 hover:bg-gray-400 text-gray-700"
                            >
                                取消
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* 列表區塊 */}
            <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-100 uppercase text-gray-600 font-medium">
                        <tr>
                            <th className="px-4 py-3">ID</th>
                            <th className="px-4 py-3">產品名稱</th>
                            <th className="px-4 py-3">單價</th>
                            <th className="px-4 py-3">庫存</th>
                            <th className="px-4 py-3 text-right">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {products.map((p) => (
                            <tr key={p.id} className={editingId === p.id ? 'bg-yellow-50' : 'hover:bg-gray-50'}>
                                <td className="px-4 py-3 text-gray-500">{p.id}</td>
                                <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                                <td className="px-4 py-3 text-blue-600 font-bold">${p.price}</td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded ${p.stock < 5 ? 'bg-red-100 text-red-700 font-bold' : 'bg-gray-100 text-gray-700'}`}>
                                        {p.stock}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button
                                        onClick={() => startEdit(p)}
                                        className="text-blue-600 hover:text-blue-900 font-medium"
                                    >
                                        編輯
                                    </button>
                                    <span className="text-gray-300">|</span>
                                    <button
                                        onClick={() => handleDelete(p.id)}
                                        className="text-red-600 hover:text-red-900 font-medium"
                                    >
                                        刪除
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}