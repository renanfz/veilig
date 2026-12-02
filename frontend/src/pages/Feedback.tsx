import { useLocation, useNavigate } from "react-router-dom"
import { Header } from "../components/Header"
import { useContractForm } from "../context/ContractFormContext"

interface BookingDetails {
     date: string
     hour: number
     plate: string
}

function isBookingDetails(value: unknown): value is BookingDetails {
     return (
          typeof value === "object" &&
          value !== null &&
          "date" in value &&
          typeof value.date === "string" &&
          "hour" in value &&
          typeof value.hour === "number" &&
          "plate" in value &&
          typeof value.plate === "string"
     )
}

export function Feedback() {
     const { formData } = useContractForm()
     const location = useLocation()
     const navigate = useNavigate()
     const bookingDetails = isBookingDetails(location.state) ? location.state : null
     const date = bookingDetails?.date ?? formData.date?.toLocaleDateString("pt-BR") ?? "—"
     const hour = bookingDetails?.hour ?? formData.hour
     const plate = bookingDetails?.plate ?? formData.plate

     return (
          <>
               <Header />
               <main className="page-shell page-shell--narrow flex flex-col items-center text-center mt-15">
                    <div
                         aria-hidden="true"
                         className="success-mark"
                    >
                         <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none">
                              <path
                                   d="m5 12.5 4.5 4.5L19 7"
                                   stroke="currentColor"
                                   strokeLinecap="round"
                                   strokeLinejoin="round"
                                   strokeWidth="2.5"
                              />
                         </svg>
                    </div>
                    <h1 className="page-title">
                         Reserva realizada com sucesso!
                    </h1>
                    <p className="page-description">
                         Confira os detalhes:
                    </p>

                    <section
                         aria-label="Detalhes da reserva"
                         className="surface-card details-card mt-8"
                    >
                         <dl className="space-y-3 text-gray-700">
                              <div className="detail-row">
                                   <dt className="detail-label">Data</dt>
                                   <dd className="detail-value">
                                        {date}
                                   </dd>
                              </div>
                              <div className="detail-row">
                                   <dt className="detail-label">Horário</dt>
                                   <dd className="detail-value">
                                        {hour !== null
                                             ? `${String(hour).padStart(2, "0")}:00`
                                             : "—"}
                                   </dd>
                              </div>
                              <div className="detail-row">
                                   <dt className="detail-label">Placa</dt>
                                   <dd className="detail-value">{plate || "—"}</dd>
                              </div>
                         </dl>
                    </section>

                    <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
                         <button
                              type="button"
                              onClick={() => navigate("/minhas-reservas")}
                              className="button button--quiet flex-1"
                         >
                              Ver minhas reservas
                         </button>
                         <button
                              type="button"
                              onClick={() => navigate("/")}
                              className="button button--primary flex-1"
                         >
                              Voltar ao início
                         </button>
                    </div>
               </main>
          </>
     )
}