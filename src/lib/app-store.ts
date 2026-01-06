import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface UserData {
  id: string
  startDate: string
  daysNoContact: number
}

export interface MoodEntry {
  id: string
  moodScore: number
  impulseCount: number
  thoughts: string | null
  date: string
  synced: boolean
}

export interface Impulse {
  id: string
  trigger: string
  intensity: number
  resolved: boolean
  date: string
  synced: boolean
}

export interface Achievement {
  id: string
  name: string
  days: number
  unlockedAt: string
  synced: boolean
}

export interface Hurt {
  id: string
  description: string
  type: string
  severity: number
  synced: boolean
}

export interface Fantasy {
  id: string
  pattern: string
  rebuttal: string
  synced: boolean
}

interface AppState {
  userData: UserData | null
  hurts: Hurt[]
  fantasies: Fantasy[]
  moodEntries: MoodEntry[]
  achievements: Achievement[]
  impulses: Impulse[]
  
  isOnline: boolean
  syncPending: boolean
  lastSyncTime: string | null
  
  actions: {
    setUserData: (data: UserData) => void
    addMoodEntry: (entry: Omit<MoodEntry, 'id' | 'synced'>) => Promise<void>
    recordImpulse: (impulse: Omit<Impulse, 'id' | 'synced'>) => Promise<void>
    addAchievement: (achievement: Omit<Achievement, 'id' | 'synced'>) => void
    addHurt: (hurt: Omit<Hurt, 'id' | 'synced'>) => void
    addFantasy: (fantasy: Omit<Fantasy, 'id' | 'synced'>) => void
    resetStartDate: () => void
    setOnlineStatus: (online: boolean) => void
    syncWithServer: () => Promise<void>
    markAsSynced: (type: 'mood' | 'impulse' | 'achievement' | 'hurt' | 'fantasy', ids: string[]) => void
  }
}

const generateId = () => Math.random().toString(36).substring(2, 15)

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      userData: null,
      hurts: [],
      fantasies: [],
      moodEntries: [],
      achievements: [],
      impulses: [],
      
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      syncPending: false,
      lastSyncTime: null,
      
      actions: {
        setUserData: (data) => set({ userData: data }),
        
        addMoodEntry: async (entry) => {
          const newEntry: MoodEntry = {
            ...entry,
            id: generateId(),
            synced: false
          }
          
          set((state) => ({
            moodEntries: [newEntry, ...state.moodEntries],
            syncPending: true
          }))
          
          if (get().isOnline) {
            await get().actions.syncWithServer()
          }
        },
        
        recordImpulse: async (impulse) => {
          const newImpulse: Impulse = {
            ...impulse,
            id: generateId(),
            synced: false
          }
          
          set((state) => ({
            impulses: [newImpulse, ...state.impulses],
            syncPending: true
          }))
          
          if (get().isOnline) {
            await get().actions.syncWithServer()
          }
        },
        
        addAchievement: (achievement) => {
          const newAchievement: Achievement = {
            ...achievement,
            id: generateId(),
            synced: false
          }
          set((state) => ({
            achievements: [...state.achievements, newAchievement],
            syncPending: true
          }))
        },
        
        addHurt: (hurt) => {
          const newHurt: Hurt = {
            ...hurt,
            id: generateId(),
            synced: false
          }
          set((state) => ({
            hurts: [...state.hurts, newHurt],
            syncPending: true
          }))
        },
        
        addFantasy: (fantasy) => {
          const newFantasy: Fantasy = {
            ...fantasy,
            id: generateId(),
            synced: false
          }
          set((state) => ({
            fantasies: [...state.fantasies, newFantasy],
            syncPending: true
          }))
        },
        
        resetStartDate: () => {
          set((state) => ({
            userData: state.userData 
              ? { ...state.userData, startDate: new Date().toISOString() }
              : null,
            syncPending: true
          }))
        },
        
        setOnlineStatus: (online) => set({ isOnline: online }),
        
        markAsSynced: (type, ids) => {
          set((state) => {
            switch (type) {
              case 'mood':
                return {
                  moodEntries: state.moodEntries.map(e => 
                    ids.includes(e.id) ? { ...e, synced: true } : e
                  )
                }
              case 'impulse':
                return {
                  impulses: state.impulses.map(i => 
                    ids.includes(i.id) ? { ...i, synced: true } : i
                  )
                }
              case 'achievement':
                return {
                  achievements: state.achievements.map(a => 
                    ids.includes(a.id) ? { ...a, synced: true } : a
                  )
                }
              case 'hurt':
                return {
                  hurts: state.hurts.map(h => 
                    ids.includes(h.id) ? { ...h, synced: true } : h
                  )
                }
              case 'fantasy':
                return {
                  fantasies: state.fantasies.map(f => 
                    ids.includes(f.id) ? { ...f, synced: true } : f
                  )
                }
              default:
                return state
            }
          })
        },
        
        syncWithServer: async () => {
          const state = get()
          
          if (!state.isOnline) {
            console.log('Offline - skipping sync')
            return
          }
          
          set({ syncPending: true })
          
          try {
            const unsyncedMoodEntries = state.moodEntries.filter(e => !e.synced)
            const unsyncedImpulses = state.impulses.filter(i => !i.synced)
            
            if (unsyncedMoodEntries.length > 0 || unsyncedImpulses.length > 0) {
              const response = await fetch('/api/data/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  moodEntries: unsyncedMoodEntries,
                  impulses: unsyncedImpulses
                })
              })
              
              if (response.ok) {
                const data = await response.json()
                
                get().actions.markAsSynced('mood', unsyncedMoodEntries.map(e => e.id))
                get().actions.markAsSynced('impulse', unsyncedImpulses.map(i => i.id))
                
                if (data.user) {
                  get().actions.setUserData({
                    id: data.user.id,
                    startDate: data.user.startDate,
                    daysNoContact: data.user.daysNoContact
                  })
                }
                
                console.log(`✓ Synced ${unsyncedMoodEntries.length} mood entries and ${unsyncedImpulses.length} impulses`)
              }
            }
            
            set({ 
              syncPending: false, 
              lastSyncTime: new Date().toISOString() 
            })
            
          } catch (error) {
            console.error('Sync failed:', error)
            set({ syncPending: true })
          }
        }
      }
    }),
    {
      name: 'no-contact-guardian-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        userData: state.userData,
        hurts: state.hurts,
        fantasies: state.fantasies,
        moodEntries: state.moodEntries,
        achievements: state.achievements,
        impulses: state.impulses,
        lastSyncTime: state.lastSyncTime
      })
    }
  )
)

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    useAppStore.getState().actions.setOnlineStatus(true)
    useAppStore.getState().actions.syncWithServer()
  })
  
  window.addEventListener('offline', () => {
    useAppStore.getState().actions.setOnlineStatus(false)
  })
  
  setInterval(() => {
    if (navigator.onLine) {
      useAppStore.getState().actions.syncWithServer()
    }
  }, 60000)
}
