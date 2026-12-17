import { create } from 'zustand';
import { BaseCrudService } from '@/integrations';
import { MemberTransactions, ActivityHistory } from '@/entities';
import { useUserStore } from './userStore';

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
  userId?: string;
}

export interface CostEntry {
  _id: string;
  transactionDate?: string;
  buyer: string;
  amount: number;
  reason: string;
  category?: string;
  currency?: string;
  userId?: string;
}

export interface CookingRotation {
  _id: string;
  memberSequence?: string;
  rotationName?: string;
  description?: string;
  isActive?: boolean;
  startDate?: Date | string;
  repeatFrequency?: string;
  _createdDate?: Date;
  _updatedDate?: Date;
}

interface AppStore {
  members: Member[];
  costHistory: CostEntry[];
  memberTransactions: MemberTransactions[];
  cookingRotation: CookingRotation | null;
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
  loadMemberTransactions: () => Promise<void>;
  loadCookingRotation: () => Promise<void>;
  saveCookingRotation: (memberIds: string[]) => Promise<void>;
  getTodaysCookingMemberId: () => string | null;
  getTotalContribution: () => number;
  getTotalPaid: () => number;
  getTotalCost: () => number;
  updateMemberAmount: (_id: string, amount: number, isFromBazarMani?: boolean) => Promise<void>;
  addMemberTransaction: (memberId: string, amount: number, transactionType: string, notes?: string) => Promise<void>;
  deleteMemberTransaction: (_id: string) => Promise<void>;
  addActivityLog: (activity: Omit<ActivityHistory, '_id' | '_createdDate' | '_updatedDate'>) => Promise<void>;
  resetAll: () => Promise<void>;
  startAutoRefresh: () => void;
  stopAutoRefresh: () => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  members: [],
  costHistory: [],
  memberTransactions: [],
  cookingRotation: null,
  isLoading: false,
  autoRefreshInterval: null,

  loadMembers: async () => {
    try {
      const currentUser = useUserStore.getState().currentUser;
      const userId = currentUser?.userId;
      
      const result = await BaseCrudService.getAll<Member>('members');
      const filteredMembers = userId 
        ? (result.items || []).filter(m => m.userId === userId)
        : [];
      set({ members: filteredMembers });
    } catch (error) {
      console.error('Error loading members:', error);
      set({ members: [] });
    }
  },

  loadCostHistory: async () => {
    try {
      const currentUser = useUserStore.getState().currentUser;
      const userId = currentUser?.userId;
      
      const result = await BaseCrudService.getAll<CostEntry>('costhistory');
      const filteredCosts = userId 
        ? (result.items || []).filter(c => c.userId === userId)
        : [];
      set({ costHistory: filteredCosts });
    } catch (error) {
      console.error('Error loading cost history:', error);
      set({ costHistory: [] });
    }
  },

  loadMemberTransactions: async () => {
    try {
      const currentUser = useUserStore.getState().currentUser;
      const userId = currentUser?.userId;
      
      const result = await BaseCrudService.getAll<MemberTransactions>('membertransactions');
      const filteredTransactions = userId 
        ? (result.items || []).filter(t => (t as any).userId === userId)
        : [];
      set({ memberTransactions: filteredTransactions });
    } catch (error) {
      console.error('Error loading member transactions:', error);
      set({ memberTransactions: [] });
    }
  },

  loadCookingRotation: async () => {
    try {
      const result = await BaseCrudService.getAll<CookingRotation>('cookingrotatation');
      const rotation = result.items && result.items.length > 0 ? result.items[0] : null;
      set({ cookingRotation: rotation });
    } catch (error) {
      console.error('Error loading cooking rotation:', error);
      set({ cookingRotation: null });
    }
  },

  saveCookingRotation: async (memberIds) => {
    try {
      const existing = get().cookingRotation;
      const memberSequence = memberIds.join(',');
      
      if (existing) {
        await BaseCrudService.update('cookingrotatation', {
          _id: existing._id,
          memberSequence,
        });
      } else {
        const newRotation = {
          _id: crypto.randomUUID(),
          memberSequence,
          rotationName: 'Daily Cooking Rotation',
          isActive: true,
          repeatFrequency: 'Daily',
        };
        await BaseCrudService.create('cookingrotatation', newRotation);
      }
      await get().loadCookingRotation();
    } catch (error) {
      console.error('Error saving cooking rotation:', error);
    }
  },

  getTodaysCookingMemberId: () => {
    const rotation = get().cookingRotation;
    if (!rotation || !rotation.memberSequence) {
      return null;
    }
    const memberIds = rotation.memberSequence.split(',').filter(id => id.trim());
    if (memberIds.length === 0) {
      return null;
    }
    
    // Simple continuous rotation: use epoch (1970-01-01) as fixed start date
    const startDate = new Date('1970-01-01');
    const today = new Date();
    
    // Calculate days since epoch (at midnight UTC)
    const startDateMidnight = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    const daysSinceStart = Math.floor((todayMidnight.getTime() - startDateMidnight.getTime()) / (1000 * 60 * 60 * 24));
    const index = daysSinceStart % memberIds.length;
    
    return memberIds[index];
  },

