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
    const statusElem = document.getElementById('dbStatus');
    const loadingGifElem = document.getElementById('loadingGif');

    const response = await fetch('http://localhost:65534/check-db-connection', {
        method: "GET"
    });

    //Hide the loading GIF once the response is received.

    loadingGifElem.style.display = 'none';
    statusElem.style.display = 'inline';
    response.text()

    .then((text) => {
        statusElem.textContent = text;
    })
    .catch((error) => {
        statusElem.textContent = 'connection timed out';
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
        const response = await fetch("http://localhost:65534/insert-driver", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(driverDetails) 
        });

        const data = await response.json();
        if (data.success) {
            alert("Driver inserted successfully!");
        } else {
            alert("Failed to insert driver.");
        }
    } catch (err) {
        console.error(err);
        alert("Error connecting to server.");
    }
}

// Query 2: UPDATE
async function executeQuery2() {
    // TODO
}

// Query 3: DELETE
async function executeQuery3() {
    // TODO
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
// General function to refresh the displayed table data. 
// You can invoke this after any table-modifying operation to keep consistency.
function fetchTableData() {
    fetchAndDisplayUsers();
}
