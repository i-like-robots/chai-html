function attributes(attrs) {
  return attrs
    .map(attr => {
      // Sort class names alphanumerically
      if (attr.name === 'class') {
        attr.value = attr.value.trim().split(/\s+/).sort().join(' ')
      }

      return attr
    })
    .sort((a, b) => {
      // Sort attributes alphanumerically
      a = a.name.toLowerCase()
      b = b.name.toLowerCase()

      if (a < b) {
        return -1
      }

      if (a > b) {
        return 1
      }

      return 0
    })
}

function whitespace(childNodes) {
  const last = childNodes.length - 1

  childNodes.forEach((node, i) => {
    // a line break immediately following a start tag must be ignored...
    // ... as must a line break immediately before an end tag
    // <https://www.w3.org/TR/html4/appendix/notes.html#notes-line-breaks>
    if (node.nodeName === '#text') {
      node.value = node.value.replace(/\s+/g, ' ')

      if (i === 0) {
        node.value = node.value.replace(/^\s+/, '')
      }

      if (i === last) {
        node.value = node.value.replace(/\s+$/, '')
      }
    }
  })
}

function removeComments(childNodes) {
  // Removing comments might leave text nodes next to each other,
  // in which case we should join them together into one node.
  const result = []
  for (const node of childNodes) {
    if (node.nodeName === '#comment') continue
    const previous = result.at(-1)
    if (node.nodeName === '#text' && previous?.nodeName === '#text') {
      previous.value += node.value
    } else {
      result.push(node)
    }
  }
  return result
}

export default function normalize(tree, options) {
  if (Array.isArray(tree)) {
    tree.forEach(x => {
      normalize(x, options)
    })
  } else {
    if (tree.attrs) {
      tree.attrs = attributes(tree.attrs)
    }

    if (tree.childNodes) {
      if (options.ignoreComments) {
        tree.childNodes = removeComments(tree.childNodes)
      }

      whitespace(tree.childNodes)
      normalize(tree.childNodes, options)
    }
  }
}
