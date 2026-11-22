const normalizeText = (value) => (typeof value === 'string' ? value.trim() : '');
const IMAGE_AVATAR_REGEX = /\.(png|jpe?g|webp|avif|gif|svg)(\?.*)?$/i;
const SHOP_AVATAR_FILE_REGEX = /^avatar\d+\.(png|jpe?g|webp|avif|gif|svg)$/i;

const initialsFromText = (value) => {
  const clean = normalizeText(value);
  if (!clean) return '';

  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
  }

  return clean.slice(0, 2).toUpperCase();
};

export const resolveAvatar = (avatar, name, username) => {
  let avatarValue = normalizeText(avatar);
  if (avatarValue) {
    if (SHOP_AVATAR_FILE_REGEX.test(avatarValue)) {
      avatarValue = `./shop/avatars/${avatarValue}`;
    }
    return avatarValue;
  }

  const byName = initialsFromText(name);
  if (byName) return byName;

  const byUsername = initialsFromText(username?.replace(/^@/, ''));
  if (byUsername) return byUsername;

  return '👤';
};

export const isAvatarImage = (avatar) => {
  const value = normalizeText(avatar);
  if (!value) return false;
  if (value.startsWith('data:image/')) return true;
  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/')) {
    return IMAGE_AVATAR_REGEX.test(value);
  }
  return IMAGE_AVATAR_REGEX.test(value);
};

