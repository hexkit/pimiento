'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Modal } from '../../common/components/Modal.tsx';
import { productRelationNouns } from '../data/productRelationNouns.ts';
import { type ProductRelationKind } from '../models/ProductRelation.ts';
import { ProductRelationSearch } from './ProductRelationSearch.tsx';

interface ProductRelationPickerProps {
  kind: ProductRelationKind;
  productId: string;
  relatedIds: readonly string[];
  storeId: string;
}

export function ProductRelationPicker(
  props: ProductRelationPickerProps,
): React.JSX.Element {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const label: string = `Add ${productRelationNouns[props.kind].plural}`;

  return (
    <>
      <button
        className={buildButtonClassName('primary')}
        onClick={() => {
          setIsOpen(true);
        }}
        type="button"
      >
        <Plus aria-hidden className="size-4" />
        {label}
      </button>
      {isOpen ? (
        <Modal
          heading={label}
          onClose={() => {
            setIsOpen(false);
          }}
        >
          {(): React.JSX.Element => <ProductRelationSearch {...props} />}
        </Modal>
      ) : null}
    </>
  );
}
