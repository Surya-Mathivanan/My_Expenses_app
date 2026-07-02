import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import * as store from '../lib/storage'

export const useSalaries = () =>
  useQuery({ queryKey: ['salaries'], queryFn: store.listSalaries })

export const useExpenses = () =>
  useQuery({ queryKey: ['expenses'], queryFn: store.listExpenses })

export const useSettings = () =>
  useQuery({ queryKey: ['settings'], queryFn: store.getSettings })

function useInvalidate(keys, successMsg) {
  const qc = useQueryClient()
  return {
    onSuccess: () => {
      keys.forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
      if (successMsg) toast.success(successMsg)
    },
    onError: (e) => toast.error(e.message || 'Something went wrong'),
  }
}

export const useSaveSalary = () =>
  useMutation({ mutationFn: store.saveSalary, ...useInvalidate(['salaries'], 'Salary saved 🎉') })
export const useDeleteSalary = () =>
  useMutation({ mutationFn: store.deleteSalary, ...useInvalidate(['salaries'], 'Salary deleted') })

export const useSaveExpense = () =>
  useMutation({ mutationFn: store.saveExpense, ...useInvalidate(['expenses'], 'Expense saved ✨') })
export const useDeleteExpense = () =>
  useMutation({ mutationFn: store.deleteExpense, ...useInvalidate(['expenses'], 'Expense deleted') })

export const useSaveSettings = () =>
  useMutation({ mutationFn: store.saveSettings, ...useInvalidate(['settings']) })

export const useResetData = () =>
  useMutation({ mutationFn: store.resetAllData, ...useInvalidate(['salaries', 'expenses'], 'All data cleared') })
