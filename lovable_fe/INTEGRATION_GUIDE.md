# Lovable Frontend - Backend Integration Guide

## Overview
This guide explains how to integrate the Lovable frontend with your existing FastAPI backend.

## Prerequisites
- Backend running on `http://localhost:8000`
- Node.js and npm installed
- MySQL database configured

## Setup Steps

### 1. Install Dependencies
```bash
cd lovable_fe
npm install
```

### 2. Environment Configuration
The `.env` file has been created with the following configuration:
```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME=Gym Management System
```

### 3. Project Structure
```
lovable_fe/
├── src/
│   ├── lib/
│   │   └── api.ts              # API client with auth handling
│   ├── types/
│   │   └── index.ts            # TypeScript type definitions
│   ├── services/
│   │   ├── authService.ts      # Authentication API calls
│   │   ├── userService.ts      # User/Member API calls
│   │   ├── attendanceService.ts # Attendance API calls
│   │   ├── branchService.ts    # Branch API calls
│   │   ├── membershipService.ts # Membership API calls
│   │   └── paymentService.ts   # Payment API calls
│   └── contexts/
│       └── AuthContext.tsx     # Auth state management
```

## API Integration Summary

### Authentication
- **Login**: `POST /api/v1/auth/login`
- **Register**: `POST /api/v1/auth/register`
- **Logout**: `POST /api/v1/auth/logout`

### Users/Members
- **List Users**: `GET /api/v1/users`
  - Filters: `skip`, `limit`, `role_id`, `branch_id`, `status`
- **Get User**: `GET /api/v1/users/{user_id}`
- **Create User**: `POST /api/v1/users`
- **Update User**: `PUT /api/v1/users/{user_id}`
- **Delete User**: `DELETE /api/v1/users/{user_id}`
- **Get QR Code**: `GET /api/v1/users/{user_id}/qr-code`

### Attendance
- **Check-in**: `POST /api/v1/attendance/check-in`
- **Check-out**: `POST /api/v1/attendance/check-out`
- **List Attendance**: `GET /api/v1/attendance`
  - Filters: `skip`, `limit`, `user_id`, `branch_id`, `start_date`, `end_date`
- **User Attendance**: `GET /api/v1/attendance/user/{user_id}`
- **Active Check-in**: `GET /api/v1/attendance/user/{user_id}/active`
- **User Stats**: `GET /api/v1/attendance/user/{user_id}/stats`

### Branches
- **List Branches**: `GET /api/v1/branches`
- **Get Branch**: `GET /api/v1/branches/{branch_id}`
- **Create Branch**: `POST /api/v1/branches`
- **Update Branch**: `PUT /api/v1/branches/{branch_id}`
- **Delete Branch**: `DELETE /api/v1/branches/{branch_id}`

### Membership Plans
- **List Plans**: `GET /api/v1/membership-plans`
- **Get Plan**: `GET /api/v1/membership-plans/{plan_id}`
- **Create Plan**: `POST /api/v1/membership-plans`
- **Update Plan**: `PUT /api/v1/membership-plans/{plan_id}`
- **Delete Plan**: `DELETE /api/v1/membership-plans/{plan_id}`

### Memberships
- **List Memberships**: `GET /api/v1/memberships`
- **Get Membership**: `GET /api/v1/memberships/{membership_id}`
- **Create Membership**: `POST /api/v1/memberships`
- **Update Membership**: `PUT /api/v1/memberships/{membership_id}`

### Payments
- **Create Payment**: `POST /api/v1/payments`
- **List Payments**: `GET /api/v1/payments`
  - Filters: `skip`, `limit`, `user_id`, `payment_status`, `start_date`, `end_date`
- **Get Payment**: `GET /api/v1/payments/{payment_id}`
- **User Payment History**: `GET /api/v1/payments/user/{user_id}/history`
- **Revenue Summary**: `GET /api/v1/payments/revenue/summary`
- **Monthly Revenue**: `GET /api/v1/payments/revenue/monthly/{year}`

## How to Use Services

### Example: Login
```typescript
import { useAuth } from '@/contexts/AuthContext';

const LoginComponent = () => {
  const { login } = useAuth();

  const handleLogin = async () => {
    try {
      await login({
        email: 'user@example.com',
        password: 'password123'
      });
      // User is redirected to dashboard automatically
    } catch (error) {
      console.error('Login failed:', error);
    }
  };
};
```

