import ThemeToggle from "@/components/ui/ThemeToggle.jsx";

function NotFound() {
    return (
        <main className="relative flex min-h-dvh items-center justify-center bg-background px-4 text-center text-foreground">
            <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
                <ThemeToggle />
            </div>
            <section className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-card-foreground shadow-sm sm:p-10">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">404</p>
                <h1 className="mt-3 text-2xl font-semibold tracking-tight">Page not found</h1>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    The page you are looking for does not exist or is no longer available.
                </p>
            </section>
        </main>
    )
}


export default NotFound;