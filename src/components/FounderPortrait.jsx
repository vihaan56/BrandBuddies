export function getFounders(copy) {
  return ['founder', 'coFounder'].map(key => ({
    name: copy[key + 'Name'],
    role: copy[key + 'Role'],
    photo: copy[key + 'Photo'],
  }));
}

export default function FounderPortrait({ name, photo, loading = "eager" }) {
  return (
    <img src={photo} alt={name} loading={loading} width="720" height="900"
      className="absolute inset-0 -z-10 h-full w-full object-cover"
      style={photo === '/images/vihaan-chhabra.webp'
        ? { transform: 'scale(1.48)', transformOrigin: '50% 60%' }
        : photo === '/images/sonia.webp'
          ? { objectPosition: 'center 33%' }
          : undefined}
    />
  );
}
