import { ArrowDown, ArrowUp, type LucideIcon, X } from 'lucide-react';

import { moveItem } from '../calculations/moveItem.ts';

interface ListItemControlsProps<TItem> {
  index: number;
  isRemovable: boolean;
  itemName: string;
  items: readonly TItem[];
  onChange: (items: TItem[]) => void;
}

interface ControlButtonProps {
  icon: LucideIcon;
  isDisabled: boolean;
  label: string;
  onClick: () => void;
}

function ControlButton({
  icon: Icon,
  isDisabled,
  label,
  onClick,
}: ControlButtonProps): React.JSX.Element {
  return (
    <button
      aria-label={label}
      className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
      disabled={isDisabled}
      onClick={onClick}
      type="button"
    >
      <Icon aria-hidden className="size-4" />
    </button>
  );
}

export function ListItemControls<TItem>({
  index,
  isRemovable,
  itemName,
  items,
  onChange,
}: ListItemControlsProps<TItem>): React.JSX.Element {
  return (
    <div className="flex shrink-0 items-center">
      <ControlButton
        icon={ArrowUp}
        isDisabled={index === 0}
        label={`Move ${itemName} up`}
        onClick={() => {
          onChange(moveItem(items, index, index - 1));
        }}
      />
      <ControlButton
        icon={ArrowDown}
        isDisabled={index === items.length - 1}
        label={`Move ${itemName} down`}
        onClick={() => {
          onChange(moveItem(items, index, index + 1));
        }}
      />
      <ControlButton
        icon={X}
        isDisabled={!isRemovable}
        label={`Remove ${itemName}`}
        onClick={() => {
          onChange(
            items.filter(
              (_item: TItem, itemIndex: number): boolean => itemIndex !== index,
            ),
          );
        }}
      />
    </div>
  );
}
