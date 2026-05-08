import type { ReactNode } from 'react'

type TabLayoutProps = {
  children: ReactNode
}

export function TabLayout({ children }: TabLayoutProps) {
  return (
    <div className="min-h-full bg-background">
      <section className="p-5">
        {children}
      </section>
    </div>
  )
}
