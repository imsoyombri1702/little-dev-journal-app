import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";

function Select(props) {
  return <SelectPrimitive.Root data-slot="select" {...props} />;
}

function SelectTrigger({ children, className, ...props }) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={["article-select-trigger", className].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon>
        <ChevronDown aria-hidden="true" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectValue(props) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

function SelectContent({ children, className, ...props }) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        className="article-select-positioner"
        alignItemWithTrigger={false}
        side="bottom"
        sideOffset={8}
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={["article-select-popup", className]
            .filter(Boolean)
            .join(" ")}
          {...props}
        >
          <SelectPrimitive.List className="article-select-list">
            {children}
          </SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

function SelectItem({ children, className, ...props }) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={["article-select-item", className].filter(Boolean).join(" ")}
      {...props}
    >
      <SelectPrimitive.ItemIndicator className="article-select-indicator">
        <Check aria-hidden="true" />
      </SelectPrimitive.ItemIndicator>
      <SelectPrimitive.ItemText className="article-select-item-text">
        {children}
      </SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue };
