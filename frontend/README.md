# Gym Management System - Frontend

Next.js frontend application for the Gym Management System.

## 🚀 Quick Start

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment:
```bash
cp .env.local.example .env.local
# Edit .env.local with your API URL
```

3. Start development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🏗️ Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Date Handling**: date-fns
- **QR Code**: qrcode.react

## 📁 Project Structure

```
├── app/                    # App Router pages
│   ├── (auth)/            # Auth pages
│   │   ├── login/
│   │   └── register/
│   └── (dashboard)/       # Dashboard pages
│       ├── admin/
│       ├── branch-manager/
│       ├── trainer/
│       └── member/
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── layout/           # Layout components
│   ├── features/         # Feature-specific components
│   └── shared/           # Shared components
├── lib/                  # Utilities
│   ├── api/             # API client functions
│   ├── hooks/           # Custom React hooks
│   ├── types/           # TypeScript types
│   └── utils/           # Helper functions
├── store/               # Zustand stores
├── styles/              # Global styles
└── public/              # Static assets
```

## 🎨 Styling

Uses Tailwind CSS for styling. Configuration in `tailwind.config.js`.

### Color Palette
- Primary: Blue shades (50-900)
- Custom colors can be added in `tailwind.config.js`

## 🔐 Authentication

Authentication is handled via:
- JWT tokens stored in localStorage
- Middleware for protected routes
- Auth store using Zustand
- API interceptors for token management

## 🧩 Key Components

### Pages
- `/` - Landing page
- `/login` - Login page
- `/register` - Registration page
- `/admin/*` - Admin dashboard
- `/branch-manager/*` - Branch manager dashboard
- `/trainer/*` - Trainer dashboard
- `/member/*` - Member dashboard

### API Client
Located in `lib/api/`:
- `client.ts` - Axios configuration
- `auth.ts` - Authentication API
- Add more API modules as needed

### Hooks
- `useAuth` - Authentication hook

### Store
- `authStore` - Authentication state

## 🛠️ Development

### Adding a new page:

1. Create folder in `app/` directory
2. Add `page.tsx` and `layout.tsx` if needed
3. Use TypeScript for type safety

### Adding a new component:

1. Create in appropriate folder:
   - `components/ui/` for reusable UI
   - `components/features/` for feature-specific
   - `components/layout/` for layout components

2. Use TypeScript interfaces for props

### Adding API integration:

1. Create API functions in `lib/api/`
2. Define types in `lib/types/`
3. Use in components with hooks

## 📝 Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🌐 Environment Variables

Required in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

## 🧪 Testing

To be implemented in future sprints.

## 📱 Responsive Design

The application is designed to be responsive and work on:
- Desktop (1920x1080+)
- Tablet (768px+)
- Mobile (375px+)

## 🚀 Deployment

### Build for production:
```bash
npm run build
```

### Start production server:
```bash
npm run start
```

### Deploy to Vercel:
The easiest way to deploy is using the [Vercel Platform](https://vercel.com).

## 🔧 Configuration

### Next.js Config
- `next.config.js` - Next.js configuration
- `tsconfig.json` - TypeScript configuration
- `tailwind.config.js` - Tailwind CSS configuration

### Middleware
Protected routes are configured in `middleware.ts`.