  addMember: async (member) => {
    try {
      const currentUser = useUserStore.getState().currentUser;
      const userId = currentUser?.userId;
      
      const newMember = {
        ...member,
        _id: crypto.randomUUID(),
        userId,
      };
      await BaseCrudService.create('members', newMember);
      
      // Log activity
      await get().addActivityLog({
        activityType: 'Member Added',
        activityDescription: `New member added: ${member.name}`,
        memberName: member.name,
        timestamp: new Date().toISOString(),
      });
      
      await get().loadMembers();
    } catch (error) {
      console.error('Error adding member:', error);
    }
  },

  editMember: async (_id, updates) => {
    try {
      await BaseCrudService.update('members', { _id, ...updates });
      await get().loadMembers();
    } catch (error) {
      console.error('Error editing member:', error);
    }
  },

  deleteMember: async (_id) => {
    try {
      await BaseCrudService.delete('members', _id);
      await get().loadMembers();
    } catch (error) {
      console.error('Error deleting member:', error);
    }
  },

  addCostEntry: async (entry) => {
    try {
      const currentUser = useUserStore.getState().currentUser;
      const userId = currentUser?.userId;
      
      const newEntry = {
        ...entry,
        _id: crypto.randomUUID(),
        transactionDate: new Date().toISOString().split('T')[0],
        userId,
      };
      
      // Get member's previous balance if applicable
      let previousBalance = 0;
      let newBalance = 0;
      if (entry.buyer.toLowerCase() !== 'bazar' && entry.buyer.toLowerCase() !== 'from bazar money') {
        const member = get().members.find(m => m.name.toLowerCase() === entry.buyer.toLowerCase());
        if (member) {
          previousBalance = member.amount;
          newBalance = member.amount + entry.amount;
        }
      }
      
      await BaseCrudService.create('costhistory', newEntry);
      
      // Log activity with detailed balance information
      const balanceInfo = previousBalance > 0 || newBalance > 0 
        ? `\nPrevious Balance: ₹${previousBalance}\nAmount Added: ₹${entry.amount}\nNew Balance: ₹${newBalance}`
        : '';
      
      await get().addActivityLog({
        activityType: 'Cost Added',
        activityDescription: `Cost added: ${entry.reason}${balanceInfo}`,
        amount: entry.amount,
        memberName: entry.buyer,
        timestamp: new Date().toISOString(),
      });
      
      await get().loadCostHistory();
    } catch (error) {
      console.error('Error adding cost entry:', error);
    }
  },

  editCostEntry: async (_id, updates) => {
    try {
      await BaseCrudService.update('costhistory', { _id, ...updates });
      await get().loadCostHistory();
    } catch (error) {
      console.error('Error editing cost entry:', error);
    }
  },

