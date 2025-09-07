# Khetem Backend - Admin API Endpoints

This document provides a comprehensive guide to all the admin API endpoints for user and facility management in the Khetem backend system.

## 🔐 Authentication

All admin endpoints (except login) require a valid JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 📋 API Endpoints Overview

### 1. Admin Authentication

- `POST /admin/login` - Admin login

### 2. User Management

- `POST /admin/users` - Create new user
- `PUT /admin/users/:id` - Update existing user
- `POST /admin/users/:id/block` - Block a user
- `POST /admin/users/:id/unblock` - Unblock a user

### 3. User Information & Analytics

- `GET /admin/users/statistics` - Get user statistics
- `GET /admin/users` - List all users with pagination and filters
- `GET /admin/users/:id` - Get specific user details

### 4. Facility Management

- `GET /admin/facilities/statistics` - Get facility statistics
- `GET /admin/facilities` - List all facilities with pagination and filters
- `GET /admin/facilities/:id` - Get specific facility details
- `POST /admin/facilities/:id/toggle-active` - Toggle facility active status

---

## 🔑 Admin Login

**Endpoint:** `POST /admin/login`

**Description:** Authenticate admin user and get JWT tokens

**Request Body:**

```json
{
  "userName": "admin_username",
  "password": "admin_password"
}
```

**Response:**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Usage Example:**

```bash
curl -X POST http://localhost:3000/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "userName": "admin",
    "password": "admin123"
  }'
```

---

## 👥 User Management

### Create New User

**Endpoint:** `POST /admin/users`

**Description:** Create a new user account

**Request Body:**

```json
{
  "name": "John Doe",
  "phone": "+1234567890",
  "password": "securepassword123",
  "role": "user",
  "isActive": true,
  "isVerified": false,
  "isBlocked": false
}
```

**Field Details:**

- `name` (required): User's full name
- `phone` (required): Unique phone number
- `password` (required): User's password (will be hashed)
- `role` (optional): User role - `admin`, `user`, or `owner` (defaults to `user`)
- `isActive` (optional): Whether account is active (defaults to `true`)
- `isVerified` (optional): Whether user is verified (defaults to `false`)
- `isBlocked` (optional): Whether user is blocked (defaults to `false`)

**Response:**

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "John Doe",
  "phone": "+1234567890",
  "role": "user",
  "isActive": true,
  "isVerified": false,
  "isBlocked": false,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

**Usage Example:**

```bash
curl -X POST http://localhost:3000/admin/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "+1234567890",
    "password": "securepassword123",
    "role": "user"
  }'
```

### Update User

**Endpoint:** `PUT /admin/users/:id`

**Description:** Update an existing user's information

**Request Body:** (All fields are optional)

```json
{
  "name": "John Smith",
  "phone": "+1987654321",
  "password": "newpassword123",
  "role": "owner",
  "isActive": false,
  "isVerified": true,
  "isBlocked": true
}
```

**Response:** Updated user object

**Usage Example:**

```bash
curl -X PUT http://localhost:3000/admin/users/123e4567-e89b-12d3-a456-426614174000 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Smith",
    "role": "owner"
  }'
```

### Block User

**Endpoint:** `POST /admin/users/:id/block`

**Description:** Block a user account (prevents login and access)

**Response:**

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "John Doe",
  "isBlocked": true,
  "updatedAt": "2024-01-15T11:00:00.000Z"
}
```

**Usage Example:**

```bash
curl -X POST http://localhost:3000/admin/users/123e4567-e89b-12d3-a456-426614174000/block \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Unblock User

**Endpoint:** `POST /admin/users/:id/unblock`

**Description:** Unblock a previously blocked user account

**Response:**

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "John Doe",
  "isBlocked": false,
  "updatedAt": "2024-01-15T11:30:00.000Z"
}
```

**Usage Example:**

```bash
curl -X POST http://localhost:3000/admin/users/123e4567-e89b-12d3-a456-426614174000/unblock \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 📊 User Statistics

### Get User Statistics

**Endpoint:** `GET /admin/users/statistics`

**Description:** Get comprehensive user statistics and counts

**Response:**

