FROM php:8.5-fpm

RUN apt-get update \
    && apt-get install -y --no-install-recommends libicu-dev libpq-dev \
    && docker-php-ext-install intl pdo_pgsql \
    && rm -rf /var/lib/apt/lists/*

COPY workshop.conf /usr/local/etc/php-fpm.d/zz-workshop.conf
