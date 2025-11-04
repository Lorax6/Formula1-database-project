## Project Overview

This application will allow users to query a database containing information on Formula One Racing drivers, teams, races, constructors, and cars. Users will be able to insert, delete, and filter information using a simple GUI.

## Setup Instructions

### 1. Install Dependencies

```bash
cd SampleProject
npm install
```

### 2. Update .env File

Edit `SampleProject/.env`:

- Set `ORACLE_USER=ora_YOUR_CWL`
- Set `ORACLE_PASS=aYOUR_STUDENT_NUMBER`

### 3. Start Database Tunnel

Open a terminal and run:

```bash
cd SampleProject\scripts\win
.\db-tunnel.cmd
```

Enter your CWL credentials when prompted. **Keep this terminal open.**

### 4. Start the Server

Open a new terminal and run:

```bash
cd SampleProject
.\local-start.cmd
```

### 5. Initialize the Database

Open your browser and go to <http://localhost:65535>

Click the **"Initialize Database"** button to set up the database. This will:

- Drop existing tables (if any)
- Create all required tables with proper constraints
- Insert sample data for teams, drivers, races, cars, and more

---

The base for this project has been taken from the provided CPSC 304 sample project: [https://github.students.cs.ubc.ca/CPSC304/CPSC304\_Node\_Project](https://github.students.cs.ubc.ca/CPSC304/CPSC304_Node_Project)

No AI has been used in the creation of this application.
