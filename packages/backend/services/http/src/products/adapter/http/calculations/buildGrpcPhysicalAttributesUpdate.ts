import { type GrpcPhysicalAttributesUpdate } from '../models/GrpcPhysicalAttributesUpdate.js';
import { type HttpPhysicalAttributesUpdate } from '../models/HttpPhysicalAttributesUpdate.js';
import { buildGrpcNullableValue } from './buildGrpcNullableValue.js';

export function buildGrpcPhysicalAttributesUpdate(
  physicalAttributes: HttpPhysicalAttributesUpdate,
): GrpcPhysicalAttributesUpdate {
  return {
    height: buildGrpcNullableValue(physicalAttributes.height),
    hsCode: buildGrpcNullableValue(physicalAttributes.hsCode),
    length: buildGrpcNullableValue(physicalAttributes.length),
    material: buildGrpcNullableValue(physicalAttributes.material),
    midCode: buildGrpcNullableValue(physicalAttributes.midCode),
    originCountry: buildGrpcNullableValue(physicalAttributes.originCountry),
    weight: buildGrpcNullableValue(physicalAttributes.weight),
    width: buildGrpcNullableValue(physicalAttributes.width),
  };
}
