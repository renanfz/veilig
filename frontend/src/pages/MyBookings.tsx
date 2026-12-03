import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Header } from "../components/Header"
import type { BookingStatus, InspectionType } from "../types"

interface BookingSummary {
     id: number
     date: string
     hour: number
     inspectionType: InspectionType
     plate: string
     status: BookingStatus
     moto: { name: string }
     dealership: { name: string }
}

function isBookingSummary(value: unknown): value is BookingSummary {
     if (typeof value !== "object" || value === null) {
          return false
     }

     const booking = value as Record<string, unknown>
     const moto = booking.moto
     const dealership = booking.dealership

     return (
          typeof booking.id === "number" &&
          typeof booking.date === "string" &&
          typeof booking.hour === "number" &&
          (booking.inspectionType === "TEMPO" || booking.inspectionType === "KM") &&
          typeof booking.plate === "string" &&
          (booking.status === "ATIVO" || booking.status === "CANCELADO") &&
          typeof moto === "object" &&
          moto !== null &&
          "name" in moto &&
          typeof moto.name === "string" &&
          typeof dealership === "object" &&
          dealership !== null &&
          "name" in dealership &&
          typeof dealership.name === "string"
     )
}

function formatBookingDate(date: string): string {
     const [year, month, day] = date.slice(0, 10).split("-").map(Number)

     if (!year || !month || !day) {
          return date
     }

     return new Date(year, month - 1, day).toLocaleDateString("pt-BR")
}

function inspectionLabel(inspectionType: InspectionType): string {
     return inspectionType === "TEMPO" ? "Por tempo" : "Por quilometragem"
}

function isCancellationSuccess(
     value: unknown,
): value is { success: true; data: unknown } {
     return (
          typeof value === "object" &&
          value !== null &&
          "success" in value &&
          value.success === true &&
          "data" in value
     )
}

function cancellationErrorMessage(value: unknown): string {
     if (
          typeof value === "object" &&
          value !== null &&
          "message" in value &&
          typeof value.message === "string"
     ) {
          return value.message
     }

     return "Não foi possível cancelar a reserva. Tente novamente."
}

