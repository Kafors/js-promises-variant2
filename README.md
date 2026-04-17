# File Manager (Promise Error Handling)
## Опис проєкту

Цей проєкт реалізує систему роботи з файлами на основі **Promise** у Node.js з акцентом на:
* обробку різних типів помилок
* використання ланцюжків промісів (`.then()`)
* retry-логіку для нестабільних операцій
* логування всіх дій
* гарантований cleanup через `.finally()`

##  Функціонал
Система виконує наступний pipeline:
1.  **readFile(path)** — читання файлу
    Може виникнути: `FileNotFoundError`

2.  **validateContent(content)** — валідація JSON
    Може виникнути: `ValidationError`

3.  **transformData(data)** — трансформація даних
    Може виникнути: `TransformError` або `NetworkError`

4.  **saveFile(path, data)** — збереження результату
    Може виникнути: `Permission denied`

##  Технічні особливості
*  Кастомні помилки:
  * `FileNotFoundError`
  * `ValidationError`
  * `TransformError`
  * `NetworkError`

* Retry механізм:
  * До **3 спроб** при `NetworkError`

*  Логування:
  * всі операції (`[LOG]`)
  * всі помилки (`[ERROR]`)

*  `.finally()`:
  * виконується завжди (cleanup)


##  Як запустити

### 1. Встановити Node.js
Перевірити:
```bash
node -v
```
Якщо не встановлено — скачати з https://nodejs.org

### 2. Створи файл `input.json`
Приклад **коректного файлу**:
```json
{
  "name": "Test User"
}
```

### 3. Запуск
```bash
node fileManager.js
```

## Тестування 
###  Успішний сценарій
* правильний JSON
* є поле `"name"`
 Результат:
* створиться `output.json`
* в консолі: `Saved successfully`

###  Тест 1 — FileNotFoundError
```bash
processFile("wrong.json", "output.json");
```
Очікування:
```
[ERROR]: FileNotFoundError - File not found
```

###  Тест 2 — ValidationError
```json
{
  "age": 20
}
```
 Очікування:
```
Invalid format: no name field
```

###  Тест 3 — Invalid JSON
```json
{ name: "test" }
```
 Очікування:
```
Invalid JSON format
```

###  Тест 4 — TransformError
(виникає випадково ~20%)
 Очікування:
```
Transform error
```

###  Тест 5 — Retry (NetworkError)
 У консолі:
```
Retry... attempts left: 3
Retry... attempts left: 2
```

##  Особливості реалізації

* ✔ Без `async/await` (тільки Promise)
* ✔ Чіткий контроль помилок через `instanceof`
* ✔ Розділення логіки на функції
* ✔ Масштабованість

##  Висновок
У цьому проєкті реалізовано повноцінну систему роботи з файлами через Promise, включаючи:

* обробку різних типів помилок
* retry механізм
* логування
* cleanup через finally