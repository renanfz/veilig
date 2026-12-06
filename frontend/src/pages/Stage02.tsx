import { useState } from "react"
import { Header } from "../components/Header"
import { AvailabilityCalendar } from "../components/AvailabilityCalendar"
import { useNavigate } from "react-router-dom"
import { useContractForm } from "../context/ContractFormContext"
import { apiFetch } from "../service/session"

interface BookingPayload {
     date: string
     hour: number
     dealershipId: number
     inspectionType: "TEMPO" | "KM"
     motoId: number
     name: string
     phone: string
     plate: string
}

type CreateBookingResponse =
     | { success: true; data: unknown }
     | { success: false; message?: string }

function isCreateBookingResponse(payload: unknown): payload is CreateBookingResponse {
     if (typeof payload !== "object" || payload === null || !("success" in payload)) {
          return false
     }

     if (payload.success === false) {
          return !("message" in payload) || typeof payload.message === "string"
     }

     return payload.success === true && "data" in payload
}

export function Stage02() {
     const { formData, updateFormData, resetFormData } = useContractForm()
     const navigate = useNavigate()
     const [isSubmitting, setIsSubmitting] = useState(false)

     function formatLocalDate(date: Date): string {
          const year = date.getFullYear()
          const month = String(date.getMonth() + 1).padStart(2, "0")
          const day = String(date.getDate()).padStart(2, "0")

          return `${year}-${month}-${day}`
     }

     async function handleSubmit() {
          if (
               isSubmitting ||
               formData.dealershipId === null ||
               formData.motoId === null ||
               formData.inspectionType === null ||
               formData.date === null ||
               formData.hour === null
          ) {
               return
          }

          const payload: BookingPayload = {
               date: formatLocalDate(formData.date),
               hour: formData.hour,
               dealershipId: formData.dealershipId,
               inspectionType: formData.inspectionType,
               motoId: formData.motoId,
               name: formData.name,
               phone: formData.phone,
               plate: formData.plate,
          }

          setIsSubmitting(true)

          try {
               const response = await apiFetch("/agenda", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
               })
               const result: unknown = await response.json()

               if (!isCreateBookingResponse(result)) {
                    window.alert("Não foi possível criar a reserva. Tente novamente.")
                    return
               }

               if (!result.success) {
                    window.alert(result.message || "Não foi possível criar a reserva. Tente novamente.")
                    return
               }

               if (!response.ok) {
                    window.alert("Não foi possível criar a reserva. Tente novamente.")
                    return
               }

               navigate("/agendar/sucesso", {
                    state: {
                         date: formData.date.toLocaleDateString("pt-BR"),
                         hour: formData.hour,
                         plate: formData.plate,
                    },
               })
               resetFormData()
          } catch {
               window.alert("Não foi possível criar a reserva. Tente novamente.")
          } finally {
               setIsSubmitting(false)
          }
     }

     return (
          <>
               <Header></Header>
               <main className="page-shell page-shell--booking -mt-2">
                    <div className="page-header page-shell--narrow">
                         <button
                              type="button"
                              onClick={() => navigate("/")}
                              aria-label="Voltar para os dados"
                              className="back-button"
                         >
                              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5">
                                   <path
                                        d="m12.5 4.5-5 5.5 5 5.5"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.8"
                                   />
                              </svg>
                         </button>
                         <h1 className="page-title">Escolha o dia</h1>
                    </div>


                    {formData.dealershipId === null ? (
                         <p role="alert" className="my-4 text-center text-sm text-gray-600">
                              Preencha os dados da primeira etapa para escolher um horário.
                         </p>
                    ) : (
                         <AvailabilityCalendar
                              dealershipId={formData.dealershipId}
                              initialDate={formData.date ? formatLocalDate(formData.date) : undefined}
                              onSelectSlot={(date, hour) =>
                                   updateFormData({
                                        date: new Date(`${date}T00:00:00`),
                                        hour,
                                   })
                              }
                         />
                    )}
               </main>
               <div className="booking-footer">
                    <div>
                         {formData.name && (
                              <p className="booking-summary">
                                   Agendamento para {formData.name.toLocaleUpperCase()}
                                   {formData.date && formData.hour !== null
                                        ? ` em ${formData.date.toLocaleDateString("pt-BR")} às ${String(formData.hour).padStart(2, "0")}:00`
                                        : ""}
                              </p>
                         )}
                    </div>
                    {formData.dealershipId !== null && (<div>
                         <button
                              type="button"
                              onClick={handleSubmit}
                              disabled={isSubmitting || formData.date === null || formData.hour === null}
                              className="button button--primary w-full"
                         >
                              {isSubmitting ? "Salvando..." : "Salvar"}
                         </button>
                    </div>)}
               </div>

          </>
     )
}