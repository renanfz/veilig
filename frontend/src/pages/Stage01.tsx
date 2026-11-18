import { Header } from "../components/Header"

export const Stage01 = () => {
     return (
          <>
               {/* border border-white -mt-2.5 bg-white rounded-2xl */}
               <Header></Header>
               <div className="lg:max-w-150 mx-auto ">
                    <main>
                         <section className="p-5">
                              Seja bem-vindo ao agendamento online de serviços da Veilig!

                              {/* Por favor, preencha as informações abaixo corretamente e selecione o melhor horário para a sua manutenção. 🔧 */}
                         </section>
                         <form method="post" className="grid grid-cols-1 gap-5 px-5 pb-8 min-[550px]:grid-cols-2">
                              <div>
                                   <label htmlFor="nome" className="mb-2 block font-normal">
                                        Nome completo
                                   </label>
                                   <input
                                        id="nome"
                                        name="nome"
                                        type="text"
                                        className="h-11 w-full rounded-lg border border-gray-300 px-2.5"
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
                                        defaultValue=""
                                        required
                                   >
                                        <option value="" disabled>Selecione...</option>
                                        <option value="concessionaria-1">Concessionária 1</option>
                                        <option value="concessionaria-2">Concessionária 2</option>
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
                                        defaultValue=""
                                        required
                                   >
                                        <option value="" disabled></option>
                                        <option value="concessionaria-1">Concessionária 1</option>
                                        <option value="concessionaria-2">Concessionária 2</option>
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
                                        defaultValue=""
                                        required
                                   >
                                        <option value="" disabled>Selecione...</option>
                                        <option value="TEMPO">Tempo </option>
                                        <option value="KM">KM</option>
                                   </select>
                              </div>



                              <footer>

                                   <div className="flex gap-2 min-[550px]:col-span-2">

                                        <button
                                             type="reset"

                                             className="h-11 w-full rounded-xl bg-gray-100"
                                        >
                                             Cancelar
                                        </button>
                                        <button
                                             type="submit"
                                             
                                             className={`h-11 w-full rounded-xl bg-[#0052A1] text-white`}
                                        >
                                             Ver datas
                                        </button>
                                   </div>

                                   <p className="text-center min-[550px]:col-span-2 my-4">
                                        <a href="/minhas-reservas" className="hover:underline">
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