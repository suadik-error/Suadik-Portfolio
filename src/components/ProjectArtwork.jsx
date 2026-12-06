export default function ProjectArtwork({ artwork }) {
  if (!artwork) return null;

  return (
    <figure className={artwork.isLogo ? "project-artwork project-artwork--logo" : "project-artwork"}>
      <img src={artwork.src} alt={artwork.alt} width="768" height="480" loading="lazy" decoding="async" />
      {artwork.isIllustration && <figcaption>Project illustration</figcaption>}
    </figure>
  );
}
