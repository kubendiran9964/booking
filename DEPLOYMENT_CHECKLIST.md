# PythonAnywhere Deployment Checklist ✅

## Quick Setup Guide

### 📦 Files Ready for Upload
Your deployment package `bharatyatra-deployment.zip` contains:
- ✅ `flask_app.py` (Flask server)
- ✅ `requirements.txt` (Python dependencies)
- ✅ `out/` directory (Your built Next.js app)
- ✅ `PYTHONANYWHERE_DEPLOYMENT.md` (Detailed guide)

### 🚀 Step-by-Step Deployment

#### 1. **Login to PythonAnywhere**
   - Go to https://www.pythonanywhere.com
   - Sign in to your account

#### 2. **Upload Files**
   - Go to **Files** tab in dashboard
   - Navigate to your home directory (`/home/yourusername/`)
   - Create a new folder called `bharatyatra`
   - Upload and extract `bharatyatra-deployment.zip` into this folder
   
   **OR manually upload:**
   - `flask_app.py`
   - `requirements.txt`  
   - `out/` folder (entire directory)

#### 3. **Install Python Dependencies**
   - Open **Bash Console** (Tasks → Consoles → Bash)
   - Run these commands:
   ```bash
   cd bharatyatra
   pip3.10 install --user -r requirements.txt
   ```

#### 4. **Create Web App**
   - Go to **Web** tab
   - Click **"Add a new web app"**
   - Choose **"Manual configuration"**
   - Select **"Python 3.10"**

#### 5. **Configure WSGI File**
   - In Web tab, click on **WSGI configuration file**
   - Replace ALL content with:
   ```python
   import sys
   import os

   # Replace 'yourusername' with your actual PythonAnywhere username
   path = '/home/yourusername/bharatyatra'
   if path not in sys.path:
       sys.path.insert(0, path)

   from flask_app import app as application

   if __name__ == "__main__":
       application.run()
   ```
   ⚠️ **IMPORTANT:** Replace `yourusername` with your actual username!

#### 6. **Set Working Directory**
   - In Web tab, find **"Code"** section
   - Set **"Working directory"** to: `/home/yourusername/bharatyatra`
   - (Replace `yourusername` with your actual username)

#### 7. **Configure Static Files** (Optional but recommended)
   - In Web tab, find **"Static files"** section
   - Add a new static file mapping:
     - **URL:** `/static/`
     - **Directory:** `/home/yourusername/bharatyatra/out/`

#### 8. **Deploy!**
   - Click the big green **"Reload"** button
   - Click on your domain link (e.g., `yourusername.pythonanywhere.com`)
   - Your BharatYatra app should be live! 🎉

### 🔍 Troubleshooting

**If you see errors:**
1. **Check Error Logs**
   - Web tab → **"Log files"** → Click **"Error log"**

2. **Common Issues:**
   - ❌ **404 Error:** Check file paths in WSGI configuration
   - ❌ **500 Error:** Check error logs, verify username in paths
   - ❌ **CSS not loading:** Verify static files configuration

3. **Verify File Structure:**
   ```
   /home/yourusername/bharatyatra/
   ├── flask_app.py
   ├── requirements.txt
   └── out/
       ├── index.html
       ├── _next/
       └── ... (other files)
   ```

### 🎯 Expected Result

Your travel booking app will be live at:
`https://yourusername.pythonanywhere.com`

**Features that will work:**
✅ Travel search and booking interface
✅ User registration/login (client-side)
✅ Booking management
✅ Ticket downloads
✅ Responsive design
✅ All UI components

**Limitations (due to static deployment):**
❌ No real-time updates
❌ No server-side database
❌ Data stored in browser only

### 📞 Need Help?

1. Read the detailed guide: `PYTHONANYWHERE_DEPLOYMENT.md`
2. Check PythonAnywhere help docs
3. Review error logs in dashboard
4. Ensure all file paths use your correct username

### 🔄 Updating Your App

When you make changes:
1. Run `npm run build` locally
2. Re-upload the `out/` folder
3. Click **"Reload"** in PythonAnywhere Web tab

---
**Your BharatYatra travel booking app is ready for deployment!** 🚀
