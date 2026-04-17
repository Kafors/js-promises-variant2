const fs = require("fs");

// КАСТОМНІ ПОМИЛКИ
class FileNotFoundError extends Error {
    constructor(message) {
        super(message);
        this.name = "FileNotFoundError";
    }
}

class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "ValidationError";
    }
}

class TransformError extends Error {
    constructor(message) {
        super(message);
        this.name = "TransformError";
    }
}

class NetworkError extends Error {
    constructor(message) {
        super(message);
        this.name = "NetworkError";
    }
}

//  ЛОГУВАННЯ
function log(message) {
    console.log(`[LOG]: ${message}`);
}

function logError(error) {
    console.error(`[ERROR]: ${error.name} - ${error.message}`);
}

//  READ FILE
function readFile(path) {
    return new Promise((resolve, reject) => {
        log(`Читання файлу: ${path}`);

        fs.readFile(path, "utf-8", (err, data) => {
            if (err) {
                return reject(new FileNotFoundError("File not found"));
            }
            resolve(data);
        });
    });
}

//  VALIDATE
function validateContent(content) {
    return new Promise((resolve, reject) => {
        log("Валідація даних");

        try {
            const parsed = JSON.parse(content);

            if (!parsed.name) {
                return reject(new ValidationError("Invalid format: no name field"));
            }

            resolve(parsed);
        } catch {
            reject(new ValidationError("Invalid JSON format"));
        }
    });
}

// TRANSFORM
function transformData(data) {
    return new Promise((resolve, reject) => {
        log("Трансформація даних");

        // симуляція помилки
        if (Math.random() < 0.2) {
            return reject(new TransformError("Transform error"));
        }

        // симуляція мережевої помилки
        if (Math.random() < 0.2) {
            return reject(new NetworkError("Temporary network issue"));
        }

        data.processed = true;
        resolve(data);
    });
}

// SAVE FILE
function saveFile(path, data) {
    return new Promise((resolve, reject) => {
        log(`Збереження файлу: ${path}`);

        fs.writeFile(path, JSON.stringify(data, null, 2), (err) => {
            if (err) {
                return reject(new Error("Permission denied"));
            }

            resolve("Saved successfully");
        });
    });
}

// RETRY ЛОГІКА
function retry(fn, retries = 3) {
    return new Promise((resolve, reject) => {
        function attempt(n) {
            fn()
                .then(resolve)
                .catch(err => {
                    if (err instanceof NetworkError && n > 0) {
                        log(`Retry... attempts left: ${n}`);
                        attempt(n - 1);
                    } else {
                        reject(err);
                    }
                });
        }
        attempt(retries);
    });
}

// ОСНОВНИЙ ЛАНЦЮЖОК
function processFile(input, output) {
    readFile(input)
        .then(validateContent)
        .then(data => retry(() => transformData(data)))
        .then(data => saveFile(output, data))

        // ОБРОБКА ПОМИЛОК
        .catch(err => {
            if (err instanceof FileNotFoundError) {
                logError(err);
                console.log("👉 Створіть файл або перевірте шлях.");
            } else if (err instanceof ValidationError) {
                logError(err);
                console.log("👉 Перевірте формат JSON.");
            } else if (err instanceof TransformError) {
                logError(err);
                console.log("👉 Помилка обробки даних.");
            } else if (err instanceof NetworkError) {
                logError(err);
                console.log("👉 Мережа нестабільна, повторіть пізніше.");
            } else {
                logError(err);
                console.log("👉 Невідома помилка.");
            }
        })

        .finally(() => {
            log("Cleanup завершено");
        });
}

//  ЗАПУСК
processFile("input.json", "output.json");