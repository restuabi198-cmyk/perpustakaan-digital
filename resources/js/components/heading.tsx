interface HeadingProps {
    title: string;
    description?: string;
    variant?: string;
    children?: React.ReactNode;
}

export default function Heading({ title, description, children }: HeadingProps) {
    return (
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between mb-6">
            <div>
                <h1 className="text-xl font-bold tracking-tight text-foreground">
                    {title}
                </h1>
                {description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {children && (
                <div className="mt-3 sm:mt-0 shrink-0">
                    {children}
                </div>
            )}
        </div>
    );
}