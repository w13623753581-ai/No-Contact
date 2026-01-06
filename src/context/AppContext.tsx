'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react'
import { MILESTONES } from '@/lib/config'
import { useAppStore, UserData, Hurt, MoodEntry, Achievement, Impulse } from '@/lib/app-store'

interface AppContextType {
  userData: UserData | null
  hurts: Hurt[]
  todayMood: MoodEntry | null
  stats: {
    avgMood: number
    totalImpulses: number
    recentImpulses: Impulse[]
  }
  achievements: Achievement[]
  milestones: { days: number; name: string; achieved: boolean }[]
  nextMilestone: number
  loading: boolean
  refreshData: () => Promise<void>
  addMoodEntry: (data: { moodScore: number; impulseCount: number; thoughts: string }) => Promise<void>
  recordImpulse: (data: { trigger: string; intensity: number }) => Promise<void>
  resetStartDate: () => Promise<void>
  callLLM: (type: string, data: any) => Promise<{ content: string }>
  callTTS: (text: string) => Promise<{ audioUrl: string }>
  callImage: (type: string, params: any) => Promise<{ imageUrl: string }>
  syncStatus: {
    isOnline: boolean
    pending: boolean
    lastSync: string | null
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const store = useAppStore()
  
  const [userData, setUserData] = useState<UserData | null>(null)
  const [hurts, setHurts] = useState<Hurt[]>([])
  const [todayMood, setTodayMood] = useState<MoodEntry | null>(null)
  const [stats, setStats] = useState({ avgMood: 0, totalImpulses: 0, recentImpulses: [] as Impulse[] })
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [syncStatus, setSyncStatus] = useState({ isOnline: true, pending: false, lastSync: null })

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/data')
      const data = await res.json()
      
      if (data.user) {
        const newUserData = {
          id: data.user.id,
          startDate: data.user.startDate,
          daysNoContact: data.user.daysNoContact
        }
        
        setUserData(newUserData)
        store.actions.setUserData(newUserData)
        
        setHurts(data.hurts || [])
        setAchievements(data.achievements || [])
        
        const today = new Date().toISOString().split('T')[0]
        const todayEntry = data.user.moodEntries?.find(
          (entry: any) => entry.date.toISOString().split('T')[0] === today
        )
        setTodayMood(todayEntry || null)
        
        const recentMood = data.user.moodEntries?.slice(0, 7) || []
        const avgMood = recentMood.length > 0
          ? recentMood.reduce((sum: number, e: any) => sum + e.moodScore, 0) / recentMood.length
          : 0

        setStats({
          avgMood: Math.round(avgMood * 10) / 10,
          totalImpulses: data.stats?.totalImpulses || data.user.impulses?.length || 0,
          recentImpulses: data.stats?.recentImpulses || data.user.impulses?.slice(0, 5) || []
        })
        
        setSyncStatus({
          isOnline: navigator.onLine,
          pending: store.syncPending,
          lastSync: store.lastSyncTime
        })
      }
    } catch (error) {
      console.error('Failed to fetch data from server, using local storage:', error)
      
      if (store.userData) {
        setUserData(store.userData)
        setHurts(store.hurts)
        setAchievements(store.achievements)
        
        const today = new Date().toISOString().split('T')[0]
        const todayEntry = store.moodEntries.find(
          entry => new Date(entry.date).toISOString().split('T')[0] === today
        )
        setTodayMood(todayEntry || null)
        
        const recentMood = store.moodEntries.slice(0, 7)
        const avgMood = recentMood.length > 0
          ? recentMood.reduce((sum, e) => sum + e.moodScore, 0) / recentMood.length
          : 0

        setStats({
          avgMood: Math.round(avgMood * 10) / 10,
          totalImpulses: store.impulses.length,
          recentImpulses: store.impulses.slice(0, 5)
        })
        
        setSyncStatus({
          isOnline: false,
          pending: store.syncPending,
          lastSync: store.lastSyncTime
        })
      }
    } finally {
      setLoading(false)
    }
  }, [store])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const addMoodEntry = async (data: { moodScore: number; impulseCount: number; thoughts: string }) => {
    const entryDate = new Date().toISOString()
    
    await store.actions.addMoodEntry({
      moodScore: data.moodScore,
      impulseCount: data.impulseCount,
      thoughts: data.thoughts,
      date: entryDate
    })
    
    setTodayMood({
      id: '',
      ...data,
      date: entryDate,
      synced: false
    })
    
    const recentMood = store.moodEntries.slice(0, 7)
    const avgMood = recentMood.length > 0
      ? recentMood.reduce((sum, e) => sum + e.moodScore, 0) / recentMood.length
      : 0

    setStats(prev => ({
      ...prev,
      avgMood: Math.round(avgMood * 10) / 10
    }))
    
    setSyncStatus(prev => ({
      ...prev,
      pending: true
    }))
  }

  const recordImpulse = async (data: { trigger: string; intensity: number }) => {
    const impulseDate = new Date().toISOString()
    
    await store.actions.recordImpulse({
      trigger: data.trigger,
      intensity: data.intensity,
      resolved: false,
      date: impulseDate
    })
    
    setStats(prev => ({
      ...prev,
      totalImpulses: prev.totalImpulses + 1,
      recentImpulses: [{
        id: '',
        ...data,
        resolved: false,
        date: impulseDate,
        synced: false
      }, ...prev.recentImpulses].slice(0, 5)
    }))
    
    setSyncStatus(prev => ({
      ...prev,
      pending: true
    }))
  }

  const resetStartDate = async () => {
    store.actions.resetStartDate()
    setUserData(prev => prev ? {
      ...prev,
      startDate: new Date().toISOString()
    } : null)
    setSyncStatus(prev => ({
      ...prev,
      pending: true
    }))
  }

  const callLLM = async (type: string, data: any): Promise<{ content: string }> => {
    const res = await fetch('/api/llm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, data })
    })
    return res.json()
  }

  const callTTS = async (text: string): Promise<{ audioUrl: string }> => {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    })
    return res.json()
  }

  const callImage = async (type: string, params: any): Promise<{ imageUrl: string }> => {
    const res = await fetch('/api/image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, params })
    })
    return res.json()
  }

  const daysNoContact = userData?.daysNoContact || 0
  const nextMilestone = [7, 30, 100, 365].find(d => d > daysNoContact) || 365
  const milestones = [
    { days: 7, name: "7天 - 初见成效", achieved: daysNoContact >= 7 },
    { days: 30, name: "30天 - 习惯养成", achieved: daysNoContact >= 30 },
    { days: 100, name: "100天 - 重获新生", achieved: daysNoContact >= 100 },
    { days: 365, name: "365天 - 完全自由", achieved: daysNoContact >= 365 }
  ]

  return (
    <AppContext.Provider value={{
      userData, hurts, todayMood, stats, achievements, milestones, nextMilestone,
      loading, refreshData: fetchData, addMoodEntry, recordImpulse, resetStartDate,
      callLLM, callTTS, callImage, syncStatus
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}
