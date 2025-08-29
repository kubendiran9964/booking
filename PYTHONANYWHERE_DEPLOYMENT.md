# PythonAnywhere Deployment Guide

## Overview

This guide will help you deploy your Next.js travel booking application to PythonAnywhere as a static site served by Flask.

## Prerequisites

1. A PythonAnywhere account (free or paid)
2. Node.js and npm installed locally for building
3. Basic familiarity with PythonAnywhere dashboard

## Step 1: Build Your Application Locally

### On Windows:
```bash
# Run the build script
./build.bat
```

### On Linux/Mac:
```bash
# Make the script executable
chmod +x build.sh

# Run the build script
./build.sh
```

### Manual Build (if scripts don't work):
```bash
# Install dependencies
npm install

# Build the static site
npm run build
```

After building, you should see an `out` directory with your static site.

## Step 2: Upload Files to PythonAnywhere

1. **Login to PythonAnywhere Dashboard**
   - Go to https://www.pythonanywhere.com
   - Login to your account

2. **Upload Files**
   - Go to "Files" in your dashboard
   - Navigate to your home directory
   - Create a new folder called `bharatyatra` (or any name you prefer)
   - Upload the following files to this folder:
     - `flask_app.py`
     - `requirements.txt`
     - The entire `out` directory (with all its contents)

   **Important:** Make sure the `out` directory structure is preserved when uploading.

## Step 3: Install Python Dependencies

1. **Open a Bash Console**
   - In PythonAnywhere dashboard, click "Tasks" → "Consoles"
   - Start a new Bash console

2. **Navigate to Your Project**
   ```bash
   cd bharatyatra  # or whatever you named your folder
   ```

3. **Install Requirements**
   ```bash
   pip3.10 install --user -r requirements.txt
   ```

## Step 4: Configure Web App

1. **Create New Web App**
   - In dashboard, go to "Web" tab
   - Click "Add a new web app"
   - Choose "Manual configuration"
   - Select "Python 3.10"

2. **Configure WSGI File**
   - In the "Code" section, click on the WSGI configuration file link
   - Replace the contents with:

   ```python
   import sys
   import os

   # Add your project directory to sys.path
   path = '/home/yourusername/bharatyatra'  # Replace with your username
   if path not in sys.path:
       sys.path.insert(0, path)

   from flask_app import app as application

   if __name__ == "__main__":
       application.run()
   ```

   **Important:** Replace `yourusername` with your actual PythonAnywhere username.

3. **Set Working Directory**
   - In the "Code" section, set the "Working directory" to:
     ```
     /home/yourusername/bharatyatra
     ```

4. **Configure Static Files** (Optional but recommended)
   - In the "Static files" section, add:
     - URL: `/static/`
     - Directory: `/home/yourusername/bharatyatra/out/`

## Step 5: Deploy

1. **Reload Web App**
   - Click the green "Reload" button in the Web tab

2. **Test Your Application**
   - Click on your domain link (e.g., `yourusername.pythonanywhere.com`)
   - Your travel booking app should now be live!

## Troubleshooting

### Common Issues:

1. **404 Errors**
   - Check that the `out` directory was uploaded correctly
   - Verify the working directory path in WSGI configuration

2. **500 Internal Server Error**
   - Check the error logs in the Web tab
   - Ensure all file paths are correct in the WSGI configuration

3. **CSS/JS Not Loading**
   - Verify that the static files configuration is correct
   - Check that the `_next` directory is present in the `out` folder

### Checking Logs:
- In the Web tab, click on "Log files" to see error details
- Check both access and error logs

## Updating Your Application

When you make changes to your code:

1. **Rebuild Locally**
   ```bash
   npm run build
   ```

2. **Re-upload the `out` Directory**
   - Replace the old `out` directory on PythonAnywhere with the new one

3. **Reload Web App**
   - Click "Reload" in the Web tab

## Features Available in This Deployment

✅ **Working Features:**
- Travel booking interface
- Search and filtering
- User authentication (client-side)
- Booking management
- Responsive design
- Download tickets

❌ **Limitations:**
- No real-time features (Socket.IO)
- No server-side API endpoints
- No database persistence (data stored in browser)
- No email notifications

## Upgrading to Full Node.js (Advanced)

If you need server-side features, consider:
1. Upgrading to a paid PythonAnywhere account with more resources
2. Using alternative hosting like Vercel, Netlify, or Heroku
3. Setting up a VPS with Node.js support

## Support

If you encounter issues:
1. Check PythonAnywhere's help documentation
2. Review the error logs in your dashboard
3. Ensure all file paths are correct
4. Verify that the `out` directory contains all necessary files

Your BharatYatra travel booking application should now be successfully deployed on PythonAnywhere!
