import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserSession {
  userId: string;
  password: string;
  createdAt: string;
  lastSyncedAt?: string;
}

interface UserStore {
  currentUser: UserSession | null;
  users: UserSession[];
  generateUserId: () => string;
  generatePassword: () => string;
  createUser: (password: string) => UserSession;
  setCurrentUser: (user: UserSession | null) => void;
  authenticateUser: (userId: string, password: string) => boolean;
  getAllUsers: () => UserSession[];
  deleteUser: (userId: string) => void;
  updateLastSyncedAt: (userId: string) => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: [],

      generateUserId: () => {
        // Generate a unique ID like "USER_1234567890"
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        return `USER_${timestamp}_${random}`;
      },

      generatePassword: () => {
        // Generate a 6-digit password
        return Math.random().toString().substring(2, 8);
      },

      createUser: (password: string) => {
        const userId = get().generateUserId();
        const newUser: UserSession = {
          userId,
          password,
          createdAt: new Date().toISOString(),
          lastSyncedAt: new Date().toISOString(),
        };

        set((state) => ({
          users: [...state.users, newUser],
          currentUser: newUser,
        }));

        return newUser;
      },

      setCurrentUser: (user: UserSession | null) => {
        set({ currentUser: user });
      },

      authenticateUser: (userId: string, password: string) => {
        const user = get().users.find((u) => u.userId === userId && u.password === password);
        if (user) {
          set({ currentUser: user });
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
