import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserSession {
  userId: string;
  homeCode: string;
  adminCode: string;
  createdAt: string;
  lastSyncedAt?: string;
}

interface UserStore {
  currentUser: UserSession | null;
  currentUserType: 'user' | 'admin' | null;
  users: UserSession[];
  generateUserId: () => string;
  generateCode: () => string;
  createUser: (homeCode: string, adminCode: string) => UserSession;
  setCurrentUser: (user: UserSession | null, userType?: 'user' | 'admin') => void;
  authenticateUser: (code: string, userType: 'user' | 'admin') => boolean;
  getAllUsers: () => UserSession[];
  deleteUser: (userId: string) => void;
  updateLastSyncedAt: (userId: string) => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      currentUser: null,
      currentUserType: null,
      users: [],

      generateUserId: () => {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        return `USER_${timestamp}_${random}`;
      },

      generateCode: () => {
        return Math.random().toString().substring(2, 8);
      },

      createUser: (homeCode: string, adminCode: string) => {
        const userId = get().generateUserId();
        const newUser: UserSession = {
          userId,
          homeCode,
          adminCode,
          createdAt: new Date().toISOString(),
          lastSyncedAt: new Date().toISOString(),
        };

        set((state) => ({
          users: [...state.users, newUser],
          currentUser: newUser,
          currentUserType: 'user',
        }));

        return newUser;
      },

      setCurrentUser: (user: UserSession | null, userType: 'user' | 'admin' | null = null) => {
        set({ currentUser: user, currentUserType: userType });
      },

      authenticateUser: (code: string, userType: 'user' | 'admin') => {
        const user = get().users.find((u) => 
          userType === 'user' ? u.homeCode === code : u.adminCode === code
        );
        if (user) {
          set({ currentUser: user, currentUserType: userType });
          return true;
        }
        return false;
      },

      getAllUsers: () => {
        return get().users;
      },

      deleteUser: (userId: string) => {
        set((state) => ({
          users: state.users.filter((u) => u.userId !== userId),
          currentUser: state.currentUser?.userId === userId ? null : state.currentUser,
        }));
      },

      updateLastSyncedAt: (userId: string) => {
        set((state) => ({
          users: state.users.map((u) =>
            u.userId === userId
              ? { ...u, lastSyncedAt: new Date().toISOString() }
              : u
          ),
        }));
      },
    }),
    {
      name: 'user-store',
    }
  )
);
