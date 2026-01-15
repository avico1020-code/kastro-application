# הוראות הגדרה והרצה

## בעיה: Convex לא מחובר

הפרויקט שלך צריך להתחבר ל-Convex deployment: `https://hearty-basilisk-837.convex.cloud`

## פתרון:

### שלב 1: התחברות ל-Convex

פתח טרמינל (CMD או PowerShell) והרץ:

```cmd
cd "C:\Users\avico\Desktop\kastro application"
set PATH=%PATH%;C:\Users\avico\.bun\bin
bunx convex dev
```

**או ב-PowerShell:**

```powershell
cd "C:\Users\avico\Desktop\kastro application"
$env:Path += ";C:\Users\avico\.bun\bin"
bunx convex dev
```

**הטרמינל יפתח דפדפן** - התחבר עם חשבון Convex שלך.

### שלב 2: בחר deployment קיים

כאשר Convex שואל:
1. בחר **"Use existing project"**
2. בחר את הפרויקט: **hearty-basilisk-837**

Convex dev ייצור קובץ `convex.json` אוטומטית.

### שלב 3: השאר את Convex dev רץ

**חשוב:** השאר את הטרמינל פתוח - Convex dev צריך לרוץ כל הזמן.

### שלב 4: פתח טרמינל נוסף והרץ Next.js

בטרמינל חדש:

```cmd
cd "C:\Users\avico\Desktop\kastro application"
set PATH=%PATH%;C:\Users\avico\.bun\bin
bun run dev
```

**או ב-PowerShell:**

```powershell
cd "C:\Users\avico\Desktop\kastro application"
$env:Path += ";C:\Users\avico\.bun\bin"
bun run dev
```

### שלב 5: פתח האפליקציה

לך ל- http://localhost:3000

---

## קבצי batch להרצה מהירה

אחרי שהתחברת ל-Convex פעם אחת, תוכל להשתמש בקבצי batch:

**טרמינל 1:** לחץ פעמיים על `start-convex.bat`
**טרמינל 2:** לחץ פעמיים על `start-dev.bat`

---

## שגיאות נפוצות

### "Could not find public function for 'projects:getUserProjects'"

**פתרון:** Convex dev לא רץ או לא טען את הפונקציות.
- ודא ש-Convex dev רץ בטרמינל נפרד
- רענן את הדפדפן

### "Failed to authenticate"

**פתרון:** אין auth מוגדר (זה OK).
- האפליקציה תעבוד בלי auth
- כל המשתמשים יראו את אותם פרויקטים

### "bun is not recognized"

**פתרון:** PATH לא מוגדר.
- השתמש בקבצי batch: `start-convex.bat` ו-`start-dev.bat`
- או הוסף את bun ל-PATH המערכת

---

## הוספת Clerk Authentication (אופציונלי)

אם תרצה להוסיף auth מאוחר יותר:

1. קבל Clerk keys מ- https://dashboard.clerk.com
2. הוסף ל-`.env.local`:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   ```
3. צור `convex/auth.config.ts`:
   ```typescript
   export default {
     providers: [
       {
         domain: "https://your-clerk-domain.clerk.accounts.dev",
         applicationID: "convex",
       },
     ],
   };
   ```
4. הגדר JWT Template ב-Clerk Dashboard (בחר "Convex")