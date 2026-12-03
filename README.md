# Student Mark Management System

A beginner-friendly full-stack mini project using Java 17, Spring Boot, Spring Data JPA, **H2 Database (no MySQL)**, HTML, Bootstrap and JavaScript.

## Features
- Admin login (username: `admin`, password: `admin123`)
- Professional single-page dashboard with Add, View, Update, Delete and Reports action cards
- Each operation opens in an in-page workspace window; the dashboard stays in the background
- Dashboard with total records, average marks, distinctions and pass rate
- Threshold, subject-wise and top-N reports
- Validation: name and subject required; marks must be 0–100; exam date required
- Search, grade filter and CSV export on View Records
- H2 file database: records remain saved after restarting the application

## Requirements  
- JDK 17 or later
- Eclipse IDE with Spring Tools
- Internet connection for the first Maven dependency download and Bootstrap CDN

## Import into Eclipse
1. Extract the ZIP file.
2. Open Eclipse.
3. Select **File → Import → Maven → Existing Maven Projects**.
4. Browse to the extracted `StudentMarkManagementSystem` folder.
5. Select `pom.xml` and click **Finish**.
6. If required, right-click the project → **Maven → Update Project**.

## Run the project
1. Open `StudentMarkManagementApplication.java`.
2. Right-click → **Run As → Spring Boot App**.
3. Wait until the Console shows that the application has started on port 8080.
4. Open `http://localhost:8080/` in Chrome.
5. Login using:
   - Username: `admin`
   - Password: `admin123`

## Main dashboard
Open `http://localhost:8080/`. The main page displays the Dashboard and all operation cards. Click Add Records, View Records, Update Records, Delete Records or Reports to open the selected workspace in a popup window on the same page. The sidebar has been removed. You can close the workspace to return to the dashboard.

## H2 database
The project uses a local file-based H2 database. No MySQL installation, Workbench, database creation or password configuration is required.

H2 Console: `http://localhost:8080/h2-console`

After login to the H2 console, use:
- JDBC URL: `jdbc:h2:file:./data/studentmarks`
- User Name: `sa`
- Password: leave blank

The `StudentMarks` table is created automatically by Spring Boot.

## REST API endpoints

| Operation | Method | URL |
|---|---|---|
| Add mark | POST | `/api/v1/marks` |
| View all | GET | `/api/v1/marks` |
| View by ID | GET | `/api/v1/marks/{studentId}` |
| Update | PUT | `/api/v1/marks/{studentId}` |
| Delete | DELETE | `/api/v1/marks/{studentId}` |
| Threshold report | GET | `/api/v1/marks/reports/threshold?minMarks=60` |
| Subject report | GET | `/api/v1/marks/reports/subject?subject=Java` |
| Top scorers | GET | `/api/v1/marks/reports/top?limit=5` |

Example JSON:
```json
{
  "studentName": "Asha Kumar",
  "subject": "Java",
  "marks": 86,
  "examDate": "2026-11-20"
}
```

## Before lab evaluation
1. Add two or three student records.
2. Open View Records and confirm they appear.
3. Open Update Records and update one student's marks.
4. Open Delete Records and delete a test record.
5. Open Reports and test threshold, subject and top-scorer reports.

## 🚀 Live Demo

**Click here to access the application:**

[Student Mark Management System - Live Demo](https://genuine-dream-production-da2b590c.up.railway.app/)

## Project Output Screenshots

### 1. Dashboard   
![Dashboard](Screenshots/Dashboard.png)

### 2. Add Student Records
![Add Student Records](Screenshots/Add.png)

### 3. View Student Records
![View Student Records](Screenshots/Student%20Records.png)

### 4. Update Student Records
![Update Student Records](Screenshots/Update.png)

### 5. Delete Student Records
![Delete Student Records](Screenshots/Delete.png)

### 6. Marks-Wise Report
![Marks-Wise Report](Screenshots/Marks-Wise-report.png)

### 7. Subject-Wise Report
![Subject-Wise Report](Screenshots/Subject-wise-report.png)

### 8. Top Scorers Report
![Top Scorers Report](Screenshots/Top-scores.png)
