/** @type {import('tailwindcss').Config} */
const defaultTheme = require('tailwindcss/defaultTheme')

module.exports = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
  	container: {
  		center: true,
  		padding: '2rem',
  		screens: {
  			'2xl': '1400px'
  		}
  	},
  	extend: {
		colors: {
			// Backgrounds
			background: '#0B0A10',
			primary: '#08070C',
			secondary: '#121116',
			'secondary-border': '#FFFFFF0D', // 1E1C1C
			'dark-1': '#000000',
			'dark-2': '#09090A',
			'dark-3': '#101012',
			'dark-4': '#1F1F22',
		  
			// Accents
			accent: '#262037', // or 3f306b
			'secondary-accent': '#1E1D22',
			'accent-hover': '#2c253f', // 8F6CC7
			'accent-text': '#63488F',
		  
			// Text
			'primary-text': '#dfdfdf',
			'secondary-text': '#959595',
			'off-white': '#D0DFFF',
		  
			// Light shades
			'light-1': '#FFFFFF',
			'light-2': '#EFEFEF',
			'light-3': '#a8a6af',
			'light-4': '#5C5C7B',
		  
			// Brand colors
			discord: '#525BF7',
			deny: '#D9534F',
			'deny-hover': '#C9302C',
		  
			// Red shades
			red: {
			  50: '#FEF2F2',
			  100: '#FEE2E2',
			  200: '#FECACA',
			  300: '#FCA5A5',
			  400: '#F87171',
			  500: '#EF4444',
			  600: '#DC2626', // red-600
			  700: '#B91C1C',
			  800: '#991B1B',
			  900: '#7F1D1D',
			},
		  
			// Blue shades
			blue: {
			  50: '#EFF6FF',
			  100: '#DBEAFE',
			  200: '#BFDBFE',
			  300: '#93C5FD',
			  400: '#60A5FA',
			  500: '#3B82F6',
			  600: '#2563EB', // blue-600
			  700: '#1D4ED8',
			  800: '#1E40AF',
			  900: '#1E3A8A',
			},
		  
			// Green shades
			green: {
			  50: '#F0FDF4',
			  100: '#DCFCE7',
			  200: '#BBF7D0',
			  300: '#86EFAC',
			  400: '#4ADE80',
			  500: '#22C55E',
			  600: '#16A34A', // green-600
			  700: '#15803D',
			  800: '#166534',
			  900: '#14532D',
			},
		  
			// Yellow shades
			yellow: {
			  50: '#FEFCE8',
			  100: '#FEF9C3',
			  200: '#FEF08A',
			  300: '#FDE047',
			  400: '#FACC15',
			  500: '#EAB308',
			  600: '#CA8A04', // yellow-600
			  700: '#A16207',
			  800: '#854D0E',
			  900: '#713F12',
			},
		  
			// Purple shades
			purple: {
			  50: '#FAF5FF',
			  100: '#F3E8FF',
			  200: '#E9D5FF',
			  300: '#D8B4FE',
			  400: '#C084FC',
			  500: '#A855F7',
			  600: '#9333EA', // purple-600
			  700: '#7E22CE',
			  800: '#6B21A8',
			  900: '#581C87',
			},
		  
			// Sidebar colors
			sidebar: {
			  DEFAULT: 'hsl(var(--sidebar-background))',
			  foreground: 'hsl(var(--sidebar-foreground))',
			  primary: 'hsl(var(--sidebar-primary))',
			  'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
			  accent: 'hsl(var(--sidebar-accent))',
			  'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
			  border: 'hsl(var(--sidebar-border))',
			  ring: 'hsl(var(--sidebar-ring))',
			},
		},
  		screens: {
  			xs: '480px'
  		},
  		width: {
  			'420': '420px',
  			'465': '465px'
  		},
  		fontFamily: {
  			inter: [
  				'Inter',
  				'sans-serif'
  			],
			poppins: ['Poppins ExtraBold', 'sans-serif'],
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
			  float: 'float 6s ease-in-out infinite',
			  blink: 'blink 1s ease-in-out infinite',
			  progress: 'progress 2s ease-in-out infinite',
			  'fade-in': 'fade-in 0.5s ease-out forwards',
			  rotate: 'rotate 8s linear infinite',
			  'spin-slow': 'rotate 12s linear infinite',
			  'spin-reverse': 'spin-reverse 10s linear infinite',
			  'corner-rotate': 'corner-rotate 4s ease-in-out infinite',
			  particle: 'particle 4s ease-in-out infinite',
			  'pulse-slow': 'pulse 4s ease-in-out infinite',
  		}
  	}
  },
  plugins:
   [
	require('tailwindcss-animate'), //trash
	require('tailwindcss-motion'),
	require('@tailwindcss/line-clamp'),
	require('flowbite/plugin')({
		charts: true,
	})
   ],
};