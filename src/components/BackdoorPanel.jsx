import React, { useState } from 'react';
import { useLottery } from '../context/LotteryContext';
import { ShieldAlert, X } from 'lucide-react';

const BackdoorPanel = ({ onClose }) => {
    const { users, prizes, backdoorMap, setBackdoor, clearBackdoor } = useLottery();
    const [selectedPrize, setSelectedPrize] = useState(prizes[0]?.id);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.department.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleRig = (user) => {
        if (!selectedPrize) return;
        setBackdoor(selectedPrize, user.id);
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-slate-900 border-2 border-red-900 rounded-xl shadow-2xl flex flex-col max-h-[80vh]">
                <div className="p-4 border-b border-red-900 flex justify-between items-center bg-red-950/20">
                    <h2 className="text-xl font-mono text-red-500 flex items-center gap-2">
                        <ShieldAlert /> 系统控制台
                    </h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-white"><X /></button>
                </div>

                <div className="p-4 flex gap-4 overflow-hidden flex-1">
                    {/* Left: Prize Selection */}
                    <div className="w-1/3 border-r border-slate-800 pr-4 overflow-y-auto">
                        <h3 className="text-sm font-bold text-slate-400 mb-2">目标奖项</h3>
                        {prizes.map(p => (
                            <button
                                key={p.id}
                                onClick={() => setSelectedPrize(p.id)}
                                className={`w-full text-left p-2 rounded mb-1 text-sm ${selectedPrize === p.id ? 'bg-red-900/40 text-red-200 border border-red-800' : 'text-slate-500 hover:bg-slate-800'}`}
                            >
                                {p.name}
                                {backdoorMap[p.id]?.length > 0 && <span className="float-right text-red-500">内定: {backdoorMap[p.id].length}</span>}
                            </button>
                        ))}
                    </div>

                    {/* Right: User Selection */}
                    <div className="flex-1 flex flex-col overflow-hidden">
                        <div className="mb-2">
                            <input
                                type="text"
                                placeholder="搜索姓名..."
                                className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm focus:border-red-500 outline-none"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-1">
                            {filteredUsers.map(u => {
                                const isRigged = selectedPrize && backdoorMap[selectedPrize]?.includes(u.id);
                                return (
                                    <div key={u.id} className="flex justify-between items-center p-2 bg-slate-800/50 rounded hover:bg-slate-800 text-sm">
                                        <div>
                                            <div className={`font-medium ${isRigged ? 'text-red-400' : 'text-slate-300'}`}>{u.name}</div>
                                            <div className="text-xs text-slate-600">{u.department}</div>
                                        </div>
                                        {isRigged ? (
                                            <span className="text-xs text-red-500 font-bold px-2 py-1 bg-red-950 rounded">已指定</span>
                                        ) : (
                                            <button
                                                onClick={() => handleRig(u)}
                                                className="text-xs bg-slate-700 hover:bg-red-900 text-slate-300 hover:text-red-200 px-2 py-1 rounded transition-colors"
                                            >
                                                内定
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BackdoorPanel;
