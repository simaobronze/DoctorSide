# Fusion Vue Starter

A production-ready Vue.js application template with TypeScript and modern tooling, using custom CSS utilities and CSS variables for styling.

## Tech Stack

- **Frontend**: Vue 3.5.17 + TypeScript
- **Styling**: Custom CSS (variables and utility classes) with PostCSS + Autoprefixer
- **Testing**: Vitest with Vue Test Utils for component testing
- **Build Tool**: Vite 7 with Vue plugin
- **Package Manager**: npm
- **Linting**: ESLint 9 + Prettier
- **Type Checking**: TypeScript 5 + vue-tsc
- **Development Tools**: Vue DevTools integration

## Project Structure

```
src/                     # Vue application source
├── App.vue             # Main app component
├── main.ts             # Application entry point
├── assets/             # Static assets
│   ├── base.css        # Base styles (importing global.css)
│   ├── logo.svg        # Logo asset
│   └── main.css        # Main styles importing `global.css`
├── components/         # Vue components
│   ├── __tests__/      # Component tests
│   └── icons/          # Icon components
├── env.d.ts            # TypeScript declarations
└── ...                 # Other source files

public/                 # Static assets
├── favicon.ico         # Site favicon
└── ...                 # Other static files
```

## Key Features

### Vue 3 Composition API

The application uses Vue 3's modern Composition API with TypeScript:

- `<script setup>` syntax for concise component logic
- TypeScript integration throughout
- Reactive state management with Vue's reactivity system
- Component-based architecture

### Styling System

- **Primary**: Custom CSS utility classes and CSS variables (see `src/assets/global.css`)
- **PostCSS**: Autoprefixer for cross-browser compatibility

### Development Commands

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run preview      # Preview production build
npm run type-check   # Type check with vue-tsc
npm run test:unit    # Run tests with Vitest
npm run lint         # Lint with ESLint
npm run format       # Format with Prettier
```

## Adding Features

### New Components

1. Create component in `src/components/`:

```vue
<!-- src/components/MyComponent.vue -->
<template>
  <div class="rounded-lg bg-white p-4 shadow">
    <h2 class="text-xl font-bold text-gray-900">{{ title }}</h2>
    <p class="text-gray-600">{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title?: string
  description?: string
}

withDefaults(defineProps<Props>(), {
  title: 'Default Title',
  description: 'Default description',
})
</script>
```

2. Import in your app:

```vue
<template>
  <MyComponent title="Custom Title" description="Custom description" />
</template>

<script setup lang="ts">
import MyComponent from '@/components/MyComponent.vue'
</script>
```

## Testing

The project includes comprehensive testing setup:

- **Unit Testing**: Vitest for fast unit tests
- **Component Testing**: Vue Test Utils for Vue component testing
- **Type Checking**: vue-tsc for TypeScript validation

```bash
npm run test:unit    # Run unit tests
```

## Production Deployment

- **Development**: `npm run dev` for local development
- **Build**: `npm run build` creates optimized production build
- **Preview**: `npm run preview` to preview production build
- **Type Check**: `npm run type-check` for TypeScript validation

## Architecture Notes

- Vue 3.5.17 with Composition API for modern reactive components
- TypeScript throughout the application
- Custom CSS utilities and CSS variables for styling (see `src/assets/global.css`)
- Vite 7 for fast development and optimized builds
- Vitest + Vue Test Utils for comprehensive testing
- ESLint + Prettier for code quality
- Vue DevTools integration for development debugging
- Single-page application (SPA) architecture
