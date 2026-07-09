import { EmptyState } from '@/components/ui/Primitives'

export function ComingSoonPage({ moduleName }: { moduleName: string }) {
  return (
    <div className="space-y-5">
      <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">{moduleName}</h2>
      <EmptyState
        title="Wired up once the backend lands"
        body={`${moduleName} is scaffolded in navigation and routing. Its data and actions will connect in the backend phase — this dashboard build focused on auth, layout, and the Student Management module end-to-end.`}
      />
    </div>
  )
}
