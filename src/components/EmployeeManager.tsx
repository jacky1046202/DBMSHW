import { useState, useEffect } from 'react'

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/api`

type Employee = {
    id: number
    name: string
    role: string
    is_active: number // 1 or 0
}

export default function EmployeeManager() {
    const [employees, setEmployees] = useState<Employee[]>([])
    const [newName, setNewName] = useState('')
    const [newRole, setNewRole] = useState('Staff')
    const [loading, setLoading] = useState(false)

    // 新增這個狀態：用來記錄現在正在修改哪一位員工 (null 代表沒在修)
    const [editingId, setEditingId] = useState<number | null>(null)

    // 1. 讀取員工列表
    const fetchEmployees = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/employees`)
            const data = await res.json()

            // 修改這裡：加上 filter，只顯示 is_active === 1 (在職) 的人
            // 這樣離職的人就不會出現在管理列表上了
            const activeEmployees = data.filter((e: Employee) => e.is_active === 1)

            setEmployees(activeEmployees)
        } catch (err) {
            console.error('讀取失敗', err)
        }
    }

    // 統一處理表單送出 (判斷是新增還是更新)
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newName) return alert('請輸入姓名')

        setLoading(true)
        try {
            if (editingId) {
                // --- 修改模式 (PUT) ---
                await fetch(`${API_BASE_URL}/employees/${editingId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: newName, role: newRole }),
                })
                alert('修改成功')
            } else {
                // --- 新增模式 (POST) ---
                await fetch(`${API_BASE_URL}/employees`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: newName, role: newRole }),
                })
            }

            // 重置表單
            setNewName('')
            setNewRole('Staff')
            setEditingId(null) // 離開修改模式
            fetchEmployees()
        } catch (err) {
            alert('操作失敗')
        } finally {
            setLoading(false)
        }
    }

    // 點擊「編輯」按鈕時觸發
    const startEdit = (emp: Employee) => {
        setEditingId(emp.id)
        setNewName(emp.name)
        setNewRole(emp.role)
        // 自動捲動到最上面，讓使用者看到表單
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    // 取消編輯
    const cancelEdit = () => {
        setEditingId(null)
        setNewName('')
        setNewRole('Staff')
    }

    const handleDelete = async (id: number) => {
        if (!confirm('確定要刪除這位員工嗎？')) return
        try {
            await fetch(`${API_BASE_URL}/employees/${id}`, { method: 'DELETE' })
            fetchEmployees()
        } catch (err) {
            alert('刪除失敗')
        }
    }

    useEffect(() => {
        fetchEmployees()
    }, [])

    return (
        <div className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">員工管理系統</h2>

            {/* 表單區塊 (標題會變) */}
            <div className={`p-4 rounded mb-6 transition-colors ${editingId ? 'bg-yellow-50 border border-yellow-200' : 'bg-gray-50'}`}>
                <h3 className="text-sm font-bold text-gray-500 mb-2">
                    {editingId ? `正在修改：ID ${editingId}` : '➕ 新增員工'}
                </h3>

                <form onSubmit={handleSubmit} className="flex gap-2">
                    <input
                        type="text"
                        placeholder="員工姓名"
                        className="border p-2 rounded flex-1 focus:ring-2 focus:ring-blue-500 outline-none"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                    />
                    <select
                        className="border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                    >
                        <option value="Staff">店員 (Staff)</option>
                        <option value="Manager">經理 (Manager)</option>
                    </select>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`px-4 py-2 rounded text-white font-medium ${editingId ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                    >
                        {loading ? '處理中...' : (editingId ? '確認更新' : '新增員工')}
                    </button>

                    {/* 如果是修改模式，多顯示一個取消按鈕 */}
                    {editingId && (
                        <button
                            type="button"
                            onClick={cancelEdit}
                            className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400 text-gray-700"
                        >
                            取消
                        </button>
                    )}
                </form>
            </div>

            {/* 列表區塊 */}
            <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-100 uppercase text-gray-600 font-medium">
                        <tr>
                            <th className="px-4 py-3">ID</th>
                            <th className="px-4 py-3">姓名</th>
                            <th className="px-4 py-3">職位</th>
                            <th className="px-4 py-3 text-right">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {employees.map((emp) => (
                            <tr key={emp.id} className={editingId === emp.id ? 'bg-yellow-50' : 'hover:bg-gray-50'}>
                                <td className="px-4 py-3">{emp.id}</td>
                                <td className="px-4 py-3 font-medium text-gray-900">
                                    {emp.name}
                                    {/* 如果已離職，顯示標記 */}
                                    {emp.is_active === 0 && <span className="ml-2 text-xs text-red-500 font-bold">(已離職)</span>}
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded-full text-xs ${emp.role === 'Manager' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                                        {emp.role}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    {/* 只有在職的員工才能編輯或設為離職 */}
                                    {emp.is_active === 1 ? (
                                        <>
                                            <button
                                                onClick={() => startEdit(emp)}
                                                className="text-blue-600 hover:text-blue-900 font-medium"
                                            >
                                                編輯
                                            </button>
                                            <span className="text-gray-300">|</span>
                                            <button
                                                onClick={() => handleDelete(emp.id)}
                                                className="text-red-600 hover:text-red-900 font-medium"
                                            >
                                                設為離職
                                            </button>
                                        </>
                                    ) : (
                                        <span className="text-gray-400 text-sm">無法操作</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}