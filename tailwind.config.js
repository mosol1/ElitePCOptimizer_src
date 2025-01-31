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
  			'background': '#0B0A10',
  			'primary': '#08070C',
  			'secondary': '#121116',
  			'secondary-border': '#FFFFFF0D', //1E1C1C
  			'accent': '#262037', // or 3f306b 
			'secondary-accent': '#1E1D22',
  			'accent-hover': '#2c253f', // 8F6CC7
			'accent-text': '#63488F',
  			'primary-text': '#dfdfdf',
  			'secondary-text': '#959595',
  			'off-white': '#D0DFFF',
  			'red': '#7F1D1D',
  			'dark-1': '#000000',
  			'dark-2': '#09090A',
  			'dark-3': '#101012',
  			'dark-4': '#1F1F22',
  			'light-1': '#FFFFFF',
  			'light-2': '#EFEFEF',
  			'light-3': '#a8a6af',
  			'light-4': '#5C5C7B',
  			'discord': '#525BF7',
  			'deny': '#D9534F',
  			'deny-hover': '#C9302C',
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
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
  			'accordion-up': 'accordion-up 0.2s ease-out'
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