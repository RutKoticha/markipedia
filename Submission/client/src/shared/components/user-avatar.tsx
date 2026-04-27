import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { generateInitials, getAvatarColor } from "../lib/utils";

interface UserAvatarProps {
  src?: string;
  alt?: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  className?: string;
}

export function UserAvatar({
  src,
  alt,
  firstName,
  lastName,
  displayName,
  className,
}: UserAvatarProps) {
  let firstNameToUse = firstName;
  let lastNameToUse = lastName;

  if (!firstName && !lastName && displayName) {
    const nameParts = displayName.trim().split(/\s+/);
    firstNameToUse = nameParts[0];
    lastNameToUse = nameParts.length > 1 ? nameParts[nameParts.length - 1] : "";
  }

  const initials = generateInitials(firstNameToUse, lastNameToUse);
  const colorClass = getAvatarColor(
    `${firstNameToUse || ""}${lastNameToUse || ""}`
  );
  const finalDisplayName =
    displayName || `${firstName || ""} ${lastName || ""}`.trim();

  return (
    <Avatar className={className}>
      {src && <AvatarImage src={src} alt={alt || finalDisplayName} />}
      <AvatarFallback className={`text-white font-semibold ${colorClass}`}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