  deleteCostEntry: async (_id) => {
    try {
      const costEntry = get().costHistory.find(e => e._id === _id);
      
      if (costEntry) {
        // Get member's current balance before deletion
        let previousBalance = 0;
        let newBalance = 0;
        
        if (costEntry.buyer.toLowerCase() !== 'bazar' && costEntry.buyer.toLowerCase() !== 'from bazar money') {
          const member = get().members.find(m => m.name.toLowerCase() === costEntry.buyer.toLowerCase());
          if (member) {
            previousBalance = member.amount;
            newBalance = member.amount - costEntry.amount;
            
            // Update member's balance
            await BaseCrudService.update('members', {
              _id: member._id,
              amount: newBalance,
            });
          }
        }
        
        // Log the deletion with detailed information
        const balanceInfo = previousBalance > 0 || newBalance >= 0
          ? `\nAdmin deleted this cost\nPrevious Balance: ₹${previousBalance}\nAmount Removed: ₹${costEntry.amount}\nNew Balance: ₹${newBalance}`
          : 'Admin deleted this cost';
        
        await get().addActivityLog({
          activityType: 'Cost Deleted',
          activityDescription: `${costEntry.reason}${balanceInfo}`,
          amount: costEntry.amount,
          memberName: costEntry.buyer,
          timestamp: new Date().toISOString(),
        });
      }
      
      await BaseCrudService.delete('costhistory', _id);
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

  updateMemberAmount: async (_id, amount, isFromBazarMani = false) => {
    try {
      const currentUser = useUserStore.getState().currentUser;
      const userId = currentUser?.userId;
      
      const member = get().members.find(m => m._id === _id);
      if (member) {
        const previousBalance = member.amount;
        const newBalance = member.amount + amount;
        
        // Update member amount
        await BaseCrudService.update('members', {
          _id,
          amount: newBalance,
        });
        
        // Determine action type based on amount sign
        const actionType = amount >= 0 ? 'Added' : 'Subtracted';
        const displayAmount = Math.abs(amount);
        const balanceInfo = `\nPrevious Balance: ₹${previousBalance}\nAmount ${actionType}: ₹${displayAmount}\nNew Balance: ₹${newBalance}`;
        
        await get().addActivityLog({
          activityType: 'Balance Updated',
          activityDescription: `Balance updated for ${member.name}${balanceInfo}`,
          amount: amount,
          memberName: member.name,
          timestamp: new Date().toISOString(),
        });
        
        // If this is from "Add Money" (Bazar Money), also add to member transactions
        if (isFromBazarMani) {
          const transactionType = amount >= 0 ? 'added to bazar money' : 'subtracted from bazar money';
          const newTransaction = {
            _id: crypto.randomUUID(),
            memberId: _id,
            amount: Math.abs(amount),
            transactionType: transactionType,
            transactionDate: new Date().toISOString(),
            notes: amount >= 0 
              ? `Added to ${member.name}'s bazar money` 
              : `Subtracted from ${member.name}'s bazar money`,
            currency: 'INR',
            userId,
          };
          await BaseCrudService.create('membertransactions', newTransaction);
        }
        
        // Reload members and transactions
        await get().loadMembers();
        await get().loadMemberTransactions();
      }
    } catch (error) {
      console.error('Error updating member amount:', error);
    }
  },

  addMemberTransaction: async (memberId, amount, transactionType, notes) => {
    try {
      const currentUser = useUserStore.getState().currentUser;
      const userId = currentUser?.userId;
      
      const newTransaction = {
        _id: crypto.randomUUID(),
        memberId,
        amount,
        transactionType,
        transactionDate: new Date().toISOString(),
        notes,
        currency: 'INR',
        userId,
      };
      await BaseCrudService.create('membertransactions', newTransaction);
      
      // Log activity
      const member = get().members.find(m => m._id === memberId);
      await get().addActivityLog({
        activityType: 'Entry Created',
        activityDescription: `${transactionType}: ${notes}`,
        amount: amount,
        memberName: member?.name,
        timestamp: new Date().toISOString(),
      });
      
      await get().loadMemberTransactions();
    } catch (error) {
      console.error('Error adding member transaction:', error);
    }
  },

  deleteMemberTransaction: async (_id) => {
    try {
      const transaction = get().memberTransactions.find(t => t._id === _id);
      
      if (transaction) {
        // Log the deletion with details
        const member = get().members.find(m => m._id === transaction.memberId);
        const previousBalance = member?.amount || 0;
        const newBalance = previousBalance - transaction.amount;
        
        const balanceInfo = `\nAdmin deleted this transaction\nPrevious Balance: ₹${previousBalance}\nAmount Removed: ₹${transaction.amount}\nNew Balance: ₹${newBalance}`;
        
        await get().addActivityLog({
          activityType: 'Transaction Deleted',
          activityDescription: `${transaction.transactionType}${balanceInfo}`,
          amount: transaction.amount,
          memberName: member?.name,
          timestamp: new Date().toISOString(),
        });
      }
      
      await BaseCrudService.delete('membertransactions', _id);
      await get().loadMemberTransactions();
    } catch (error) {
      console.error('Error deleting member transaction:', error);
    }
  },

  addActivityLog: async (activity) => {
    try {
      const currentUser = useUserStore.getState().currentUser;
      const userId = currentUser?.userId;
      
      const newActivity = {
        ...activity,
        _id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        userId,
      };
      await BaseCrudService.create('activityhistory', newActivity);
    } catch (error) {
      console.error('Error adding activity log:', error);
    }
  },

  resetAll: async () => {
    try {
      const members = get().members;
      for (const member of members) {
        await BaseCrudService.delete('members', member._id);
      }
      
      const costHistory = get().costHistory;
      for (const entry of costHistory) {
        await BaseCrudService.delete('costhistory', entry._id);
      }
      
      const transactions = get().memberTransactions;
      for (const transaction of transactions) {
        await BaseCrudService.delete('membertransactions', transaction._id);
      }
      
      set({ members: [], costHistory: [], memberTransactions: [] });
    } catch (error) {
      console.error('Error resetting all data:', error);
    }
  },

  startAutoRefresh: () => {
    // Clear any existing interval
    const existingInterval = get().autoRefreshInterval;
    if (existingInterval) {
      clearInterval(existingInterval);
    }

    // Set up new interval to refresh every 10 seconds
    const interval = setInterval(async () => {
      try {
        const currentUser = useUserStore.getState().currentUser;
        if (currentUser) {
          await get().loadMembers();
          await get().loadCostHistory();
          await get().loadMemberTransactions();
          await get().loadCookingRotation();
        }
      } catch (error) {
        console.error('Error in auto-refresh:', error);
      }
    }, 10000);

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
