/**
 * Data mốc nạp - đồng bộ từ QuaMocNap.java (game server)
 * Cập nhật: 2026-05-06
 */

export interface MilestoneReward {
  text: string;
  highlight?: boolean; // for important items
}

export interface DepositMilestone {
  amount: number;       // VND
  label: string;        // Tên hiển thị
  rewards: MilestoneReward[];
  tier: 'basic' | 'mid' | 'high' | 'legendary';
  colorFrom: string;
  colorTo: string;
  icon: string;         // emoji icon
}

export const DEPOSIT_MILESTONES: DepositMilestone[] = [
  {
    amount: 50000,
    label: '50K',
    tier: 'basic',
    colorFrom: '#64748b',
    colorTo: '#475569',
    icon: '⭐',
    rewards: [
      { text: 'Nhận Đệ tử thường' },
      { text: '(Có đệ tử rồi → 30 Thỏi vàng)', highlight: false },
    ],
  },
  {
    amount: 100000,
    label: '100K',
    tier: 'basic',
    colorFrom: '#22c55e',
    colorTo: '#059669',
    icon: '💎',
    rewards: [
      { text: '10 Đá bảo vệ', highlight: true },
      { text: '100 Đá thạch anh tím' },
    ],
  },
  {
    amount: 200000,
    label: '200K',
    tier: 'mid',
    colorFrom: '#3b82f6',
    colorTo: '#4f46e5',
    icon: '⚡',
    rewards: [
      { text: 'CT Chi Chi Võ Đài', highlight: true },
      { text: '+20% HP KI SD' },
      { text: '+5% Húp máu' },
    ],
  },
  {
    amount: 500000,
    label: '500K',
    tier: 'mid',
    colorFrom: '#a855f7',
    colorTo: '#7c3aed',
    icon: '👑',
    rewards: [
      { text: '10 Ngọc rồng 3 sao', highlight: true },
      { text: '100.000 Ngọc xanh', highlight: true },
      { text: '30 Đá bảo vệ' },
      { text: 'Cân đẩu vân ngũ sắc' },
      { text: '1 Hộp quà thường (mở ra 1 Thần Linh ngẫu nhiên)' },
    ],
  },
  {
    amount: 1000000,
    label: '1.000K',
    tier: 'high',
    colorFrom: '#f59e0b',
    colorTo: '#ea580c',
    icon: '⚔️',
    rewards: [
      { text: 'CT Videl Học Đường', highlight: true },
      { text: '+25% HP KI SD' },
      { text: '+10% Húp máu' },
      { text: '+10% Sức đánh chí mạng' },
      { text: '1 Set Thần Linh', highlight: true },
      { text: '50 Đá bảo vệ' },
    ],
  },
  {
    amount: 2000000,
    label: '2.000K',
    tier: 'high',
    colorFrom: '#f43f5e',
    colorTo: '#db2777',
    icon: '💠',
    rewards: [
      { text: 'CT Gohan Học Đường', highlight: true },
      { text: '+30% HP KI SD' },
      { text: '+10% Húp máu' },
      { text: '+15% Sức đánh chí mạng' },
      { text: 'Kháng lạnh', highlight: true },
      { text: '1 Set Thần Linh', highlight: true },
      { text: '100 Đá bảo vệ' },
    ],
  },
  {
    amount: 5000000,
    label: '5.000K',
    tier: 'legendary',
    colorFrom: '#eab308',
    colorTo: '#f59e0b',
    icon: '🏆',
    rewards: [
      { text: 'CT Chi Chi Áo Cưới Mới', highlight: true },
      { text: '+30% HP KI SD' },
      { text: '+15% Húp máu' },
      { text: '+15% Sức đánh chí mạng' },
      { text: 'Kháng lạnh', highlight: true },
      { text: '1 Set Thần Linh', highlight: true },
      { text: '999 Mảnh găng Thiên Sứ', highlight: true },
      { text: '500 Đá bảo vệ' },
    ],
  },
];
