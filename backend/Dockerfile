# Stage "base": PHP + Apache runtime. Development mounts the source over it.
FROM php:8.3-apache AS base

# Habilitar mod_rewrite de Apache para URLs amigables de CodeIgniter 4
RUN a2enmod rewrite headers

# Instalar dependencias del sistema y extensiones PHP necesarias para CI4
RUN apt-get update && apt-get install -y \
    libicu-dev \
    libzip-dev \
    libpng-dev \
    libjpeg-dev \
    libfreetype6-dev \
    unzip \
    git \
    curl \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-configure intl \
    && docker-php-ext-install -j$(nproc) \
        intl \
        mysqli \
        pdo \
        pdo_mysql \
        zip \
        gd \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Configurar Apache DocumentRoot hacia el directorio /public de CodeIgniter 4
ENV APACHE_DOCUMENT_ROOT /var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf
RUN sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

# Permitir que el archivo .htaccess de CodeIgniter sobreescriba configuraciones (AllowOverride All)
RUN sed -i '/<Directory \/var\/www\/>/,/<\/Directory>/ s/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf

# Nunca ejecutar archivos subidos. Va en la imagen porque el volumen de uploads puede tapar el .htaccess
RUN printf '%s\n' \
    '<Directory /var/www/html/public/uploads>' \
    '    AllowOverride None' \
    '    Options -Indexes -ExecCGI' \
    '    <FilesMatch "(?i)\.(php[0-9]?|phtml|phar|phps|cgi|pl|py|sh)$">' \
    '        Require all denied' \
    '    </FilesMatch>' \
    '</Directory>' > /etc/apache2/conf-available/uploads.conf \
    && a2enconf uploads

# Instalar Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Stage "production": self-contained image with the code and only runtime dependencies.
FROM base AS production
ENV CI_ENVIRONMENT=production
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-scripts
COPY . .
RUN rm -f .env \
    && mkdir -p public/uploads/projects \
    && chown -R www-data:www-data writable public/uploads
