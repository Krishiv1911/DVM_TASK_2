// @ts-nocheck
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'

const useBookStore = create(
  persist(
    (set, get) => ({
      favorites: [],
      lastSearch: '',
      results: [],
      setSearch: (term, results) => set({ lastSearch: term, results }),
      toggleFavorite: book => {
        const list = get().favorites
        const exists = list.find(b => b.key === book.key)
        if (exists) set({ favorites: list.filter(b => b.key !== book.key) })
        else set({ favorites: [...list, book] })
      },
      removeFavorite: key =>
        set({ favorites: get().favorites.filter(b => b.key !== key) })
    }),
    {
      name: 'bookshelf-dvm-storage',
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
)

export default useBookStore

