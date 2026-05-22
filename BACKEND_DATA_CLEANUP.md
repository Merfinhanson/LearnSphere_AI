# Backend Data Cleanup Guide

## Overview
This guide explains how to clear all data stored in the backend database for Evalora AI.

---

## ⚠️ WARNING
**Clearing backend data is PERMANENT and CANNOT be undone.**
- All evaluations will be deleted
- All student results will be deleted
- All user data will be deleted
- All uploaded files will be deleted

**Only do this if you want to start fresh!**

---

## 🗑️ Methods to Clear Backend Data

### Method 1: Using MongoDB Compass (GUI - Easiest)

1. **Open MongoDB Compass**
   - Download from: https://www.mongodb.com/products/compass
   - Or use MongoDB Atlas web interface

2. **Connect to your database**
   - Connection string: `mongodb://localhost:27017` (local)
   - Or your MongoDB Atlas connection string

3. **Select the database**
   - Find your Evalora database (usually `evalora-ai` or similar)

4. **Delete collections**
   - Right-click each collection
   - Select "Drop Collection"
   - Collections to delete:
     - `evaluations`
     - `results`
     - `users`
     - `students`
     - `teachers`
     - `plagiarism_checks`
     - Any other data collections

5. **Confirm deletion**
   - Click "Drop" to confirm

---

### Method 2: Using MongoDB Shell (CLI)

1. **Connect to MongoDB**
   ```bash
   mongosh
   # or
   mongo
   ```

2. **Select your database**
   ```javascript
   use evalora-ai
   ```

3. **Drop all collections**
   ```javascript
   // Drop specific collections
   db.evaluations.deleteMany({})
   db.results.deleteMany({})
   db.users.deleteMany({})
   db.students.deleteMany({})
   db.teachers.deleteMany({})
   db.plagiarism_checks.deleteMany({})

   // Or drop entire database
   db.dropDatabase()
   ```

4. **Verify deletion**
   ```javascript
   show collections
   ```

---

### Method 3: Using Backend API (If Available)

If your backend has a cleanup endpoint:

```bash
# Clear all data
curl -X POST http://localhost:5001/api/admin/clear-all-data \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json"

# Clear specific collection
curl -X POST http://localhost:5001/api/admin/clear-collection \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"collection": "evaluations"}'
```

---

### Method 4: Using Backend Code

Add this to your backend server file (e.g., `server.js`):

```javascript
// Add this route to your Express app
app.post('/api/admin/clear-all-data', async (req, res) => {
  try {
    // Clear all collections
    await db.collection('evaluations').deleteMany({});
    await db.collection('results').deleteMany({});
    await db.collection('users').deleteMany({});
    await db.collection('students').deleteMany({});
    await db.collection('teachers').deleteMany({});
    await db.collection('plagiarism_checks').deleteMany({});
    
    res.json({ success: true, message: 'All data cleared' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
```

Then call:
```bash
curl -X POST http://localhost:5001/api/admin/clear-all-data
```

---

## 🔄 After Clearing Data

### 1. Restart Backend Server
```bash
# Stop the server
Ctrl+C

# Restart
npm run dev
# or
npm start
```

### 2. Clear Frontend Cache
```
Ctrl+Shift+Delete (Windows/Linux)
Cmd+Shift+Delete (Mac)
```

### 3. Hard Refresh Browser
```
Ctrl+Shift+R (Windows/Linux)
Cmd+Shift+R (Mac)
```

### 4. Logout and Login Again
- Clear all local storage
- Login with fresh credentials

---

## 📋 Data Structure to Clear

### Collections in MongoDB

```
evalora-ai/
├── users/
│   ├── _id
│   ├── email
│   ├── password
│   ├── name
│   ├── role (teacher/student)
│   └── ...
├── evaluations/
│   ├── _id
│   ├── teacherId
│   ├── fileName
│   ├── uploadDate
│   └── ...
├── results/
│   ├── _id
│   ├── evaluationId
│   ├── studentId
│   ├── score
│   ├── feedback
│   └── ...
├── plagiarism_checks/
│   ├── _id
│   ├── evaluationId
│   ├── similarity
│   ├── report
│   └── ...
└── ...
```

---

## 🔍 Verify Data is Cleared

### Using MongoDB Compass
1. Open MongoDB Compass
2. Connect to database
3. Collections should be empty or gone

### Using MongoDB Shell
```javascript
use evalora-ai
db.evaluations.countDocuments()  // Should return 0
db.results.countDocuments()      // Should return 0
db.users.countDocuments()        // Should return 0
```

### Using Backend API
```bash
curl http://localhost:5001/api/admin/stats
# Should show 0 documents in each collection
```

---

## 🚀 Start Fresh

After clearing data:

1. **Create new test user**
   - Go to signup page
   - Create teacher account
   - Create student account

2. **Upload test evaluation**
   - Login as teacher
   - Upload a test PDF
   - Verify it processes

3. **Check results**
   - Login as student
   - View results
   - Verify data appears

---

## 🆘 Troubleshooting

### Can't Connect to MongoDB
- Verify MongoDB is running: `mongosh`
- Check connection string
- Verify firewall allows connection

### Permission Denied Error
- Check MongoDB user permissions
- Verify authentication credentials
- Try with admin user

### Collections Won't Delete
- Verify you're in correct database
- Check for active connections
- Try dropping entire database instead

### Data Still Appears After Clearing
- Clear browser cache (Ctrl+Shift+Delete)
- Hard refresh (Ctrl+Shift+R)
- Restart backend server
- Check if data is in different database

---

## 📝 Backup Before Clearing (Optional)

If you want to keep a backup:

```bash
# Export data to JSON
mongoexport --db evalora-ai --collection evaluations --out evaluations_backup.json
mongoexport --db evalora-ai --collection results --out results_backup.json
mongoexport --db evalora-ai --collection users --out users_backup.json

# Export entire database
mongodump --db evalora-ai --out ./backup
```

---

## ✅ Checklist

Before clearing data:
- [ ] Backup important data (if needed)
- [ ] Notify team members
- [ ] Stop any running processes
- [ ] Have MongoDB credentials ready
- [ ] Know which collections to delete

After clearing data:
- [ ] Verify all collections are empty
- [ ] Restart backend server
- [ ] Clear browser cache
- [ ] Hard refresh browser
- [ ] Test with fresh data

---

## 🎯 Quick Commands

```bash
# MongoDB Shell - Clear everything
mongosh
use evalora-ai
db.dropDatabase()
exit

# Restart backend
npm run dev

# Clear browser cache
# Windows/Linux: Ctrl+Shift+Delete
# Mac: Cmd+Shift+Delete

# Hard refresh
# Windows/Linux: Ctrl+Shift+R
# Mac: Cmd+Shift+R
```

---

## 📞 Support

If you encounter issues:
1. Check MongoDB is running
2. Verify connection string
3. Check user permissions
4. Review MongoDB logs
5. Try different method above

