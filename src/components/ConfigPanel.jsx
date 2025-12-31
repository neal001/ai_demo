import React, { useState } from 'react';
import { useLottery } from '../context/LotteryContext';
import { MOCK_USERS, MOCK_PRIZES } from '../data/mock';
import { Users, Gift, Play, Plus, Trash2, Settings } from 'lucide-react';

const ConfigPanel = ({ onStart }) => {
    const { users, importUsers, prizes, addPrize, removePrize, updatePrize } = useLottery();
    const [newPrizeName, setNewPrizeName] = useState('');
    const [newPrizeCount, setNewPrizeCount] = useState(1);

    const handleLoadMock = () => {
        importUsers(MOCK_USERS);
        // Also load mock prizes if empty
        if (prizes.length === 0) {
            MOCK_PRIZES.forEach(p => addPrize(p));
        }
    };

    const handleAddPrize = () => {
        if (!newPrizeName) return;
        addPrize({ name: newPrizeName, count: parseInt(newPrizeCount), image: '🎁' });
        setNewPrizeName('');
        setNewPrizeCount(1);
    };

    return (
        <div className="w-full max-w-4xl p-6 bg-slate-800 rounded-xl shadow-2xl border border-slate-700">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                    抽奖设置
                </h2>
                <div className="text-slate-400 text-sm flex items-center gap-2">
                    <Settings size={16} /> 管理面板
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Users Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-semibold flex items-center gap-2">
                            <Users className="text-blue-400" /> 人员列表
                            <span className="text-xs bg-slate-700 px-2 py-1 rounded-full text-slate-300">已加载 {users.length} 人</span>
                        </h3>
                    </div>

                    <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 h-64 overflow-y-auto">
                        {users.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-slate-500">
                                <p>暂无数据</p>
                                <p className="text-xs mt-2">请上传 CSV 或加载模拟数据</p>
                            </div>
                        ) : (
                            <ul className="space-y-2">
                                {users.slice(0, 50).map(u => (
                                    <li key={u.id} className="text-sm flex justify-between p-2 bg-slate-800 rounded hover:bg-slate-700 border border-slate-700/50">
                                        <span className="font-medium text-slate-200">{u.name}</span>
                                        <span className="text-xs bg-slate-700 px-2 py-0.5 rounded text-slate-400">{u.department}</span>
                                    </li>
                                ))}
                                {users.length > 50 && <li className="text-center text-xs text-slate-500">...还有 {users.length - 50} 人</li>}
                            </ul>
                        )}
                    </div>

                    <div className="flex gap-2">
                        <label className="flex-1 cursor-pointer bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 py-2">
                            <input
                                type="file"
                                accept=".csv"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (!file) return;
                                    const reader = new FileReader();
                                    reader.onload = (event) => {
                                        const text = event.target.result;
                                        const rows = text.split(/\r?\n/).filter(r => r.trim() !== '');
                                        // Assume first row is header if it contains 'name' or '姓名'
                                        // Simple parsing: skip first row always 
                                        const dataRows = rows.slice(1);
                                        const newUsers = dataRows.map((row, i) => {
                                            const parts = row.split(','); // simple split, assume no commas in names
                                            const name = parts[0]?.trim();
                                            const department = parts[1]?.trim() || '未知部门';
                                            return { id: `csv-${Date.now()}-${i}`, name, department };
                                        }).filter(u => u.name);

                                        if (newUsers.length > 0) {
                                            importUsers(newUsers);
                                            alert(`成功导入 ${newUsers.length} 人！`);
                                        } else {
                                            alert('未在文件中发现有效数据，请检查格式');
                                        }
                                    };
                                    reader.readAsText(file);
                                    e.target.value = ''; // reset
                                }}
                            />
                            <div className="flex items-center gap-2">
                                <Plus size={18} /> 上传 CSV 名单
                            </div>
                        </label>

                        <button
                            onClick={handleLoadMock}
                            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg font-medium transition-colors text-sm"
                            title="加载内置模拟数据"
                        >
                            模拟数据
                        </button>
                    </div>
                    <div className="text-xs text-slate-500 flex justify-between px-1">
                        <span>支持格式: 姓名, 部门 (UTF-8 CSV)</span>
                        <a href="/template.csv" download="template.csv" className="text-blue-400 hover:underline">下载模板</a>
                    </div>
                </div>

                {/* Prizes Section */}
                <div className="space-y-4">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                        <Gift className="text-pink-400" /> 奖项设置
                    </h3>

                    <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 h-64 overflow-y-auto space-y-2">
                        {prizes.map((p, idx) => (
                            <div key={p.id} className="flex items-center justify-between p-3 bg-slate-800 rounded border border-slate-700 hover:border-pink-500/50 transition-colors">
                                <div>
                                    <div className="font-bold text-pink-100">{p.name}</div>
                                    <div className="text-xs text-pink-300">{p.count} 名额</div>
                                </div>
                                <button onClick={() => removePrize(p.id)} className="text-slate-500 hover:text-red-400">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="奖项名称"
                            className="flex-1 bg-slate-900 border border-slate-700 rounded px-3 py-2 focus:ring-2 focus:ring-pink-500 outline-none"
                            value={newPrizeName}
                            onChange={(e) => setNewPrizeName(e.target.value)}
                        />
                        <input
                            type="number"
                            placeholder="数量"
                            className="w-20 bg-slate-900 border border-slate-700 rounded px-3 py-2 focus:ring-2 focus:ring-pink-500 outline-none"
                            value={newPrizeCount}
                            onChange={(e) => setNewPrizeCount(e.target.value)}
                            min="1"
                        />
                        <button
                            onClick={handleAddPrize}
                            className="px-4 bg-pink-600 hover:bg-pink-500 rounded text-white"
                        >
                            <Plus />
                        </button>
                    </div>
                </div>
            </div>

            <div className="mt-8 pt-8 border-t border-slate-700 flex justify-end">
                <button
                    onClick={onStart}
                    disabled={users.length === 0 || prizes.length === 0}
                    className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-xl font-bold text-xl shadow-lg shadow-orange-500/20 hover:scale-105 transition-transform disabled:opacity-50 disabled:scale-100 flex items-center gap-2"
                >
                    <Play fill="currentColor" /> 进入抽奖现场
                </button>
            </div>
        </div>
    );
};

export default ConfigPanel;
