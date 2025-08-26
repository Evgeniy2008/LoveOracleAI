const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

class Logger {
    constructor() {
        this.isDevelopment = process.env.NODE_ENV === 'development';
    }

    formatMessage(level, message, data = null) {
        const timestamp = new Date().toISOString();
        const prefix = this.isDevelopment ? `[${timestamp}] [${level.toUpperCase()}]` : `[${level.toUpperCase()}]`;
        
        let formattedMessage = `${prefix} ${message}`;
        
        if (data) {
            formattedMessage += ` ${JSON.stringify(data, null, 2)}`;
        }
        
        return formattedMessage;
    }

    info(message, data = null) {
        const formattedMessage = this.formatMessage('info', message, data);
        console.log(`${colors.green}${formattedMessage}${colors.reset}`);
    }

    warn(message, data = null) {
        const formattedMessage = this.formatMessage('warn', message, data);
        console.log(`${colors.yellow}${formattedMessage}${colors.reset}`);
    }

    error(message, data = null) {
        const formattedMessage = this.formatMessage('error', message, data);
        console.log(`${colors.red}${formattedMessage}${colors.reset}`);
    }

    debug(message, data = null) {
        if (this.isDevelopment) {
            const formattedMessage = this.formatMessage('debug', message, data);
            console.log(`${colors.cyan}${formattedMessage}${colors.reset}`);
        }
    }
}

module.exports = new Logger(); 