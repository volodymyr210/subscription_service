# Subscription Service (NestJS)

## Опис проєкту

**Subscription Service** — це універсальний бекенд-сервіс для систем з платною підпискою, реалізований з використанням **NestJS**.  
Проєкт демонструє архітектурний підхід до керування підписками з підтримкою **trial period**, **expiration логіки**, **event-driven взаємодії**, **background jobs**, а також **імітації Stripe Webhooks**.

Сервіс містить простий веб-інтерфейс для введення даних і не потребує Swagger для демонстрації функціональності.

---

## Основні можливості

- 📦 **Плани підписок**
  - створення, перегляд, видалення
  - ціна, валюта, період оплати (`day / month / year`)
  - підтримка trial period

- 👤 **Підписки**
  - створення підписки користувача
  - статуси: `trialing`, `active`, `canceled`, `expired`
  - автоматичне завершення підписки після закінчення періоду

- ⏱ **Background jobs**
  - cron-задача перевіряє прострочені підписки кожну хвилину
  - автоматичне переведення у статус `expired`

- 🔔 **Event-driven підхід**
  - використання `@nestjs/event-emitter`
  - події створення плану, підписки, скасування, завершення
  - централізовані listeners для логування та реакції на події

- 🔌 **Webhook (імітація Stripe)**
  - `invoice.paid` — продовження підписки
  - `customer.subscription.deleted` — скасування підписки

- 💾 **База даних**
  - SQLite
  - TypeORM
  - автоматична синхронізація схем (`synchronize: true`)

- 🌐 **Web UI**
  - HTML + CSS + JavaScript
  - форми для створення планів і підписок
  - симуляція webhook подій

---

## Технології

- **NestJS**
- **TypeScript**
- **SQLite**
- **TypeORM**
- **EventEmitter**
- **@nestjs/schedule (Cron)**
- HTML / CSS / Vanilla JS




## API quick
- GET/POST `/api/plans`
- GET `/api/subscriptions`
- POST `/api/subscriptions` (create)
- POST `/api/subscriptions/:id/cancel`
- POST `/api/webhooks/stripe` (simulate Stripe events)
