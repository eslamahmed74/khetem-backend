# Facility Module

This module provides CRUD operations for managing facilities in the system.

## Entity Fields

The Facility entity includes the following fields:

- `id` (UUID) - Primary key
- `name` (string) - Facility name
- `commercialRegistrationNumber` (string) - Unique commercial registration number
- `classification` (string) - Facility classification
- `city` (string) - City where facility is located
- `neighborhood` (string) - Neighborhood where facility is located
- `numberOfEmployees` (number) - Number of employees
- `creationYear` (number) - Year the facility was created
- `logo` (string, optional) - Logo URL or path
- `commercialRegister` (string, optional) - Commercial register document
- `municipalLicense` (string, optional) - Municipal license document
- `numberOfBranches` (number) - Number of branches (default: 1)
- `mainBranchAddress` (string, optional) - Main branch address
- `mainBranchLocationUrl` (string, optional) - Main branch location URL (Google Maps, etc.)
- `facebookUrl` (string, optional) - Facebook page URL
- `instagramUrl` (string, optional) - Instagram profile URL
- `twitterUrl` (string, optional) - Twitter profile URL
- `linkedinUrl` (string, optional) - LinkedIn company page URL
- `websiteUrl` (string, optional) - Company website URL
- `isActive` (boolean) - Whether the facility is active
- `userId` (UUID) - ID of the user who owns the facility
- `user` (User) - User relationship
- `createdAt` (timestamp) - Creation timestamp
- `updatedAt` (timestamp) - Last update timestamp

## API Endpoints

All endpoints require JWT authentication.

### Create Facility

- **POST** `/facilities`
- **Body**: `CreateFacilityDto`
- **Response**: Created facility with user relationship

### Get All Facilities

- **GET** `/facilities`
- **Response**: Array of all facilities with user relationships

### Get Facilities by User ID

- **GET** `/facilities/user/:userId`
- **Response**: Array of facilities belonging to the specified user

### Get Single Facility

- **GET** `/facilities/:id`
- **Response**: Single facility with user relationship

### Update Facility

- **PATCH** `/facilities/:id`
- **Body**: `UpdateFacilityDto` (partial)
- **Response**: Updated facility

### Toggle Facility Active Status

- **PATCH** `/facilities/:id/toggle-active`
- **Response**: Facility with toggled active status

### Delete Facility

- **DELETE** `/facilities/:id`
- **Response**: No content (204)

### Create Facility with Files

- **POST** `/facilities/with-files`
- **Body**: `CreateFacilityWithFilesDto` + `files` (multipart/form-data)
- **Files**: Up to 3 files (logo, commercialRegister, municipalLicense)
- **Response**: Created facility with file URLs

### Update Facility with Files

- **PATCH** `/facilities/:id/with-files`
- **Body**: `UpdateFacilityWithFilesDto` + `files` (multipart/form-data)
- **Files**: Up to 3 files (logo, commercialRegister, municipalLicense)
- **Response**: Updated facility with new file URLs

### Upload Logo

- **POST** `/facilities/:id/upload-logo`
- **Body**: `logo` file (multipart/form-data)
- **File Types**: image/jpeg, image/png
- **Response**: Updated facility with new logo URL

### Upload Commercial Register

- **POST** `/facilities/:id/upload-commercial-register`
- **Body**: `commercialRegister` file (multipart/form-data)
- **File Types**: application/pdf, image/jpeg, image/png
- **Response**: Updated facility with new commercial register URL

### Upload Municipal License

- **POST** `/facilities/:id/upload-municipal-license`
- **Body**: `municipalLicense` file (multipart/form-data)
- **File Types**: application/pdf, image/jpeg, image/png
- **Response**: Updated facility with new municipal license URL

## Validation Rules

- `name`: Required, 1-255 characters
- `commercialRegistrationNumber`: Required, 1-255 characters, must be unique
- `classification`: Required, 1-255 characters
- `city`: Required, 1-255 characters
- `neighborhood`: Required, 1-255 characters
- `numberOfEmployees`: Required, minimum 1
- `creationYear`: Required, between 1900 and current year
- `logo`: Optional, 1-500 characters
- `commercialRegister`: Optional, 1-500 characters
- `municipalLicense`: Optional, 1-500 characters
- `numberOfBranches`: Optional, minimum 1 (defaults to 1)
- `mainBranchAddress`: Optional, 1-500 characters
- `mainBranchLocationUrl`: Optional, must be a valid URL
- `facebookUrl`: Optional, must be a valid URL
- `instagramUrl`: Optional, must be a valid URL
- `twitterUrl`: Optional, must be a valid URL
- `linkedinUrl`: Optional, must be a valid URL
- `websiteUrl`: Optional, must be a valid URL
- `userId`: Required, valid UUID
- `isActive`: Optional, boolean (defaults to true)

## File Upload Rules

- **File Size Limit**: 5MB per file
- **Logo**: image/jpeg, image/png
- **Commercial Register**: application/pdf, image/jpeg, image/png
- **Municipal License**: application/pdf, image/jpeg, image/png
- **Storage**: Files are stored in Supabase Storage under `khetem` bucket
- **Organization**: Files are organized in folders: `facilities/logos`, `facilities/commercial-registers`, `facilities/municipal-licenses`
- **Cleanup**: Old files are automatically deleted when new ones are uploaded

## Business Logic

- Commercial registration numbers must be unique across all facilities
- Each facility must be assigned to a user
- Facilities can be toggled between active and inactive states
- All timestamps are automatically managed by TypeORM
- File URLs are stored in the database and point to Supabase Storage
- Old files are automatically cleaned up when new files are uploaded
- Number of branches defaults to 1 if not specified
- All URL fields are validated to ensure they are properly formatted URLs
- Social media links are optional and can be added/updated independently

## Example Usage

### Creating a Facility with New Properties

```json
{
  "name": "Al-Rajhi Restaurant",
  "commercialRegistrationNumber": "CR123456789",
  "classification": "Restaurant",
  "city": "Riyadh",
  "neighborhood": "Al-Malaz",
  "numberOfEmployees": 25,
  "creationYear": 2020,
  "numberOfBranches": 3,
  "mainBranchAddress": "King Fahd Road, Al-Malaz, Riyadh 12345",
  "mainBranchLocationUrl": "https://maps.google.com/...",
  "facebookUrl": "https://facebook.com/alrajhirestaurant",
  "instagramUrl": "https://instagram.com/alrajhirestaurant",
  "websiteUrl": "https://alrajhirestaurant.com",
  "userId": "user-uuid-here"
}
```

### Updating Social Media Links

```json
{
  "facebookUrl": "https://facebook.com/newpage",
  "instagramUrl": "https://instagram.com/newhandle",
  "twitterUrl": "https://twitter.com/newhandle"
}
```
