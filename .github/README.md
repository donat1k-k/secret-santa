# Тайный Санта 2026

Две интерактивные новогодние открытки. Все шрифты, иллюстрации и сценарии лежат в `site/`. Сборка и база данных не нужны.

## Установка на сервер

```sh
git clone https://github.com/donat1k-k/secret-santa.git /var/www/secret-santa
```

Для домена `gift.donat1k.tech` укажите корнем сайта **`/var/www/secret-santa/site`**. Включите HTTPS. Для Nginx внутри блока `server` достаточно этих настроек раздачи файлов.

```nginx
root /var/www/secret-santa/site;
index index.html;
location / {
    try_files $uri $uri/ =404;
}
```

После публикации проверьте обе ссылки с телефона.

- [Бордовая открытка](https://gift.donat1k.tech/english/)
- [Синяя открытка](https://gift.donat1k.tech/secret/)

## Обновление

```sh
git -C /var/www/secret-santa pull --ff-only
```

## Локальный просмотр

В корне репозитория запустите `python3 -m http.server 4147 --bind 127.0.0.1 --directory site`. Откройте [бордовую](http://127.0.0.1:4147/english/) или [синюю](http://127.0.0.1:4147/secret/) открытку.

Лицензии на шрифты и иконки лежат в `site/assets/fonts/` и `site/assets/icons/`.
