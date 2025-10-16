# User Service API

REST API сервис управления пользователями с авторизацией через JWT + Refresh Tokens.

## Технологический стек

- **Backend:** Express.js + TypeScript
- **База данных:** PostgreSQL + TypeORM
- **Авторизация:** JWT + Refresh Tokens
- **Документация:** Swagger
- **Валидация:** express-validator
- **Безопасность:** bcrypt

## Требования

- Node.js (v16+)
- PostgreSQL (v12+)
- npm или yarn

## Установка

1. Клонируйте репозиторий или скопируйте файлы проекта

2. Установите зависимости:
```bash
npm install
```

3. Создайте базу данных PostgreSQL:
```sql
CREATE DATABASE user_service;
```

4. Настройте файл `.env` (используйте `.env.example` как шаблон):
```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=user_service

JWT_ACCESS_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

## Запуск

### Режим разработки:
```bash
npm run dev
```

### Production build:
```bash
npm run build
npm start
```

## API Endpoints

### Авторизация (`/api/auth`)

- `POST /api/auth/register` - Регистрация пользователя
- `POST /api/auth/login` - Авторизация
- `POST /api/auth/refresh` - Обновление access token
- `POST /api/auth/logout` - Выход

### Пользователи (`/api/users`)

- `GET /api/users` - Список всех пользователей (только admin)
- `GET /api/users/:id` - Получение пользователя по ID (admin или сам себя)
- `PATCH /api/users/:id/block` - Блокировка пользователя (admin или сам себя)

## Структура проекта

```
src/
├── entities/          # TypeORM сущности
├── repositories/      # Репозитории для работы с БД
├── services/          # Бизнес-логика
├── controllers/       # Контроллеры
├── middleware/        # Middleware
├── routes/            # Маршруты
├── config/            # Конфигурация
├── utils/             # Утилиты
├── types/             # TypeScript типы
└── app.ts             # Точка входа
```

## Использование

### 1. Регистрация пользователя

```bash
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "fullName": "Иванов Иван Иванович",
  "birthDate": "1990-01-01",
  "email": "user@example.com",
  "password": "password123"
}
```

### 2. Авторизация

```bash
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Ответ:
```json
{
  "user": { ... },
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

### 3. Использование Access Token

Для защищенных endpoints добавьте заголовок:
```
Authorization: Bearer <accessToken>
```

### 4. Обновление токена

Когда access token истечет (через 15 минут):
```bash
POST http://localhost:3000/api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

## Роли пользователей

- **user** - обычный пользователь (по умолчанию при регистрации)
- **admin** - администратор

### Статус пользователя (isActive)
- `true` - пользователь активен (может логиниться и делать запросы)
- `false` - пользователь заблокирован (не может логиниться и делать запросы)

### Создание администратора

Для создания первого администратора используйте специальный скрипт:

```bash
npm run create-admin
```

Скрипт запросит:
- ФИО
- Дату рождения (формат: YYYY-MM-DD)
- Email
- Пароль

После этого администратор будет создан и вы сможете использовать его для авторизации.

## Безопасность

- Пароли хешируются с помощью bcrypt
- Access token живет 15 минут
- Refresh token живет 7 дней и хранится в БД
- Refresh tokens можно отозвать через logout
- Заблокированные пользователи не могут войти в систему

## Health Check

```bash
GET http://localhost:3000/health
```

## Примечания

- TypeORM `synchronize: true` используется только для разработки
- В production используйте миграции
- Измените JWT секретные ключи в production
- Настройте CORS для production окружения

