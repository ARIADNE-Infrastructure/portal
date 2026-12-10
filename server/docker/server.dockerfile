FROM php:8.4-apache

LABEL maintainer="SND <team-it@snd.gu.se>"

# Extract the PHP source.
RUN docker-php-source extract

# Install libs.
RUN apt-get update && apt-get install -y \
    wget \
    zip \
    unzip

# Copy opcache config.
COPY ./server/docker/opcache/opcache.ini /usr/local/etc/php/conf.d/

# Delete the PHP source.
RUN docker-php-source delete

# Copy the Apache configuration.
COPY ./server/docker/apache/default.conf /etc/apache2/sites-available/000-default.conf

# Enable Apache mods.
RUN a2enmod rewrite
RUN a2enmod headers
RUN a2enmod deflate

# Set permissions for apache.
RUN chown -R www-data:www-data /var/www/html

# Set working directory.
WORKDIR /var/www/html

# Copy web content to container webroot
COPY  ./server/html/ /var/www/html

# Copy PHP backend
COPY  ./server/classes/ /var/www/classes

# PHP Composer stuff
COPY ./server/composer.json /var/www/
COPY ./server/composer.lock /var/www/
COPY ./server/composer.phar /usr/bin/composer
RUN chmod +x /usr/bin/composer
RUN composer install -d /var/www/ --no-scripts --ignore-platform-reqs
