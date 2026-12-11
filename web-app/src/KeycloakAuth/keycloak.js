import Keycloak from 'keycloak-js';

export const keycloakConfig = {
  url: 'http://localhost:9091',
  realm: 'event-ticketing',
  clientId: 'spa-web-app',
};

const keycloak = new Keycloak(keycloakConfig);

export default keycloak;