export function MyBookings() {
     const navigate = useNavigate()
     const queryClient = useQueryClient()
     const [selectedDate, setSelectedDate] = useState("")
     const [cancelingBookingIds, setCancelingBookingIds] = useState<Set<number>>(
          () => new Set(),
     )
     const cancelingBookingIdsRef = useRef(new Set<number>())
     const {
          data: bookings = [],
          isLoading,
          isError,
          refetch,
     } = useQuery<BookingSummary[]>({
          queryKey: ["bookings"],
          queryFn: async () => {
               const response = await fetch(`${import.meta.env.VITE_API_URL}/bookings`)

               if (!response.ok) {
                    throw new Error("Não foi possível carregar as reservas.")
               }

               const payload: unknown = await response.json()

               if (!Array.isArray(payload) || !payload.every(isBookingSummary)) {
                    throw new Error("A resposta do servidor está em um formato inválido.")
               }

               return payload
          },
     })
     const selectedMonth = selectedDate.slice(0, 7)
     const visibleBookings = selectedMonth
          ? bookings.filter((booking) => booking.date.slice(0, 7) === selectedMonth)
          : bookings

     async function cancelBooking(booking: BookingSummary) {
          if (
               booking.status !== "ATIVO" ||
               cancelingBookingIdsRef.current.has(booking.id)
          ) {
               return
          }

          const confirmed = window.confirm(
               `Deseja cancelar a reserva de ${booking.plate} em ${formatBookingDate(booking.date)} às ${String(booking.hour).padStart(2, "0")}:00?`,
          )

          if (!confirmed) {
               return
          }

          cancelingBookingIdsRef.current.add(booking.id)
          setCancelingBookingIds(new Set(cancelingBookingIdsRef.current))

          try {
               const response = await fetch(
                    `${import.meta.env.VITE_API_URL}/agendamentos/${booking.id}`,
                    { method: "PATCH" },
               )
               const result: unknown = await response.json()

               if (!response.ok || !isCancellationSuccess(result)) {
                    throw new Error(cancellationErrorMessage(result))
               }

               queryClient.setQueryData<BookingSummary[]>(
                    ["bookings"],
                    (currentBookings) =>
                         currentBookings?.map((currentBooking) =>
                              currentBooking.id === booking.id
                                   ? { ...currentBooking, status: "CANCELADO" }
                                   : currentBooking,
                         ),
               )
          } catch (error) {
               window.alert(
                    error instanceof Error
                         ? error.message
                         : "Não foi possível cancelar a reserva. Tente novamente.",
               )
          } finally {
               cancelingBookingIdsRef.current.delete(booking.id)
               setCancelingBookingIds(new Set(cancelingBookingIdsRef.current))
          }
     }

     return (
          <>
               <Header />
               <main className="page-shell">
                    <div className="page-header">
                         <button
                              type="button"
                              onClick={() => navigate("/")}
                              aria-label="Voltar ao início"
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
                         <h1 className="page-title">Minhas reservas</h1>
                    </div>

                    <div className="filter-group">
                         <label
                              htmlFor="booking-month"
                              className="filter-label"
                         >
                              <svg
                                   aria-hidden="true"
                                   viewBox="0 0 24 24"
                                   className="h-5 w-5"
                                   fill="none"
                              >
                                   <rect
                                        x="3.5"
                                        y="5"
                                        width="17"
                                        height="15.5"
                                        rx="2"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                   />
                                   <path
                                        d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17"
                                        stroke="currentColor"
                                        strokeLinecap="round"
                                        strokeWidth="1.8"
                                   />
                              </svg>
                              Filtrar por mês
                         </label>
                         <div className="filter-controls">
                              <input
                                   id="booking-month"
                                   type="month"
                                   value={selectedDate}
                                   onChange={(event) => setSelectedDate(event.target.value)}
                                   className="field flex-1"
                              />
                              {selectedDate && (
                                   <button
                                        type="button"
                                        onClick={() => setSelectedDate("")}
                                        className="button button--secondary"
                                   >
                                        Limpar filtro
                                   </button>
                              )}
                         </div>
                    </div>

                    {isLoading ? (
                         <div
                              role="status"
                              className="flex flex-col items-center gap-3 py-16 text-sm text-gray-600"
                         >
                              <span
                                   aria-hidden="true"
                                   className="loading-spinner"
                              />
                              <p>Carregando reservas...</p>
                         </div>
                    ) : isError ? (
                         <section className="surface-card state-panel">
                              <p role="alert" className="notice notice--error">
                                   Não foi possível carregar as reservas. Tente novamente.
                              </p>
                              <button
                                   type="button"
                                   onClick={() => void refetch()}
                                   className="button button--primary mt-4"
                              >
                                   Tentar novamente
                              </button>
                         </section>
                    ) : visibleBookings.length === 0 ? (
                         <section className="surface-card state-panel">
                              <h2 className="state-panel__title">
                                   {bookings.length === 0
                                        ? "Nenhuma reserva encontrada"
                                        : "Nenhuma reserva neste mês"}
                              </h2>
                              <p className="state-panel__description">
                                   {bookings.length === 0
                                        ? "Quando houver reservas, elas aparecerão nesta página."
                                        : "Escolha outro mês ou limpe o filtro para ver todas as reservas."}
                              </p>
                              {bookings.length === 0 ? (
                                   <button
                                        type="button"
                                        onClick={() => navigate("/")}
                                        className="button button--primary mt-6"
                                   >
                                        Iniciar agendamento
                                   </button>
                              ) : (
                                   <button
                                        type="button"
                                        onClick={() => setSelectedDate("")}
                                        className="button button--quiet mt-6"
                                   >
                                        Limpar filtro
                                   </button>
                              )}
                         </section>
                    ) : (
                         <ul className="space-y-4">
                              {visibleBookings.map((booking) => (
                                   <li
                                        key={booking.id}
                                        className="surface-card booking-card"
                                   >
                                        <article>
                                             <div className="flex flex-wrap items-start justify-between gap-3">
                                                  <p className="booking-date">
                                                       {formatBookingDate(booking.date)}
                                                       <span className="ml-2 booking-time">
                                                            às {String(booking.hour).padStart(2, "0")}:00
                                                       </span>
                                                  </p>
                                                  <span
                                                       className={`status-pill ${
                                                            booking.status === "ATIVO"
                                                                 ? "status-pill--active"
                                                                 : "status-pill--cancelled"
                                                       }`}
                                                  >
                                                       {booking.status === "ATIVO" ? "Ativa" : "Cancelada"}
                                                  </span>
                                             </div>

                                             <h2 className="booking-model">
                                                  {booking.moto.name}
                                             </h2>
                                             <dl className="booking-details">
                                                  <div>
                                                       <dt className="text-gray-500">Concessionária</dt>
                                                       <dd>
                                                            {booking.dealership.name}
                                                       </dd>
                                                  </div>
                                                  <div>
                                                       <dt className="text-gray-500">Tipo de inspeção</dt>
                                                       <dd>
                                                            {inspectionLabel(booking.inspectionType)}
                                                       </dd>
                                                  </div>
                                                  <div>
                                                       <dt className="text-gray-500">Placa</dt>
                                                       <dd>
                                                            {booking.plate}
                                                       </dd>
                                                  </div>
                                             </dl>
                                             {booking.status === "ATIVO" && (
                                                  <button
                                                       type="button"
                                                       onClick={() => void cancelBooking(booking)}
                                                       disabled={cancelingBookingIds.has(booking.id)}
                                                       className="button button--danger mt-5"
                                                  >
                                                       {cancelingBookingIds.has(booking.id)
                                                            ? "Cancelando..."
                                                            : "Cancelar reserva"}
                                                  </button>
                                             )}
                                        </article>
                                   </li>
                              ))}
                         </ul>
                    )}
               </main>
          </>
     )
}
