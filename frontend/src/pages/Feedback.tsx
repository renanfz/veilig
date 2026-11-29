import { useNavigate } from "react-router-dom"
import { Header } from "../components/Header"
import { useContractForm } from "../context/ContractFormContext"

export function Feedback() {
     const { formData } = useContractForm()
     const navigate = useNavigate()

     return (
          <>
               <Header />
               <main className="mx-auto flex max-w-150 flex-col items-center px-5 py-12 text-center">
                    <div
                         aria-hidden="true"
                         className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-700"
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
                    <h1 className="text-2xl font-semibold text-gray-900">
                         Reserva realizada com sucesso!
                    </h1>
                    <p className="mt-2 text-gray-600">
                         Confira os detalhes:
                    </p>

                    <section
                         aria-label="Detalhes da reserva"
                         className="mt-8 w-full rounded-2xl border border-gray-200 bg-white p-5 text-left"
                    >
                         <dl className="space-y-3 text-gray-700">
                              <div className="flex justify-between gap-4">
                                   <dt className="text-gray-500">Data</dt>
                                   <dd className="font-medium">
                                        {formData.date?.toLocaleDateString("pt-BR") ?? "—"}
                                   </dd>
                              </div>
                              <div className="flex justify-between gap-4">
                                   <dt className="text-gray-500">Horário</dt>
                                   <dd className="font-medium">
                                        {formData.hour !== null
                                             ? `${String(formData.hour).padStart(2, "0")}:00`
                                             : "—"}
                                   </dd>
                              </div>
                              <div className="flex justify-between gap-4">
                                   <dt className="text-gray-500">Placa</dt>
                                   <dd className="font-medium">{formData.plate || "—"}</dd>
                              </div>
                         </dl>
                    </section>

                    <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
                         <button
                              type="button"
                              onClick={() => navigate("/minhas-reservas")}
                              className="min-h-11 flex-1 rounded-xl px-5 py-3 font-semibold text-[#0052A1] transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0052A1]"
                         >
                              Ver minhas reservas
                         </button>
                         <button
                              type="button"
                              onClick={() => navigate("/")}
                              className="min-h-11 flex-1 rounded-xl bg-[#0052A1] px-5 py-3 font-medium text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0052A1]"
                         >
                              Voltar ao início
                         </button>
                    </div>
               </main>
          </>
     )
}