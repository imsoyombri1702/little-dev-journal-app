import { Menu as MenuPrimitive } from "@base-ui/react/menu";

function DropdownMenu(props) {
  return <MenuPrimitive.Root {...props} />;
}

function DropdownMenuTrigger({ className, ...props }) {
  return (
    <MenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      className={["mobile-menu-trigger", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}

function DropdownMenuContent({ children, className, ...props }) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="mobile-account-menu-positioner"
        side="bottom"
        align="end"
        sideOffset={8}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={["mobile-account-menu-content", className]
            .filter(Boolean)
            .join(" ")}
          {...props}
        >
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

function DropdownMenuItem({ className, ...props }) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      className={["mobile-account-menu-item", className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
};
