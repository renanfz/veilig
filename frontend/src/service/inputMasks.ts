export function maskPhone(value: string): string {
     const digits = value.replace(/\D/g, "").slice(0, 11)

     if (digits.length <= 2) {
          return digits ? `(${digits}` : ""
     }

     const areaCode = digits.slice(0, 2)
     const number = digits.slice(2)

     if (digits.length <= 10) {
          return number.length > 4
               ? `(${areaCode}) ${number.slice(0, 4)}-${number.slice(4)}`
               : `(${areaCode}) ${number}`
     }

     return `(${areaCode}) ${number.slice(0, 5)}-${number.slice(5)}`
}

export function maskLicensePlate(value: string): string {
     return value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 7).toUpperCase()
}
