import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Member {
  id: number;
  name: string;
  amount: number;
  avatar: string;
  color: string;
}

export interface CostEntry {
  id: number;
  date: string;
  buyer: string;
  amount: number;
  reason: string;
}

interface AppStore {
  members: Member[];
  costHistory: CostEntry[];
  addMember: (member: Member) => void;
  editMember: (id: number, member: Partial<Member>) => void;
  deleteMember: (id: number) => void;
  addCostEntry: (entry: CostEntry) => void;
  deleteCostEntry: (id: number) => void;
  resetAll: () => void;
  getTotalContribution: () => number;
  getTotalPaid: () => number;
  getTotalCost: () => number;
  updateMemberAmount: (id: number, amount: number) => void;
}

const initialMembers: Member[] = [
  { id: 1, name: 'Rahul', amount: 600, avatar: 'R', color: 'bg-orange-400' },
  { id: 2, name: 'Suresh', amount: 550, avatar: 'S', color: 'bg-amber-400' },
  { id: 3, name: 'Amit', amount: 600, avatar: 'A', color: 'bg-blue-600' },
  { id: 4, name: 'Deepak', amount: 500, avatar: 'D', color: 'bg-gray-600' },
  { id: 5, name: 'Vikram', amount: 700, avatar: 'V', color: 'bg-gray-700' },
  { id: 6, name: 'Manish', amount: 650, avatar: 'M', color: 'bg-orange-600' },
];

const initialCostHistory: CostEntry[] = [
  { id: 1, date: '12 Nov', buyer: 'Rahul', amount: 675, reason: 'Groceries' },
  { id: 2, date: '13 Nov', buyer: 'Suresh', amount: 445, reason: 'Utilities' },
  { id: 3, date: '14 Nov', buyer: 'Deepak', amount: 320, reason: 'Rent' },
];

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      members: initialMembers,
      costHistory: initialCostHistory,

      addMember: (member) =>
        set((state) => ({
          members: [...state.members, member],
        })),

      editMember: (id, updates) =>
        set((state) => ({
          members: state.members.map((m) =>
            m.id === id ? { ...m, ...updates } : m
          ),
        })),

      deleteMember: (id) =>
        set((state) => ({
          members: state.members.filter((m) => m.id !== id),
        })),

      addCostEntry: (entry) =>
        set((state) => ({
          costHistory: [entry, ...state.costHistory],
        })),

      deleteCostEntry: (id) =>
        set((state) => ({
          costHistory: state.costHistory.filter((c) => c.id !== id),
        })),

      resetAll: () =>
        set(() => ({
          members: [],
          costHistory: [],
        })),

      getTotalContribution: () => {
        const state = get();
        return state.members.reduce((sum, m) => sum + m.amount, 0);
      },

      getTotalPaid: () => {
        const state = get();
        return state.members.reduce((sum, m) => sum + m.amount, 0);
      },

      getTotalCost: () => {
        const state = get();
        return state.costHistory.reduce((sum, c) => sum + c.amount, 0);
      },

      updateMemberAmount: (id, amount) =>
        set((state) => (
          {
            members: state.members.map((m) =>
              m.id === id ? { ...m, amount: m.amount + amount } : m
            ),
          }
        )),
    }),
    {
      name: 'app-store',
    }
  )
);
