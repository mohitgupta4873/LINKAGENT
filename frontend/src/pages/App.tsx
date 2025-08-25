import { useState } from 'react'
import { Auth } from '../sections/Auth'
import { JDWizard } from '../sections/JDWizard'
import { LinkedInPoster } from '../sections/LinkedInPoster'

export function App() {
  const [token, setToken] = useState<string | null>(null)

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="text-2xl font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">LinkAgent</span>
          </div>
          <div className="text-sm text-slate-400">Automated LinkedIn JD Posting</div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 space-y-8">
        <Auth token={token} onToken={setToken} />
        {token && (
          <>
            <JDWizard token={token} />
            <LinkedInPoster token={token} />
          </>
        )}
      </main>
      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        Built from your notebook flow. Provide GEMINI_API_KEY in backend env.
      </footer>
    </div>
  )
}

export const AppComponent = App
export { App as default }


