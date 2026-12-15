# Kramar Product Finder

Пошук товару в морозильних камерах: назва → камера й місце (A1, A2…).
Повноекранний застосунок для iPhone (Safari → Поділитися → «На початковий екран»), дані захищені PIN-кодом.

## Налаштування на Vercel (один раз)
1. vercel.com → Add New → Project → імпортувати цей репозиторій → Deploy.
2. У проєкті: Storage → Upstash for Redis (Marketplace) → Create (безкоштовний план) → Connect to project.
3. (Необовʼязково) Settings → Environment Variables → `APP_PIN` = ваш PIN. Без нього застосунок відкривається без PIN для будь-кого з посиланням.
4. Deployments → Redeploy.
