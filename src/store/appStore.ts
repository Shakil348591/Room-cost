import { create } from 'zustand';
import { BaseCrudService } from '@/integrations';

export interface Member {
  _id: string;
  name: string;
  amount: number;
  avatar: string;
  color: string;
  email?: string;
  isActive?: boolean;
  instagram?: string;
  phone?: string;
  profileImage?: string;
}

export interface CostEntry {
  _id: string;
  transactionDate?: string;
  buyer: string;
  amount: number;
  reason: string;
  category?: string;
  currency?: string;
}

interface AppStore {
  members: Member[];
  costHistory: CostEntry[];
  isLoading: boolean;
  autoRefreshInterval: NodeJS.Timeout | null;
  addMember: (member: Omit<Member, '_id'>) => Promise<void>;
  editMember: (_id: string, member: Partial<Member>) => Promise<void>;
  deleteMember: (_id: string) => Promise<void>;
  addCostEntry: (entry: Omit<CostEntry, '_id'>) => Promise<void>;
  editCostEntry: (_id: string, entry: Partial<CostEntry>) => Promise<void>;
  deleteCostEntry: (_id: string) => Promise<void>;
  loadMembers: () => Promise<void>;
  loadCostHistory: () => Promise<void>;
  getTotalContribution: () => number;
  getTotalPaid: () => number;
  getTotalCost: () => number;
  updateMemberAmount: (_id: string, amount: number) => Promise<void>;
  resetAll: () => Promise<void>;
  startAutoRefresh: () => void;
  stopAutoRefresh: () => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  members: [],
  costHistory: [],
  isLoading: false,
  autoRefreshInterval: null,

  loadMembers: async () => {
    try {
      set({ isLoading: true });
      const result = await BaseCrudService.getAll<Member>('members');
      set({ members: result.items || [] });
    } catch (error) {
      console.error('Error loading members:', error);
      set({ members: [] });
    } finally {
      set({ isLoading: false });
    }
  },

  loadCostHistory: async () => {
    try {
      set({ isLoading: true });
      const result = await BaseCrudService.getAll<CostEntry>('costhistory');
      set({ costHistory: result.items || [] });
    } catch (error) {
      console.error('Error loading cost history:', error);
      set({ costHistory: [] });
    } finally {
      set({ isLoading: false });
    }
  },

  addMember: async (member) => {
    try {
      const newMember = {
        ...member,
        _id: crypto.randomUUID(),
      };
      await BaseCrudService.create('members', newMember);
      // Reload members to get real-time sync
      await get().loadMembers();
    } catch (error) {
      console.error('Error adding member:', error);
    }
  },

  editMember: async (_id, updates) => {
    try {
      await BaseCrudService.update('members', { _id, ...updates });
      // Reload members to get real-time sync
      await get().loadMembers();
    } catch (error) {
      console.error('Error editing member:', error);
    }
  },

  deleteMember: async (_id) => {
    try {
      await BaseCrudService.delete('members', _id);
      // Reload members to get real-time sync
      await get().loadMembers();
    } catch (error) {
      console.error('Error deleting member:', error);
    }
  },

  addCostEntry: async (entry) => {
    try {
      const newEntry = {
        ...entry,
        _id: crypto.randomUUID(),
        transactionDate: new Date().toISOString().split('T')[0],
      };
      await BaseCrudService.create('costhistory', newEntry);
      // Reload cost history to get real-time sync
      await get().loadCostHistory();
    } catch (error) {
      console.error('Error adding cost entry:', error);
    }
  },

  editCostEntry: async (_id, updates) => {
    try {
      await BaseCrudService.update('costhistory', { _id, ...updates });
      // Reload cost history to get real-time sync
      await get().loadCostHistory();
    } catch (error) {
      console.error('Error editing cost entry:', error);
    }
  },

  deleteCostEntry: async (_id) => {
    try {
      // Get the cost entry before deleting it
      const costEntry = get().costHistory.find(e => e._id === _id);
      
      if (costEntry) {
        // If buyer is not "bazar", reduce the member's amount
        if (costEntry.buyer.toLowerCase() !== 'bazar') {
          const member = get().members.find(m => m.name.toLowerCase() === costEntry.buyer.toLowerCase());
          if (member) {
            // Reduce the member's amount by the cost amount
            await BaseCrudService.update('members', {
              _id: member._id,
              amount: member.amount - costEntry.amount,
            });
          }
        }
        // If buyer is "bazar", the amount is automatically added back to available balance
        // (since it was deducted from available when the cost was added)
      }
      
      // Delete the cost entry
      await BaseCrudService.delete('costhistory', _id);
      // Reload both members and cost history to get real-time sync
      await get().loadMembers();
      await get().loadCostHistory();
    } catch (error) {
      console.error('Error deleting cost entry:', error);
    }
  },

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

  updateMemberAmount: async (_id, amount) => {
    try {
      const member = get().members.find(m => m._id === _id);
      if (member) {
        await BaseCrudService.update('members', {
          _id,
          amount: member.amount + amount,
        });
        // Reload members to get real-time sync
        await get().loadMembers();
      }
    } catch (error) {
      console.error('Error updating member amount:', error);
    }
  },

  resetAll: async () => {
    try {
      set({ isLoading: true });
      
      // Delete all members
      const members = get().members;
      for (const member of members) {
        await BaseCrudService.delete('members', member._id);
      }
      
      // Delete all cost history
      const costHistory = get().costHistory;
      for (const entry of costHistory) {
        await BaseCrudService.delete('costhistory', entry._id);
      }
      
      // Clear the store
      set({ members: [], costHistory: [] });
    } catch (error) {
      console.error('Error resetting all data:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  startAutoRefresh: () => {
    // Clear any existing interval
    const existingInterval = get().autoRefreshInterval;
    if (existingInterval) {
      clearInterval(existingInterval);
    }

    // Set up new interval to refresh every 5 seconds (reduced from 1 second to avoid overload)
    const interval = setInterval(async () => {
      try {
        await get().loadMembers();
        await get().loadCostHistory();
      } catch (error) {
        console.error('Error in auto-refresh:', error);
      }
    }, 5000);

    set({ autoRefreshInterval: interval });
  },

  stopAutoRefresh: () => {
    const interval = get().autoRefreshInterval;
    if (interval) {
      clearInterval(interval);
      set({ autoRefreshInterval: null });
    }
  },
}));
