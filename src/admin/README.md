# Admin Module - User Management

This module provides comprehensive user management functionality for administrators.

## Features

- **User Management**: Create, update, block, and unblock users
- **User Statistics**: Get counts of total users, active users, facility owners, and blocked users
- **User Listing**: Paginated user listing with advanced filtering and search
- **User Details**: Get detailed information about specific users
- **Role-based Access Control**: Only users with ADMIN role can access these endpoints

## Endpoints

### Authentication

- `POST /admin/login` - Admin login (no authentication required)

### User Management (Requires Admin Authentication)

- `POST /admin/users` - Create a new user
- `PUT /admin/users/:id` - Update an existing user
- `POST /admin/users/:id/block` - Block a user
- `POST /admin/users/:id/unblock` - Unblock a user

### User Information (Requires Admin Authentication)

- `GET /admin/users/statistics` - Get user statistics
- `GET /admin/users` - List all users with pagination and filters
- `GET /admin/users/:id` - Get user details

## DTOs

### CreateUserDto

```typescript
{
  name: string;           // Required
  phone: string;          // Required, must be unique
  password: string;       // Required
  role?: UserRole;        // Optional, defaults to 'user'
  isActive?: boolean;     // Optional, defaults to true
  isVerified?: boolean;   // Optional, defaults to false
  isBlocked?: boolean;    // Optional, defaults to false
}
```

### UpdateUserDto

```typescript
{
  name?: string;          // Optional
  phone?: string;         // Optional, must be unique
  password?: string;      // Optional, will be hashed
  role?: UserRole;        // Optional
  isActive?: boolean;     // Optional
  isVerified?: boolean;   // Optional
  isBlocked?: boolean;    // Optional
}
```

### UsersQueryDto

```typescript
{
  page?: number;          // Optional, defaults to 1
  limit?: number;         // Optional, defaults to 10, max 100
  role?: UserRole;        // Optional, filter by role
  isBlocked?: boolean;    // Optional, filter by blocked status
  search?: string;        // Optional, search by name or phone
}
```

## User Roles

- `ADMIN` - System administrators with full access
- `USER` - Regular users
- `OWNER` - Facility owners

## User Statistics Response

```typescript
{
  totalUsers: number; // Total number of users
  activeUsers: number; // Number of active users
  facilityOwners: number; // Number of facility owners
  blockedUsers: number; // Number of blocked users
}
```

## User Listing Response

```typescript
{
  users: User[];           // Array of users
  pagination: {
    page: number;          // Current page
    limit: number;         // Items per page
    total: number;         // Total number of users
    totalPages: number;    // Total number of pages
  }
}
```

## Security Features

- **JWT Authentication**: All endpoints (except login) require valid JWT token
- **Role-based Access Control**: Only users with ADMIN role can access these endpoints
- **Input Validation**: All inputs are validated using class-validator
- **Password Hashing**: Passwords are automatically hashed using bcrypt
- **Conflict Prevention**: Prevents creation of users with duplicate phone numbers

## Usage Examples

### Create a new user

```bash
POST /admin/users
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json

{
  "name": "John Doe",
  "phone": "+1234567890",
  "password": "securepassword",
  "role": "user",
  "isActive": true
}
```

### Block a user

```bash
POST /admin/users/123e4567-e89b-12d3-a456-426614174000/block
Authorization: Bearer <admin-jwt-token>
```

### Get user statistics

```bash
GET /admin/users/statistics
Authorization: Bearer <admin-jwt-token>
```

### List users with filters

```bash
GET /admin/users?page=1&limit=20&role=owner&isBlocked=false&search=john
Authorization: Bearer <admin-jwt-token>
```

## Error Handling

The module provides comprehensive error handling:

- `400 Bad Request` - Invalid input data
- `401 Unauthorized` - Missing or invalid JWT token
- `403 Forbidden` - User doesn't have admin role
- `404 Not Found` - User not found
- `409 Conflict` - Duplicate phone number or invalid operation

## Database Schema

The user entity includes the following fields:

- `id` - Unique identifier (UUID)
- `name` - User's full name
- `phone` - Phone number (unique)
- `password` - Hashed password
- `role` - User role (enum)
- `isActive` - Whether user account is active
- `isVerified` - Whether user is verified
- `isBlocked` - Whether user is blocked
- `hashedRefreshToken` - JWT refresh token hash
- `createdAt` - Account creation timestamp
- `updatedAt` - Last update timestamp
