const fs = require('fs');

function loadEnvFile(filePath) {
    if (fs.existsSync(filePath)) {
        const envFile = fs.readFileSync(filePath, 'utf8');

        const envVars = envFile.split('\n').reduce((acc, line) => {
            // Trim whitespace
            line = line.trim();
            
            // Skip empty lines and comments
            if (!line || line.startsWith('#')) {
                return acc;
            }
            
            const [key, ...valueParts] = line.split('=');
            const value = valueParts.join('=').trim(); // Handle values with = in them
            
            if (key && value) {
                acc[key.trim()] = value;
            }
            
            return acc;
        }, {});

        return envVars;
    } else {
        console.error(`.env file not found at ${filePath}`);
        return {};
    }
}

module.exports = loadEnvFile;