### Example: Fetch Users
```typescript
import { userService } from '@/services/userService';
import { useEffect, useState } from 'react';

const MembersPage = () => {
  const [members, setMembers] = useState([]);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const data = await userService.getUsers({
          skip: 0,
          limit: 100
        });
        setMembers(data);
      } catch (error) {
        console.error('Failed to fetch members:', error);
      }
    };

    fetchMembers();
  }, []);

  return (
    <div>
      {members.map(member => (
        <div key={member.id}>{member.first_name}</div>
      ))}
    </div>
  );
};
```

### Example: Check-in
```typescript
import { attendanceService } from '@/services/attendanceService';

const handleCheckIn = async (userId: number, branchId: number) => {
  try {
    const attendance = await attendanceService.checkIn({
      user_id: userId,
      branch_id: branchId,
      check_in_method: 'qr_code'
    });
    console.log('Checked in successfully:', attendance);
  } catch (error) {
    console.error('Check-in failed:', error);
  }
};
```

## Next Steps

### 1. Update App.tsx to include AuthProvider
```typescript
import { AuthProvider } from '@/contexts/AuthContext';
import { BrowserRouter } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Your routes */}
      </AuthProvider>
    </BrowserRouter>
  );
}
```

### 2. Replace Hardcoded Data in Pages

#### Login Page (`src/pages/Login.tsx`)
Replace the mock login with:
```typescript
import { useAuth } from '@/contexts/AuthContext';

const { login, isLoading } = useAuth();

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    await login({ email, password });
  } catch (error) {
    toast.error('Login failed. Please check your credentials.');
  }
};
```

#### Members Page (`src/pages/Members.tsx`)
Replace hardcoded members array with:
```typescript
import { userService } from '@/services/userService';
import { useEffect, useState } from 'react';

const [members, setMembers] = useState([]);
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  const fetchMembers = async () => {
    try {
      const data = await userService.getUsers();
      setMembers(data);
    } catch (error) {
      toast.error('Failed to load members');
    } finally {
      setIsLoading(false);
    }
  };
  fetchMembers();
}, []);
```

#### Attendance Page (`src/pages/Attendance.tsx`)
Replace hardcoded attendance with:
```typescript
import { attendanceService } from '@/services/attendanceService';

const fetchAttendance = async () => {
  const data = await attendanceService.getAttendance({
    skip: 0,
    limit: 100
  });
  setAttendanceRecords(data);
};
```

### 3. Optional: Add React Query for Better Data Fetching

Install React Query (already in package.json):
```bash
npm install @tanstack/react-query
```

Create custom hooks:
```typescript
// src/hooks/useMembers.ts
import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services/userService';

export const useMembers = () => {
  return useQuery({
    queryKey: ['members'],
    queryFn: () => userService.getUsers()
  });
};
```

## Running the Application

### Start Backend
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

### Start Frontend
```bash
cd lovable_fe
npm run dev
```

Frontend will be available at: `http://localhost:8080`

## CORS Configuration
The backend has been configured to allow requests from `http://localhost:8080` in [backend/app/core/config.py:24](../backend/app/core/config.py#L24)

## Troubleshooting

### Issue: CORS errors
- Ensure backend CORS is configured correctly
- Check that backend is running on port 8000
- Verify VITE_API_BASE_URL in .env file

### Issue: 401 Unauthorized
- Check that token is being stored in localStorage
- Verify token is being sent in Authorization header
- Check token expiration (7 days by default)

### Issue: Network errors
- Ensure backend is running
- Check API_BASE_URL environment variable
- Verify endpoint URLs match backend routes

## API Error Handling
All services use the `APIError` class defined in `lib/api.ts`:
```typescript
try {
  const data = await userService.getUsers();
} catch (error) {
  if (error instanceof APIError) {
    console.log('Status:', error.status);
    console.log('Message:', error.data);
  }
}
```

## Token Management
- Tokens are stored in `localStorage` with key `auth_token`
- Automatically included in all API requests via `Authorization: Bearer {token}`
- Removed on logout
- Token expiration: 7 days (configurable in backend)

## Type Safety
All API responses are typed using TypeScript interfaces in `src/types/index.ts`. This provides:
- Autocomplete in your IDE
- Compile-time type checking
- Better developer experience
- Reduced runtime errors

## Best Practices
1. Always handle loading states
2. Show error messages to users
3. Use React Query for data fetching and caching
4. Implement optimistic updates for better UX
5. Add retry logic for failed requests
6. Implement proper error boundaries
7. Use skeleton loaders while fetching data
