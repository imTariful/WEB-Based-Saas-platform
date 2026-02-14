import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: "#3b82f6",
                    foreground: "#ffffff",
                },
                secondary: {
                    DEFAULT: "#64748b",
                    foreground: "#ffffff",
                },
                background: "#ffffff",
                foreground: "#0f172a",
                card: {
                    DEFAULT: "#ffffff",
                    foreground: "#0f172a",
                },
                muted: {
                    DEFAULT: "#f1f5f9",
                    foreground: "#64748b",
                },
                border: "#e2e8f0",
                "muted-foreground": "#64748b",
            },
        },
    },
    plugins: [],
};
export default config;
