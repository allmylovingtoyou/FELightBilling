# FELightBilling

Интерфейс для локального стенда LightBilling. Требуется Node.js 24.
Рабочие каталоги frontend-next и LightBilling-docker лежат рядом.

## Сборка

    npm ci --ignore-scripts
    npm audit
    npm audit signatures
    npm run build

Для разработки запустите npm start. Vite направляет запросы /api на локальный
стенд 127.0.0.1:18080. У API нет авторизации. Не публикуйте его в интернете.

## Обновление работающего стенда

Из каталога frontend-next выполните

    docker compose -f ../LightBilling-docker/compose.yaml -f compose.web.yaml up -d --no-deps --build web

Чтобы вернуться к прежнему образу интерфейса, выполните

    docker compose -f ../LightBilling-docker/compose.yaml up -d --no-deps --no-build web

Обе команды сохраняют базу и работающий API. При запуске без compose.web.yaml
используется исходная версия интерфейса.

## Зависимости

Прямые версии закреплены в package.json, транзитивные в package-lock.json.
Установка выполняется без lifecycle-скриптов, сборка в Docker без сети.
Перед обновлением проверяйте изменения lock-файла, подписи и результаты аудита.
Проверка подписей подтверждает происхождение пакетов, но не безопасность кода.
