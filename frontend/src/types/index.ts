export type City = "JUNDIAI" | "CAMPINAS"

export type InspectionType = "TEMPO" | "KM"

export type BookingStatus = "ATIVO" | "CANCELADO"

export interface Dealership {
  id: number
  name: string
  city: City
}

export interface Moto {
  id: number
  name: string
}

export interface Stage01FormData {
  dealershipId: number | null
  motoId: number | null
  inspectionType: InspectionType | null
  name: string
  phone: string
  plate: string
}

export interface Stage02FormData {
  date: Date | null
  hour: number | null
}

export interface ContractFormData extends Stage01FormData, Stage02FormData {}

export interface Booking extends Omit<ContractFormData, "date" | "hour"> {
  id: number
  date: Date
  hour: number
  status: BookingStatus
  createdAt: Date
}
