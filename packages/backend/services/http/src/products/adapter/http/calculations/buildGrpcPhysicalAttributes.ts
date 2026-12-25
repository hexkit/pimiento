import { type GrpcPhysicalAttributes } from '../models/GrpcPhysicalAttributes.js';

export function buildGrpcPhysicalAttributes(
  physicalAttributes: GrpcPhysicalAttributes,
): GrpcPhysicalAttributes {
  return {
    height: physicalAttributes.height,
    hsCode: physicalAttributes.hsCode,
    length: physicalAttributes.length,
    material: physicalAttributes.material,
    midCode: physicalAttributes.midCode,
    originCountry: physicalAttributes.originCountry,
    weight: physicalAttributes.weight,
    width: physicalAttributes.width,
  };
}
