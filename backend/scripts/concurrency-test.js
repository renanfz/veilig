// scripts/concurrency-test.js
const API_URL = `${process.env.API_URL ?? `http://localhost:${process.env.PORT ?? 3333}`}/agenda`
const N = 10

const SESSION_ID = crypto.randomUUID()
const SESSION_HEADER = 'x-session-id' // use o nome exato que a sua rota lê

const body = {
     "date": "2027-08-22",
     "hour": 8,
     "dealershipId": 1,
     "inspectionType": "KM",
     "motoId": 1,
     "name": "Felipe Lazars",
     "phone": "000000000",
     "plate": "CMD-0000",
     "dealership": 1
}

const responses = await Promise.all(
     Array.from({ length: N }, () =>
          fetch(API_URL, {
               method: 'POST',
               headers: { 'Content-Type': 'application/json', [SESSION_HEADER]: SESSION_ID },
               body: JSON.stringify(body),
          })
     )
)

const statuses = responses.map(r => r.status)
const count = code => statuses.filter(s => s === code).length
const bodies = await Promise.all(responses.map(r => r.text()))

console.log({ sucessos: count(201), conflitos: count(409), outros: statuses.filter(s => s !== 201 && s !== 409) })
if (count(201) !== 1 || count(409) !== N - 1) {
     console.error(responses.map((response, index) => ({ status: response.status, body: bodies[index] })))
     console.error('FALHOU')
     process.exit(1)
}
console.log(bodies[0])
console.log('OK: 1 sucesso, 9 conflitos')