/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 * 
 * To tailor them to your specific needs,
 * adjust or expand these functions to match both your 
 *   backend endpoints 
 * and 
 *   HTML structure.
 * 
 */


// This function checks the database connection and updates its status on the frontend.
async function checkDbConnection() {
    // const statusElem = document.getElementById('dbStatus');
    // const loadingGifElem = document.getElementById('loadingGif');

    const response = await fetch('http://localhost:65534/check-db-connection', {
        method: "GET"
    });

    //Hide the loading GIF once the response is received.

    // loadingGifElem.style.display = 'none';
    // statusElem.style.display = 'inline';
    response.text()

    .then((text) => {
        statusElem.textContent = text;
    })
    .catch((error) => {
        statusElem.textContent = 'connection timed out';
    });
}


//fetches data from the demotable and displays it
async function fetchAndDisplayDrivers() {
   
    const tableElement = document.getElementById('demotable');
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch('/select-all-drivers', {
        method: 'GET'
    });

    const responseData = await response.json();
    const drivers = responseData.data;

    // clear previous table
    tableBody.innerHTML = '';

    // fill rows
    drivers.forEach(driver => {
        const row = tableBody.insertRow();
        driver.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });
}


async function fetchAndDisplayEmployees() {
    const name = document.getElementById("employeeName").value;
    const dept = document.getElementById("employeeDept").value;
    const teamName = document.getElementById("employeeTeam").value;
    const operator = document.getElementById("employeeOperator").value;

    const payload = { name, dept, teamName, operator };

    try {
        const response = await fetch("/query4-select", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        const table = document.getElementById("employeeTable");
        const tbody = table.querySelector("tbody");

        tbody.innerHTML = '';

        if (result.success && result.data.length > 0) {
        
            table.style.display = "table";
            alert("Employee found!"); 

            result.data.forEach(emp => {
                const row = tbody.insertRow();
                emp.forEach((field, index) => {
                    const cell = row.insertCell(index);
                    cell.textContent = field;
                });
            });
        } else {
            table.style.display = "table";
            const row = tbody.insertRow();
            const cell = row.insertCell(0);
            cell.colSpan = 7;
            cell.textContent = "No employees found";
        }
    } catch (err) {
        alert("Error fetching employees: " + err.message);
    }
}

// Initializes the database by executing setup.sql
async function setupDatabase() {
    const messageElement = document.getElementById('setupResultMsg');
    
    try {
        const response = await fetch('/setup-db', {
            method: 'POST'
        });

        const responseData = await response.json();

        if (responseData.success) {
            messageElement.textContent = 'Database initialized successfully!';
            messageElement.style.color = 'green';
            document.getElementById('resultsTable').innerHTML = '<p>Database initialized. Perform an operation to see results.</p>';
        } else {
            messageElement.textContent = 'Database initialization failed: ' + (responseData.message || 'Unknown error');
            messageElement.style.color = 'red';
        }
    } catch (error) {
        messageElement.textContent = 'Error initializing database: ' + error.message;
        messageElement.style.color = 'red';
        console.error(error);
    }
}

// Query 1: INSERT
async function executeInsertQuery() {

    const driverName = document.getElementById("driverName").value;
    const teamName = document.getElementById("team").value;
    const experienceYears = document.getElementById("expYears").value;
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;
    const nationality = document.getElementById("nationality").value;

    const driverDetails = {
        name: driverName,
        team: teamName,
        exp: experienceYears || null,
        startdate: startDate || null,
        enddate: endDate || null,
        datetype: 'MM-DD-YYYY',
        nation: nationality || null
    };

    try {
        const response = await fetch("/insert-driver", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(driverDetails) 
        });

        const data = await response.json();
        if (data.success) {
            alert("Driver inserted successfully!");
            fetchAndDisplayDrivers();
        } else {
            alert("Failed to insert driver.");
        }
    } catch (err) {
        console.error(err);
        alert("Error connecting to server.");
    }
}

// Query 2: UPDATE
async function executeUpdateQuery() {
    const id = document.getElementById('updateId').value;
    const newName = document.getElementById('updateName').value;
    const newTeam = document.getElementById('updateTeam').value;
    const newExp = document.getElementById('updateExp').value;
    const newStartDate = document.getElementById('updateStartDate').value;
    const newEndDate = document.getElementById('updateEndDate').value;
    const datetype = document.getElementById('updateDatetype').value || 'MM-DD-YYYY';

    if (!id) {
        alert('Driver ID is mandatory for update');
        return;
    }

    const response = await fetch('/update-vals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, newName, newTeam, newExp, newStartDate, newEndDate, datetype })
    });

    const data = await response.json();
   // const msg = document.getElementById('updateMessage');
    if (data.success) {
        alert("Driver updated successfully!");
        fetchAndDisplayDrivers();
    } else {
        // msg.textContent = 
        alert("Update failed.");
        // msg.style.color = "red";
    }
}

// Query 3: DELETE
async function deleteDriverById() {
    const id = document.getElementById('deleteId').value;
   // const messageElement = document.getElementById('deleteMessage');

    try {
        const response = await fetch('/delete-driver', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });

        const data = await response.json();

        if (data.success) {
            alert("Driver deleted successfully!");
            messageElement.style.color = "green";
            fetchAndDisplayDrivers();
        } else {
            alert("Delete failed.");
            messageElement.style.color = "red";
        }
    } catch (error) {
        messageElement.textContent = "Error: " + error.message;
        messageElement.style.color = "red";
    }
 
}


//QUERY 5 : SELECT
async function executeQuery4() {
    const name = document.getElementById("empName").value;
    const dept = document.getElementById("empDept").value;
    const teamName = document.getElementById("empTeam").value;
    const operator = document.getElementById("empOperator").value;

    const payload = { name, dept, teamName, operator };

    try {
        const response = await fetch("/query4-select", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        const tableBody = document.querySelector("#employeeTable tbody");
        tableBody.innerHTML = ''; // clear previous rows

        if (result.success && result.data.length > 0) {
            result.data.forEach(emp => {
                const row = tableBody.insertRow();
                emp.forEach((field, index) => {
                    const cell = row.insertCell(index);
                    cell.textContent = field;
                });
            });
        } else {
            const row = tableBody.insertRow();
            const cell = row.insertCell(0);
            cell.colSpan = 7;
            cell.textContent = "No employees found";
        }
    } catch (err) {
        alert("Error fetching employees: " + err.message);
    }
}


// Query 5: PROJECTION
async function executeQuery5() {
    // TODO
}

// Query 6: JOIN
async function executeQuery6() {
    // TODO
}

// Query 7: AGGREGATION with GROUP BY
async function executeQuery7() {
    // TODO
}

// Query 8: AGGREGATION with HAVING
async function executeQuery8() {
    // TODO
}

// Query 9: NESTED AGGREGATION with GROUP BY
async function executeQuery9() {
    // TODO
}

// Query 10: DIVISION
async function executeQuery10() {
    // TODO
}

window.onload = function() {
    checkDbConnection();
    document.getElementById("setupDbBtn").addEventListener("click", setupDatabase);
};


function fetchTableData() {
    fetchAndDisplayDrivers();
}

window.onload = () => {
    checkDbConnection();
    document.getElementById("setupDbBtn").addEventListener("click", setupDatabase);
    fetchAndDisplayDrivers();
};


