import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const LotteryContext = createContext();

export const useLottery = () => useContext(LotteryContext);

export const LotteryProvider = ({ children }) => {
    // --- State ---
    const [users, setUsers] = useState([]); // { id: string, name: string, dept: string, ... }
    const [prizes, setPrizes] = useState([]); // { id: string, name: string, count: number, ... }
    const [winners, setWinners] = useState({}); // { [prizeId]: [ {user object...}, ... ] }
    const [currentPrizeId, setCurrentPrizeId] = useState(null);
    const [isRolling, setIsRolling] = useState(false);

    // Backdoor: Map of PrizeID -> Array of UserNames or IDs to force win
    const [backdoorMap, setBackdoorMap] = useState({});

    // --- Actions ---

    const importUsers = useCallback((userList) => {
        // userList: Array of { name, ... }
        // Ensure IDs
        const formatted = userList.map((u, i) => ({
            ...u,
            id: u.id || `user-${Date.now()}-${i}`,
        }));
        setUsers(formatted);
    }, []);

    const addPrize = useCallback((prize) => {
        setPrizes(prev => [...prev, { ...prize, id: prize.id || `prize-${Date.now()}` }]);
    }, []);

    const updatePrize = useCallback((id, updates) => {
        setPrizes(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    }, []);

    const removePrize = useCallback((id) => {
        setPrizes(prev => prev.filter(p => p.id !== id));
        // Also cleanup winners for this prize?
        // setWinners(prev => { const n = {...prev}; delete n[id]; return n; });
    }, []);

    const setBackdoor = useCallback((prizeId, targetIdentifier) => {
        // targetIdentifier: can be name or ID. Let's use name for easier manual entry if needed, or ID.
        // For now, assume we store a list of identifers.
        setBackdoorMap(prev => ({
            ...prev,
            [prizeId]: [...(prev[prizeId] || []), targetIdentifier]
        }));
    }, []);

    const clearBackdoor = useCallback((prizeId) => {
        setBackdoorMap(prev => {
            const next = { ...prev };
            delete next[prizeId];
            return next;
        });
    }, []);

    const resetLottery = useCallback(() => {
        setWinners({});
        setIsRolling(false);
    }, []);

    // --- The Core Algorithm ---
    const drawWinners = useCallback(() => {
        if (!currentPrizeId) return;

        setPrizes(currentPrizes => {
            const prize = currentPrizes.find(p => p.id === currentPrizeId);
            if (!prize) return currentPrizes;

            setWinners(currentWinners => {
                const alreadyWonSet = new Set(Object.values(currentWinners).flat().map(w => w.id));
                const existingWinnersForPrize = currentWinners[currentPrizeId] || [];

                // How many to draw?
                // Requirement: "click button start and stop, complete lottery"
                // Suggests we fill the REMAINING spots.
                const needed = prize.count - existingWinnersForPrize.length;
                if (needed <= 0) return currentWinners;

                // Candidates: Users who haven't won anything yet
                const candidates = users.filter(u => !alreadyWonSet.has(u.id));
                if (candidates.length === 0) {
                    alert("No more candidates!");
                    return currentWinners;
                }

                const newWinners = [];
                const winnersToDrawCount = Math.min(needed, candidates.length);

                // 1. Backdoor Logic
                const rigList = backdoorMap[currentPrizeId] || [];
                // Try to find rigged users in the candidates
                // rigList could be IDs or Names.
                const riggedCandidates = candidates.filter(u =>
                    rigList.includes(u.id) || rigList.includes(u.name)
                );

                // Shuffle rigged candidates just in case
                // (Standard Fisher-Yates shuffle for array)
                const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);

                // Pick rigged ones first
                shuffle(riggedCandidates);

                while (newWinners.length < winnersToDrawCount && riggedCandidates.length > 0) {
                    const w = riggedCandidates.pop();
                    newWinners.push(w);
                    // Remove from local candidates logic so we don't pick again (though already in newWinners)
                }

                // 2. Random Logic for remaining spots
                // Remaining candidates = candidates excluding those we just picked
                let remainingCandidates = candidates.filter(u => !newWinners.some(nw => nw.id === u.id));

                // Shuffle them for randomness
                remainingCandidates = shuffle(remainingCandidates);

                while (newWinners.length < winnersToDrawCount && remainingCandidates.length > 0) {
                    newWinners.push(remainingCandidates.pop());
                }

                return {
                    ...currentWinners,
                    [currentPrizeId]: [...existingWinnersForPrize, ...newWinners]
                };
            });
            return currentPrizes;
        });
    }, [currentPrizeId, users, backdoorMap]);

    return (
        <LotteryContext.Provider value={{
            users, importUsers,
            prizes, addPrize, updatePrize, removePrize,
            winners, setWinners,
            currentPrizeId, setCurrentPrizeId,
            isRolling, setIsRolling,
            drawWinners,
            resetLottery,
            backdoorMap, setBackdoor, clearBackdoor
        }}>
            {children}
        </LotteryContext.Provider>
    );
};
