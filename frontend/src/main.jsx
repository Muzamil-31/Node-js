import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import ThemeProvider from '@/providers/ThemeProvider'
import { TooltipProvider } from '@/components/ui/shadcn/tooltip'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { makeQueryClient } from '@/config/session'
import App from './App.jsx'
import './index.css'
import './auth.css'
import './components/users/users.css'

const client = makeQueryClient()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <TooltipProvider delayDuration={300}>
        <QueryClientProvider client={client}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
          <Toaster position="bottom-center" toastOptions={{ className: 'auth-toast' }} />
        </QueryClientProvider>
      </TooltipProvider>
    </ThemeProvider>
  </StrictMode>,
)
