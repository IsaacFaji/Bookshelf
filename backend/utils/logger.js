function writeLog(level, event, message) {
    const timestamp = new Date().toISOString();

    const safeMessage = String(message)
        .replace(/[\r\n\t]/g, " ");

    const entry =
        `[${timestamp}] [${level}] [${event}] ${safeMessage}`;

    if (level === "ERROR") {
        console.error(entry);
    } else if (level === "WARN") {
        console.warn(entry);
    } else {
        console.log(entry);
    }
}

module.exports = {
    info: (event, message) =>
        writeLog("INFO", event, message),

    warn: (event, message) =>
        writeLog("WARN", event, message),

    error: (event, message) =>
        writeLog("ERROR", event, message)
};
