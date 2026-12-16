FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY app/ /app/
COPY run.sh /run.sh
RUN chmod a+x /run.sh

LABEL io.hass.name="Maison" \
      io.hass.description="Tableau de bord de la maison" \
      io.hass.type="addon" \
      io.hass.version="1.0.0"

CMD ["/run.sh"]
