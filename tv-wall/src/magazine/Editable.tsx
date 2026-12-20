import { useEdit } from './EditContext'

export function T({
  id,
  text,
  className,
  as: Tag = 'span',
}: {
  id: string
  text: string
  className?: string
  as?: 'span' | 'div' | 'h1' | 'h2' | 'p' | 'strong'
}) {
  const { editMode, edits, setText } = useEdit()
  const value = edits.text[id] ?? text
  if (!editMode) {
    return <Tag className={className}>{value}</Tag>
  }
  return (
    <Tag
      key={`${id}-${value}`}
      className={`${className ?? ''} editable`}
      contentEditable
      suppressContentEditableWarning
      onBlur={(event) => setText(id, event.currentTarget.textContent ?? '')}
    >
      {value}
    </Tag>
  )
}

export function Img({
  id,
  src,
  alt,
  className,
}: {
  id: string
  src: string
  alt: string
  className?: string
}) {
  const { editMode, edits, requestImage } = useEdit()
  const resolved = edits.images[id] ?? src
  return (
    <img
      src={resolved}
      alt={alt}
      className={`${className ?? ''} ${editMode ? 'image-edit' : ''}`}
      onClick={() => {
        if (editMode) requestImage(id)
      }}
    />
  )
}
