import { useEffect, useMemo, useState } from "react"

export interface AvailabilitySuccessResponse {
  success: true
  data: {
    date: string
    dealershipId: number
    availableHours: number[]
  }
}

export interface AvailabilityErrorResponse {
  success: false
  message: string
}

export type AvailabilityResponse =
  | AvailabilitySuccessResponse
  | AvailabilityErrorResponse

interface AvailabilityCalendarProps {
  dealershipId: number
  initialDate?: string
  onSelectSlot?: (date: string, hour: number) => void
}

interface CalendarDay {
  date: string
  day: number
}

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"]

function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function parseLocalDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number)
  return new Date(year, month - 1, day)
}

function isAvailabilityError(
  payload: unknown,
): payload is AvailabilityErrorResponse {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "success" in payload &&
    payload.success === false &&
    "message" in payload &&
    typeof payload.message === "string"
  )
}

function isAvailabilitySuccess(
  payload: unknown,
): payload is AvailabilitySuccessResponse {
  if (typeof payload !== "object" || payload === null || !("data" in payload)) {
    return false
  }

  const data = payload.data

  return (
    "success" in payload &&
    payload.success === true &&
    typeof data === "object" &&
    data !== null &&
    "availableHours" in data &&
    Array.isArray(data.availableHours)
  )
}

export function AvailabilityCalendar({
  dealershipId,
  initialDate,
  onSelectSlot,
}: AvailabilityCalendarProps) {
  const [selectedDate, setSelectedDate] = useState(
    () => initialDate ?? formatLocalDate(new Date()),
  )
  const [selectedHour, setSelectedHour] = useState<number | null>(null)
  const [availableHours, setAvailableHours] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const date = parseLocalDate(initialDate ?? formatLocalDate(new Date()))
    return new Date(date.getFullYear(), date.getMonth(), 1)
  })

  const today = formatLocalDate(new Date())
  const selectedDateValue = parseLocalDate(selectedDate)
  const monthLabel = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(visibleMonth)

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear()
    const month = visibleMonth.getMonth()
    const firstWeekday = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const days: (CalendarDay | null)[] = Array.from(
      { length: firstWeekday },
      () => null,
    )

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day)
      days.push({ date: formatLocalDate(date), day })
    }

    while (days.length % 7 !== 0) {
      days.push(null)
    }

    return days
  }, [visibleMonth])

  useEffect(() => {
    const controller = new AbortController()

    async function loadAvailability() {
      setIsLoading(true)
      setErrorMessage(null)
      setSelectedHour(null)

      try {
        const response = await fetch(
          `http://localhost:3333/dealerships/${dealershipId}/availability?date=${selectedDate}`,
          { signal: controller.signal },
        )
        let payload: unknown

        try {
          payload = await response.json()
        } catch {
          throw new Error("Não foi possível interpretar a resposta do servidor.")
        }

        if (isAvailabilityError(payload)) {
          throw new Error(payload.message)
        }

        if (!response.ok) {
          throw new Error("Não foi possível carregar os horários.")
        }

        if (!isAvailabilitySuccess(payload)) {
          throw new Error("A resposta do servidor está em um formato inválido.")
        }

        setAvailableHours(payload.data.availableHours)
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        setAvailableHours([])
        setErrorMessage(
          error instanceof TypeError
            ? "Não foi possível conectar ao servidor. Tente novamente."
            : error instanceof Error
              ? error.message
              : "Não foi possível carregar os horários.",
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadAvailability()

    return () => controller.abort()
  }, [dealershipId, selectedDate])

  function changeMonth(offset: number) {
    setVisibleMonth(
      (month) => new Date(month.getFullYear(), month.getMonth() + offset, 1),
    )
  }

  function selectDate(date: string) {
    setSelectedDate(date)
    setSelectedHour(null)
  }

  function selectHour(hour: number) {
    setSelectedHour(hour)
    onSelectSlot?.(selectedDate, hour)
  }

  return (
    <section className="max-w-112.5 mx-auto">
      <div>
        <div className="rounded-2xl bg-white p-4 sm:p-4 shadow-md m-3 border border-gray-200">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Mês anterior"
              className="flex h-11 w-11 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0052A1]"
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
            <p className="text-base font-semibold capitalize text-gray-900">
              {monthLabel}
            </p>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Próximo mês"
              className="flex h-11 w-11 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0052A1]"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5">
                <path
                  d="m7.5 4.5 5 5.5-5 5.5"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            </button>
          </div>

          <div
            role="grid"
            aria-label={`Calendário de ${monthLabel}`}
            className="grid grid-cols-7 gap-1"
          >
            {WEEKDAYS.map((weekday, index) => (
              <div
                key={`${weekday}-${index}`}
                role="columnheader"
                className="flex h-9 items-center justify-center text-xs font-medium text-gray-500"
              >
                {weekday}
              </div>
            ))}

            {calendarDays.map((day, index) => {
              if (!day) {
                return <div key={`empty-${index}`} role="gridcell" />
              }

              const isPast = day.date < today
              const isSelected = day.date === selectedDate
              const isToday = day.date === today

              return (
                <div key={day.date} role="gridcell" className="flex">
                  <button
                    type="button"
                    disabled={isPast}
                    onClick={() => selectDate(day.date)}
                    aria-label={parseLocalDate(day.date).toLocaleDateString(
                      "pt-BR",
                      {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      },
                    )}
                    aria-pressed={isSelected}
                    className={`flex aspect-square min-h-10 w-full items-center justify-center rounded-full border-2 border-transparent bg-white text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${isSelected
                      ? "ring-1 ring-[#0052A1] font-semibold text-[#0052A1]"
                      : isPast
                        ? "cursor-not-allowed text-gray-400"
                        : isToday
                          ? "font-semibold text-gray-900 ring-1 ring-gray-400 hover:bg-gray-100"
                          : "text-gray-800 hover:bg-gray-100"
                      }`}
                  >
                    {day.day}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div>
        <span className="flex items-center">
          <h2 className="pl-4 px-2 py-2 font-normal text-gray-900">
            Horários em
          </h2>
          <p className="font-semibold">{selectedDateValue.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
          })}</p>
        </span>
        <div className="min-h-28 roun d-xl bg-white p-4 sm:p-5">
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-20 items-center justify-center gap-3 text-sm text-gray-600"
            >
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-[#0052A1]" />
              Buscando horários...
            </div>
          ) : errorMessage ? (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
            >
              {errorMessage}
            </p>
          ) : availableHours.length === 0 ? (
            <p className="py-3 text-center text-sm text-gray-600">
              Sem horários neste dia. Tente outra data.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {availableHours.map((hour) => {
                const isSelected = selectedHour === hour

                return (
                  <button
                    key={hour}
                    type="button"
                    onClick={() => selectHour(hour)}
                    aria-label={`Selecionar horário ${String(hour).padStart(2, "0")}:00`}
                    aria-pressed={isSelected}
                    className={`p-2 rounded-lg text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${isSelected
                      ? "bg-gray-100 font-semibold text-[#0052A1] "
                      : "bg-gray-100 font-normal text-gray-800 hover:bg-gray-200/70"
                      }`}
                  >
                    {String(hour).padStart(2, "0")}:00
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
