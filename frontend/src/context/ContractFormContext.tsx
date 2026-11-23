import { createContext, useContext, useState, type ReactNode } from "react"
import type { ContractFormData } from "../types"

const initialFormData: ContractFormData = {
  dealershipId: null,
  motoId: null,
  inspectionType: null,
  name: "",
  phone: "",
  plate: "",
  date: null,
  hour: null,
}

interface ContractFormContextValue {
  formData: ContractFormData
  updateFormData: (updates: Partial<ContractFormData>) => void
  resetFormData: () => void
}

const ContractFormContext = createContext<ContractFormContextValue | null>(null)

export function ContractFormProvider({ children }: { children: ReactNode }) {
  const [formData, setFormData] = useState(initialFormData)

  function updateFormData(updates: Partial<ContractFormData>) {
    setFormData((currentData) => ({ ...currentData, ...updates }))
  }

  function resetFormData() {
    setFormData(initialFormData)
  }

  return (
    <ContractFormContext.Provider
      value={{ formData, updateFormData, resetFormData }}
    >
      {children}
    </ContractFormContext.Provider>
  )
}

export function useContractForm() {
  const context = useContext(ContractFormContext)

  if (!context) {
    throw new Error(
      "useContractForm deve ser usado dentro de ContractFormProvider.",
    )
  }

  return context
}
