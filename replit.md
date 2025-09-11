# Replit.md

## Overview

EBC Edu is a Korean educational platform that connects students with professional instructors across IT, Business, and Design categories. The platform features instructor profiles, program listings, inquiry management, and testimonials. Built as a modern full-stack web application, it provides an intuitive interface for browsing educational content and submitting course inquiries.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and component-based development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful API endpoints following standard HTTP conventions
- **Error Handling**: Centralized error middleware with structured error responses
- **Development Setup**: Hot module replacement via Vite integration in development mode
- **Logging**: Custom request logging middleware for API monitoring

### Data Storage
- **Database**: PostgreSQL with Neon serverless database hosting
- **ORM**: Drizzle ORM for type-safe database queries and schema management
- **Schema**: Centralized schema definitions with automatic TypeScript type generation
- **Migrations**: Drizzle Kit for database migrations and schema synchronization
- **Connection**: Connection pooling via Neon serverless driver

### Authentication & Authorization
- **Session Management**: PostgreSQL-backed sessions using connect-pg-simple
- **Security**: No authentication currently implemented - appears to be public-facing educational content

### External Dependencies
- **Database Hosting**: Neon PostgreSQL serverless database
- **UI Components**: Extensive use of Radix UI primitives for accessibility
- **Form Validation**: Zod for runtime type validation and error handling
- **Date Handling**: date-fns for date formatting and manipulation
- **Icons**: Lucide React for consistent iconography
- **Development**: Replit-specific plugins for development environment integration

## External Dependencies

### Core Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Replit Platform**: Development environment with specific plugins and tooling

### Major Libraries
- **@radix-ui/***: Complete set of accessible UI primitives (dialogs, forms, navigation, etc.)
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm & drizzle-kit**: Type-safe ORM and database toolkit
- **react-hook-form**: Form state management and validation
- **zod**: Runtime schema validation
- **tailwindcss**: Utility-first CSS framework
- **wouter**: Lightweight React router
- **lucide-react**: Icon library
- **date-fns**: Date utility library

### Development Tools
- **vite**: Build tool and development server
- **typescript**: Type checking and compilation
- **postcss & autoprefixer**: CSS processing
- **@replit/vite-plugin-***: Replit-specific development plugins