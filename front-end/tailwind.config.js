/** @type {import('tailwindcss').Config} */
module.exports = {
	content: [
		"./index.html",
		"./src/**/*.{js,ts,jsx,tsx}", // important for Vite/React
	],
	theme: {
		extend: {
			colors: {
				app: {
					background: "#1E1B29",
					card: "#2C2540",
					primary: "#A259FF",
					primaryHover: "#C084FC",
					text: "#FFFFFF",
					textSecondary: "#B8B8B8",
					accent: "#FF6B6B",
				},
			},
		},
	},
	plugins: [],
};
