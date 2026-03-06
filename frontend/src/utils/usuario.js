export function normalizarAvatarUsuario(user) {
  if (!user) return user;

  return {
    ...user,
    avatar_path: normalizarRutaAvatar(user.avatar_path),
  };
}

export function normalizarRutaAvatar(avatarPath) {
  if (!avatarPath) return avatarPath;

  // URL absoluta -> no tocar
  if (avatarPath.startsWith("http://") || avatarPath.startsWith("https://")) {
    return avatarPath;
  }

  // Evitar duplicados si algún punto de la app prefija dos veces
  while (avatarPath.startsWith("/backend/backend/")) {
    avatarPath = avatarPath.replace("/backend/backend/", "/backend/");
  }

  // Ya normalizada
  if (avatarPath.startsWith("/backend/")) {
    return avatarPath;
  }

  // Ruta Laravel publicada por storage:link -> pasar por proxy Vite
  if (avatarPath.startsWith("/storage/")) {
    return `/backend${avatarPath}`;
  }

  return avatarPath;
}
