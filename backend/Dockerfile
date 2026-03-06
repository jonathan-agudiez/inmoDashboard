FROM php:8.3-apache

RUN apt-get update && apt-get install -y \
    git unzip zip curl libzip-dev libpng-dev libjpeg62-turbo-dev libfreetype6-dev \
    libonig-dev libxml2-dev libicu-dev default-mysql-client \
    && rm -rf /var/lib/apt/lists/*

RUN docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install pdo pdo_mysql mbstring zip exif pcntl gd intl

RUN a2enmod rewrite

# Configuración Apache estable para Laravel + ficheros estáticos (/public/storage)
RUN printf '%s\n' \
'<Directory /var/www/html/public>' \
'    AllowOverride All' \
'    Options Indexes FollowSymLinks' \
'    Require all granted' \
'</Directory>' \
'' \
'<Directory /var/www/html/public/storage>' \
'    Options Indexes FollowSymLinks' \
'    AllowOverride None' \
'    Require all granted' \
'</Directory>' \
> /etc/apache2/conf-available/laravel.conf && a2enconf laravel

ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN mkdir -p /var/www/html/bootstrap/cache \
    /var/www/html/storage/framework/cache/data \
    /var/www/html/storage/framework/sessions \
    /var/www/html/storage/framework/views \
    /var/www/html/storage/logs \
    && chown -R www-data:www-data /var/www/html/bootstrap /var/www/html/storage || true

WORKDIR /var/www/html
