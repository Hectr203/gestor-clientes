import { Toaster } from 'sonner';
import { ClientesPage } from '../modules/clientes/index.tsx';

export function App() {
  return (
    <>
      <ClientesPage />
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        expand
        duration={3800}
        toastOptions={{
          style: {
            fontFamily: 'var(--font-sans)',
            borderRadius: '14px',
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow:
              '0 10px 30px -10px rgba(15, 23, 42, 0.16), 0 4px 10px -4px rgba(15, 23, 42, 0.08)',
          },
        }}
      />
    </>
  );
}
