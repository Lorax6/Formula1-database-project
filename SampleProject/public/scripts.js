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
    const msg = document.getElementById('updateMessage');
    if (data.success) {
        msg.textContent = "Driver updated successfully!";
        msg.style.color = "green";
        loadDriversTable();
    } else {
        msg.textContent = "Update failed.";
        msg.style.color = "red";
    }
}

// Query 3: DELETE
async function executeDeleteQuery() {
    console.log("Inside deletquery");
    const id = document.getElementById('deleteId').value;

    const name = document.getElementById('deleteName').value;
    const team = document.getElementById('deleteTeam').value;

    const exp = document.getElementById('deleteExp').value;

    const startDate = document.getElementById('deleteStartDate').value;
    const endDate = document.getElementById('deleteEndDate').value;

    const datetype = document.getElementById('deleteDatetype').value || 'MM-DD-YYYY';

    const response = await fetch('/delete-vals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, name, team, exp, startDate, endDate, datetype })
    });

    const data = await response.json();
    const msg = document.getElementById('deleteMessage');
    if (data.success) {
        msg.textContent = "Driver deleted successfully!";
        msg.style.color = "green";
        loadDriversTable();
    } else {
        msg.textContent = "Delete failed.";
        msg.style.color = "red";
    }
}

// Query 4: SELECT
async function executeQuery4() {
    // TODO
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


// Helper function to display results in the main table
// function displayResultsInMainTable(data, headers) {
//     const resultsTable = document.getElementById('resultsTable');
    
//     if (!data || data.length === 0) {
//         resultsTable.innerHTML = '<p>No results found</p>';
//         return;
//     }

//     let html = '<table border="1" style="border-collapse: collapse; width: 100%; margin-top: 10px;"><thead><tr>';
    
//     // Create headers
//     headers.forEach(header => {
//         html += `<th style="padding: 8px; background-color: #f2f2f2;">${header}</th>`;
//     });
//     html += '</tr></thead><tbody>';

//     // Create rows
//     data.forEach(row => {
//         html += '<tr>';
//         if (Array.isArray(row)) {
//             row.forEach(cell => {
//                 html += `<td style="padding: 8px;">${cell !== null ? cell : 'N/A'}</td>`;
//             });
//         } else {
//             headers.forEach(header => {
//                 const value = row[header] !== undefined ? row[header] : 
//                              row[header.toLowerCase()] !== undefined ? row[header.toLowerCase()] : 'N/A';
//                 html += `<td style="padding: 8px;">${value !== null ? value : 'N/A'}</td>`;
//             });
//         }
//         html += '</tr>';
//     });

//     html += '</tbody></table>';
//     resultsTable.innerHTML = html;
// }

//  to fetch all drivers and display in main table
// async function fetchAllDrivers() {
//     const response = await fetch('/select-Drivers', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ 
//             attributes: ['DriverName', 'TeamName' ,'ExperienceYears', 'StartDate', 'EndDate', 'TeamName'] 
//         })
//     });

//     const responseData = await response.json();
    
//     if (responseData.success) {
//         displayResultsInMainTable(responseData.data,['DriverName', 'TeamName' ,'ExperienceYears', 'StartDate', 'EndDate', 'TeamName']);
//     } else {
//         document.getElementById('resultsTable').innerHTML = '<p>Error loading data</p>';
//     }
// }

function fetchTableData() {
    fetchAndDisplayDrivers();
}

window.onload = () => {
    fetchAndDisplayDrivers();
};

