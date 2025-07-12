# Push ReferralMe to Your GitHub Repository

## Step 1: Create GitHub Repository

1. Go to [github.com](https://github.com) and log in
2. Click the **"+"** icon → **"New repository"**
3. Repository name: `referralme` (or your preferred name)
4. Set to **Public** or **Private** as desired
5. **DO NOT** initialize with README, .gitignore, or license
6. Click **"Create repository"**

## Step 2: Get Your Repository URL

After creating, GitHub will show you commands. Copy your repository URL:
- HTTPS: `https://github.com/yourusername/referralme.git`
- SSH: `git@github.com:yourusername/referralme.git`

## Step 3: Run These Commands in Replit Shell

✅ **Already Done:** Repository initialized and files committed

**Now run these commands:**

```bash
# Add your GitHub repository as origin (replace with your actual repo URL)
git remote add origin https://github.com/yourusername/referralme.git

# Push to GitHub  
git push -u origin main
```

## Step 4: If Git Locks, Run These Commands Manually

Copy and paste these commands one by one in the Replit Shell:

```bash
# Remove any git locks
rm -f .git/index.lock .git/config.lock

# Set up git user (use your GitHub email/name)
git config user.email "your-email@example.com"
git config user.name "Your Name"

# Add all files
git add .

# Commit your code
git commit -m "Complete ReferralMe platform ready for deployment"

# Add your GitHub repository
git remote add origin https://github.com/yourusername/referralme.git

# Push to GitHub
git push -u origin main
```

**If you get "remote origin already exists" error:**
```bash
git remote remove origin
git remote add origin https://github.com/yourusername/referralme.git
git push -u origin main
```

## What Gets Pushed

Your clean project includes:
- ✅ Complete React application with Firebase
- ✅ All source code and components
- ✅ Package.json with dependencies
- ✅ Vite configuration
- ✅ Local build instructions
- ✅ Project documentation
- ❌ No unnecessary files (removed 15+ extra docs)
- ❌ No dist folder (build locally)
- ❌ No node_modules (auto-installed)

## After Pushing

1. **Repository will be live** on GitHub
2. **Clone locally** to build: `git clone your-repo-url`
3. **Follow LOCAL_BUILD_INSTRUCTIONS.md** to create dist folder
4. **Upload dist to Hostinger** for deployment

## Security Note

Your `.env` file is automatically ignored by git, so your Firebase keys stay private.