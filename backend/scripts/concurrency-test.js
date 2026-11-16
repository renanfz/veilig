// scripts/concurrency-test.js
const URL = 'http://localhost:3333/agenda'
const N = 10

const body = {
     "date": "2026-11-15",
     "hour": 8,
     "dealershipId": 1,
     "inspectionType": "KM",
     "motoId": 1,
     "name": "Felipe Lazars",
     "phone": "9982222490",
     "plate": "TYX-5J58",
     "dealership": 1
}

const responses = await Promise.all(
     Array.from({ length: N }, () =>
          fetch(URL, {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify(body),
          })
     )
)

const statuses = responses.map(r => r.status)
const count = code => statuses.filter(s => s === code).length

console.log({ sucessos: count(201), conflitos: count(409), outros: statuses.filter(s => s !== 201 && s !== 409) })

if (count(201) !== 1 || count(409) !== N - 1) {
     console.error('FALHOU')
     process.exit(1)
}
console.log('OK: 1 sucesso, 9 conflitos')