import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const config: Config = {
    darkMode: "class",
    content: [
        "./src/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        screens: {
            xs: "320px",
            sm: "640px",
            md: "768px",
            lg: "1024px",
            xl: "1280px",
            "2xl": "1536px",
            "3xl": "1920px",
            "4xl": "2560px",
        },
        extend: {
            fontFamily: {
                sans: ["Sora", ...defaultTheme.fontFamily.sans],
                mono: ["DM Mono", ...defaultTheme.fontFamily.mono],
            },
            colors: {
                base: "rgb(var(--color-base) / <alpha-value>)",
                surface: "rgb(var(--color-surface) / <alpha-value>)",
                card: "rgb(var(--color-card) / <alpha-value>)",
                border: "rgb(var(--color-border) / <alpha-value>)",
                text: {
                    primary: "rgb(var(--color-text-primary) / <alpha-value>)",
                    secondary: "rgb(var(--color-text-secondary) / <alpha-value>)",
                    muted: "rgb(var(--color-text-muted) / <alpha-value>)",
                    inverse: "rgb(var(--color-text-inverse) / <alpha-value>)",
                },
                accent: {
                    DEFAULT: "rgb(var(--color-accent) / <alpha-value>)",
                    strong: "rgb(var(--color-accent-strong) / <alpha-value>)",
                    soft: "rgb(var(--color-accent-soft) / <alpha-value>)",
                },
                palette: {
                    "white-1": "rgb(var(--palette-white-1) / <alpha-value>)",
                    "white-2": "rgb(var(--palette-white-2) / <alpha-value>)",
                    "white-3": "rgb(var(--palette-white-3) / <alpha-value>)",
                    "white-4": "rgb(var(--palette-white-4) / <alpha-value>)",
                    "white-5": "rgb(var(--palette-white-5) / <alpha-value>)",
                    "white-6": "rgb(var(--palette-white-6) / <alpha-value>)",
                    "gray-1": "rgb(var(--palette-gray-1) / <alpha-value>)",
                    "gray-2": "rgb(var(--palette-gray-2) / <alpha-value>)",
                    "gray-3": "rgb(var(--palette-gray-3) / <alpha-value>)",
                    "ink-1": "rgb(var(--palette-ink-1) / <alpha-value>)",
                    "ink-2": "rgb(var(--palette-ink-2) / <alpha-value>)",
                    "ink-3": "rgb(var(--palette-ink-3) / <alpha-value>)",
                },
            },
        },
    },
    plugins: [],
};

export default config;
