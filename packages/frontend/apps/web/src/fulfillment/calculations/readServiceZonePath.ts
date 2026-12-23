import { readFormText } from '../../users/calculations/readFormText.ts';
import { type ServiceZonePath } from '../models/ServiceZonePath.ts';

export function readServiceZonePath(formData: FormData): ServiceZonePath {
  return {
    fulfillmentSetId: readFormText(formData, 'fulfillmentSetId'),
    serviceZoneId: readFormText(formData, 'serviceZoneId'),
    storeId: readFormText(formData, 'storeId'),
  };
}
