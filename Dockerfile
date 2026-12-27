FROM nginx:alpine
ARG GIT_SHA
COPY . /usr/share/nginx/html/
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
RUN rm -rf /usr/share/nginx/html/deploy && mkdir -p /usr/share/nginx/html/api && printf '{"ok":true,"sha":"%s"}\n' "$GIT_SHA" > /usr/share/nginx/html/api/health
