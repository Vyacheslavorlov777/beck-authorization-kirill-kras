# Kirill Krasin Group — Backend

Backend-часть проекта «Построй дом сам»: REST API для регистрации, авторизации и личного кабинета пользователя. Написан на Node.js (Express) с PostgreSQL и JWT-аутентификацией.

Frontend (HTML/CSS/JS-страницы) — отдельный проект и репозиторий: [beck-authorization-frontend](https://github.com/Vyacheslavorlov777/beck-authorization-frontend).

## Стек

- **Node.js + Express** — HTTP-сервер и роутинг
- **PostgreSQL** (`pg`) — хранение данных
- **JWT** (`jsonwebtoken`) — токены авторизации
- **bcrypt** — хэширование паролей
- **express-validator** — валидация входных данных
- **Docker Compose** — локальный запуск PostgreSQL

## Архитектура

```
Браузер (frontend, отдельный проект) --HTTP--> Express API (этот проект) --SQL--> PostgreSQL
```

Frontend и backend работают на разных портах (5500 и 3000) — это cross-origin запросы, поэтому в `src/app.js` подключён `cors()`.

Поток авторизации: пользователь логинится → сервер проверяет пароль (bcrypt) → выдаёт JWT → фронтенд сохраняет токен в `localStorage` → при каждом запросе к защищённым маршрутам токен передаётся в заголовке `Authorization: Bearer <token>` → middleware `src/middleware/auth.js` его проверяет.

## ER-диаграмма

Текущая схема данных — одна таблица `users`. Модель осознанно простая: у пользователя есть отображаемое имя (по умолчанию совпадает с email при регистрации, но может быть изменено в личном кабинете).

```mermaid
erDiagram
    USERS {
        SERIAL id PK
        VARCHAR email UK "уникальный, используется как логин"
        VARCHAR password_hash "bcrypt-хэш, никогда не хранится в открытом виде"
        VARCHAR name "изначально = email, редактируется в кабинете"
        TIMESTAMP created_at
    }
```

Миграции применяются последовательно и лежат в `migrations/`:
- `001_create_users.sql` — создание таблицы `users`
- `002_add_name_to_users.sql` — добавление поля `name` (с бэкфиллом из `email`)

## API

Базовый URL: `http://localhost:3000`

| Метод | Путь | Защищён | Описание |
|---|---|---|---|
| GET | `/api/health` | — | Проверка, что сервер жив (`{"status":"ok"}`) |
| POST | `/api/auth/register` | — | Регистрация: `{ email, password }` → `201` с данными пользователя |
| POST | `/api/auth/login` | — | Вход: `{ email, password }` → `{ token }` (JWT) |
| GET | `/api/users/me` | ✅ JWT | Данные текущего пользователя |
| PATCH | `/api/users/me` | ✅ JWT | Изменить отображаемое имя: `{ name }` |

Защищённые маршруты требуют заголовок `Authorization: Bearer <token>`.

## Структура проекта

```
server.js                — точка входа, запускает HTTP-сервер
src/app.js                — сборка Express-приложения (middleware, роуты, cors)
src/routes/                — определение URL-маршрутов
src/controllers/           — обработчики запросов (бизнес-логика)
src/models/                — SQL-запросы к таблице users
src/middleware/auth.js     — проверка JWT из заголовка Authorization
src/config/db.js           — пул подключений к PostgreSQL
migrations/                 — SQL-миграции схемы БД, применяются по порядку
scripts/migrate.js          — скрипт, прогоняющий все файлы из migrations/
docker-compose.yml          — контейнер PostgreSQL для локальной разработки
.env.example                — шаблон переменных окружения
```

## Быстрый старт

Понадобятся [Node.js](https://nodejs.org/) и [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/Vyacheslavorlov777/beck-authorization-kirill-kras.git
cd beck-authorization-kirill-kras
cp .env.example .env      # при необходимости поправить значения
npm install
docker compose up -d      # поднять PostgreSQL
npm run db:migrate        # применить миграции
npm run dev                # запустить сервер на http://localhost:3000
```

Проверка:
```bash
curl http://localhost:3000/api/health
# {"status":"ok"}
```

Полный пользовательский сценарий (регистрация → вход → личный кабинет) удобнее проверять через [frontend-проект](https://github.com/Vyacheslavorlov777/beck-authorization-frontend), который обращается к этому API.

## Повседневные команды

```bash
docker compose up -d      # включить базу данных
npm run dev                 # включить сервер (с автоперезапуском)
docker compose down         # выключить базу данных, когда закончили
```

## Проблемы и решения

- **Сервер не подключается к БД** — проверьте `docker compose ps`; если контейнера нет, поднимите `docker compose up -d`.
- **Порт 5432 занят** — на машине уже запущен другой PostgreSQL, его нужно остановить или сменить порт в `.env` и `docker-compose.yml`.
- **CORS-ошибка в браузере** — убедитесь, что backend запущен на порту 3000 и `cors()` подключён в `src/app.js`.
