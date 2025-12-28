import React, { type ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className = '', variant = 'primary', size = 'md', isLoading, children, ...props }, ref) => {

        const baseStyles = "inline-flex items-center justify-center rounded-full font-bold transition-all focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed active:scale-95";

        const variants = {
            primary: "bg-zinc-900 text-white hover:bg-zinc-800 shadow-sm hover:shadow-lg",
            secondary: "bg-white text-zinc-900 border border-zinc-100 hover:border-zinc-900 shadow-sm",
            ghost: "bg-transparent text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50",
            danger: "bg-red-50 text-red-600 hover:bg-red-600 hover:text-white",
        };

        const sizes = {
            sm: "h-9 px-4 text-[10px] uppercase tracking-widest",
            md: "h-11 px-6 text-sm",
            lg: "h-14 px-10 text-base",
        };

        return (
            <button
                ref={ref}
                className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
                disabled={isLoading || props.disabled}
                {...props}
            >
                {isLoading ? (
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : null}
                {children}
            </button>
        );
    }
);

Button.displayName = "Button";