```json
{
  "totalUsers": 150,
  "activeUsers": 120,
  "facilityOwners": 25,
  "blockedUsers": 5
}
```

**Usage Example:**

```bash
curl -X GET http://localhost:3000/admin/users/statistics \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 📋 User Listing & Search

### List All Users

**Endpoint:** `GET /admin/users`

**Description:** Get paginated list of users with advanced filtering and search

**Query Parameters:**

- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page, max 100 (default: 10)
- `role` (optional): Filter by user role (`admin`, `user`, `owner`)
- `isBlocked` (optional): Filter by blocked status (`true`/`false`)
- `search` (optional): Search by name or phone number

**Example Queries:**

**Basic pagination:**

```
GET /admin/users?page=1&limit=20
```

**Filter by role:**

```
GET /admin/users?role=owner&page=1&limit=10
```

**Filter by blocked status:**

```
GET /admin/users?isBlocked=true&page=1&limit=10
```

**Search by name or phone:**

```
GET /admin/users?search=john&page=1&limit=10
```

**Combined filters:**

```
GET /admin/users?role=owner&isBlocked=false&search=facility&page=1&limit=25
```

**Response:**

```json
{
  "users": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "name": "John Doe",
      "phone": "+1234567890",
      "role": "owner",
      "isActive": true,
      "isVerified": true,
      "isBlocked": false,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 150,
    "totalPages": 15
  }
}
```

**Usage Example:**

```bash
curl -X GET "http://localhost:3000/admin/users?role=owner&isBlocked=false&search=facility&page=1&limit=25" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 👤 User Details

### Get User Details

**Endpoint:** `GET /admin/users/:id`

**Description:** Get detailed information about a specific user

**Response:**

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "John Doe",
  "phone": "+1234567890",
  "role": "owner",
  "isActive": true,
  "isVerified": true,
  "isBlocked": false,
  "hashedRefreshToken": null,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "facilities": []
}
```

**Usage Example:**

```bash
curl -X GET http://localhost:3000/admin/users/123e4567-e89b-12d3-a456-426614174000 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🏢 Facility Management

### Get Facility Statistics

**Endpoint:** `GET /admin/facilities/statistics`

**Description:** Get comprehensive facility statistics and counts

**Response:**

```json
{
  "totalFacilities": 75,
  "activeFacilities": 68,
  "inactiveFacilities": 7,
  "uniqueCities": 12,
  "uniqueClassifications": 8
}
```

**Usage Example:**

