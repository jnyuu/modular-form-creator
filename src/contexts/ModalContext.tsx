import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button, Card } from '../design-system'
import { theme } from '../design-system/theme/theme'

type ModalType = 'alert' | 'confirm'

type ModalContextValue = {
  alert: (message: string) => Promise<void>
  confirm: (message: string) => Promise<boolean>
}

const Context = createContext<ModalContextValue | null>(null)

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<ModalType>('alert')
  const [message, setMessage] = useState('')
  const [resolver, setResolver] = useState<((v: any) => void) | null>(null)
  useEffect(() => {
    if (open) {
      // focus OK button when modal opens so Enter triggers submit
      setTimeout(() => document.querySelector<HTMLButtonElement>('[data-modal-ok]')?.focus(), 0)
    }
  }, [open])

  const show = useCallback((t: ModalType, msg: string) => {
    return new Promise((res) => {
      setType(t)
      setMessage(msg)
      setResolver(() => res)
      setOpen(true)
    })
  }, [])

  const alert = useCallback(async (msg: string) => {
    await show('alert', msg)
  }, [show])

  const confirm = useCallback(async (msg: string) => {
    const r = await show('confirm', msg)
    return Boolean(r)
  }, [show])

  const close = (value?: any) => {
    setOpen(false)
    if (resolver) resolver(value)
    setResolver(null)
  }

  return (
    <Context.Provider value={{ alert, confirm }}>
      {children}
      {open && createPortal(
        <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme.colors.shadow, zIndex: 9999 }}>
          <Card variant="elevated">
            <form onSubmit={(e) => { e.preventDefault(); if (type === 'confirm') close(true); else close(undefined); }}>
              <div style={{ minWidth: 320 }}>
                <div style={{ marginBottom: theme.spacing.sm }}>{message}</div>
                <div style={{ display: 'flex', justifyContent: type === 'confirm' ? 'space-between' : 'flex-end' }}>
                  {type === 'confirm' ? (
                    <>
                      <Button type="button" onClick={() => close(false)} variant="ghost">Cancel</Button>
                      <Button data-modal-ok type="submit">OK</Button>
                    </>
                  ) : (
                    <Button data-modal-ok type="submit">OK</Button>
                  )}
                </div>
              </div>
            </form>
          </Card>
        </div>,
        document.body,
      )}
    </Context.Provider>
  )
}

export function useModal() {
  const ctx = useContext(Context)
  if (!ctx) throw new Error('useModal must be used within ModalProvider')
  return ctx
}
