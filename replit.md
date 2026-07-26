# OwnTribe - Farm Management System

## Overview

OwnTribe is a medieval-themed farm management application built with React and Express. It allows users to manage farm assets (livestock, crops, equipment, workers), track yields, monitor activities, and generate reports. The system features a mobile-first responsive design with a whimsical Age of Empires aesthetic.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (December 2024)

✓ Successfully deployed complete OwnTribe application with medieval Age of Empires theme
✓ User confirmed positive feedback: "loved it"
✓ All core features working: authentication, asset management, village map, reports
✓ Demo login functional with realistic mock data (3 cows, 2 fields)
✓ Mobile-first responsive design with medieval styling implemented
✓ Supabase integration configured and operational
✓ Implemented real-time notification system for asset health alerts
✓ Added advanced analytics and yield prediction features with AI-powered forecasting
✓ Created comprehensive analytics engine with trend analysis, efficiency scoring, and seasonal predictions
✓ Implemented comprehensive weather integration for crop management with real-time weather data
✓ Added weather-based farming recommendations and alerts system
✓ Created dedicated Weather page with detailed forecasts and agricultural insights

## System Architecture

### Overall Architecture
- **Frontend**: React with TypeScript, using Vite for build tooling
- **Backend**: Express.js with TypeScript for API endpoints
- **Database**: PostgreSQL with Drizzle ORM for data persistence
- **UI Framework**: Tailwind CSS with shadcn/ui components
- **State Management**: React Context API for auth and asset management, TanStack Query for server state

### Monorepo Structure
The project follows a monorepo structure with clear separation of concerns:
- `/client` - Frontend React application
- `/server` - Backend Express API
- `/shared` - Shared TypeScript types and schemas

## Key Components

### Frontend Architecture
- **React 18** with TypeScript for type safety
- **Vite** for fast development and optimized builds
- **Wouter** for lightweight client-side routing
- **TanStack Query** for server state management and caching
- **Tailwind CSS** with custom medieval color palette
- **shadcn/ui** components for consistent UI elements

### Backend Architecture
- **Express.js** with TypeScript for API development
- **Drizzle ORM** for type-safe database operations
- **Zod** for request validation via drizzle-zod
- **In-memory storage** with interface abstraction for easy database swapping
- **RESTful API** design with proper error handling

### Database Schema
The application uses four main entities:
1. **Users** - Authentication and village information
2. **Assets** - Farm resources (cows, fields, tractors, workers)
3. **Yield Logs** - Production tracking (milk, crops, work hours)
4. **Activity Logs** - Asset maintenance and care activities

### Authentication System
- Custom authentication using email/password
- Session management through a Supabase-like abstraction layer
- Context-based auth state management on the frontend

## Data Flow

### Client-Server Communication
1. **Authentication Flow**: Login/register → JWT-like session → protected routes
2. **Asset Management**: CRUD operations for farm assets with real-time updates
3. **Data Fetching**: TanStack Query handles caching, background updates, and optimistic updates
4. **Form Handling**: React Hook Form with Zod validation

### State Management
- **Global State**: React Context for authentication and asset selection
- **Server State**: TanStack Query for API data caching and synchronization
- **Local State**: React hooks for component-specific state

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database adapter
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management
- **@radix-ui**: Headless UI components foundation
- **tailwindcss**: Utility-first CSS framework
- **wouter**: Lightweight routing library

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type checking and enhanced developer experience
- **ESBuild**: Fast bundling for production builds

## Deployment Strategy

### Development Environment
- **Hot Module Replacement**: Vite provides instant updates during development
- **Replit Integration**: Specialized plugins for Replit development environment
- **TypeScript Compilation**: Incremental compilation for fast feedback

### Production Build
- **Client Build**: Vite builds optimized static assets to `dist/public`
- **Server Build**: ESBuild bundles the Express server to `dist/index.js`
- **Static Serving**: Express serves built client assets in production

### Environment Configuration
- **Development**: Uses Vite dev server with Express API proxy
- **Production**: Single Express server serves both API and static files
- **Database**: PostgreSQL connection via environment variables

### Key Features
- **Mobile-First Design**: Responsive layout optimized for mobile devices
- **Medieval Theme**: Custom color palette and styling for immersive experience
- **Real-Time Updates**: Optimistic updates and background synchronization
- **Type Safety**: End-to-end TypeScript for reduced runtime errors
- **Modular Architecture**: Clean separation between client, server, and shared code
- **Weather Integration**: Real-time weather data with crop management recommendations
- **Smart Farming**: AI-powered yield predictions and weather-based farming advice
- **Alert System**: Proactive notifications for weather alerts and farming recommendations