```bash
curl -X GET http://localhost:3000/admin/facilities/statistics \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### List All Facilities

**Endpoint:** `GET /admin/facilities`

**Description:** Get paginated list of facilities with advanced filtering and search

**Query Parameters:**

- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page, max 100 (default: 10)
- `isActive` (optional): Filter by active status (`true`/`false`)
- `city` (optional): Filter by city name
- `classification` (optional): Filter by facility classification
- `search` (optional): Search by name, commercial registration number, or city

**Example Queries:**

**Basic pagination:**

```
GET /admin/facilities?page=1&limit=20
```

**Filter by active status:**

```
GET /admin/facilities?isActive=true&page=1&limit=10
```

**Filter by city:**

```
GET /admin/facilities?city=Riyadh&page=1&limit=10
```

**Filter by classification:**

```
GET /admin/facilities?classification=Restaurant&page=1&limit=10
```

**Search by name or registration:**

```
GET /admin/facilities?search=Al%20Bait&page=1&limit=10
```

**Combined filters:**

```
GET /admin/facilities?isActive=true&city=Riyadh&classification=Restaurant&page=1&limit=25
```

**Response:**

```json
{
  "facilities": [
    {
      "id": "456e7890-e89b-12d3-a456-426614174000",
      "name": "Al Bait Restaurant",
      "commercialRegistrationNumber": "CR123456789",
      "classification": "Restaurant",
      "city": "Riyadh",
      "neighborhood": "Al Olaya",
      "numberOfEmployees": 25,
      "creationYear": 2020,
      "numberOfBranches": 3,
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z",
      "user": {
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "name": "John Doe",
        "phone": "+1234567890",
        "role": "owner"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 75,
    "totalPages": 8
  }
}
```

**Usage Example:**

```bash
curl -X GET "http://localhost:3000/admin/facilities?isActive=true&city=Riyadh&page=1&limit=25" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Facility Details

**Endpoint:** `GET /admin/facilities/:id`

**Description:** Get detailed information about a specific facility

**Response:**

```json
{
  "id": "456e7890-e89b-12d3-a456-426614174000",
  "name": "Al Bait Restaurant",
  "commercialRegistrationNumber": "CR123456789",
  "classification": "Restaurant",
  "city": "Riyadh",
  "neighborhood": "Al Olaya",
  "numberOfEmployees": 25,
  "creationYear": 2020,
  "logo": "https://example.com/logo.jpg",
  "commercialRegister": "https://example.com/cr.pdf",
  "municipalLicense": "https://example.com/ml.pdf",
  "numberOfBranches": 3,
  "mainBranchAddress": "King Fahd Road, Al Olaya",
  "mainBranchLocationUrl": "https://maps.google.com/...",
  "facebookUrl": "https://facebook.com/albait",
  "instagramUrl": "https://instagram.com/albait",
  "twitterUrl": "https://twitter.com/albait",
  "linkedinUrl": "https://linkedin.com/company/albait",
  "websiteUrl": "https://albait.com",
  "isActive": true,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

**Usage Example:**

```bash
curl -X GET http://localhost:3000/admin/facilities/456e7890-e89b-12d3-a456-426614174000 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Toggle Facility Active Status

**Endpoint:** `POST /admin/facilities/:id/toggle-active`

**Description:** Toggle the active status of a facility

**Response:**

```json
{
  "id": "456e7890-e89b-12d3-a456-426614174000",
  "name": "Al Bait Restaurant",
  "isActive": false,
  "updatedAt": "2024-01-15T12:00:00.000Z"
}
```

**Usage Example:**

```bash
curl -X POST http://localhost:3000/admin/facilities/456e7890-e89b-12d3-a456-426614174000/toggle-active \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🚨 Error Responses

### Common Error Codes

**400 Bad Request**

```json
{
  "statusCode": 400,
  "message": ["phone must be a string", "password must be a string"],
  "error": "Bad Request"
}
```

**401 Unauthorized**

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

**403 Forbidden**

```json
{
  "statusCode": 403,
  "message": "Access denied. Admin role required."
}
```

**404 Not Found**

```json
{
  "statusCode": 404,
  "message": "User not found"
}
```

**409 Conflict**

```json
{
  "statusCode": 409,
  "message": "Phone number already exists"
}
```

---

## 🔒 Security Notes

1. **JWT Token Required**: All endpoints (except login) require a valid JWT token
2. **Admin Role Only**: Only users with `ADMIN` role can access these endpoints
3. **Password Security**: Passwords are automatically hashed using bcrypt
4. **Input Validation**: All inputs are validated using class-validator
5. **Conflict Prevention**: System prevents duplicate phone numbers and commercial registration numbers

---

## 📝 User Roles

- **`ADMIN`**: System administrators with full access to all endpoints
- **`USER`**: Regular users with basic access
- **`OWNER`**: Facility owners with special privileges

---

## 🚀 Quick Start Examples

### 1. Login as Admin

```bash
curl -X POST http://localhost:3000/admin/login \
  -H "Content-Type: application/json" \
  -d '{"userName": "admin", "password": "admin123"}'
```

### 2. Create a New User

```bash
curl -X POST http://localhost:3000/admin/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "phone": "+1987654321",
    "password": "password123",
    "role": "owner"
  }'
```

### 3. Get User Statistics

```bash
curl -X GET http://localhost:3000/admin/users/statistics \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 4. List Facility Owners

```bash
curl -X GET "http://localhost:3000/admin/users?role=owner&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 5. Get Facility Statistics

```bash
curl -X GET http://localhost:3000/admin/facilities/statistics \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 6. List Active Facilities in Riyadh

```bash
curl -X GET "http://localhost:3000/admin/facilities?isActive=true&city=Riyadh&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 📞 Support

For technical support or questions about these endpoints, please refer to the main project documentation or contact the development team.
