# Практика №10 — Хранение токенов на фронтенде

**Тема:** Магазин кроссовок

**Что реализовано:**
- Хранение `accessToken` и `refreshToken` в `localStorage`
- Автоматическая подстановка токена в заголовок `Authorization`
- Axios Interceptor для автоматического обновления токена при ошибке 401
- Защищённые страницы (требуют авторизации)
- Страницы Login / Register

**Использованные технологии:**
- `localStorage`
- Axios interceptors (request + response)
- React + Protected Routes