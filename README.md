
# File Uploader

A full-stack file management application built with Node.js, Express, PostgreSQL, Prisma ORM, and Supabase Storage.

## Features

- User registration and login
- Password hashing with bcrypt
- Session-based authentication using Passport.js
- Upload files to Supabase Storage
- Download uploaded files
- View file details
- Delete files
- Create and manage folders
- Organize files into folders
- Private cloud storage
- File type validation
- 10 MB file size limit

## Technologies Used

- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- Supabase Storage
- EJS
- Passport.js
- Multer
- HTML and CSS

## Installation

1. Clone the repository:

   ```bash
   git clone YOUR_GITHUB_REPOSITORY_URL
   ```

2. Navigate into the project:

   ```bash
   cd file-uploader
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file and configure:

   ```env
   DATABASE_URL="your_database_url"
   SESSION_SECRET="your_session_secret"
   SUPABASE_URL="your_supabase_project_url"
   SUPABASE_SECRET_KEY="your_supabase_secret_key"
   PORT=3000
   ```

5. Set up your PostgreSQL database and run Prisma migrations.

6. Create a private Supabase Storage bucket named `user-files`.

7. Start the development server:

   ```bash
   npm run dev
   ```

8. Open:

   http://localhost:3000

## Security

- Passwords are hashed before storage.
- Files are stored in a private Supabase bucket.
- Users can access only their own files.
- Supabase secret keys must remain private.
- Never commit your `.env` file.

## Author

Hiba Fathima
