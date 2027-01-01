import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

export const createdFulfillmentSetResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/FulfillmentSet',
      },
    },
  },
  description: 'The created fulfillment set.',
};

export const deletedFulfillmentSetResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The fulfillment set, its service zones, their geo zones and their shipping options are deleted. No body is returned.',
};

export const addedServiceZoneResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ServiceZone',
      },
    },
  },
  description:
    'The service zone added to the fulfillment set, with no geo zones.',
};

export const deletedServiceZoneResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The service zone, its geo zones and its shipping options are deleted. No body is returned.',
};

export const addedGeoZonesResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/GeoZoneList',
      },
    },
  },
  description:
    'The geo zones added to the service zone, in the order they were sent. Send more requests to add more than 50.',
};

export const deletedGeoZoneResponseObject: OpenApi3Dot1ResponseObject = {
  description: 'The geo zone is deleted. No body is returned.',
};

export const geoZonePageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/GeoZonePage',
      },
    },
  },
  description:
    'One page of the geo zones of the service zone, oldest first, then by identifier, with the page and the page size it was read with. A page past the last geo zone has no items.',
};

export const fulfillmentSetPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/FulfillmentSetPage',
      },
    },
  },
  description:
    'One page of the fulfillment sets of the store whose name matches, ordered by name, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
};

export const serviceZonePageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ServiceZonePage',
      },
    },
  },
  description:
    'One page of the service zones of the fulfillment set whose name matches, ordered by name, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
};

export const createdShippingProfileResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ShippingProfile',
        },
      },
    },
    description: 'The created shipping profile.',
  };

export const renamedShippingProfileResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ShippingProfile',
        },
      },
    },
    description: 'The renamed shipping profile.',
  };

export const deletedShippingProfileResponseObject: OpenApi3Dot1ResponseObject =
  {
    description:
      'The shipping profile and its shipping options are deleted. No body is returned.',
  };

export const shippingProfilePageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ShippingProfilePage',
      },
    },
  },
  description:
    'One page of the shipping profiles of the store whose name matches, ordered by name, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
};

export const createdShippingOptionResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ShippingOption',
      },
    },
  },
  description: 'The created shipping option, with its price set.',
};

export const updatedShippingOptionResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ShippingOption',
      },
    },
  },
  description: 'The shipping option, as stored now.',
};

export const deletedShippingOptionResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The shipping option and its price set are deleted. No body is returned.',
};

export const shippingOptionPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ShippingOptionPage',
      },
    },
  },
  description:
    'One page of the shipping options of the shipping profile, ordered by name, then by identifier, with the page and the page size it was read with. A page past the last shipping option has no items.',
};

export const updatedFulfillmentSetResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/FulfillmentSet',
      },
    },
  },
  description: 'The fulfillment set, as stored now.',
};

export const createdStockLocationResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/StockLocation',
      },
    },
  },
  description: 'The created stock location.',
};

export const updatedStockLocationResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/StockLocation',
      },
    },
  },
  description: 'The stock location, as stored now.',
};

export const deletedStockLocationResponseObject: OpenApi3Dot1ResponseObject = {
  description: 'The stock location is deleted. No body is returned.',
};

export const stockLocationPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/StockLocationPage',
      },
    },
  },
  description:
    'One page of the stock locations of the store whose name matches, ordered by name, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
};
