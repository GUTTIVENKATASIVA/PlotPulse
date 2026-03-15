# PlotPulse - Premium Plot Management

PlotPulse is a premium residential plot availability management system. Built with Python (Flask) for the backend and pure HTML/CSS/JavaScript for the frontend, it features a real-time interactive plot grid with an elegant, modern UI.

## Features
- **Interactive Plot Grid:** Visitors can view real-time availability of plots categorized by color (Available, Reserved, Sold, Not for Sale).
- **Public & Admin Portals:** Public users can view plot details without logging in. Administrators can log in to manage plot details.
- **Admin Dashboard:** Admins can dynamically update plot size, price, and status. Changes are reflected on the live site instantly without requiring a page refresh.
- **Premium Aesthetics:** Luxury real-estate styling featuring modern typography (`Poppins` and `Inter`), custom soft shadows, and dynamic CSS transitions.

## Prerequisites
- Python 3.7+ installed on your system.
- `pip` (Python Package Installer).

## Step-by-Step Setup Guide

Follow these instructions to run the application locally on your Windows machine.

### 1. Open the Project Directory
Open your terminal (PowerShell or Command Prompt) and navigate to the project directory:
```powershell
cd C:\Users\User\Desktop\PlotPulse
```

### 2. Create and Activate a Virtual Environment
It is recommended to run the app in a virtual environment to manage dependencies locally.
```powershell
python -m venv venv
.\venv\Scripts\activate
```

### 3. Install Dependencies
Install Flask, which is the only external Python dependency required for this project:
```powershell
pip install flask
```

### 4. Initialize the Database
The project uses SQLite for data storage. Run the initialization script to set up the database schema and seed it with 24 sample plots:
```powershell
python init_db.py
```
*Note: You only need to do this once. If you want to reset the database back to the default state, you can run this command again.*

### 5. Start the Server
Start the Flask application server:
```powershell
python app.py
```
You should see output indicating that the server is running on `http://127.0.0.1:5000`.

### 6. Access the Application
- **Public Site:** Open your web browser and navigate to [http://localhost:5000](http://localhost:5000) to view the live plot grid.
- **Admin Portal:** Navigate to [http://localhost:5000/login](http://localhost:5000/login) (or click "Admin Access" in the top right nav).
    - **Username:** `admin`
    - **Password:** `password123`

Once logged in, you can modify plot statuses. After saving a change, switch tabs to the live site to see the plot grid update automatically!

### 7. Turn Off the Project
To stop the application when you are finished:
1. Go to the terminal where the server is running.
2. Press `CTRL + C` to stop the Flask server.
3. Close the terminal window, or type `deactivate` to exit the virtual environment.
