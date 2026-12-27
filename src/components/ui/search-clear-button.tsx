import IconButton from "@/src/components/common/IconButton";
import CloseIcon from "@/src/components/icons/close-icon";

type SearchClearButtonProps = {
  onClick: () => void;
};

/**
 * Clear button for the underline search fields: text only, no background, and
 * a 44px touch target below lg through the icon-sm size token.
 */
export default function SearchClearButton({ onClick }: SearchClearButtonProps) {
  return (
    <IconButton
      label="پاک کردن جستجو"
      size="icon-sm"
      onClick={onClick}
      className="bg-transparent text-muted-foreground hover:bg-transparent hover:text-muted-foreground"
    >
      <CloseIcon />
    </IconButton>
  );
}
