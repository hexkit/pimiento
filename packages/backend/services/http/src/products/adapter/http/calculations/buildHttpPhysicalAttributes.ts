import { type GrpcPhysicalAttributes } from '../models/GrpcPhysicalAttributes.js';
import { type HttpPhysicalAttributes } from '../models/HttpPhysicalAttributes.js';

export function buildHttpPhysicalAttributes(
  physicalAttributes: GrpcPhysicalAttributes,
): HttpPhysicalAttributes {
  return {
    height: physicalAttributes.height ?? null,
    hsCode: physicalAttributes.hsCode ?? null,
    length: physicalAttributes.length ?? null,
    material: physicalAttributes.material ?? null,
    midCode: physicalAttributes.midCode ?? null,
    originCountry: physicalAttributes.originCountry ?? null,
    weight: physicalAttributes.weight ?? null,
    width: physicalAttributes.width ?? null,
  };
}
