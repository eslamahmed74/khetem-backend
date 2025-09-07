# Supabase Setup Guide

This guide will help you set up Supabase for file uploads in the Facility module.

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in to your account
3. Create a new project
4. Wait for the project to be ready

## 2. Get Your Credentials

1. Go to your project dashboard
2. Navigate to **Settings** > **API**
3. Copy your:
   - **Project URL** (SUPABASE_URL)
   - **anon public** key (SUPABASE_ANON_KEY)

## 3. Create Storage Bucket

1. Go to **Storage** in your Supabase dashboard
2. Click **New bucket**
3. Name it: `khetem`
4. Make it **Public** (so files can be accessed via URLs)
5. Click **Create bucket**

## 4. Set Up Environment Variables

Add these to your `.env` file:

```env
SUPABASE_URL=your-project-url-here
SUPABASE_ANON_KEY=your-anon-key-here
```

## 5. Storage Structure

The files will be organized as follows:

```
khetem/
├── facilities/
│   ├── logos/
│   │   └── [timestamp]-[random].jpg
│   ├── commercial-registers/
│   │   └── [timestamp]-[random].pdf
│   └── municipal-licenses/
│       └── [timestamp]-[random].pdf
```

## 6. Bucket Policies (Optional)

For better security, you can set up Row Level Security (RLS) policies:

1. Go to **Storage** > **Policies**
2. Create policies for the `khetem` bucket
3. Example policy for public access (recommended for this application):

```sql
-- Allow public read access
CREATE POLICY "Public read access" ON storage.objects
FOR SELECT USING (bucket_id = 'khetem');

-- Allow public upload (for anon key usage)
CREATE POLICY "Public upload access" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'khetem');

-- Allow public update
CREATE POLICY "Public update access" ON storage.objects
FOR UPDATE USING (bucket_id = 'khetem');

-- Allow public delete
CREATE POLICY "Public delete access" ON storage.objects
FOR DELETE USING (bucket_id = 'khetem');
```

**Alternative: Authenticated-only policies (requires user authentication)**

```sql
-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'khetem'
  AND auth.role() = 'authenticated'
);

-- Allow users to update their own files
CREATE POLICY "Users can update own files" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'khetem'
  AND auth.role() = 'authenticated'
);

-- Allow users to delete their own files
CREATE POLICY "Users can delete own files" ON storage.objects
FOR DELETE USING (
  bucket_id = 'khetem'
  AND auth.role() = 'authenticated'
);
```

## 7. Test the Setup

You can test the file upload functionality using the following endpoints:

- `POST /facilities/with-files` - Create facility with files
- `POST /facilities/:id/upload-logo` - Upload logo
- `POST /facilities/:id/upload-commercial-register` - Upload commercial register
- `POST /facilities/:id/upload-municipal-license` - Upload municipal license

## 8. File Access

Once uploaded, files can be accessed via their public URLs, which will be returned in the API responses and stored in the database.

Example URL format:

```
https://[your-project].supabase.co/storage/v1/object/public/khetem/facilities/logos/1234567890-abc123.jpg
```
