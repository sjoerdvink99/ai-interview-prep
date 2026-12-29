import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    vectors: 'A vector is both a list of numbers and an arrow.',
    'dot-product': 'One number tells you how much two vectors point the same way.',
    projection: 'Any vector splits into a part along a direction and a part at a right angle to it.',
    'matrices-as-maps': 'The columns of a matrix show where the basis vectors land.',
    'matrix-multiplication': 'Multiplying matrices chains transformations, and every entry is a dot product.',
    'span-basis-rank': 'Rank counts the independent directions that a matrix can still produce.',
    'determinant-and-inverse': 'A matrix can be undone only if it does not flatten space.',
    eigenvectors: 'Eigenvectors stay on their own line, and the matrix only stretches or flips them.',
    svd: 'Every matrix is a turn, a stretch along perpendicular axes and another turn.',
    pca: 'PCA finds the directions along which the data varies the most.',
  },
  formulas: [
    ['\\hat{\\mathbf{u}} = \\mathbf{u}/\\|\\mathbf{u}\\|', 'Unit vector, the direction of $\\mathbf{u}$ with length 1'],
    [
      '\\mathbf{u}\\cdot\\mathbf{v} = \\sum_i u_i v_i = \\|\\mathbf{u}\\|\\|\\mathbf{v}\\|\\cos\\theta',
      'Dot product, with $\\theta$ the angle between the vectors',
    ],
    [
      '\\text{proj}_{\\mathbf{v}}\\,\\mathbf{u} = (\\mathbf{u}\\cdot\\hat{\\mathbf{v}})\\,\\hat{\\mathbf{v}}',
      'Part of $\\mathbf{u}$ along $\\mathbf{v}$',
    ],
    ['c_{ij} = \\sum_k a_{ik}\\,b_{kj}', 'Entry of $C = AB$, row $i$ of $A$ dotted with column $j$ of $B$'],
    ['\\operatorname{rank} A + \\dim\\ker A = n', 'Directions kept plus directions destroyed, for $n$ columns'],
    ['A\\mathbf{v} = \\lambda\\mathbf{v}', 'Eigenvector $\\mathbf{v}$ is stretched by its eigenvalue $\\lambda$'],
    ['A = U\\Sigma V^\\top', 'SVD, where $V^\\top$ turns, $\\Sigma$ stretches and $U$ turns again'],
    ['\\lambda_i / \\textstyle\\sum_j \\lambda_j', 'Share of variance explained by component $i$ in PCA'],
  ],
  terms: [
    ['Orthogonal vectors', 'Vectors at a right angle, with dot product zero'],
    ['Cosine similarity', 'Dot product with the lengths divided out, from −1 to 1'],
    ['Span', 'Every point you can reach by mixing a set of vectors'],
    ['Basis', 'Independent vectors whose span is the whole space'],
    ['Null space', 'The input directions that a matrix sends to zero'],
    ['Determinant', 'Signed factor by which a matrix scales area'],
    ['Singular values', 'Stretch factors of a matrix along perpendicular axes'],
    ['Covariance matrix', 'Table of how features vary together'],
  ],
  rules: [
    'Normalize the direction before you project onto it.',
    'Read matrix products from right to left, and check that the inner sizes match.',
    'Use a solver in code instead of computing the inverse.',
    'Center the data before PCA.',
    'The direction with the most variance is not always the most meaningful one.',
  ],
} satisfies Cheatsheet
