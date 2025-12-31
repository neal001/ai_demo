export const MOCK_USERS = Array.from({ length: 150 }, (_, i) => ({
    id: `user-${i + 1}`,
    name: `员工 ${i + 1}`,
    department: ['研发部', '销售部', '人事部', '市场部', '产品部'][Math.floor(Math.random() * 5)],
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`
}));

export const MOCK_PRIZES = [
    { id: 'prize-0', name: '特等奖 (特斯拉 Model 3)', count: 1, image: '🚗' },
    { id: 'prize-1', name: '一等奖 (MacBook Pro)', count: 3, image: '💻' },
    { id: 'prize-2', name: '二等奖 (iPhone 15)', count: 5, image: '📱' },
    { id: 'prize-3', name: '三等奖 (AirPods Pro)', count: 10, image: '🎧' },
];
