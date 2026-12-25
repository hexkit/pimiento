import { areDistinct } from '../../../fields/domain/calculations/areDistinct.js';
import { isUnsetOr } from '../../../fields/domain/calculations/isUnsetOr.js';
import { isValidHandle } from '../../../fields/domain/calculations/isValidHandle.js';
import { isValidHttpUrl } from '../../../fields/domain/calculations/isValidHttpUrl.js';
import { isValidText } from '../../../fields/domain/calculations/isValidText.js';
import { areValidProductAttributes } from '../../domain/calculations/areValidProductAttributes.js';
import { areValidRelatedIds } from '../../domain/calculations/areValidRelatedIds.js';
import { type CreateProductImageCommand } from '../models/CreateProductImageCommand.js';
import { type ProductFields } from '../models/ProductFields.js';
import { type SetProductOptionCommand } from '../models/SetProductOptionCommand.js';
import { isValidSetProductOption } from './isValidSetProductOption.js';

const MAXIMUM_DESCRIPTION_LENGTH: number = 10000;
const MAXIMUM_IMAGES: number = 50;
const MAXIMUM_OPTIONS: number = 25;
const MAXIMUM_TITLE_LENGTH: number = 255;

function areValidImages(images: readonly CreateProductImageCommand[]): boolean {
  const urls: string[] = images.map(
    (image: CreateProductImageCommand): string => image.url,
  );

  return (
    urls.length <= MAXIMUM_IMAGES &&
    areDistinct(urls) &&
    urls.every(isValidHttpUrl)
  );
}

function areValidOptions(options: readonly SetProductOptionCommand[]): boolean {
  return (
    options.length <= MAXIMUM_OPTIONS &&
    areDistinct(
      options.map((option: SetProductOptionCommand): string =>
        (option.kind === 'exclusive'
          ? option.id
          : option.optionId
        ).toLowerCase(),
      ),
    ) &&
    options.every(isValidSetProductOption)
  );
}

function isValidDescription(description: string): boolean {
  return isValidText(description, MAXIMUM_DESCRIPTION_LENGTH);
}

function isValidTitle(title: string): boolean {
  return isValidText(title, MAXIMUM_TITLE_LENGTH);
}

export function areValidProductFields(fields: ProductFields): boolean {
  return (
    areValidProductAttributes(fields) &&
    isUnsetOr(fields.categoryIds, areValidRelatedIds) &&
    isUnsetOr(fields.description, isValidDescription) &&
    isUnsetOr(fields.handle, isValidHandle) &&
    isUnsetOr(fields.images, areValidImages) &&
    isUnsetOr(fields.options, areValidOptions) &&
    isUnsetOr(fields.subtitle, isValidTitle) &&
    isUnsetOr(fields.tagIds, areValidRelatedIds) &&
    isUnsetOr(fields.thumbnail, isValidHttpUrl) &&
    isUnsetOr(fields.title, isValidTitle)
  );
}
