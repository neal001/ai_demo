import React, { useState, useEffect, useRef } from 'react';
import { useLottery } from '../context/LotteryContext';
import { Trophy, Play, Square, RefreshCw, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Helper to get random user for animation
const getRandomUser = (users) => users[Math.floor(Math.random() * users.length)];

const LotteryStage = ({ onBack }) => {
    const {
        users, prizes, currentPrizeId, setCurrentPrizeId,
        isRolling, setIsRolling, drawWinners, winners, resetLottery
    } = useLottery();

    const [displayUser, setDisplayUser] = useState(null);
    const animationRef = useRef();

    // Initialize current prize
    useEffect(() => {
        if (!currentPrizeId && prizes.length > 0) {
            setCurrentPrizeId(prizes[0].id);
        }
    }, [prizes, currentPrizeId, setCurrentPrizeId]);

    // Rolling Animation Logic
    useEffect(() => {
        if (isRolling) {
            const animate = () => {
                setDisplayUser(getRandomUser(users));
                animationRef.current = requestAnimationFrame(animate);
            };
            animationRef.current = requestAnimationFrame(animate);
        } else {
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
        }
        return () => {
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
        };
    }, [isRolling, users]);

    const handleToggle = () => {
        if (isRolling) {
            setIsRolling(false);
            drawWinners();
        } else {
            const prize = prizes.find(p => p.id === currentPrizeId);
            const currentWinners = winners[currentPrizeId] || [];
            if (currentWinners.length >= prize?.count) {
                alert("该奖项名额已满！");
                return;
            }
            setIsRolling(true);
        }
    };

    const currentPrize = prizes.find(p => p.id === currentPrizeId);
    const currentWinners = winners[currentPrizeId] || [];

    return (
        <div className="w-screen h-screen flex flex-col bg-slate-900 text-white overflow-hidden relative">
            {/* Header */}
            <div className="h-20 bg-slate-950 flex items-center justify-between px-8 border-b border-slate-800 z-10">
                <button onClick={onBack} className="text-slate-400 hover:text-white flex items-center gap-2">
                    <ChevronLeft /> 设置
                </button>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                    公司年度盛典抽奖现场
                </h1>
                <button onClick={() => { if (confirm('确定要重置所有中奖记录吗?')) resetLottery(); }} className="text-slate-400 hover:text-red-400">
                    <RefreshCw size={20} />
                </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar: Prizes */}
                <div className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col p-4 gap-2 z-10">
                    <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">奖项列表</h3>
                    {prizes.map(p => {
                        const prizeWinners = winners[p.id] || [];
                        const isComplete = prizeWinners.length >= p.count;
                        const isActive = p.id === currentPrizeId;

                        return (
                            <button
                                key={p.id}
                                onClick={() => !isRolling && setCurrentPrizeId(p.id)}
                                className={`p-4 rounded-lg text-left transition-all border ${isActive
                                    ? 'bg-indigo-900/50 border-indigo-500 shadow-indigo-500/20 shadow-lg'
                                    : 'bg-slate-800 border-slate-700 hover:border-slate-600'
                                    } ${isComplete ? 'opacity-50' : ''}`}
                            >
                                <div className="flex justify-between items-start">
                                    <span className="font-bold text-lg">{p.name}</span>
                                    {isComplete && <span className="text-xs bg-green-900 text-green-300 px-2 py-0.5 rounded">完成</span>}
                                </div>
                                <div className="text-sm text-slate-400 mt-1 flex justify-between">
                                    <span>{p.image}</span>
                                    <span>{prizeWinners.length} / {p.count}</span>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Center Stage */}
                <div className="flex-1 flex flex-col relative bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-slate-950">
                    {/* Rolling Display */}
                    <div className="flex-1 flex flex-col items-center justify-center p-12">
                        <AnimatePresence mode="wait">
                            {isRolling ? (
                                <motion.div
                                    key="rolling"
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 1.5, opacity: 0 }}
                                    className="text-center"
                                >
                                    <div className="text-[8rem] font-black tracking-tight leading-none bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent filter drop-shadow-2xl">
                                        {displayUser?.name || "Ready..."}
                                    </div>
                                    <div className="text-3xl text-indigo-400 mt-4 font-light">
                                        {displayUser?.department || "..."}
                                    </div>
                                </motion.div>
                            ) : (
                                currentWinners.length > 0 && (
                                    <div className="w-full h-full overflow-y-auto">
                                        {/* Recent Winners Display */}
                                        {/* If we just drew multiple, show them. Here we just show the list for this prize. */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-min">
                                            {currentWinners.map((w, idx) => (
                                                <motion.div
                                                    key={`${w.id}-${idx}`}
                                                    initial={{ scale: 0, rotate: -10 }}
                                                    animate={{ scale: 1, rotate: 0 }}
                                                    transition={{ type: "spring", stiffness: 200, delay: idx * 0.1 }}
                                                    className="bg-gradient-to-br from-yellow-500 to-orange-600 p-6 rounded-xl shadow-xl border-2 border-yellow-300 flex flex-col items-center justify-center relative overflow-hidden group"
                                                >
                                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                                                    <div className="text-3xl font-bold text-white drop-shadow-md mb-1">{w.name}</div>
                                                    <div className="text-yellow-100 font-medium">{w.department}</div>
                                                    <div className="absolute top-2 right-2 opacity-50"><Trophy size={24} /></div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                )
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Control Bar */}
                    <div className="h-24 bg-slate-900/80 backdrop-blur-md border-t border-slate-800 flex items-center justify-center p-4">
                        {currentPrize && (
                            <button
                                onClick={handleToggle}
                                className={`
                                h-16 px-12 rounded-full font-bold text-2xl flex items-center gap-3 shadow-2xl transition-all hover:scale-105 active:scale-95
                                ${isRolling
                                        ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-500/30'
                                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/30'
                                    }
                            `}
                            >
                                {isRolling ? <><Square fill="currentColor" /> 停止</> : <><Play fill="currentColor" /> 开始</>}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LotteryStage;
