import { type HttpOperation } from '../models/HttpOperation.js';

export const httpOperations: readonly HttpOperation[] = [
  {
    body: true,
    method: 'POST',
    path: '/v1/authentications/oauth',
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/authentications/password',
  },
  {
    body: false,
    method: 'DELETE',
    path: '/v1/authentications/current',
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/email-verification-requests',
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/email-verifications',
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/password-reset-requests',
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/password-resets',
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/stores',
  },
  {
    body: false,
    method: 'GET',
    path: '/v1/stores',
    queryParameters: ['nameLike', 'page', 'pageSize'],
  },
  {
    body: false,
    method: 'GET',
    path: '/v1/stores/:storeId',
  },
  {
    body: true,
    method: 'PATCH',
    path: '/v1/stores/:storeId',
  },
  {
    body: false,
    method: 'DELETE',
    path: '/v1/stores/:storeId',
    refusesBody: true,
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/stores/:storeId/fulfillment-sets',
  },
  {
    body: false,
    explodedQueryParameters: ['ids'],
    method: 'GET',
    path: '/v1/stores/:storeId/fulfillment-sets',
    queryParameters: ['nameLike', 'page', 'pageSize'],
  },
  {
    body: false,
    method: 'DELETE',
    path: '/v1/stores/:storeId/fulfillment-sets/:fulfillmentSetId',
    refusesBody: true,
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/stores/:storeId/fulfillment-sets/:fulfillmentSetId/service-zones',
  },
  {
    body: false,
    explodedQueryParameters: ['ids'],
    method: 'GET',
    path: '/v1/stores/:storeId/fulfillment-sets/:fulfillmentSetId/service-zones',
    queryParameters: ['nameLike', 'page', 'pageSize'],
  },
  {
    body: false,
    method: 'DELETE',
    path: '/v1/stores/:storeId/fulfillment-sets/:fulfillmentSetId/service-zones/:serviceZoneId',
    refusesBody: true,
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/stores/:storeId/fulfillment-sets/:fulfillmentSetId/service-zones/:serviceZoneId/geo-zones',
  },
  {
    body: false,
    method: 'GET',
    path: '/v1/stores/:storeId/fulfillment-sets/:fulfillmentSetId/service-zones/:serviceZoneId/geo-zones',
    queryParameters: ['page', 'pageSize'],
  },
  {
    body: false,
    method: 'DELETE',
    path: '/v1/stores/:storeId/fulfillment-sets/:fulfillmentSetId/service-zones/:serviceZoneId/geo-zones/:geoZoneId',
    refusesBody: true,
  },
  {
    body: false,
    method: 'GET',
    path: '/v1/stores/:storeId/managers',
    refusesBody: true,
  },
  {
    body: false,
    method: 'PUT',
    path: '/v1/stores/:storeId/managers/:userId',
    refusesBody: true,
  },
  {
    body: false,
    method: 'DELETE',
    path: '/v1/stores/:storeId/managers/:userId',
    refusesBody: true,
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/stores/:storeId/shipping-profiles',
  },
  {
    body: false,
    explodedQueryParameters: ['ids'],
    method: 'GET',
    path: '/v1/stores/:storeId/shipping-profiles',
    queryParameters: ['nameLike', 'page', 'pageSize'],
  },
  {
    body: true,
    method: 'PATCH',
    path: '/v1/stores/:storeId/shipping-profiles/:shippingProfileId',
  },
  {
    body: false,
    method: 'DELETE',
    path: '/v1/stores/:storeId/shipping-profiles/:shippingProfileId',
    refusesBody: true,
  },
  {
    body: false,
    explodedQueryParameters: ['ids'],
    method: 'GET',
    path: '/v1/users',
    queryParameters: ['emailLike', 'page', 'pageSize'],
  },
  {
    body: false,
    method: 'GET',
    path: '/v1/users/me',
  },
  {
    body: false,
    method: 'DELETE',
    path: '/v1/users/:userId',
    refusesBody: true,
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/users/oauth',
  },
  {
    body: true,
    method: 'POST',
    path: '/v1/users/password',
  },
];
