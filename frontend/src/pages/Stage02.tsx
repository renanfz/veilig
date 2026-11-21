import { useState } from "react"
import { Header } from "../components/Header"
import { useQuery } from "@tanstack/react-query"
import { AvailabilityCalendar } from "../components/AvailabilityCalendar"

export function Stage02() {
     return (
          <>
               <Header></Header>
               <div className="lg:max-w-150 mx-auto">
                    <div className="flex items-center max-w-112.5 mx-auto">
                         <button
                              type="button"
                              className="flex h-11 w-11 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0052A1] m-1 mt-3"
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
                         <h2 className=" mt-1.5 text-lg font-semibold text-gray-900">Escolha o dia</h2>
                    </div>


                    <AvailabilityCalendar dealershipId={1}></AvailabilityCalendar>
               </div>
               <div>
                    <p>{}</p>
               </div>
          </>
     )
}