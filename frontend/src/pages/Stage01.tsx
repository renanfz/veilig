import { useState } from "react"
import { Header } from "../components/Header"
import { maskLicensePlate, maskPhone } from "../service/inputMasks"
import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"
import { useContractForm } from "../context/ContractFormContext"
import type { Moto } from "../types"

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
               const response = await fetch('http://localhost:3333/motos')

               if (!response.ok) {
                    throw new Error('Erro ao buscar motos')
               }
               return response.json() as Promise<Moto[]>
          },
     })

     if (loadingMotos) return <p>Carregando dados...</p>
     if (motosError) return <p>Erro ao carregar dados</p>

     return (
          <>
               {/* border border-white -mt-2.5 bg-white rounded-2xl */}
               <Header></Header>
               <div className="lg:max-w-150 mx-auto">
                    <main>
                         <section className="p-5 pb-8">
                              Seja bem-vindo ao agendamento online de serviços da Veilig!

                              {/* Por favor, preencha as informações abaixo corretamente e selecione o melhor horário para a sua manutenção. 🔧 */}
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
                              className="grid grid-cols-1 gap-5 px-5 pb-8 min-[550px]:grid-cols-2"
                         >
                              <div>
                                   <label htmlFor="nome" className="mb-2 block font-normal">
                                        Nome completo
                                   </label>
                                   <input
                                        id="nome"
                                        name="nome"
                                        type="text"
                                        className="h-11 w-full rounded-lg border border-gray-300 px-2.5"
                                        value={formData.name}
                                        onChange={(event) => updateFormData({ name: event.target.value })}
                                        required
                                   />
                              </div>
                              <div>
                                   <label htmlFor="telefone" className="mb-2 block font-normal">Telefone do Cliente (WhatsApp)</label>
                                   <input
                                        id="telefone"
                                        name="telefone"
                                        type="tel"
                                        placeholder="ex: (00) 00000-0000"
                                        className="h-11 w-full rounded-lg border border-gray-300 px-2.5"
                                        value={formData.phone}
                                        onChange={(event) => {
                                             updateFormData({ phone: maskPhone(event.target.value) })
                                        }}
                                        required
                                   />
                              </div>
                              <div>
                                   <label htmlFor="placa" className="mb-2 block font-normal">
                                        Placa
                                   </label>
                                   <input
                                        id="placa"
                                        name="placa"
                                        type="text"
                                        placeholder="ABC1D23"
                                        className="h-11 w-full rounded-lg border border-gray-300 px-2.5 uppercase"
                                        value={formData.plate}
                                        onChange={(event) => {
                                             updateFormData({ plate: maskLicensePlate(event.target.value) })
                                        }}
                                        required
                                   />
                              </div>
                              <div>
                                   <label htmlFor="concessionaria" className="mb-2 block font-normal">
                                        Concessionária
                                   </label>
                                   <select
                                        id="concessionaria"
                                        name="concessionaria"
                                        className="h-11 w-full rounded-lg border border-gray-300 px-2.5"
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
                              <div>
                                   <label htmlFor="modelo" className="mb-2 block font-normal">
                                        Modelo
                                   </label>
                                   <select
                                        id="modelo"
                                        name="modelo"
                                        className="h-11 w-full rounded-lg border border-gray-300 px-2.5"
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

                              <div>
                                   <label htmlFor="tipo-revisao" className="mb-2 block font-normal">
                                        Revisão por Km ou Tempo?
                                   </label>
                                   <select
                                        id="tipo-revisao"
                                        name="tipoRevisao"
                                        className="h-11 w-full rounded-lg border border-gray-300 px-2.5"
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



                              <footer className="mt-3">
                                   <div className="h-1.5 bg-gray-100 mb-4 w-full rounded-md">
                                        <div className="h-1.5 bg-[#0052A1] w-1/3 rounded-md"></div>
                                   </div>
                                   <div className="flex gap-2 min-[550px]:col-span-2 justify-end">

                                        
                                        <button
                                             type="submit"
                                             disabled={!isFormComplete}
                                             className={`h-11 w-full rounded-xl text-white disabled:cursor-not-allowed ${isFormComplete ? "bg-[#0052A1]" : "bg-[#7FA8D0]"
                                                  }`}
                                        >
                                             Ver datas
                                        </button>
                                   </div>

                                   <p className="text-center min-[550px]:col-span-2 my-4">
                                        <a href="/minhas-reservas" className="hover:underline text-gray-500">
                                             Já agendou? Ver minhas reservas →
                                        </a>
                                   </p>
                              </footer>
                         </form>
                    </main>
               </div>
          </>
     )
}