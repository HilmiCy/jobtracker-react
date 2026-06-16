# JobTracker - Personal ATS

JobTracker is a modern, lightweight, and responsive personal Applicant Tracking System (ATS) designed to help you organize your job search, track application statuses, schedule interviews, and monitor responses without the complexity of enterprise HR software.

![Dashboard Preview](./docs/dashboard-preview.png)
*(Screenshot: Dashboard view showing key metrics and upcoming interviews)*

## Features

- **Dashboard Metrics:** Get a bird's-eye view of total applications, active leads, interviews, accepted/rejected rates, and no-response metrics.
- **Kanban Board (Drag & Drop):** Easily move applications across different pipeline stages (Applied -> Screening -> Interview -> Offering).
  ![Kanban View](./docs/kanban-preview.png)
  *(Screenshot: Kanban Drag & Drop Board)*
- **Interactive Timeline:** A chronological history of every action taken on an application.
- **Interview Scheduler:** Built-in tool to schedule HR, User, Technical, or Final interviews with meeting links.
- **Smart "No Response" Detection:** Automatically flags applications that haven't had updates in 7, 14, or 30 days.
- **Export to Excel:** Download your entire application history as a beautifully formatted `.xlsx` file for offline analysis.
- **Multi-language Support (i18n):** Instantly switch between English and Bahasa Indonesia.
- **Impeccable Design System:** Minimalist, premium UI utilizing Tailwind CSS v4 and the beautiful "Plus Jakarta Sans" typography.

## Tech Stack

**Frontend:**
- React (Vite)
- TypeScript
- Tailwind CSS v4
- React Router DOM
- @hello-pangea/dnd (Drag and Drop)
- i18next (Internationalization)
- SweetAlert2 (Toasts & Modals)
- SheetJS (Excel Export)
- Lucide React (Icons)
- date-fns (Date formatting)

**Backend:**
- PHP Native (REST API)
- PDO (PHP Data Objects) for secure database queries
- MySQL

## ⚙️ Installation & Setup

This project is built using a monolithic structure. Follow these steps to run it locally (designed perfectly for environments like **Laragon** or XAMPP).

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/jobtracker.git
cd jobtracker
```

### 2. Database Setup
1. Ensure your MySQL server is running (e.g., via Laragon).
2. Create a database named `job_tracker` in phpMyAdmin or via CLI.
3. Import the database schema:
   ```bash
   mysql -u root job_tracker < database/job_tracker.sql
   ```
   *(Note: The project also includes an `init_db.php` script if manual initialization is preferred).*
4. If your MySQL setup uses a password (Laragon defaults to no password), update the credentials in `backend/config/database.php`.

### 3. Frontend Setup
Navigate to the `frontend` folder, install dependencies, and start the development server:
```bash
cd frontend
npm install
npm run dev
```

### 4. Backend API Access
The frontend is configured to hit the API at:
`http://localhost/jobtracker/backend/api`

*Make sure the project folder is placed inside your Laragon `www` (or XAMPP `htdocs`) directory so the PHP backend is served correctly.*

## 📸 Screenshots

*Placeholders for user-generated screenshots:*

- **Application Detail & Timeline**
  ![Application Detail](./docs/detail-preview.png)
  
- **Interview Schedule**
  ![Interview Schedule](./docs/interview-preview.png)

## License

This project is intended for personal use. Feel free to fork and modify it to suit your job hunting needs!
