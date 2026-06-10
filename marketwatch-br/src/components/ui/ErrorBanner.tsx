// src/components/ui/ErrorBanner.tsx
interface Props { message: string }
export function ErrorBanner({ message }: Props) {
  return (
    <div className="rounded-lg border border-down/30 bg-down/10 px-4 py-2 text-xs text-down font-mono">
      ⚠ Erro ao carregar dados: {message}
    </div>
  )
}
