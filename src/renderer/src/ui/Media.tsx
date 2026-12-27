import { iconForName, itemSrc, labelForName, sceneSrc } from "../data/items";

export function ItemIcon({ name, file, size = 40 }: { name?: string; file?: string; size?: number }) {
  const src = file ? itemSrc(file) : name ? iconForName(name) : null;
  if (!src) return <span className="item-icon empty" style={{ width: size, height: size }} aria-hidden="true" />;
  return <img className="item-icon" src={src} alt="" width={size} height={size} />;
}

export function ItemLabel({ name }: { name: string }) {
  const label = labelForName(name);
  return (
    <span className="item-label">
      <ItemIcon name={name} size={36} />
      <span>
        <strong>{label}</strong>
        {label !== name && <em>{name}</em>}
      </span>
    </span>
  );
}

export function Scene({ file, caption }: { file: string; caption: string }) {
  return (
    <figure className="scene">
      <img src={sceneSrc(file)} alt={caption} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
