# Markipedia: Submission Guide

This guide provides instructions for setting up and running the Markipedia project for submission or evaluation purposes.

## 1. Backend Setup

1.  **Navigate to the server directory:**
    ```bash
    cd server
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables:**
    *   Create a `.env` file by copying `.env.example`.
    *   Update the `.env` file with your specific configuration:
        *   `PORT`: The port for the server (e.g., 5000).
        *   `MONGO_URI`: Your MongoDB connection string.
        *   `JWT_SECRET`: A secure 256-bit hash for JWT.
        *   `JWT_EXPIRES_IN`: Token expiration duration (e.g., `7d`).

4.  **Set up OAuth Clients:**
    *   **Google:**
        *   Follow the [Google OAuth Guide](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid).
        *   Set the callback URL to `/api/auth/google/callback`.
        *   Add the `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to your `.env` file.
    *   **GitHub:**
        *   Follow the [GitHub OAuth Guide](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authenticating-to-the-rest-api-with-an-oauth-app).
        *   Set the callback URL to `/api/auth/github/callback`.
        *   Add the `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` to your `.env` file.

5.  **Start the backend server:**
    ```bash
    npm run dev
    ```

## 2. Frontend Setup

1.  **Navigate to the client directory:**
    ```bash
    cd client
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Start the frontend server:**
    ```bash
    npm run dev
    ```

## 3. Database Setup

To restore the database from the backup provided, execute the following command from the **root directory of the submission folder**:

```bash
mongorestore --db markipedia ./db-backup/markipedia
```

