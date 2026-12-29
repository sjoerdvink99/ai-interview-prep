import type { Element, Parents, Root } from 'hast'

const isExternal = ({ tagName, properties }: Element) => tagName === 'a' && /^https?:/.test(String(properties.href))

function openInNewTab(node: Parents) {
  for (const child of node.children) {
    if (!('children' in child)) continue
    if (child.type === 'element' && isExternal(child)) Object.assign(child.properties, { target: '_blank', rel: 'noopener' })
    openInNewTab(child)
  }
}

export const externalLinks = () => (tree: Root) => openInNewTab(tree)
