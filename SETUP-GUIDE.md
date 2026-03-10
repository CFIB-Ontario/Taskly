# Taskly — Setup Guide (No Coding Required!)

You'll upload files through GitHub's website, then connect to Vercel and Firebase. That's it!

---

## STEP 1 — Create a GitHub Account (skip if you have one)

1. Go to **https://github.com**
2. Click **Sign Up**
3. Follow the steps (email, password, username)
4. Verify your email

---

## STEP 2 — Create a New Repository

1. Once logged into GitHub, click the **+** button (top-right corner)
2. Click **"New repository"**
3. Type a name: **taskly**
4. Leave it set to **Public**
5. ✅ Check the box that says **"Add a README file"**
6. Click the green **"Create repository"** button

---

## STEP 3 — Upload All the Project Files

1. You should now be on your new repository page
2. Click the **"Add file"** button (it's above the file list)
3. Click **"Upload files"**
4. Now open your **project folder** on your computer
5. **Select ALL files and folders** inside the project folder:
   - `src/` folder
   - `public/` folder
   - `index.html`
   - `package.json`
   - `tsconfig.json`
   - `tsconfig.app.json`
   - `tsconfig.node.json`
   - `vite.config.ts`
   - `postcss.config.js`
   - `eslint.config.js`
   - `.gitignore`
   - `.env.example`
   - Any other files you see
6. **Drag them all** into the upload area on GitHub
7. Wait for them all to upload (you'll see the file names appear)
8. Scroll down and click the green **"Commit changes"** button
9. ✅ Done! Your code is now on GitHub!

> **⚠️ IMPORTANT:** Do NOT upload `node_modules/` folder or `.env` file. 
> The `node_modules` folder is huge and not needed — Vercel will install those automatically.

---

## STEP 4 — Create a Firebase Project (for syncing)

This is what makes your tasks sync between your phone and computer.

1. Go to **https://console.firebase.google.com**
2. Sign in with your **Google account**
3. Click **"Create a project"** (or "Add project")
4. Type a project name: **taskly**
5. Click **Continue**
6. You can turn OFF Google Analytics (you don't need it)
7. Click **"Create project"**
8. Wait for it to finish, then click **Continue**

---

## STEP 5 — Turn on the Database

1. In your Firebase project, look at the **left sidebar**
2. Click **"Build"** to expand it
3. Click **"Firestore Database"**
4. Click the **"Create database"** button
5. Select a location (pick the one closest to you)
6. Select **"Start in test mode"** ← important!
7. Click **"Create"**
8. ✅ Your database is ready!

---

## STEP 6 — Get Your Firebase Config Values

1. In Firebase, click the **⚙️ gear icon** (top of left sidebar, next to "Project Overview")
2. Click **"Project settings"**
3. Scroll down to the **"Your apps"** section
4. Click the **</>** icon (it looks like this: `</>`) to add a Web App
5. Type a nickname: **taskly-web**
6. Click **"Register app"**
7. You'll see a code block. Find these values and **copy them somewhere** (like a notepad):
   ```
   apiKey: "AIza..."
   authDomain: "taskly-xxxxx.firebaseapp.com"
   projectId: "taskly-xxxxx"
   storageBucket: "taskly-xxxxx.firebasestorage.app"
   messagingSenderId: "123456789"
   appId: "1:123456789:web:abc123"
   ```
8. You'll need these in the next step!

---

## STEP 7 — Deploy on Vercel

1. Go to **https://vercel.com**
2. Click **"Sign Up"**
3. Choose **"Continue with GitHub"** ← this is important!
4. Authorize Vercel to access your GitHub
5. Once logged in, click **"Add New..."** → **"Project"**
6. You'll see your GitHub repositories listed
7. Find **taskly** and click **"Import"**

---

## STEP 8 — Add Firebase Config to Vercel

Before clicking Deploy, you need to add your Firebase config:

1. On the project setup page, look for **"Environment Variables"**
2. Add these **one at a time** (name on the left, value on the right):

   | Name (type this exactly) | Value (paste from Firebase) |
   |---|---|
   | `VITE_FIREBASE_API_KEY` | Your apiKey value |
   | `VITE_FIREBASE_AUTH_DOMAIN` | Your authDomain value |
   | `VITE_FIREBASE_PROJECT_ID` | Your projectId value |
   | `VITE_FIREBASE_STORAGE_BUCKET` | Your storageBucket value |
   | `VITE_FIREBASE_MESSAGING_SENDER_ID` | Your messagingSenderId value |
   | `VITE_FIREBASE_APP_ID` | Your appId value |

3. For each one: type the name, paste the value, click **"Add"**
4. Once all 6 are added, click the big **"Deploy"** button
5. Wait 1-2 minutes for it to build
6. 🎉 **You'll get a URL like `taskly-abc123.vercel.app`** — that's your live app!

---

## STEP 9 — Test It!

1. Open your Vercel URL on your **computer** browser
2. Open the same URL on your **phone** browser
3. Look at the **top-right corner** — you should see a **green dot** 🟢
4. **Add a task on your computer** → it appears on your phone!
5. **Add a task on your phone** → it appears on your computer!

> **Green dot** 🟢 = Connected & syncing
> **Yellow dot** 🟡 = Saving...
> **Red dot** 🔴 = Not connected (check your internet)

---

## STEP 10 — Add to Your Phone's Home Screen (Optional)

### iPhone:
1. Open your app URL in **Safari**
2. Tap the **Share button** (square with arrow)
3. Scroll down and tap **"Add to Home Screen"**
4. Tap **"Add"**

### Android:
1. Open your app URL in **Chrome**
2. Tap the **three dots** (top right)
3. Tap **"Add to Home Screen"**
4. Tap **"Add"**

Now it looks and feels like a real app on your phone! 📱

---

## Troubleshooting

### "Red dot — not syncing"
- Make sure you added all 6 environment variables in Vercel (Step 8)
- Make sure you spelled the variable names exactly right (they start with `VITE_`)
- Try redeploying: Vercel Dashboard → your project → Deployments → Redeploy

### "The page is blank"
- Go to Vercel Dashboard → your project → check if the build succeeded
- If it failed, click on the deployment to see the error log

### "I uploaded wrong files"
- Go to your GitHub repository
- You can delete files: click the file → click the trash icon → commit
- Or upload again: Add file → Upload files → drag new files → commit

### "I want to make changes later"
- Just go to your GitHub repository
- Upload new/updated files (same as Step 3)
- Vercel will **automatically redeploy** whenever you upload to GitHub!

---

## That's It! 🎉

Your task list app is live and syncing between all your devices.
No coding. No terminal. No commands. Just uploading files and clicking buttons!
