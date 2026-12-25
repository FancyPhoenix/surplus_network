/** One centered screen: full height on phones, a card on desktop (like "Allow location"). */
export default function WelcomeLayout({ children }: LayoutProps<"/welcome">) {
  return (
    <main className="flex min-h-dvh flex-col bg-white lg:items-center lg:justify-center lg:bg-ink-100 lg:py-10">
      <div className="mx-auto flex w-full max-w-tablet flex-1 flex-col px-6 pt-4 pb-[calc(var(--spacing)*6+env(safe-area-inset-bottom))] lg:min-h-150 lg:max-w-130 lg:flex-none lg:rounded-dialog lg:border lg:border-ink-200 lg:bg-white lg:px-10 lg:pt-6 lg:pb-10">
        {children}
      </div>
    </main>
  );
}
