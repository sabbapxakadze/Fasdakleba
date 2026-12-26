import * as icons from "./icons";
import { Icon } from "./icon";
import { PressableScale } from "./motion";
import { minTapTarget } from "./theme";

type Props = {
  saved: boolean;
  onPress: () => void;
  /** What a tap does right now ("Save offer" or "Remove from saved"), for screen readers. */
  label: string;
  disabled?: boolean;
};

/**
 * An icon button that keeps or drops something: an outline bookmark when not saved, a bookmark
 * with a tick in the accent colour when saved (the shape changes too, so the state does not
 * depend on colour alone). 44 x 44 pt.
 */
export function BookmarkButton({ saved, onPress, label, disabled = false }: Props) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={{
        width: minTapTarget,
        height: minTapTarget,
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Icon
        icon={saved ? icons.BookmarkCheck : icons.Bookmark}
        tone={saved ? "accent" : "muted"}
        size={24}
      />
    </PressableScale>
  );
}
