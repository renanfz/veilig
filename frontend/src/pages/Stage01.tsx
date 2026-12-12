import { useEffect, useState } from "react"
import { Header } from "../components/Header"
import { maskLicensePlate, maskPhone } from "../service/inputMasks"
import { useQuery } from "@tanstack/react-query"
import { Link, useNavigate } from "react-router-dom"
import { useContractForm } from "../context/ContractFormContext"
import type { Moto } from "../types"
import { apiFetch } from "../service/session"

const LOADING_STAGES = [
     { after: 0, message: "Carregando..." },
     { after: 3000, message: "A primeira carga pode levar alguns segundos." },
     { after: 8000, message: "Iniciando o servidor..." },
]

// Montado apenas enquanto loadingMotos é true: cada novo loading (ex.: retry)
// remonta o componente e reinicia o estágio; os timers são limpos ao desmontar.
const LoadingMessage = () => {
     const [stage, setStage] = useState(0)

     useEffect(() => {
          const timers = LOADING_STAGES.slice(1).map((item, index) =>
               window.setTimeout(() => setStage(index + 1), item.after),
          )
          return () => timers.forEach(window.clearTimeout)
     }, [])

     return (
          <div role="status" aria-live="polite" className="state-inline">
               <span aria-hidden="true" className="loading-spinner" />
               <p>{LOADING_STAGES[stage].message}</p>
          </div>
     )
}

export const Stage01 = () => {
     const { formData, updateFormData, resetFormData } = useContractForm()
     const navigate = useNavigate()
     const [isFormComplete, setIsFormComplete] = useState(() =>
          Boolean(
               formData.name &&
               formData.phone &&
               formData.plate &&
               formData.dealershipId !== null &&
               formData.motoId !== null &&
               formData.inspectionType,
          ),
     )

     const { data: motos = [], isLoading: loadingMotos, error: motosError } = useQuery<Moto[]>({
          queryKey: ['motos'],
          queryFn: async () => {
               const response = await apiFetch("/motos")

               if (!response.ok) {
                    throw new Error('Erro ao buscar motos')
               }
               return response.json() as Promise<Moto[]>
          },
     })

     if (loadingMotos) {
          return (
               <>
                    <Header />
                    <main className="page-shell">
                         <LoadingMessage />
                    </main>
               </>
          )
     }

     if (motosError) {
          return (
               <>
                    <Header />
                    <main className="page-shell">
                         <p className="notice notice--error">Erro ao carregar dados</p>
                    </main>
               </>
          )
     }

     return (
          <>
               {/* border border-white -mt-2.5 bg-white rounded-2xl */}
               <Header></Header>
               <main className="page-shell">
                    <section className="page-intro">
                         <h1 className="page-title">Agende sua revisão</h1>
                         <p className="page-description">
                              Seja bem-vindo ao agendamento online de serviços da Veilig!
                         </p>
                    </section>
                    <form
                         method="post"
                         onSubmit={(event) => {
                              event.preventDefault()
                              navigate("/agenda")
                         }}
                         onChange={(event) => setIsFormComplete(event.currentTarget.checkValidity())}
                         onReset={(event) => {
                              event.preventDefault()
                              resetFormData()
                              setIsFormComplete(false)
                         }}
                         className="form-grid"
                    >
                         <div className="form-field">
                              <label htmlFor="nome" className="form-label">
                                   Nome completo
                              </label>
                              <input
                                   id="nome"
                                   name="nome"
                                   type="text"
                                   className="field"
                                   value={formData.name}
                                   onChange={(event) => updateFormData({ name: event.target.value })}
                                   required
                              />
                         </div>
                         <div className="form-field">
                              <label htmlFor="telefone" className="form-label">Telefone do Cliente (WhatsApp)</label>
                              <input
                                   id="telefone"
                                   name="telefone"
                                   type="tel"
                                   placeholder="ex: (00) 00000-0000"
                                   className="field"
                                   value={formData.phone}
                                   onChange={(event) => {
                                        updateFormData({ phone: maskPhone(event.target.value) })
                                   }}
                                   required
                                   minLength={10}
                              />
                         </div>
                         <div className="form-field">
                              <label htmlFor="placa" className="form-label">
                                   Placa
                              </label>
                              <input
                                   id="placa"
                                   name="placa"
                                   type="text"
                                   placeholder="ABC1D23"
                                   className="field field--upper"
                                   value={formData.plate}
                                   onChange={(event) => {
                                        updateFormData({ plate: maskLicensePlate(event.target.value) })
                                   }}
                                   required
                                   minLength={7}
                              />
                         </div>
                         <div className="form-field">
                              <label htmlFor="concessionaria" className="form-label">
                                   Concessionária
                              </label>
                              <select
                                   id="concessionaria"
                                   name="concessionaria"
                                   className="field"
                                   value={formData.dealershipId ?? ""}
                                   onChange={(event) => updateFormData({
                                        dealershipId: event.target.value ? Number(event.target.value) : null,
                                        date: null,
                                        hour: null,
                                   })}
                                   required
                              >
                                   <option value="" disabled>Selecione...</option>
                                   <option value="1">Jundiaí</option>
                                   <option value="2">Campinas</option>
                              </select>
                         </div>
                         <div className="form-field">
                              <label htmlFor="modelo" className="form-label">
                                   Modelo
                              </label>
                              <select
                                   id="modelo"
                                   name="modelo"
                                   className="field"
                                   value={formData.motoId ?? ""}
                                   onChange={(event) => updateFormData({
                                        motoId: event.target.value ? Number(event.target.value) : null,
                                   })}
                                   required
                              >
                                   <option value="" disabled>Selecione um modelo</option>

                                   {motos.map((moto) => (
                                        <option key={moto.id} value={moto.id}>
                                             {moto.name}
                                        </option>
                                   ))}
                              </select>
                         </div>

                         <div className="form-field">
                              <label htmlFor="tipo-revisao" className="form-label">
                                   Revisão por Km ou Tempo?
                              </label>
                              <select
                                   id="tipo-revisao"
                                   name="tipoRevisao"
                                   className="field"
                                   value={formData.inspectionType ?? ""}
                                   onChange={(event) => updateFormData({
                                        inspectionType:
                                             event.target.value === "TEMPO"
                                                  ? "TEMPO"
                                                  : event.target.value === "KM"
                                                       ? "KM"
                                                       : null,
                                   })}
                                   required
                              >
                                   <option value="" disabled>Selecione...</option>
                                   <option value="TEMPO">Tempo </option>
                                   <option value="KM">KM</option>
                              </select>
                         </div>



                         <footer className="form-grid__full">
                              <div>
                                   <button
                                        type="submit"
                                        disabled={!isFormComplete}
                                        className="button button--primary form-submit"
                                   >
                                        Ver datas
                                   </button>
                              </div>

                              <p className="form-link">
                                   <Link to="/minhas-reservas" className="link-muted">
                                        Já agendou? Ver minhas reservas →
                                   </Link>
                              </p>
                         </footer>
                    </form>
               </main>
          </>
     )
}
