import { useEffect, useMemo, useState } from "react"
import { apiFetch } from "../service/session"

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
const MIN_LEAD_DAYS = 1

function todayInSaoPaulo(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date())
}

function getMinBookableDate(): string {
  const [year, month, day] = todayInSaoPaulo().split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day + MIN_LEAD_DAYS))
    .toISOString()
    .slice(0, 10)
}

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
  const [selectedDate, setSelectedDate] = useState(() =>
    initialDate && initialDate >= getMinBookableDate()
      ? initialDate
      : getMinBookableDate(),
  )
  const [selectedHour, setSelectedHour] = useState<number | null>(null)
  const [availableHours, setAvailableHours] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const date = parseLocalDate(
      initialDate && initialDate >= getMinBookableDate()
        ? initialDate
        : getMinBookableDate(),
    )
    return new Date(date.getFullYear(), date.getMonth(), 1)
  })

  const today = todayInSaoPaulo()
  const minDate = getMinBookableDate()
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
      if (selectedDate < minDate) {
        setAvailableHours([])
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setErrorMessage(null)
      setSelectedHour(null)

      try {
        const response = await apiFetch(
          `/dealerships/${dealershipId}/availability?date=${selectedDate}`,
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
  }, [dealershipId, selectedDate, minDate])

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
    <section className="calendar-shell">
      <div className="surface-card calendar-card">
          <div className="calendar-month-header">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Mês anterior"
              className="icon-button"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" className="icon">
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
            <p className="calendar-month-label">
              {monthLabel}
            </p>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Próximo mês"
              className="icon-button"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" className="icon">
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
            className="calendar-grid"
          >
            {WEEKDAYS.map((weekday, index) => (
              <div
                key={`${weekday}-${index}`}
                role="columnheader"
                className="calendar-weekday"
              >
                {weekday}
              </div>
            ))}

            {calendarDays.map((day, index) => {
              if (!day) {
                return <div key={`empty-${index}`} role="gridcell" />
              }

              const isPast = day.date < minDate
              const isSelected = day.date === selectedDate
              const isToday = day.date === today

              return (
                <div key={day.date} role="gridcell" className="calendar-day-cell">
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
                    className={`calendar-day${isSelected
                      ? " calendar-day--selected"
                      : isToday
                        ? " calendar-day--today"
                        : ""
                      }`}
                  >
                    {day.day}
                  </button>
                </div>
              )
            })}
          </div>
      </div>

      <div>
        <h2 className="calendar-hours-heading">
            Horários em
          <strong>{selectedDateValue.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
          })}</strong>
        </h2>
        <div className="availability-panel">
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="state-inline"
            >
              <span aria-hidden="true" className="loading-spinner" />
              Buscando horários...
            </div>
          ) : errorMessage ? (
            <p
              role="alert"
              className="notice notice--error"
            >
              {errorMessage}
            </p>
          ) : availableHours.length === 0 ? (
            <p className="state-text">
              Sem horários neste dia. Tente outra data.
            </p>
          ) : (
            <div className="slot-grid">
              {availableHours.map((hour) => {
                const isSelected = selectedHour === hour

                return (
                  <button
                    key={hour}
                    type="button"
                    onClick={() => selectHour(hour)}
                    aria-label={`Selecionar horário ${String(hour).padStart(2, "0")}:00`}
                    aria-pressed={isSelected}
                    className={`time-slot${isSelected ? " time-slot--selected" : ""}`}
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
