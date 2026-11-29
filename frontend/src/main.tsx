

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { Stage02 } from './pages/Stage02.tsx'
import { Feedback } from './pages/Feedback.tsx'
import { MyBookings } from './pages/MyBookings.tsx'
import { ContractFormProvider } from './context/ContractFormContext.tsx'

const queryClient = new QueryClient()
const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
  },
  { path: '/agenda', element: <Stage02 /> },
  { path: '/agendar/sucesso', element: <Feedback /> },
  { path: '/minhas-reservas', element: <MyBookings /> },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ContractFormProvider>
        <RouterProvider router={router} />
      </ContractFormProvider>
    </QueryClientProvider>
  </StrictMode>,
)
